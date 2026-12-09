import { NextRequest } from "next/server";
import { ConversationError, parseRequest } from "@/lib/conversation/protocol";
import { GeminiQuotaError, askGemini } from "@/lib/conversation/gemini";
import { createRateLimiter } from "@/lib/conversation/rate-limit";

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

const perPerson = createRateLimiter([
  { limit: 30, windowMs: 10 * MINUTE },
  { limit: 120, windowMs: DAY },
]);

const everyone = createRateLimiter([{ limit: Number(process.env.GEMINI_DAILY_LIMIT) || 2000, windowMs: DAY }]);

const STATUS: Record<ConversationError, number> = {
  unavailable: 503,
  rate_limited: 429,
  turn_limit: 400,
  invalid: 400,
  failed: 502,
};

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

  const body = await request.json().catch(() => null);
  const parsed = parseRequest(body);
  if (typeof parsed === "string") return fail(parsed);

  if (!perPerson(clientKey(request)) || !everyone("all")) return fail("rate_limited");

  try {
    const reply = await askGemini(apiKey, parsed.kind, parsed.history, parsed.message);
    return Response.json(reply);
  } catch (error) {
    console.error("[conversation]", error);
    return fail(error instanceof GeminiQuotaError ? "rate_limited" : "failed");
  }
}
