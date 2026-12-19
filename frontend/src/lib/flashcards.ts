import { TopicData, VocabMore } from "./types/topic";
import { VOCAB_THEMES } from "./vocab-themes";

export interface Flashcard {
  id: string;
  front: string;
  native?: string;
  accept?: string[];
  translation: string;
  note?: string;
  example?: string;
  exampleNative?: string;
  exampleTranslation?: string;
  group?: string;
  verb?: boolean;
  irregular?: boolean;
  british?: boolean;
  american?: boolean;
  regionTips?: VocabMore[];
}

const REGION_MENTION = /\bEUA\b|americano|britânic|Reino Unido/i;

function regionTips(more: VocabMore[] = []): VocabMore[] | undefined {
  const tips = more.filter((item) => item.text && (item.british || REGION_MENTION.test(item.text)));
  return tips.length > 0 ? tips : undefined;
}

function slugifyId(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function getFlashcardsForTopic(topic: TopicData): Flashcard[] {
  const cards: Flashcard[] = [];
  for (const section of topic.sections) {
    for (const entry of section.vocabList ?? []) {
      cards.push({
        id: slugifyId(entry.term),
        front: entry.term,
        translation: entry.translation,
        example: entry.example,
        exampleTranslation: entry.exampleTranslation,
        group: section.groupByTheme && entry.theme ? VOCAB_THEMES[entry.theme] : section.heading,
        verb: Boolean(entry.conjugation),
        irregular: entry.conjugation?.irregular,
        british: entry.british,
        american: entry.american,
        regionTips: regionTips(entry.more),
      });
    }
    for (const entry of section.lineup ?? []) {
      cards.push({
        id: slugifyId(entry.word),
        front: entry.word,
        translation: entry.meaning,
        example: entry.examples?.[0]?.en,
        exampleTranslation: entry.examples?.[0]?.pt,
        group: section.heading,
      });
    }
    for (const entry of section.expressions ?? []) {
      cards.push({
        id: slugifyId(entry.phrase),
        front: entry.phrase,
        native: entry.native,
        accept: entry.accept,
        translation: entry.translation,
        note: entry.explanation,
        example: entry.example,
        exampleNative: entry.exampleNative,
        exampleTranslation: entry.exampleTranslation,
        group: section.heading,
      });
    }
  }
  return cards;
}
