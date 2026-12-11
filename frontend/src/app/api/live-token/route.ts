import { NextRequest } from "next/server";
import { isSituationKind } from "@/lib/conversation/protocol";
import { liveSetup } from "@/lib/conversation/live";
import { createRateLimiter } from "@/lib/conversation/rate-limit";

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

const perPerson = createRateLimiter([
  { limit: 6, windowMs: 10 * MINUTE },
  { limit: 30, windowMs: DAY },
]);

const everyone = createRateLimiter([{ limit: Number(process.env.GEMINI_LIVE_DAILY_LIMIT) || 400, windowMs: DAY }]);

function clientKey(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || process.env.GEMINI_LIVE === "off") return Response.json({ error: "unavailable" }, { status: 503 });
  const body = (await request.json().catch(() => null)) as { kind?: unknown } | null;
  if (!body || !isSituationKind(body.kind)) return Response.json({ error: "invalid" }, { status: 400 });
  if (!perPerson(clientKey(request)) || !everyone("all")) return Response.json({ error: "rate_limited" }, { status: 429 });

  const setup = liveSetup(body.kind, process.env.GEMINI_LIVE_MODEL || undefined);
  const now = Date.now();
  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/auth_tokens", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        uses: 1,
        expireTime: new Date(now + 12 * MINUTE).toISOString(),
        newSessionExpireTime: new Date(now + MINUTE).toISOString(),
        bidiGenerateContentSetup: setup,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error("[live-token]", response.status, detail.slice(0, 300));
      return Response.json({ error: response.status === 429 ? "rate_limited" : "failed" }, { status: response.status === 429 ? 429 : 502 });
    }
    const token = (await response.json()) as { name?: string };
    if (!token.name) return Response.json({ error: "failed" }, { status: 502 });
    return Response.json({ token: token.name, setup });
  } catch (error) {
    console.error("[live-token]", error);
    return Response.json({ error: "failed" }, { status: 502 });
  }
}
