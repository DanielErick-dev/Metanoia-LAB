import { VocabEntry } from "@/lib/types/topic";

export const entries: VocabEntry[] = [
  {
    term: "jump",
    translation: "pular, saltar",
    example: "The knight can jump over other pieces.",
    exampleTranslation: "O cavalo pode pular sobre as outras peças.",
    conjugation: { base: "jump", past: "jumped", participle: "jumped", irregular: false },
    more: [
      { label: "Substantivo", text: "jump = pulo, salto.", example: "That was a big jump.", exampleTranslation: "Foi um pulo grande." },
      { label: "Expressão", text: "jump to conclusions = tirar conclusões precipitadas.", example: "Don't jump to conclusions.", exampleTranslation: "Não tire conclusões precipitadas." },
    ],
  },
];
