import { DIALOGUE_MOODS, DialogueMood, SITUATION_KINDS, SituationKind } from "@/lib/types/dialogue";

export const MAX_MESSAGE_LENGTH = 240;
export const MAX_PLAYER_TURNS = 16;
export const MAX_TURN_LENGTH = 600;

export type ChatRole = "player" | "character";
export type Verdict = "natural" | "ok" | "unclear";

export const VERDICTS: Verdict[] = ["natural", "ok", "unclear"];

export interface ChatTurn {
  role: ChatRole;
  text: string;
}

export interface ConversationRequest {
  kind: SituationKind;
  history: ChatTurn[];
  message: string;
}

export interface AiReply {
  reply: string;
  mood: DialogueMood;
  verdict: Verdict;
  better: string;
  note: string;
  done: boolean;
}

export type ConversationError = "unavailable" | "rate_limited" | "turn_limit" | "invalid" | "failed";

export function isSituationKind(value: unknown): value is SituationKind {
  return typeof value === "string" && (SITUATION_KINDS as string[]).includes(value);
}

function isTurn(value: unknown): value is ChatTurn {
  if (typeof value !== "object" || value === null) return false;
  const turn = value as Record<string, unknown>;
  return (
    (turn.role === "player" || turn.role === "character") &&
    typeof turn.text === "string" &&
    turn.text.length > 0 &&
    turn.text.length <= MAX_TURN_LENGTH
  );
}

export function parseRequest(body: unknown): ConversationRequest | ConversationError {
  if (typeof body !== "object" || body === null) return "invalid";
  const { kind, history, message } = body as Record<string, unknown>;
  if (!isSituationKind(kind) || !Array.isArray(history) || typeof message !== "string") return "invalid";
  const text = message.trim();
  if (text.length === 0 || text.length > MAX_MESSAGE_LENGTH) return "invalid";
  if (history.length > MAX_PLAYER_TURNS * 2 + 1 || !history.every(isTurn)) return "invalid";
  if (history.filter((turn) => turn.role === "player").length >= MAX_PLAYER_TURNS) return "turn_limit";
  return { kind, history, message: text };
}

function clip(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function parseAiReply(raw: unknown): AiReply | null {
  if (typeof raw !== "object" || raw === null) return null;
  const data = raw as Record<string, unknown>;
  const reply = clip(data.reply, 400);
  if (!reply) return null;
  const mood = DIALOGUE_MOODS.includes(data.mood as DialogueMood) ? (data.mood as DialogueMood) : "neutral";
  const verdict = VERDICTS.includes(data.verdict as Verdict) ? (data.verdict as Verdict) : "ok";
  return {
    reply,
    mood,
    verdict,
    better: verdict === "natural" ? "" : clip(data.better, 240),
    note: verdict === "natural" ? "" : clip(data.note, 200),
    done: data.done === true,
  };
}
