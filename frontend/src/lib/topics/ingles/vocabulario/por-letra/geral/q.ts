import { VocabEntry } from "@/lib/types/topic";

export const entries: VocabEntry[] = [
  {
    term: "queen",
    theme: "jogos",
    translation: "rainha; dama (xadrez)",
    example: "The queen addressed the nation.",
    exampleTranslation: "A rainha se dirigiu à nação.",
    more: [
      { label: "No xadrez", text: "queen = dama, a peça mais forte do tabuleiro.", example: "She moved her queen to the center.", exampleTranslation: "Ela moveu a dama pro centro." },
    ],
  },
  {
    term: "query",
    theme: "programacao",
    translation: "consulta / consultar",
    example: "The server parses complex queries.",
    exampleTranslation: "O servidor interpreta consultas complexas.",
    conjugation: { base: "query", past: "queried", participle: "queried", irregular: false },
    more: [
      { label: "Plural", text: "queries (y → ies)." },
      { label: "Verbo", text: "query = consultar.", example: "Query the database for active users.", exampleTranslation: "Consulte o banco de dados pelos usuários ativos." },
    ],
  },
  {
    term: "question",
    theme: "estudo",
    translation: "pergunta; questão",
    example: "An open-ended question.",
    exampleTranslation: "Uma pergunta aberta.",
    conjugation: { base: "question", past: "questioned", participle: "questioned", irregular: false },
    more: [
      { label: "Verbo", text: "question = questionar, pôr em dúvida.", example: "Nobody questioned his decision.", exampleTranslation: "Ninguém questionou a decisão dele." },
      { label: "Expressão", text: "open-ended question = pergunta aberta; closed question = pergunta fechada.", example: "Is this a closed question, or can I explain?", exampleTranslation: "Essa é uma pergunta fechada, ou posso explicar?" },
    ],
  },
  {
    term: "quick",
    theme: "descricao",
    translation: "rápido",
    example: "That was quick!",
    exampleTranslation: "Que rápido!",
    more: [
      { label: "Advérbio", text: "quickly = rapidamente.", example: "Come here quickly!", exampleTranslation: "Vem aqui rápido!" },
      { label: "Expressão", text: "a quick question = uma perguntinha rápida.", example: "Can I ask you a quick question?", exampleTranslation: "Posso te fazer uma perguntinha rápida?" },
      { label: "Expressão", text: "quick as a bullet = rápido como uma bala.", example: "She finished the race quick as a bullet.", exampleTranslation: "Ela terminou a corrida rápida como uma bala." },
    ],
  },
  {
    term: "quite",
    theme: "quantidade",
    translation: "bastante, bem",
    example: "The book is quite good.",
    exampleTranslation: "O livro é bem bom.",
    more: [
      { label: "Exemplo", example: "It happens quite often.", exampleTranslation: "Isso acontece com bastante frequência." },
    ],
  },
];
