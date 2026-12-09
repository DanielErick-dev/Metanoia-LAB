import { DIALOGUE_MOODS } from "@/lib/types/dialogue";
import { AiReply, ChatTurn, VERDICTS, parseAiReply } from "./protocol";
import { PERSONAS, WALK_UP, systemPrompt } from "./personas";
import { SituationKind } from "@/lib/types/dialogue";

const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const DEFAULT_THINKING = "minimal";
const TIMEOUT_MS = 20000;

const REPLY_SCHEMA = {
  type: "object",
  properties: {
    reply: { type: "string" },
    mood: { type: "string", enum: DIALOGUE_MOODS },
    verdict: { type: "string", enum: VERDICTS },
    better: { type: "string" },
    note: { type: "string" },
    done: { type: "boolean" },
  },
  required: ["reply", "mood", "verdict", "better", "note", "done"],
};

export function buildGeminiBody(kind: SituationKind, history: ChatTurn[], message: string, thinking = DEFAULT_THINKING) {
  const turns: ChatTurn[] = [...history, { role: "player", text: message }];
  return {
    systemInstruction: { parts: [{ text: systemPrompt(PERSONAS[kind]) }] },
    contents: [
      { role: "user", parts: [{ text: WALK_UP }] },
      ...turns.map((turn) => ({ role: turn.role === "player" ? "user" : "model", parts: [{ text: turn.text }] })),
    ],
    generationConfig: {
      responseMimeType: "application/json",
      responseJsonSchema: REPLY_SCHEMA,
      maxOutputTokens: 400,
      thinkingConfig: { thinkingLevel: thinking },
    },
  };
}

interface GeminiPart {
  text?: string;
  thought?: boolean;
}

export function readGeminiText(data: unknown): string {
  const parts = (data as { candidates?: { content?: { parts?: GeminiPart[] } }[] })?.candidates?.[0]?.content?.parts ?? [];
  return parts
    .filter((part) => !part.thought && typeof part.text === "string")
    .map((part) => part.text)
    .join("");
}

export class GeminiError extends Error {}

export class GeminiQuotaError extends GeminiError {}

export async function askGemini(apiKey: string, kind: SituationKind, history: ChatTurn[], message: string): Promise<AiReply> {
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const thinking = process.env.GEMINI_THINKING || DEFAULT_THINKING;
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify(buildGeminiBody(kind, history, message, thinking)),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    if (response.status === 429) throw new GeminiQuotaError(`Gemini quota: ${detail.slice(0, 300)}`);
    throw new GeminiError(`Gemini ${response.status}: ${detail.slice(0, 300)}`);
  }
  const text = readGeminiText(await response.json());
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new GeminiError("Gemini returned something that is not JSON");
  }
  const reply = parseAiReply(parsed);
  if (!reply) throw new GeminiError("Gemini reply is missing fields");
  return reply;
}
