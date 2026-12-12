import { DIALOGUE_MOODS } from "@/lib/types/dialogue";
import { AiReply, ChatTurn, VERDICTS, parseAiReply } from "./protocol";
import { PERSONAS, arrivalOf, systemPrompt, visitorOf } from "./personas";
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
      { role: "user", parts: [{ text: arrivalOf(PERSONAS[kind]) }] },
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

const REVIEW_SCHEMA = {
  type: "object",
  properties: {
    mood: { type: "string", enum: DIALOGUE_MOODS },
    verdict: { type: "string", enum: VERDICTS },
    better: { type: "string" },
    note: { type: "string" },
    done: { type: "boolean" },
  },
  required: ["mood", "verdict", "better", "note", "done"],
};

export type LineReview = Omit<AiReply, "reply">;

export function buildReviewBody(kind: SituationKind, history: ChatTurn[], message: string, answer: string) {
  const persona = PERSONAS[kind];
  const visitor = visitorOf(persona);
  const Visitor = visitor.charAt(0).toUpperCase() + visitor.slice(1);
  const transcript = [...history, { role: "player" as const, text: message }, ...(answer ? [{ role: "character" as const, text: answer }] : [])]
    .map((turn) => `${turn.role === "player" ? Visitor : "Employee"}: ${turn.text}`)
    .join("\n");
  const instructions = [
    `You review spoken lines of a Brazilian adult practicing ${persona.language} in a role-play.`,
    `The employee is ${persona.role}, at ${persona.setting}. The ${visitor} is here to: ${persona.task}.`,
    `The ${visitor}'s line came from speech recognition, so ignore punctuation, capitalization and small transcription slips.`,
    `Review ONLY the ${visitor}'s last line:`,
    '- verdict "natural": a native speaker could say it exactly like that in this situation.',
    '- verdict "ok": understandable, but stiff, too formal, or with a small mistake.',
    '- verdict "unclear": hard to understand or clearly wrong.',
    "- better: a natural way a native would say it here (empty string if natural).",
    "- note: one short tip in simple English, at most 20 words (empty string if natural).",
    "- mood: the employee's facial expression reacting to that line: neutral, happy, confused, thinking or surprised.",
    "- done: true only if the employee's last line closes the interaction with a goodbye.",
  ].join("\n");
  return {
    systemInstruction: { parts: [{ text: instructions }] },
    contents: [{ role: "user", parts: [{ text: transcript }] }],
    generationConfig: {
      responseMimeType: "application/json",
      responseJsonSchema: REVIEW_SCHEMA,
      maxOutputTokens: 200,
      thinkingConfig: { thinkingLevel: DEFAULT_THINKING },
    },
  };
}

export async function reviewLine(apiKey: string, kind: SituationKind, history: ChatTurn[], message: string, answer = ""): Promise<LineReview> {
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify(buildReviewBody(kind, history, message, answer)),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    if (response.status === 429) throw new GeminiQuotaError(`Gemini quota: ${detail.slice(0, 300)}`);
    throw new GeminiError(`Gemini ${response.status}: ${detail.slice(0, 300)}`);
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(readGeminiText(await response.json()));
  } catch {
    throw new GeminiError("Gemini returned something that is not JSON");
  }
  const review = parseAiReply({ ...(parsed as object), reply: "-" });
  if (!review) throw new GeminiError("Gemini review is missing fields");
  return { mood: review.mood, verdict: review.verdict, better: review.better, note: review.note, done: review.done };
}
