import { TopicData } from "@/lib/types/topic";

export const inglesVezesFrequencia: TopicData = {
  slug: "vezes-frequencia",
  title: "Vezes e frequência",
  subtitle: "Once, twice, sometimes, every time e companhia",
  categorySlug: "vocabulario",
  accent: "#38bdf8",
  status: "em-construcao",
  intro:
    "Quantas vezes, com que frequência e qual vez: as palavras pra contar repetições e falar de hábitos no inglês do dia a dia.",
  relatedSlugs: ["geral", "50-expressoes-curtas"],
  sections: [
    {
      heading: "Quantas vezes",
      body: "Uma e duas vezes têm palavra própria. De três em diante é número + times.",
      expressions: [
        { phrase: "once", translation: "uma vez", example: "I went there once.", exampleTranslation: "Eu fui lá uma vez." },
        { phrase: "twice", translation: "duas vezes", example: "She called me twice.", exampleTranslation: "Ela me ligou duas vezes." },
        {
          phrase: "three times",
          translation: "três vezes",
          explanation: "De três em diante: número + times (four times, ten times).",
          example: "We watched it three times.",
          exampleTranslation: "A gente assistiu três vezes.",
        },
        { phrase: "many times", translation: "muitas vezes", example: "I've heard that many times.", exampleTranslation: "Eu já ouvi isso muitas vezes." },
      ],
    },
    {
      heading: "Com que frequência",
      body: "Pra falar de coisas que acontecem de vez em quando.",
      expressions: [
        { phrase: "sometimes", translation: "às vezes", example: "I sometimes read before bed.", exampleTranslation: "Às vezes eu leio antes de dormir." },
        {
          phrase: "at times",
          translation: "às vezes",
          explanation: "Mais formal que sometimes.",
          example: "At times, the work is really hard.",
          exampleTranslation: "Às vezes o trabalho é bem difícil.",
        },
        { phrase: "once in a while", translation: "de vez em quando", example: "We eat out once in a while.", exampleTranslation: "A gente come fora de vez em quando." },
        {
          phrase: "from time to time",
          translation: "de tempos em tempos",
          example: "I check the logs from time to time.",
          exampleTranslation: "Eu confiro os logs de tempos em tempos.",
        },
        { phrase: "every time", translation: "toda vez", example: "Every time I call, he's busy.", exampleTranslation: "Toda vez que eu ligo, ele está ocupado." },
      ],
    },
    {
      heading: "Qual vez",
      body: "A última, esta, a próxima, e a sua vez de fazer algo.",
      expressions: [
        { phrase: "this time", translation: "desta vez", example: "This time, I'll do it right.", exampleTranslation: "Desta vez, eu faço certo." },
        { phrase: "next time", translation: "da próxima vez", example: "Next time, I'll bring snacks.", exampleTranslation: "Da próxima vez, eu levo lanche." },
        {
          phrase: "last time",
          translation: "última vez",
          example: "When was the last time you saw him?",
          exampleTranslation: "Quando foi a última vez que você o viu?",
        },
        {
          phrase: "my turn",
          translation: "minha vez",
          explanation: "Vez de fazer algo, num jogo ou numa fila. É diferente de time: next time = da próxima vez.",
          example: "It's my turn.",
          exampleTranslation: "É a minha vez.",
        },
      ],
    },
    {
      heading: "De novo",
      body: "Pra quando algo se repete.",
      expressions: [
        {
          phrase: "once again",
          translation: "outra vez, mais uma vez",
          example: "Once again, he was late.",
          exampleTranslation: "Mais uma vez, ele chegou atrasado.",
        },
        {
          phrase: "one more time",
          translation: "mais uma vez, só mais uma",
          example: "Can you play it one more time?",
          exampleTranslation: "Você pode tocar só mais uma vez?",
        },
        { phrase: "again", translation: "de novo", explanation: "Sozinho também é \"de novo\".", example: "Say it again.", exampleTranslation: "Fala de novo." },
      ],
    },
  ],
};
