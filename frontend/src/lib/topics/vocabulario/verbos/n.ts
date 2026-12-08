import { VocabEntry } from "@/lib/types/topic";

export const entries: VocabEntry[] = [
  {
    term: "need",
    translation: "precisar / necessidade",
    example: "I need to find out what happened.",
    exampleTranslation: "Preciso descobrir o que aconteceu.",
    conjugation: { base: "need", past: "needed", participle: "needed", irregular: false },
    more: [
      { label: "Substantivo", text: "need = necessidade.", example: "There's no need to shout.", exampleTranslation: "Não tem necessidade de gritar." },
      { label: "Outro sentido", text: "estar faltando (algo pra ficar bom).", example: "It needs salt.", exampleTranslation: "Está faltando sal." },
    ],
  },
  {
    term: "nest",
    translation: "aninhar",
    example: "You can nest queries inside each other.",
    exampleTranslation: "Você pode aninhar consultas umas dentro das outras.",
    conjugation: { base: "nest", past: "nested", participle: "nested", irregular: false },
    more: [
      { label: "Em tecnologia", text: "nested loops = laços aninhados.", example: "Nested loops can make your code slow.", exampleTranslation: "Laços aninhados podem deixar seu código lento." },
    ],
  },
];
