import { VocabEntry } from "@/lib/types/topic";

export const entries: VocabEntry[] = [
  {
    term: "umbrella",
    theme: "casa",
    translation: "guarda-chuva",
    example: "Bugger! I forgot my umbrella.",
    exampleTranslation: "Droga! Esqueci meu guarda-chuva.",
  },
  {
    term: "unable",
    theme: "descricao",
    translation: "incapaz, sem conseguir fazer algo",
    example: "I was unable to attend the meeting.",
    exampleTranslation: "Eu não consegui comparecer à reunião.",
    more: [
      { label: "Oposto", text: "able (capaz)." },
    ],
  },
  {
    term: "unambiguous",
    theme: "descricao",
    translation: "sem ambiguidade, claro, inequívoco",
    example: "Meaningful errors are unambiguous.",
    exampleTranslation: "Erros úteis são inequívocos.",
    more: [
      { label: "Formação", text: "un- + ambiguous." },
    ],
  },
  {
    term: "unbelievable",
    theme: "descricao",
    translation: "inacreditável",
    example: "The view from up here is unbelievable.",
    exampleTranslation: "A vista daqui de cima é inacreditável.",
  },
  {
    term: "understandable",
    theme: "sentimentos",
    translation: "compreensível",
    example: "The error message should be understandable.",
    exampleTranslation: "A mensagem de erro deve ser compreensível.",
    more: [
      { label: "Formação", text: "understand + -able." },
    ],
  },
  {
    term: "unfortunately",
    theme: "conectores",
    translation: "infelizmente",
    example: "Unfortunately, the server is down.",
    exampleTranslation: "Infelizmente, o servidor está fora do ar.",
    more: [
      { label: "Oposto", text: "fortunately, thankfully = felizmente." },
    ],
  },
  {
    term: "unless",
    theme: "conectores",
    translation: "a menos que",
    example: "Unless you have experts, don’t invent your own system.",
    exampleTranslation: "A menos que você tenha especialistas, não invente seu próprio sistema.",
    more: [
      { label: "Uso", text: "unless já tem sentido negativo: nunca unless not." },
    ],
  },
  {
    term: "unlike",
    theme: "conectores",
    translation: "diferente de",
    example: "Unlike REST, GraphQL has one endpoint.",
    exampleTranslation: "Diferente do REST, o GraphQL tem um único endpoint.",
  },
  {
    term: "unwilling",
    theme: "sentimentos",
    translation: "relutante, sem vontade de fazer algo",
    example: "He was unwilling to help.",
    exampleTranslation: "Ele estava relutante em ajudar (ele não queria ajudar).",
    more: [
      { label: "Oposto", text: "willing (disposto)." },
    ],
  },
  {
    term: "up",
    theme: "posicao",
    translation: "para cima, em cima",
    example: "Everyone, please stand up.",
    exampleTranslation: "Todos, por favor, levantem-se.",
    more: [
      { label: "Expressão", text: "hey, what's up = e aí, que que tá pegando? A resposta costuma ser not much ou nothing much (nada demais).", example: "Hey, what's up?", exampleTranslation: "E aí, beleza?" },
      { label: "Expressão", text: "be up to = estar fazendo, estar aprontando.", example: "What are you up to right now?", exampleTranslation: "O que você tá fazendo agora?" },
      { label: "Exemplo", example: "Hey! What have you been up to lately?", exampleTranslation: "Ei! O que você andou fazendo ultimamente?" },
      { label: "Uso", text: "Aparece em muitos phrasal verbs: get up, wake up, grow up, give up, set up, hurry up." },
    ],
  },
  {
    term: "upon",
    theme: "conectores",
    translation: "ao, assim que",
    example: "Upon receiving the request, the server responds.",
    exampleTranslation: "Ao receber a requisição, o servidor responde.",
    more: [
      { label: "Uso", text: "Formal. upon + substantivo/-ing descreve algo que acontece logo em seguida. É a versão formal de on e when." },
      { label: "Expressão", text: "once upon a time = era uma vez.", example: "Once upon a time, there was a poor farmer.", exampleTranslation: "Era uma vez um fazendeiro pobre." },
    ],
  },
  {
    term: "useful",
    theme: "descricao",
    translation: "útil",
    example: "It’s useful to return more metadata in the response.",
    exampleTranslation: "É útil devolver mais metadados na resposta.",
    more: [
      { label: "Exemplo", example: "This tool is really useful.", exampleTranslation: "Essa ferramenta é muito útil." },
      { label: "Uso", text: "it’s useful to + verbo é uma estrutura comum em texto técnico." },
      { label: "Expressão", text: "useful for + substantivo ou -ing = útil para.", example: "Logs are useful for debugging.", exampleTranslation: "Logs são úteis para depurar." },
      { label: "Oposto", text: "useless = inútil." },
      { label: "Substantivo", text: "use = uso.", example: "What's the use of this button?", exampleTranslation: "Pra que serve esse botão?" },
    ],
  },
  {
    term: "user",
    theme: "programacao",
    translation: "usuário",
    example: "Targeted ads reach specific users.",
    exampleTranslation: "Anúncios segmentados atingem usuários específicos.",
  },
];
