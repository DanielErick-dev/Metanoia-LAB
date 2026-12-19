import { Flashcard } from "./flashcards";
import { shuffle } from "./random";
import { THEME_LABELS } from "./vocab-themes";

export interface CardState {
  box: number;
  due: string;
}

export type Progress = Record<string, CardState>;

export interface Reviewable {
  id: string;
}

export interface PracticeScope {
  id: string;
  label: string;
  cards: Flashcard[];
}

export interface PracticeSummary {
  review: number;
  fresh: number;
  learning: number;
  mastered: number;
}

export const BOX_INTERVAL_DAYS = [0, 1, 3, 7, 16, 30];
export const SESSION_SIZES = [10, 20, 30, 0];
export const ALL_SCOPE = "all";

const MASTERED_BOX = 4;
const DAY_MS = 86400000;

function dueTime(card: Reviewable, progress: Progress): number {
  const state = progress[card.id];
  return state ? new Date(state.due).getTime() : 0;
}

export function nextCardState(current: CardState | undefined, remembered: boolean, now: number): CardState {
  const box = remembered ? Math.min((current?.box ?? 0) + 1, BOX_INTERVAL_DAYS.length - 1) : 0;
  return { box, due: new Date(now + (BOX_INTERVAL_DAYS[box] ?? 0) * DAY_MS).toISOString() };
}

export function summarize(cards: Reviewable[], progress: Progress, now: number): PracticeSummary {
  const summary: PracticeSummary = { review: 0, fresh: 0, learning: 0, mastered: 0 };
  for (const card of cards) {
    const state = progress[card.id];
    if (!state) summary.fresh++;
    else if (dueTime(card, progress) <= now) summary.review++;
    else if (state.box >= MASTERED_BOX) summary.mastered++;
    else summary.learning++;
  }
  return summary;
}

export function pickSession<T extends Reviewable>(cards: T[], progress: Progress, size: number, now: number, force = false): T[] {
  const byDue = (a: T, b: T) => dueTime(a, progress) - dueTime(b, progress);
  const seen = cards.filter((card) => progress[card.id]).sort(byDue);
  const review = seen.filter((card) => dueTime(card, progress) <= now);
  const fresh = shuffle(cards.filter((card) => !progress[card.id]));
  const available = [...review, ...fresh];
  const pool = available.length > 0 ? available : force ? seen : [];
  return shuffle(size > 0 ? pool.slice(0, size) : pool);
}

export function practiceScopes(cards: Flashcard[]): PracticeScope[] {
  const scopes: PracticeScope[] = [{ id: ALL_SCOPE, label: "Tudo", cards }];
  const add = (id: string, label: string, include: (card: Flashcard) => boolean) => {
    const included = cards.filter(include);
    if (included.length > 0 && included.length < cards.length) scopes.push({ id, label, cards: included });
  };
  const groups = [...new Set(cards.map((card) => card.group ?? ""))];
  groups.sort((a, b) => THEME_LABELS.indexOf(a) - THEME_LABELS.indexOf(b));
  for (const group of groups) {
    if (group) add(`group:${group}`, group, (card) => card.group === group);
  }
  if (cards.filter((card) => card.verb).length > cards.length / 2) {
    add("irregular", "Irregulares", (card) => Boolean(card.verb && card.irregular));
    add("regular", "Regulares", (card) => Boolean(card.verb && !card.irregular));
  }
  add("british", "Britânico", (card) => Boolean(card.british));
  add("american", "Americano", (card) => Boolean(card.american));
  return scopes;
}
