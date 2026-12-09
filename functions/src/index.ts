import * as crypto from "crypto";
import { onCall, HttpsError } from "firebase-functions/v2/https";
import { GoogleGenAI } from "@google/genai";
import * as dotenv from "dotenv";

dotenv.config();

const ALLOWED_MODELS = new Set([
    "gemini-3-flash-preview",
    "gemini-2.5-flash",
]);
const MAX_PROMPT_LENGTH = 100_000;
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function safeEqual(a: string, b: string): boolean {
    const hashA = crypto.createHash("sha256").update(a).digest();
    const hashB = crypto.createHash("sha256").update(b).digest();
    return crypto.timingSafeEqual(hashA, hashB);
}

function getSessionSecret(): string {
    const secret = process.env.SESSION_TOKEN_SECRET;
    if (!secret) {
        throw new HttpsError("internal", "Session secret not configured on the server.");
    }
    return secret;
}

function signSessionToken(): string {
    const payload = {
        kind: "quick_login",
        iat: Date.now(),
        exp: Date.now() + TOKEN_TTL_MS,
    };
    const payloadB64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
    const sig = crypto
        .createHmac("sha256", getSessionSecret())
        .update(payloadB64)
        .digest("base64url");
    return `${payloadB64}.${sig}`;
}

function verifySessionToken(token: unknown): boolean {
    if (typeof token !== "string" || !token.includes(".")) {
        return false;
    }
    const secret = process.env.SESSION_TOKEN_SECRET;
    if (!secret) {
        return false;
    }
    const parts = token.split(".");
    if (parts.length !== 2) {
        return false;
    }
    const [payloadB64, sig] = parts;
    const expectedSig = crypto
        .createHmac("sha256", secret)
        .update(payloadB64)
        .digest("base64url");
    if (!safeEqual(sig, expectedSig)) {
        return false;
    }
    try {
        const parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
        return (
            parsed?.kind === "quick_login" &&
            typeof parsed?.exp === "number" &&
            parsed.exp > Date.now()
        );
    } catch {
        return false;
    }
}

function isAuthorizedFirebaseUser(auth?: { token?: { email?: string; email_verified?: boolean } }): boolean {
    const email = auth?.token?.email?.toLowerCase();
    if (!email || !auth?.token?.email_verified) {
        return false;
    }
    return email.endsWith("@crown.money") || email === "chetanmashru@gmail.com";
}

export const verifyMasterPassword = onCall({ cors: true, invoker: "public", maxInstances: 10 }, async (request) => {
    const expectedPassword = process.env.MASTER_PASSWORD;
    if (!expectedPassword) {
        throw new HttpsError("internal", "Master password not configured on the server.");
    }

    const rawInput = request.data?.password;
    if (typeof rawInput !== "string") {
        throw new HttpsError("invalid-argument", "Missing password parameter.");
    }

    const normalizedInput = rawInput.trim();
    let decodedInput = normalizedInput;
    try {
        decodedInput = decodeURIComponent(normalizedInput);
    } catch {
        // Ignore malformed URI sequences
    }

    const isValid =
        safeEqual(normalizedInput, expectedPassword) ||
        safeEqual(decodedInput, expectedPassword);

    if (!isValid) {
        throw new HttpsError("permission-denied", "Incorrect master password.");
    }

    const sessionToken = signSessionToken();
    return { valid: true, sessionToken };
});

export const generateGeminiResponse = onCall({ cors: true, invoker: "public", maxInstances: 10 }, async (request) => {
    const isFirebaseAuthorized = isAuthorizedFirebaseUser(request.auth);
    const isQuickLoginAuthorized = verifySessionToken(request.data?.sessionToken);

    if (!isFirebaseAuthorized && !isQuickLoginAuthorized) {
        throw new HttpsError("unauthenticated", "Authentication required to use AI features.");
    }

    const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
        throw new HttpsError("internal", "API key not configured on the server.");
    }

    const prompt = request.data?.prompt;
    const requestedModel = request.data?.model || "gemini-3-flash-preview";

    if (typeof prompt !== "string" || prompt.trim().length === 0) {
        throw new HttpsError("invalid-argument", "Missing prompt parameter.");
    }
    if (prompt.length > MAX_PROMPT_LENGTH) {
        throw new HttpsError("invalid-argument", "Prompt exceeds maximum allowed length.");
    }
    if (typeof requestedModel !== "string" || !ALLOWED_MODELS.has(requestedModel)) {
        throw new HttpsError("invalid-argument", "Unsupported model requested.");
    }

    try {
        const ai = new GoogleGenAI({ apiKey });

        const response = await ai.models.generateContent({
            model: requestedModel,
            contents: prompt,
        });

        return { text: response.text };
    } catch (error: any) {
        console.error("Error calling Gemini API:", error);
        throw new HttpsError("internal", "Failed to generate AI response.");
    }
});
