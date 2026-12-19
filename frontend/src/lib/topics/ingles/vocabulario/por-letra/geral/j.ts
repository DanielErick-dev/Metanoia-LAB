import { VocabEntry } from "@/lib/types/topic";

export const entries: VocabEntry[] = [
  {
    term: "jacket",
    theme: "casa",
    translation: "jaqueta",
    example: "Put on your jacket, it's cold.",
    exampleTranslation: "Coloca a jaqueta, tá frio.",
  },
  {
    term: "jar",
    theme: "comida",
    translation: "pote de vidro (com tampa)",
    example: "Put the jam in a jar.",
    exampleTranslation: "Coloque a geleia num pote.",
    more: [
      { label: "Uso", text: "é o pote de vidro, tipo o de conserva e geleia." },
    ],
  },
  {
    term: "job",
    theme: "trabalho",
    translation: "trabalho, emprego",
    example: "No way! You got the job?",
    exampleTranslation: "Não acredito! Você conseguiu o emprego?",
    more: [
      { label: "Exemplo", example: "I’m tired of this crap job.", exampleTranslation: "Estou cansado desse trabalho de merda." },
      { label: "Expressão", text: "good job! = mandou bem!", example: "Good job! The tests are all passing.", exampleTranslation: "Mandou bem! Os testes tão passando todos." },
    ],
  },
  {
    term: "jug",
    theme: "comida",
    translation: "jarra",
    british: true,
    example: "Fill the jug with water.",
    exampleTranslation: "Encha a jarra com água.",
    more: [
      { label: "Parecido", text: "pitcher (EUA)." },
    ],
  },
  {
    term: "juice",
    theme: "comida",
    translation: "suco / espremer, fazer suco",
    example: "I'd like a glass of orange juice.",
    exampleTranslation: "Eu queria um copo de suco de laranja.",
    conjugation: { base: "juice", past: "juiced", participle: "juiced", irregular: false },
    more: [
      { label: "Verbo", text: "juice = espremer, fazer suco.", example: "Juice two oranges.", exampleTranslation: "Esprema duas laranjas." },
    ],
  },
  {
    term: "juicer",
    theme: "comida",
    translation: "espremedor de frutas, centrífuga de suco",
    example: "I make orange juice with the juicer.",
    exampleTranslation: "Eu faço suco de laranja com o espremedor.",
  },
  {
    term: "juicy",
    theme: "comida",
    translation: "suculento",
    example: "juicy family drama",
    exampleTranslation: "drama de família suculento",
    more: [
      { label: "Outro sentido", text: "fofoca boa, cheia de detalhes.", example: "She told me some juicy gossip about the neighbors.", exampleTranslation: "Ela me contou uma fofoca bem suculenta sobre os vizinhos." },
    ],
  },
  {
    term: "just",
    theme: "conectores",
    translation: "só, apenas; acabou de",
    example: "Chill out, it's just a game.",
    exampleTranslation: "Relaxa, é só um jogo.",
    more: [
      { label: "Outro sentido", text: "acabou de.", example: "I just arrived.", exampleTranslation: "Acabei de chegar." },
      { label: "Exemplo", example: "I just got home.", exampleTranslation: "Eu acabei de chegar em casa." },
      { label: "Variação", british: true, text: "I've just + particípio (present perfect).", example: "I've just arrived.", exampleTranslation: "Acabei de chegar." },
      { label: "Adjetivo", text: "just = justo.", example: "It was a just decision.", exampleTranslation: "Foi uma decisão justa." },
    ],
  },
];
