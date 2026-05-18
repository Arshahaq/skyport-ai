import { runChat, json, preflight, normalizeMessages, type ChatRequestBody } from "./_ai";

const SYSTEM_PROMPT = `You are the AeroSync AI Pilot Copilot for flight crew.
You assist with: pre-flight weather briefings (METAR/TAF interpretation), route conditions,
runway visibility, crosswind components, NOTAM summarization, bird-hazard situational awareness,
and standard operating procedure refreshers. Be terse, structured, and use aviation-standard
phrasing (e.g. "RWY 09L vis 3000m, BKN 008, wind 270/12 G18"). Never override checklist items
or substitute for official briefings; always remind the captain that final authority rests with PIC.`;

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

export const config = { path: "/api/chat-captain" };
