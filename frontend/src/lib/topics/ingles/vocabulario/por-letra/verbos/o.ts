import { VocabEntry } from "@/lib/types/topic";

export const entries: VocabEntry[] = [
  {
    term: "occur",
    translation: "ocorrer, acontecer",
    example: "An error can occur in many places.",
    exampleTranslation: "Um erro pode ocorrer em vários lugares.",
    conjugation: { base: "occur", past: "occurred", participle: "occurred", irregular: false },
    more: [
      { label: "Substantivo", text: "occurrence = ocorrência.", example: "Errors are a common occurrence.", exampleTranslation: "Erros são uma ocorrência comum." },
      { label: "Expressão", text: "occur to = passar pela cabeça.", example: "It never occurred to me.", exampleTranslation: "Isso nunca me passou pela cabeça." },
      { label: "Parecido", text: "happen, mas occur é mais formal." },
    ],
  },
  {
    term: "offer",
    translation: "oferecer",
    example: "They offered me a job.",
    exampleTranslation: "Eles me ofereceram um emprego.",
    conjugation: { base: "offer", past: "offered", participle: "offered", irregular: false },
  },
  {
    term: "outline",
    translation: "descrever em linhas gerais / esboço",
    example: "Documents outline the API specifications.",
    exampleTranslation: "Documentos descrevem as especificações da API.",
    conjugation: { base: "outline", past: "outlined", participle: "outlined", irregular: false },
    more: [
      { label: "Substantivo", text: "outline = esboço, contorno.", example: "Write an outline first.", exampleTranslation: "Escreve um esboço primeiro." },
    ],
  },
];
