import { getCategoryChain } from "./categories";
import { normalize } from "./text-match";
import { topics } from "./topics";
import { THEME_LABELS, VOCAB_THEMES } from "./vocab-themes";

export interface Sentence {
  id: string;
  en: string;
  pt: string;
  scopes: number[];
}

export interface SentenceBank {
  scopes: string[];
  sentences: Sentence[];
}

const MIN_WORDS = 3;
const MAX_WORDS = 14;
const NOT_A_SENTENCE = /[=→/()—…[\]]/;

function sentenceId(en: string): string {
  return normalize(en)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function usable(en: string): boolean {
  const words = en.trim().split(/\s+/).length;
  return words >= MIN_WORDS && words <= MAX_WORDS && !NOT_A_SENTENCE.test(en);
}

function buildBank(): SentenceBank {
  const scopes: string[] = [...THEME_LABELS];
  const byId = new Map<string, Sentence>();

  function add(scope: string, en?: string, pt?: string) {
    if (!en || !pt || !usable(en)) return;
    if (!scopes.includes(scope)) scopes.push(scope);
    const position = scopes.indexOf(scope);
    const id = sentenceId(en);
    const existing = byId.get(id);
    if (!existing) byId.set(id, { id, en, pt, scopes: [position] });
    else if (!existing.scopes.includes(position)) existing.scopes.push(position);
  }

  const english = topics.filter((topic) => getCategoryChain(topic.categorySlug).some((category) => category.slug === "ingles"));
  for (const topic of english) {
    for (const section of topic.sections) {
      for (const entry of section.vocabList ?? []) {
        const scope = section.groupByTheme && entry.theme ? VOCAB_THEMES[entry.theme] : topic.title;
        add(scope, entry.example, entry.exampleTranslation);
        for (const item of entry.more ?? []) add(scope, item.example, item.exampleTranslation);
      }
      for (const entry of section.expressions ?? []) add(topic.title, entry.example, entry.exampleTranslation);
    }
  }
  return { scopes, sentences: [...byId.values()] };
}

export const sentenceBank = buildBank();
