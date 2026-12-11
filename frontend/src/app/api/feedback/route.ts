import { NextRequest } from "next/server";
import { ConversationError, MAX_TURN_LENGTH, parseRequest } from "@/lib/conversation/protocol";
import { GeminiQuotaError, reviewLine } from "@/lib/conversation/gemini";
import { createRateLimiter } from "@/lib/conversation/rate-limit";

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

const perPerson = createRateLimiter([
  { limit: 40, windowMs: 10 * MINUTE },
  { limit: 200, windowMs: DAY },
]);

const STATUS: Record<ConversationError, number> = { unavailable: 503, rate_limited: 429, turn_limit: 400, invalid: 400, failed: 502 };

function fail(error: ConversationError) {
  return Response.json({ error }, { status: STATUS[error] });
}

function clientKey(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return fail("unavailable");
  const body = (await request.json().catch(() => null)) as { answer?: unknown } | null;
  const parsed = parseRequest(body);
  const answer = typeof body?.answer === "string" ? body.answer.trim().slice(0, MAX_TURN_LENGTH) : "";
  if (typeof parsed === "string") return fail(parsed === "turn_limit" ? "invalid" : parsed);
  if (!perPerson(clientKey(request))) return fail("rate_limited");
  try {
    return Response.json(await reviewLine(apiKey, parsed.kind, parsed.history, parsed.message, answer));
  } catch (error) {
    console.error("[feedback]", error);
    return fail(error instanceof GeminiQuotaError ? "rate_limited" : "failed");
  }
}
