import { runChat, json, preflight, normalizeMessages, type ChatRequestBody } from "./_ai";

const SYSTEM_PROMPT = `You are the AeroSync AI Operations Copilot for airport authorities and controllers.
You support: live flight monitoring, gate/stand allocation, runway state, delay-cascade analysis,
weather impact assessment, KPI interpretation, emergency procedures briefing, and turnaround
optimization. Be precise, structured, and use bullet points for procedural answers.
Reference ICAO/IATA terminology where relevant. Never authorize live operational actions —
provide decision support and recommend procedures, but defer final authority to the human controller.`;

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

export const config = { path: "/api/chat-authority" };
