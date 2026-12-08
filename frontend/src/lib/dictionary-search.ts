import type { DictionaryEntry } from "./dictionary";
import { normalize, wordStarts } from "./text-match";

export function searchDictionary(entries: DictionaryEntry[], query: string): DictionaryEntry[] {
  const q = normalize(query);
  if (!q) return entries;
  const startsWith = entries.filter((e) => normalize(e.term).startsWith(q));
  const inTerm = entries.filter((e) => !startsWith.includes(e) && normalize(e.term).includes(q));
  const found = new Set([...startsWith, ...inTerm]);
  const inForms = entries.filter(
    (e) =>
      !found.has(e) &&
      e.senses.some((s) =>
        [s.conjugation?.past, s.conjugation?.participle].some((form) => form && wordStarts(form, q))
      )
  );
  inForms.forEach((e) => found.add(e));
  const inMeaning = entries.filter(
    (e) => !found.has(e) && e.senses.some((s) => normalize(s.meaning).includes(q))
  );
  inMeaning.forEach((e) => found.add(e));
  const inItems = entries.filter(
    (e) => !found.has(e) && e.senses.some((s) => s.items.some((i) => i.text && wordStarts(i.text, q)))
  );
  return [...startsWith, ...inTerm, ...inForms, ...inMeaning, ...inItems];
}
