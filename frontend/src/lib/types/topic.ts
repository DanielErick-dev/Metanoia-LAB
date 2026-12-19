import { VocabTheme } from "../vocab-themes";

export interface TopicExample {
  title?: string;
  body: string;
  code: string;
  language?: string;
  note?: string;
}

export interface TopicLink {
  text: string;
  url: string;
}

export interface TopicCitation {
  lines: string[];
  source?: string;
}

export interface VocabMore {
  label: string;
  british?: boolean;
  text?: string;
  example?: string;
  exampleTranslation?: string;
}

export interface VocabConjugation {
  base: string;
  past: string;
  participle: string;
  irregular: boolean;
}

export interface VocabEntry {
  term: string;
  theme?: VocabTheme;
  translation: string;
  british?: boolean;
  american?: boolean;
  example?: string;
  exampleTranslation?: string;
  conjugation?: VocabConjugation;
  more?: VocabMore[];
}

export interface ExpressionVariant {
  phrase: string;
  native?: string;
  translation: string;
}

export interface ExpressionEntry {
  phrase: string;
  sentence?: boolean;
  accept?: string[];
  native?: string;
  translation: string;
  explanation?: string;
  example?: string;
  exampleNative?: string;
  exampleTranslation?: string;
  variants?: ExpressionVariant[];
}

export interface LineupExample {
  en: string;
  pt: string;
}

export interface LineupEntry {
  word: string;
  meaning: string;
  details?: string[];
  informal?: {
    word: string;
    note: string;
  };
  forms?: {
    label: string;
    pairs: [string, string][];
  };
  examples?: LineupExample[];
}

export interface ConfrontationSuspect {
  word: string;
  context: string;
  example: LineupExample;
}

export interface ConfrontationEntry {
  title: string;
  suspects: ConfrontationSuspect[];
  hook: string;
}

export interface InterrogationEntry {
  sentence: string;
  answer: string;
  accept?: string[];
  translation: string;
}

export interface TopicTable {
  headers: string[];
  rows: string[][];
  stackOnMobile?: boolean;
  monoRows?: number[];
}

export interface TopicImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface CodeNote {
  line: number;
  text: string;
}

export interface FlowStep {
  file?: string;
  code: string;
  label: string;
  analogy?: string;
  action?: {
    code: string;
    result: string;
  };
}

export interface TopicSection {
  heading: string;
  body: string;
  code?: string;
  language?: string;
  notes?: CodeNote[];
  noteMarker?: "plus";
  flow?: FlowStep[];
  image?: TopicImage;
  examples?: TopicExample[];
  links?: TopicLink[];
  citation?: TopicCitation;
  vocabList?: VocabEntry[];
  reusesVocabulary?: boolean;
  groupByTheme?: boolean;
  expressions?: ExpressionEntry[];
  table?: TopicTable;
  lineup?: LineupEntry[];
  confrontation?: ConfrontationEntry[];
  interrogation?: InterrogationEntry[];
}

export interface Slide {
  heading?: string;
  body?: string;
  quote?: {
    text: string;
    source: string;
  };
  image?: string;
  video?: string;
}

export interface TopicObjectives {
  style: "checklist" | "terminal" | "roadmap" | "cards" | "tree" | "pytest" | "sql";
  items: string[];
}

export interface TopicData {
  slug: string;
  title: string;
  subtitle: string;
  categorySlug: string;
  accent: string;
  image?: string;
  imagePosition?: string;
  cardImagePosition?: string;
  quote?: {
    text: string;
    source: string;
    sourceUrl?: string;
  };
  intro: string;
  objectives?: TopicObjectives;
  sections: TopicSection[];
  relatedSlugs: string[];
  audioCredit?: TopicLink;
  slides?: Slide[];
  status?: "em-breve" | "em-construcao";
  scene?: "kitchen" | "church" | "chess" | "airport" | "pharmacy";
  game?: "cafe" | "checkin";
  map?: "city";
  quizUrl?: string;
}
