import { VocabEntry } from "@/lib/types/topic";

export const entries: VocabEntry[] = [
  {
    term: "yield",
    translation: "render, produzir; ceder",
    example: "The negotiations yielded good results.",
    exampleTranslation: "As negociações renderam bons resultados.",
    conjugation: { base: "yield", past: "yielded", participle: "yielded", irregular: false },
    more: [
      { label: "Em tecnologia", text: "yield no Python devolve um valor de cada vez num generator.", example: "The generator yields one line at a time.", exampleTranslation: "O generator devolve uma linha de cada vez." },
      { label: "Substantivo", text: "yield = rendimento.", example: "These bonds offer a high yield.", exampleTranslation: "Esses títulos oferecem um rendimento alto." },
    ],
  },
];
