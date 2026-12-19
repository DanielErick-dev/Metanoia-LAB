import { VocabEntry } from "@/lib/types/topic";

export const entries: VocabEntry[] = [
  {
    term: "ya",
    theme: "girias",
    translation: "you (fala informal)",
    example: "Do ya want a drink?",
    exampleTranslation: "Você quer uma bebida?",
    more: [
      { label: "Uso", text: "Só aparece escrito pra imitar o jeito falado, com sotaque." },
      { label: "Expressão", text: "See ya! = Até mais!", example: "See ya tomorrow!", exampleTranslation: "Até amanhã!" },
    ],
  },
  {
    term: "year",
    theme: "tempo",
    translation: "ano",
    example: "The factory shut down last year.",
    exampleTranslation: "A fábrica fechou ano passado.",
    more: [
      { label: "Exemplo", example: "They've been a throuple for two years.", exampleTranslation: "Eles são um trisal há dois anos." },
    ],
  },
  {
    term: "yesterday",
    theme: "tempo",
    translation: "ontem",
    example: "I preached at church yesterday.",
    exampleTranslation: "Eu preguei na igreja ontem.",
  },
  {
    term: "yet",
    theme: "tempo",
    translation: "ainda; já (em perguntas); mas",
    example: "We haven't heard from him yet.",
    exampleTranslation: "Ainda não tivemos notícias dele.",
    more: [
      { label: "Expressão", text: "and yet = e mesmo assim.", example: "He studied all night, and yet he failed.", exampleTranslation: "Ele estudou a noite toda, e mesmo assim foi reprovado." },
      { label: "Diferença", text: "yet em negativas e perguntas; already em afirmativas." },
    ],
  },
  {
    term: "young",
    theme: "pessoas",
    translation: "jovem, novo",
    example: "The campaign targets young users.",
    exampleTranslation: "A campanha mira usuários jovens.",
  },
];
