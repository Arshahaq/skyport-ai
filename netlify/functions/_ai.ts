/**
 * Shared AI provider chain for AeroSync AI Netlify Functions.
 *
 * Order of attempts:
 *   1. Groq (llama-3.3-70b-versatile)
 *   2. OpenRouter (meta-llama/llama-3.1-70b-instruct)
 *   3. Gemini 2.0 Flash
 *
 * Each provider gets retries on 429 / 5xx with backoff, and a per-attempt
 * timeout. If all providers fail, returns a graceful operator-friendly
 * fallback message (never a blank string).
 *
 * Env vars (set in Netlify dashboard, NO VITE_ prefix):
 *   GROQ_API_KEY
 *   OPENROUTER_API_KEY
 *   GEMINI_API_KEY
 */

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

const TIMEOUT_MS = 20_000;
const MAX_RETRIES = 2;

const FALLBACK_MESSAGE =
  "I'm temporarily unable to reach the AI service. Please retry in a moment — operational data and flight information remain available throughout the platform.";

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs = TIMEOUT_MS) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function withRetries<T>(label: string, fn: () => Promise<T>): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      const retryable = /\b(429|5\d\d|timeout|aborted|ECONN|network)\b/i.test(msg);
      if (!retryable || attempt === MAX_RETRIES) break;
      const delay = 400 * Math.pow(2, attempt);
      console.warn(`[${label}] attempt ${attempt + 1} failed (${msg}); retrying in ${delay}ms`);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw lastErr;
}

/* ----------------------------- Providers ----------------------------- */

async function callGroq(messages: ChatMessage[]): Promise<string> {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error("GROQ_API_KEY missing");
  return withRetries("groq", async () => {
    const res = await fetchWithTimeout("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages,
        temperature: 0.4,
        max_tokens: 800,
      }),
    });
    if (!res.ok) throw new Error(`groq ${res.status}: ${await res.text().catch(() => "")}`);
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error("groq empty response");
    return text;
  });
}

async function callOpenRouter(messages: ChatMessage[]): Promise<string> {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new Error("OPENROUTER_API_KEY missing");
  return withRetries("openrouter", async () => {
    const res = await fetchWithTimeout("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
        "HTTP-Referer": "https://aerosync.ai",
        "X-Title": "AeroSync AI",
      },
      body: JSON.stringify({
        model: "meta-llama/llama-3.1-70b-instruct",
        messages,
        temperature: 0.4,
        max_tokens: 800,
      }),
    });
    if (!res.ok) throw new Error(`openrouter ${res.status}: ${await res.text().catch(() => "")}`);
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error("openrouter empty response");
    return text;
  });
}

async function callGemini(messages: ChatMessage[]): Promise<string> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY missing");
  // Gemini expects a different message shape.
  const system = messages.filter((m) => m.role === "system").map((m) => m.content).join("\n\n");
  const contents = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

  return withRetries("gemini", async () => {
    const res = await fetchWithTimeout(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents,
          systemInstruction: system ? { parts: [{ text: system }] } : undefined,
          generationConfig: { temperature: 0.4, maxOutputTokens: 800 },
        }),
      },
    );
    if (!res.ok) throw new Error(`gemini ${res.status}: ${await res.text().catch(() => "")}`);
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!text) throw new Error("gemini empty response");
    return text;
  });
}

/* ----------------------------- Orchestrator ----------------------------- */

export interface AiResult {
  reply: string;
  provider: "groq" | "openrouter" | "gemini" | "fallback";
}

export async function runChat(messages: ChatMessage[]): Promise<AiResult> {
  const providers: Array<["groq" | "openrouter" | "gemini", () => Promise<string>]> = [
    ["groq", () => callGroq(messages)],
    ["openrouter", () => callOpenRouter(messages)],
    ["gemini", () => callGemini(messages)],
  ];

  for (const [name, fn] of providers) {
    try {
      const reply = await fn();
      return { reply, provider: name };
    } catch (err) {
      console.warn(`[ai] ${name} failed:`, err instanceof Error ? err.message : err);
    }
  }
  return { reply: FALLBACK_MESSAGE, provider: "fallback" };
}

/* ----------------------------- HTTP helpers ----------------------------- */

export const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Max-Age": "86400",
};

export function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...CORS_HEADERS },
  });
}

export function preflight(): Response {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export interface ChatRequestBody {
  messages?: ChatMessage[];
  message?: string;
}

export function normalizeMessages(systemPrompt: string, body: ChatRequestBody): ChatMessage[] {
  const out: ChatMessage[] = [{ role: "system", content: systemPrompt }];
  if (Array.isArray(body.messages) && body.messages.length > 0) {
    for (const m of body.messages) {
      if (!m || typeof m.content !== "string") continue;
      if (!["user", "assistant", "system"].includes(m.role)) continue;
      if (m.role === "system") continue; // we control the system prompt
      out.push({ role: m.role, content: m.content.slice(0, 4000) });
    }
  } else if (typeof body.message === "string" && body.message.trim()) {
    out.push({ role: "user", content: body.message.slice(0, 4000) });
  }
  return out;
}
