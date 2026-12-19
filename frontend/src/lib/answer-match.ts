import { normalize } from "./text-match";

export type AnswerVerdict = "correct" | "close" | "wrong";

const ARTICLES = /^(o|a|os|as|um|uma|uns|umas|to|the)\s+/;

function clean(text: string): string {
  return normalize(text)
    .replace(/\([^)]*\)/g, " ")
    .replace(/[.!?¿¡"“”'’]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(ARTICLES, "");
}

export function acceptedAnswers(translation: string): string[] {
  const main = translation.split(/\bmas tambem\b|\bmas também\b/i)[0] ?? translation;
  const parts = main
    .split(/[,;/]|\s+ou\s+/)
    .map(clean)
    .filter((p) => p.length > 0);
  const whole = clean(main);
  return Array.from(new Set([whole, ...parts]));
}

function distance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current.push(Math.min((previous[j] ?? 0) + 1, (current[j - 1] ?? 0) + 1, (previous[j - 1] ?? 0) + cost));
    }
    previous = current;
  }
  return previous[b.length] ?? 0;
}

function tolerance(length: number): number {
  if (length >= 9) return 2;
  if (length >= 4) return 1;
  return 0;
}

export function checkAnswer(typed: string, translation: string): AnswerVerdict {
  const answer = clean(typed);
  if (!answer) return "wrong";
  const accepted = acceptedAnswers(translation);
  if (accepted.includes(answer)) return "correct";
  const close = accepted.some((option) => distance(answer, option) <= tolerance(option.length));
  return close ? "close" : "wrong";
}

const NUMBER_WORDS: Record<string, string> = { "vinte e dois": "22" };
const MIN_SHARED_WORDS = 0.75;

function cleanSpoken(text: string): string {
  let result = normalize(text)
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^a-z0-9[\] ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^eu /, "");
  for (const [words, digits] of Object.entries(NUMBER_WORDS)) result = result.replace(words, digits);
  return result;
}

function sharedWords(a: string, b: string): number {
  const left = a.split(" ");
  const pool = b.split(" ");
  const total = left.length + pool.length;
  let shared = 0;
  for (const word of left) {
    const at = pool.indexOf(word);
    if (at < 0) continue;
    shared++;
    pool.splice(at, 1);
  }
  return (2 * shared) / total;
}

export function checkSpokenAnswer(heard: string[], translation: string, accept: string[] = []): AnswerVerdict {
  const options = [...translation.replace(/\([^)]*\)/g, " ").split(/[,;/]|\s+ou\s+/), ...accept].map(cleanSpoken).filter(Boolean);
  let close = false;
  for (const said of heard.map(cleanSpoken).filter(Boolean)) {
    for (const option of options) {
      const opening = option.split("[")[0] ?? option;
      if (opening !== option) {
        if (` ${said}`.includes(` ${opening}`) && !said.endsWith(opening.trim())) return "correct";
        continue;
      }
      if (` ${said} `.includes(` ${option} `)) return "correct";
      if (distance(said, option) <= tolerance(option.length) || sharedWords(said, option) >= MIN_SHARED_WORDS) close = true;
    }
  }
  return close ? "close" : "wrong";
}
