import { onCall, HttpsError } from "firebase-functions/v2/https";
import { GoogleGenAI } from "@google/genai";
import * as dotenv from "dotenv";

dotenv.config();

export const generateGeminiResponse = onCall({ cors: true }, async (request) => {
    try {
        const apiKey = process.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
        
        if (!apiKey) {
            throw new HttpsError('internal', 'API key not configured on the server.');
        }

        const data = request.data;
        const prompt = data.prompt;
        const model = data.model || 'gemini-3-flash-preview';

        if (!prompt) {
            throw new HttpsError('invalid-argument', 'Missing prompt parameter.');
        }

        const ai = new GoogleGenAI({ apiKey });
        
        const response = await ai.models.generateContent({
            model: model,
            contents: prompt,
        });

        return { text: response.text };
    } catch (error: any) {
        console.error("Error calling Gemini API:", error);
        throw new HttpsError('internal', 'Failed to generate AI response.', error.message);
    }
});
