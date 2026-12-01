import { topics, getTopicPath } from "./topics";
import { LineupEntry, VocabConjugation, VocabMore } from "./types/topic";
import { normalize, wordStarts } from "./text-match";

export const DICTIONARY_CATEGORY = "vocabulario";
const CORE_TOPICS = new Set(["verbos", "geral"]);

export interface DictionarySense {
  meaning: string;
  british?: boolean;
  conjugation?: VocabConjugation;
  forms?: LineupEntry["forms"];
  items: VocabMore[];
  core?: boolean;
  source: DictionarySource;
}

export interface DictionarySource {
  title: string;
  href: string;
  accent: string;
}

export interface DictionaryEntry {
  id: string;
  term: string;
  letter: string;
  isPhrase: boolean;
  senses: DictionarySense[];
  alsoIn: DictionarySource[];
}

function termKey(text: string): string {
  return normalize(text).replace(/[’]/g, "'").replace(/[?!.]+$/, "");
}

function slugify(text: string): string {
  return normalize(text)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function notes(texts: string[]): VocabMore[] {
  return texts.map((text) => ({ label: "Observação", text }));
}

function example(en?: string, pt?: string): VocabMore[] {
  return en ? [{ label: "Exemplo", example: en, exampleTranslation: pt }] : [];
}

function buildDictionary(): DictionaryEntry[] {
  const byTerm = new Map<string, DictionaryEntry>();
  const coreKeys = new Set<string>();
  let core = false;

  function add(term: string, sense: DictionarySense) {
    const key = termKey(term);
    if (core) coreKeys.add(key);
    sense.core = core;
    const existing = byTerm.get(key);
    if (existing) {
      existing.senses.push(sense);
      return;
    }
    const first = key.match(/[a-z]/)?.[0] ?? "#";
    byTerm.set(key, {
      id: slugify(term),
      term,
      letter: first.toUpperCase(),
      isPhrase: /\s/.test(term.trim()),
      senses: [sense],
      alsoIn: [],
    });
  }

  for (const topic of topics.filter((t) => t.categorySlug === DICTIONARY_CATEGORY)) {
    const source = { title: topic.title, href: `/${getTopicPath(topic)}`, accent: topic.accent };
    core = CORE_TOPICS.has(topic.slug);
    for (const section of topic.sections) {
      for (const entry of section.reusesVocabulary ? [] : (section.vocabList ?? [])) {
        add(entry.term, {
          meaning: entry.translation,
          british: entry.british,
          conjugation: entry.conjugation,
          items: [...example(entry.example, entry.exampleTranslation), ...(entry.more ?? [])],
          source,
        });
      }
      for (const entry of section.lineup ?? []) {
        add(entry.word, {
          meaning: entry.meaning,
          forms: entry.forms,
          items: [
            ...(entry.informal
              ? [{ label: "Informal", text: `${entry.informal.word} — ${entry.informal.note}` }]
              : []),
            ...notes(entry.details ?? []),
            ...(entry.examples ?? []).flatMap((e) => example(e.en, e.pt)),
          ],
          source,
        });
      }
      for (const entry of section.expressions ?? []) {
        add(entry.phrase, {
          meaning: entry.translation,
          items: [...notes(entry.explanation ? [entry.explanation] : []), ...example(entry.example, entry.exampleTranslation)],
          source,
        });
      }
    }
  }

  byTerm.forEach(dedupeAgainstCore);

  const conjugated = new Set(
    [...byTerm.values()].flatMap((e) =>
      e.senses.flatMap((s) =>
        [s.conjugation?.past, s.conjugation?.participle].flatMap((form) =>
          (form ?? "").split("/").map((f) => termKey(f.replace(/\(.*?\)/g, "")))
        )
      )
    )
  );
  const entries = [...byTerm.values()].filter(
    (entry) =>
      !isCoveredByHost(entry, byTerm) &&
      !(conjugated.has(termKey(entry.term)) && !coreKeys.has(termKey(entry.term)))
  );
  const usedIds = new Set<string>();
  for (const entry of entries) {
    let id = entry.id;
    for (let n = 2; usedIds.has(id); n++) id = `${entry.id}-${n}`;
    entry.id = id;
    usedIds.add(id);
  }
  return entries.sort((a, b) => normalize(a.term).localeCompare(normalize(b.term)));
}

function dedupeAgainstCore(entry: DictionaryEntry) {
  const coreSenses = entry.senses.filter((s) => s.core);
  if (coreSenses.length === 0) return;
  const coreItems = coreSenses.flatMap((s) => s.items);
  const coreExamples = coreItems.flatMap((i) => (i.example ? [termKey(i.example)] : []));
  const coversExample = (text: string) => coreExamples.some((e) => e.includes(termKey(text)));
  const coreTexts = coreItems.flatMap((i) => (i.text ? [termKey(i.text)] : []));
  const coversInformal = (text: string) => {
    const word = termKey(text.split(" — ")[0]);
    return coreTexts.some((t) => t.startsWith(`${word} `));
  };
  const kept: DictionarySense[] = [];
  for (const sense of entry.senses) {
    if (sense.core) {
      kept.push(sense);
      continue;
    }
    const items = sense.items.filter((item) => {
      if (item.label === "Observação") return false;
      if (item.label === "Informal" && item.text) return !coversInformal(item.text);
      return !(item.example && coversExample(item.example));
    });
    if (items.length === 0 && !sense.forms) {
      entry.alsoIn.push(sense.source);
      continue;
    }
    kept.push({ ...sense, items });
  }
  entry.senses = kept;
}

function isCompound(entry: DictionaryEntry): boolean {
  return entry.isPhrase || entry.term.includes("-");
}

function isCoveredByHost(entry: DictionaryEntry, byTerm: Map<string, DictionaryEntry>): boolean {
  if (!isCompound(entry)) return false;
  const key = termKey(entry.term);
  return [...byTerm.values()].some(
    (host) =>
      !isCompound(host) &&
      host.senses.some((s) =>
        s.items.some(
          (i) =>
            Boolean(i.text) &&
            (termKey(i.text!).startsWith(`${key} `) || termKey(i.text!.split(" = ")[0]) === key)
        )
      )
  );
}

export const dictionary = buildDictionary();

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
