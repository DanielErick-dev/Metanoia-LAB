import { VocabEntry } from "@/lib/types/topic";

export const entries: VocabEntry[] = [
  {
    term: "wait",
    translation: "esperar",
    example: "Wait here, I'll be right back.",
    exampleTranslation: "Espera aqui, já volto.",
    conjugation: { base: "wait", past: "waited", participle: "waited", irregular: false },
    more: [
      { label: "Expressão", text: "wait for = esperar alguém ou algo.", example: "We're waiting for the bus.", exampleTranslation: "A gente tá esperando o ônibus." },
      { label: "Expressão", text: "can't wait = não ver a hora.", example: "I can't wait to see you!", exampleTranslation: "Não vejo a hora de te ver!" },
      { label: "Expressão", text: "waiting room = sala de espera.", example: "Please sit in the waiting room.", exampleTranslation: "Por favor, sente na sala de espera." },
    ],
  },
  {
    term: "wake",
    translation: "acordar",
    example: "Don't wake the baby.",
    exampleTranslation: "Não acorda o bebê.",
    conjugation: { base: "wake", past: "woke", participle: "woken", irregular: true },
    more: [
      { label: "Phrasal verb", text: "wake up = acordar.", example: "Wake up, it's already 8 o'clock!", exampleTranslation: "Acorda, já são 8 horas!" },
    ],
  },
  {
    term: "walk",
    translation: "andar, caminhar / caminhada",
    example: "She walks so fast that I can't keep up.",
    exampleTranslation: "Ela anda tão rápido que eu não consigo acompanhar.",
    conjugation: { base: "walk", past: "walked", participle: "walked", irregular: false },
    more: [
      { label: "Expressão", text: "go for a walk = dar uma caminhada.", example: "Let's go for a walk after lunch.", exampleTranslation: "Bora dar uma caminhada depois do almoço." },
      { label: "Phrasal verb", text: "walk into = entrar (num lugar).", example: "He walked into the room.", exampleTranslation: "Ele entrou na sala." },
    ],
  },
  {
    term: "wash",
    translation: "lavar",
    example: "Wash the dishes.",
    exampleTranslation: "Lave a louça.",
    conjugation: { base: "wash", past: "washed", participle: "washed", irregular: false },
  },
  {
    term: "watch",
    translation: "assistir; observar, vigiar / relógio de pulso",
    example: "We watched a movie last night.",
    exampleTranslation: "A gente assistiu um filme ontem à noite.",
    conjugation: { base: "watch", past: "watched", participle: "watched", irregular: false },
    more: [
      { label: "Phrasal verb", text: "watch out = cuidado!", example: "Watch out! There's a car coming.", exampleTranslation: "Cuidado! Tem um carro vindo." },
      { label: "Substantivo", text: "watch = relógio de pulso.", example: "My watch stopped working.", exampleTranslation: "Meu relógio parou de funcionar." },
    ],
  },
  {
    term: "wear",
    translation: "vestir, usar (roupa)",
    example: "She was wearing a blue dress.",
    exampleTranslation: "Ela estava usando um vestido azul.",
    conjugation: { base: "wear", past: "wore", participle: "worn", irregular: true },
    more: [
      { label: "Diferença", text: "wear é estar vestindo; put on é o ato de vestir." },
    ],
  },
  {
    term: "weigh",
    translation: "pesar",
    example: "They weighed my suitcase at check-in.",
    exampleTranslation: "Pesaram minha mala no check-in.",
    conjugation: { base: "weigh", past: "weighed", participle: "weighed", irregular: false },
    more: [
      { label: "Expressão", text: "How much does it weigh? = Quanto pesa?", example: "How much does your bag weigh?", exampleTranslation: "Quanto pesa sua mala?" },
      { label: "Substantivo", text: "weight = peso.", example: "There's a weight limit of 23 kilos.", exampleTranslation: "Tem um limite de peso de 23 quilos." },
    ],
  },
  {
    term: "welcome",
    translation: "dar as boas-vindas, receber",
    example: "The minister welcomed everyone.",
    exampleTranslation: "O ministro deu as boas-vindas a todos.",
    conjugation: { base: "welcome", past: "welcomed", participle: "welcomed", irregular: false },
    more: [
      { label: "Expressão", text: "you’re welcome = de nada.", example: "Thanks for the help! You’re welcome.", exampleTranslation: "Valeu pela ajuda! De nada." },
    ],
  },
  {
    term: "will",
    translation: "vai (futuro)",
    example: "Cheer up! Things will get better.",
    exampleTranslation: "Anime-se! As coisas vão melhorar.",
    more: [
      { label: "Uso", text: "will + verbo forma o futuro. Contração: I'll, you'll; negativa: won't." },
      { label: "Expressão", text: "will you? = pode ser? (no fim de um pedido).", example: "Stop talking, will you?", exampleTranslation: "Para de falar, pode ser?" },
      { label: "Substantivo", text: "will = vontade; testamento.", example: "She has a strong will.", exampleTranslation: "Ela tem uma vontade forte." },
    ],
  },
  {
    term: "win",
    translation: "ganhar, vencer",
    example: "She won the game.",
    exampleTranslation: "Ela ganhou a partida.",
    conjugation: { base: "win", past: "won", participle: "won", irregular: true },
    more: [
      { label: "Substantivo", text: "win = vitória.", example: "That was a big win.", exampleTranslation: "Foi uma grande vitória." },
      { label: "Oposto", text: "lose = perder." },
    ],
  },
  {
    term: "wish",
    translation: "desejar",
    example: "I wish I could fly.",
    exampleTranslation: "Eu queria poder voar.",
    conjugation: { base: "wish", past: "wished", participle: "wished", irregular: false },
    more: [
      { label: "Exemplo", example: "Make a wish!", exampleTranslation: "Faça um pedido!" },
      { label: "Uso", text: "wish + passado expressa desejo irreal, como na estrutura do if only.", example: "I wish I had more time.", exampleTranslation: "Queria ter mais tempo (mas não tenho)." },
      { label: "Uso", text: "Com o verbo be, usa-se were pra todas as pessoas.", example: "I wish I were there.", exampleTranslation: "Queria estar lá." },
      { label: "Uso", text: "wish + had + particípio = arrependimento sobre o passado.", example: "I wish I had studied more.", exampleTranslation: "Queria ter estudado mais." },
      { label: "Uso", text: "wish + would = vontade de que alguém mude o que faz.", example: "I wish you would answer my messages.", exampleTranslation: "Queria que você respondesse minhas mensagens." },
    ],
  },
  {
    term: "work",
    translation: "trabalhar; funcionar / trabalho",
    example: "I can't figure out how this works.",
    exampleTranslation: "Não consigo entender como isso funciona.",
    conjugation: { base: "work", past: "worked", participle: "worked", irregular: false },
    more: [
      { label: "Substantivo", text: "work = trabalho.", example: "Carry on with your work, I'll be back later.", exampleTranslation: "Continua o seu trabalho, eu volto depois." },
      { label: "Phrasal verb", text: "work out = malhar; dar certo.", example: "I work out every morning.", exampleTranslation: "Eu malho toda manhã." },
      { label: "Substantivo", text: "workout = treino.", example: "I do a quick workout every morning.", exampleTranslation: "Faço um treino rápido toda manhã." },
    ],
  },
  {
    term: "worry",
    translation: "preocupar-se / preocupação",
    example: "Don't worry about being late, it's not a big deal.",
    exampleTranslation: "Não se preocupa com o atraso, não é nada demais.",
    conjugation: { base: "worry", past: "worried", participle: "worried", irregular: false },
    more: [
      { label: "Exemplo", example: "Don't worry, that's ok.", exampleTranslation: "Não se preocupa, tá tudo bem." },
      { label: "Adjetivo", text: "worried = preocupado.", example: "You look worried. What's wrong?", exampleTranslation: "Você parece preocupado. O que houve?" },
    ],
  },
  {
    term: "would",
    translation: "condicional (-ria)",
    example: "If I were you, I would apologize.",
    exampleTranslation: "Se eu fosse você, eu pediria desculpas.",
    more: [
      { label: "Exemplo", example: "If only I had studied, I would have passed the exam.", exampleTranslation: "Se ao menos eu tivesse estudado, teria passado na prova." },
      { label: "Expressão", text: "would like = gostaria; would rather = preferiria.", example: "I would like a coffee, but I would rather have tea.", exampleTranslation: "Eu gostaria de um café, mas preferiria um chá." },
      { label: "Forma", text: "Contração: I'd, you'd; negativa: wouldn't." },
    ],
  },
  {
    term: "wrap",
    translation: "embrulhar, envolver",
    example: "I need to wrap this gift.",
    exampleTranslation: "Preciso embrulhar esse presente.",
    conjugation: { base: "wrap", past: "wrapped", participle: "wrapped", irregular: false },
    more: [
      { label: "Phrasal verb", text: "wrap up = encerrar, finalizar.", example: "We wrapped up the meeting at noon.", exampleTranslation: "A gente encerrou a reunião ao meio-dia." },
      { label: "Expressão", text: "wrap it up = encerra aí.", example: "Let's wrap it up, we're out of time.", exampleTranslation: "Vamos encerrar, acabou o tempo." },
    ],
  },
  {
    term: "write",
    translation: "escrever",
    example: "I'm writing in my notebook.",
    exampleTranslation: "Tô escrevendo no meu caderno.",
    conjugation: { base: "write", past: "wrote", participle: "written", irregular: true },
    more: [
      { label: "Phrasal verb", text: "write down = anotar.", example: "Write down my number.", exampleTranslation: "Anota meu número." },
    ],
  },
];
