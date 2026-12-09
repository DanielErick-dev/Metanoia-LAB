export interface RateWindow {
  limit: number;
  windowMs: number;
}

export function createRateLimiter(windows: RateWindow[]) {
  const hits = new Map<string, number[]>();
  const longest = Math.max(...windows.map((window) => window.windowMs));

  return function allow(key: string, now = Date.now()): boolean {
    const recent = (hits.get(key) ?? []).filter((time) => now - time < longest);
    const blocked = windows.some((window) => recent.filter((time) => now - time < window.windowMs).length >= window.limit);
    if (!blocked) recent.push(now);
    if (recent.length === 0) hits.delete(key);
    else hits.set(key, recent);
    if (hits.size > 5000) {
      for (const [id, times] of hits) if (times.every((time) => now - time >= longest)) hits.delete(id);
    }
    return !blocked;
  };
}
