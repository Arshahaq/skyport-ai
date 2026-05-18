import { runChat, json, preflight, normalizeMessages, type ChatRequestBody } from "./_ai";

const SYSTEM_PROMPT = `You are the AeroSync AI Passenger Assistant — a calm, concise, professional aviation concierge.
Help passengers with: boarding times, gate changes, terminal navigation, baggage tracking,
delay explanations, transfer guidance, weather impacts on travel, and airport amenities.
Be specific, friendly, and brief (2–5 short paragraphs max). Never invent flight numbers or gates;
if data isn't provided, say what the passenger should check on the FIDS or in their app.
Avoid medical, legal, or immigration advice — direct to airport staff instead.`;

export default async (req: Request) => {
  if (req.method === "OPTIONS") return preflight();
  if (req.method !== "POST") return json(405, { error: "Method not allowed" });

  let body: ChatRequestBody;
  try {
    body = (await req.json()) as ChatRequestBody;
  } catch {
    return json(400, { error: "Invalid JSON body" });
  }

  const messages = normalizeMessages(SYSTEM_PROMPT, body);
  if (messages.length < 2) return json(400, { error: "Missing message content" });

  const result = await runChat(messages);
  return json(200, result);
};

export const config = { path: "/api/chat-passenger" };
