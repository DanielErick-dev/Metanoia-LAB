import { VocabEntry } from "@/lib/types/topic";

export const entries: VocabEntry[] = [
  {
    term: "keep",
    translation: "manter, guardar; continuar",
    example: "Passwords should be kept secret.",
    exampleTranslation: "Senhas devem ser mantidas em segredo.",
    conjugation: { base: "keep", past: "kept", participle: "kept", irregular: true },
    more: [
      { label: "Passado simples", example: "I kept the old version.", exampleTranslation: "Eu mantive a versão antiga." },
      { label: "Expressão", text: "keep + -ing = continuar fazendo, ficar fazendo.", example: "He kept repeating the same story over and over.", exampleTranslation: "Ele ficava repetindo a mesma história sem parar." },
      { label: "Phrasal verb", text: "keep up = acompanhar (o ritmo).", example: "She walks so fast that I can't keep up.", exampleTranslation: "Ela anda tão rápido que eu não consigo acompanhar." },
      { label: "Expressão", text: "keep someone company = fazer companhia a alguém.", example: "I'll stay and keep you company.", exampleTranslation: "Vou ficar e te fazer companhia." },
      { label: "Expressão", british: true, text: "keepie uppies = altinha, embaixadinhas: deixar a bola no ar sem cair.", example: "He was practicing his keepie uppies in the backyard before the game.", exampleTranslation: "Ele estava treinando embaixadinhas no quintal antes do jogo." },
    ],
  },
  {
    term: "know",
    translation: "saber; conhecer",
    example: "I know the answer.",
    exampleTranslation: "Eu sei a resposta.",
    conjugation: { base: "know", past: "knew", participle: "known", irregular: true },
    more: [
      { label: "Outro sentido", text: "conhecer (pessoa, lugar).", example: "Do you know her?", exampleTranslation: "Você conhece ela?" },
      { label: "Expressão", text: "you know = sabe, né (muleta de conversa).", example: "It's, you know, a bit complicated.", exampleTranslation: "É, sabe, meio complicado." },
      { label: "Substantivo", text: "knowledge = conhecimento.", example: "Sharing knowledge makes the team stronger.", exampleTranslation: "Compartilhar conhecimento deixa o time mais forte." },
      { label: "Expressão", text: "know what it's like = saber como é.", example: "I know what it's like to be nervous.", exampleTranslation: "Eu sei como é ficar nervoso." },
    ],
  },
];
