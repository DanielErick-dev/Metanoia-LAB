import { VocabEntry } from "@/lib/types/topic";

export const entries: VocabEntry[] = [
  {
    term: "name",
    translation: "nome / nomear",
    example: "A misleading name confuses users.",
    exampleTranslation: "Um nome enganoso confunde os usuários.",
    conjugation: { base: "name", past: "named", participle: "named", irregular: false },
  },
  {
    term: "narrow",
    translation: "estreito / estreitar, afunilar",
    example: "The door is narrow.",
    exampleTranslation: "A porta é estreita.",
    conjugation: { base: "narrow", past: "narrowed", participle: "narrowed", irregular: false },
    more: [
      { label: "Verbo", text: "narrow = estreitar, afunilar.", example: "Use filters to narrow your search.", exampleTranslation: "Usa filtros pra afunilar sua busca." },
      { label: "Phrasal verb", text: "narrow down = reduzir as opções, afunilar.", example: "Narrowing down the audience helps you focus.", exampleTranslation: "Afunilar o público te ajuda a focar." },
      { label: "Oposto", text: "broad = amplo." },
    ],
  },
  {
    term: "nearly",
    translation: "quase",
    example: "I nearly forgot my keys.",
    exampleTranslation: "Eu quase esqueci minhas chaves.",
  },
  {
    term: "neighbor",
    translation: "vizinho",
    example: "Our neighbors are really noisy.",
    exampleTranslation: "Nossos vizinhos são muito barulhentos.",
    more: [
      { label: "Expressão", text: "next-door neighbor = vizinho de porta, do lado.", example: "My next-door neighbor has three dogs.", exampleTranslation: "Meu vizinho do lado tem três cachorros." },
      { label: "Substantivo", text: "neighborhood = vizinhança, bairro.", example: "I grew up in a quiet neighborhood.", exampleTranslation: "Eu cresci num bairro tranquilo." },
      { label: "Variação", british: true, text: "neighbour, neighbourhood.", example: "She's a lovely neighbour.", exampleTranslation: "Ela é uma vizinha muito querida." },
    ],
  },
  {
    term: "nerve",
    translation: "nervo",
    example: "The dentist hit a nerve.",
    exampleTranslation: "O dentista atingiu um nervo.",
    more: [
      { label: "Expressão", text: "raw nerve = ponto sensível, ferida aberta (literal: nervo exposto).", example: "You hit a raw nerve.", exampleTranslation: "Você tocou num ponto sensível." },
      { label: "Uso", text: "hit a raw nerve ou touch a raw nerve." },
    ],
  },
  {
    term: "nervous",
    translation: "nervoso, ansioso",
    example: "I know what it's like to be nervous.",
    exampleTranslation: "Eu sei como é ficar nervoso.",
  },
  {
    term: "never",
    translation: "nunca",
    example: "What is this? I've never seen it before.",
    exampleTranslation: "O que é isso? Nunca vi antes.",
    more: [
      { label: "Expressão", text: "never mind = deixa pra lá.", example: "Never mind, I found it.", exampleTranslation: "Deixa pra lá, achei." },
    ],
  },
  {
    term: "new",
    translation: "novo",
    example: "Check out this new restaurant.",
    exampleTranslation: "Dá uma olhada nesse restaurante novo.",
    more: [
      { label: "Exemplo", example: "Speaking of Python, did you see the new version?", exampleTranslation: "Por falar em Python, você viu a nova versão?" },
    ],
  },
  {
    term: "next",
    translation: "próximo; ao lado",
    example: "See you next week.",
    exampleTranslation: "Até semana que vem.",
    more: [
      { label: "Expressão", text: "next to = ao lado de; comparado a.", example: "Next to the production bug, this is small potatoes.", exampleTranslation: "Perto do bug em produção, isso é fichinha." },
      { label: "Exemplo", example: "Next time, I'll bring snacks.", exampleTranslation: "Da próxima vez, eu levo lanche." },
    ],
  },
  {
    term: "nice",
    translation: "legal, agradável; gentil",
    example: "Thanks for coming in, have a nice day!",
    exampleTranslation: "Obrigado por vir, tenha um bom dia!",
    more: [
      { label: "Expressão", text: "nice of you = que gentil da sua parte, que legal da sua parte.", example: "You brought coffee for everyone? That's nice of you.", exampleTranslation: "Você trouxe café pra todo mundo? Que gentileza." },
      { label: "Advérbio", text: "nicely = bem, de forma agradável.", example: "The new design works nicely on mobile.", exampleTranslation: "O design novo funciona bem no celular." },
      { label: "Advérbio", example: "It doesn't fit into REST nicely.", exampleTranslation: "Isso não se encaixa bem no REST." },
    ],
  },
  {
    term: "night",
    translation: "noite",
    example: "I'm exhausted, I barely slept last night.",
    exampleTranslation: "Tô exausto, mal dormi ontem à noite.",
    more: [
      { label: "Expressão", text: "last night = ontem à noite.", example: "What did you do last night?", exampleTranslation: "O que você fez ontem à noite?" },
      { label: "Expressão", text: "good night = boa noite (despedida).", example: "Good night, see you tomorrow.", exampleTranslation: "Boa noite, até amanhã." },
    ],
  },
  {
    term: "nobody",
    translation: "ninguém",
    example: "Thankfully, nobody was hurt.",
    exampleTranslation: "Felizmente, ninguém se machucou.",
  },
  {
    term: "noise",
    translation: "ruído ou barulho",
    example: "I can't sleep with all this noise.",
    exampleTranslation: "Não consigo dormir com todo esse barulho.",
  },
  {
    term: "noisy",
    translation: "barulhento",
    example: "Our neighbors are really noisy.",
    exampleTranslation: "Nossos vizinhos são muito barulhentos.",
  },
  {
    term: "none",
    translation: "nenhum",
    example: "Back off! This is none of your business.",
    exampleTranslation: "Se afasta! Isso não é da sua conta.",
    more: [
      { label: "Exemplo", example: "How much do you earn? None of your business.", exampleTranslation: "Quanto você ganha? Não é da sua conta." },
    ],
  },
  {
    term: "noon",
    translation: "meio-dia",
    example: "The ceremony begins at noon.",
    exampleTranslation: "A cerimônia começa ao meio-dia.",
  },
  {
    term: "note",
    translation: "nota, anotação / anotar",
    example: "Check the release notes.",
    exampleTranslation: "Confira as notas da versão.",
    conjugation: { base: "note", past: "noted", participle: "noted", irregular: false },
    more: [
      { label: "Exemplo", example: "Stick the note on the fridge.", exampleTranslation: "Cola o bilhete na geladeira." },
    ],
  },
  {
    term: "notebook",
    translation: "caderno",
    example: "I'm writing in my notebook.",
    exampleTranslation: "Tô escrevendo no meu caderno.",
    more: [
      { label: "Observação", text: "Em inglês, notebook é caderno; o computador portátil é laptop." },
    ],
  },
  {
    term: "nothing",
    translation: "nada",
    example: "There is nothing in the box.",
    exampleTranslation: "Não tem nada na caixa.",
    more: [
      { label: "Expressão", text: "nothing but = nada além de, somente.", example: "He wants nothing but the truth.", exampleTranslation: "Ele quer nada além da verdade." },
    ],
  },
  {
    term: "notion",
    translation: "noção, ideia",
    example: "A good API expands the notion of what's possible.",
    exampleTranslation: "Uma boa API amplia a noção do que é possível.",
    more: [
      { label: "Expressão", text: "have no notion of = não ter noção de.", example: "I have no notion of how it works.", exampleTranslation: "Não tenho noção de como isso funciona." },
    ],
  },
  {
    term: "novel",
    translation: "romance (livro)",
    example: "She's reading a novel by Jane Austen.",
    exampleTranslation: "Ela tá lendo um romance da Jane Austen.",
    more: [
      { label: "Diferença", text: "Não é novela. Novela de TV é soap opera.", example: "My grandma watches a soap opera every night.", exampleTranslation: "Minha avó assiste novela toda noite." },
      { label: "Adjetivo", text: "novel = novo, inovador, original.", example: "They came up with a novel solution.", exampleTranslation: "Eles chegaram numa solução inovadora." },
      { label: "Substantivo", text: "novelist = romancista, escritor de romances.", example: "Jane Austen is a famous novelist.", exampleTranslation: "Jane Austen é uma romancista famosa." },
    ],
  },
  {
    term: "now",
    translation: "agora",
    example: "I'm heading out now, see you later!",
    exampleTranslation: "Tô saindo agora, até mais!",
    more: [
      { label: "Expressão", text: "right now = agora mesmo.", example: "I need your help right now.", exampleTranslation: "Preciso da sua ajuda agora mesmo." },
      { label: "Expressão", text: "now that = agora que.", example: "Now that you're here, we can start.", exampleTranslation: "Agora que você está aqui, podemos começar." },
    ],
  },
  {
    term: "nowhere",
    translation: "em lugar nenhum",
    example: "The file is nowhere to be found.",
    exampleTranslation: "O arquivo não está em lugar nenhum.",
  },
  {
    term: "numb",
    translation: "dormente, entorpecido",
    example: "My hand went numb.",
    exampleTranslation: "Minha mão ficou dormente.",
    more: [
      { label: "Outro sentido", text: "feel numb = sentir-se vazio, sem reação (emocional).", example: "After the news, I just felt numb.", exampleTranslation: "Depois da notícia, eu só me senti vazio." },
      { label: "Observação", text: "O b final é mudo." },
    ],
  },
];
