import { httpsCallable } from 'firebase/functions';
import { functions } from '../firebase';

const QUICK_LOGIN_TOKEN_KEY = 'quickLoginToken';
let inMemoryQuickLoginToken: string | null = null;

export function getQuickLoginToken(): string | null {
  try {
    return sessionStorage.getItem(QUICK_LOGIN_TOKEN_KEY) || inMemoryQuickLoginToken;
  } catch {
    return inMemoryQuickLoginToken;
  }
}

export function setQuickLoginToken(token: string): void {
  inMemoryQuickLoginToken = token;
  try {
    sessionStorage.setItem(QUICK_LOGIN_TOKEN_KEY, token);
  } catch {
    // Ignore sessionStorage errors in restricted browser modes
  }
}

export function clearQuickLoginToken(): void {
  inMemoryQuickLoginToken = null;
  try {
    sessionStorage.removeItem(QUICK_LOGIN_TOKEN_KEY);
  } catch {
    // Ignore sessionStorage errors in restricted browser modes
  }
}

export async function verifyMasterPasswordRemote(password: string): Promise<string> {
  const verifyFn = httpsCallable<{ password: string }, { valid: boolean; sessionToken: string }>(
    functions,
    'verifyMasterPassword'
  );
  const result = await verifyFn({ password });
  if (!result.data?.valid || !result.data?.sessionToken) {
    throw new Error('Incorrect master password.');
  }
  return result.data.sessionToken;
}

export async function callGemini(params: { model: string; prompt: string }): Promise<{ text: string }> {
  const generateFn = httpsCallable<
    { model: string; prompt: string; sessionToken?: string },
    { text: string }
  >(functions, 'generateGeminiResponse');

  const sessionToken = getQuickLoginToken();
  const result = await generateFn({
    model: params.model,
    prompt: params.prompt,
    ...(sessionToken ? { sessionToken } : {}),
  });

  return { text: result.data?.text || '' };
}
