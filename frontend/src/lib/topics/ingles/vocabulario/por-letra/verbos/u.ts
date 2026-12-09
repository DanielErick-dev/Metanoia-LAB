import { VocabEntry } from "@/lib/types/topic";

export const entries: VocabEntry[] = [
  {
    term: "understand",
    translation: "entender, compreender",
    example: "I understood the concept.",
    exampleTranslation: "Eu entendi o conceito.",
    conjugation: { base: "understand", past: "understood", participle: "understood", irregular: true },
    more: [
      { label: "Adjetivo", text: "understandable = compreensível.", example: "Your anger is totally understandable.", exampleTranslation: "Sua raiva é totalmente compreensível." },
      { label: "Palavra relacionada", text: "misunderstand = entender mal." },
    ],
  },
  {
    term: "unleash",
    translation: "soltar, liberar, libertar",
    example: "To unleash their value.",
    exampleTranslation: "Liberar seu valor.",
    conjugation: { base: "unleash", past: "unleashed", participle: "unleashed", irregular: false },
    more: [
      { label: "Uso", text: "Sentido de liberar algo que estava contido ou preso. Pode ser usado de forma figurada, como liberação de poder." },
      { label: "Formação", text: "un- + leash (coleira): tirar a coleira." },
    ],
  },
  {
    term: "use",
    translation: "usar / uso",
    example: "Several developers use this API.",
    exampleTranslation: "Vários desenvolvedores usam essa API.",
    conjugation: { base: "use", past: "used", participle: "used", irregular: false },
    more: [
      { label: "Substantivo", text: "use = uso.", example: "This app is free for personal use.", exampleTranslation: "Esse app é gratuito pra uso pessoal." },
      { label: "Adjetivo", text: "useful = útil; useless = inútil.", example: "This tip was really useful.", exampleTranslation: "Essa dica foi muito útil." },
      { label: "Expressão", text: "used to = costumava.", example: "I used to play guitar every day.", exampleTranslation: "Eu costumava tocar violão todo dia." },
    ],
  },
];
