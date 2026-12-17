import { VocabEntry } from "@/lib/types/topic";

export const entries: VocabEntry[] = [
  {
    term: "daft",
    translation: "bobo, tonto",
    british: true,
    example: "Don’t be daft!",
    exampleTranslation: "Não seja tonto!",
    more: [
      { label: "Expressão", text: "a daft idea = uma ideia boba.", example: "Quitting your job now is a daft idea.", exampleTranslation: "Largar seu emprego agora é uma ideia boba." },
      { label: "Observação", text: "É um xingamento leve, muitas vezes até carinhoso, tipo “deixa de ser bobo”." },
    ],
  },
  {
    term: "damn",
    translation: "droga!, maldito / amaldiçoar",
    example: "Damn, I forgot my keys.",
    exampleTranslation: "Droga, esqueci minhas chaves.",
    conjugation: { base: "damn", past: "damned", participle: "damned", irregular: false },
    more: [
      { label: "Adjetivo", text: "damned = maldito, condenado.", example: "This damned door won’t open!", exampleTranslation: "Essa maldita porta não abre!" },
      { label: "Expressão", text: "Damn it! / Dammit! = Droga!", example: "Damn it! The build failed again.", exampleTranslation: "Droga! A build falhou de novo." },
      { label: "Expressão", text: "damn right = pode apostar, com certeza.", example: "Damn right, I'm not doing that again.", exampleTranslation: "Pode apostar que eu não vou fazer isso de novo." },
      { label: "Expressão", text: "I don't give a damn = não tô nem aí.", example: "He can say what he wants, I don't give a damn.", exampleTranslation: "Ele pode falar o que quiser, não tô nem aí." },
      { label: "Substantivo", text: "the damned = os condenados.", example: "The story is about the souls of the damned.", exampleTranslation: "A história é sobre as almas dos condenados." },
    ],
  },
  {
    term: "danger",
    translation: "perigo",
    example: "Check! Your king is in danger.",
    exampleTranslation: "Xeque! Seu rei está em perigo.",
    more: [
      { label: "Adjetivo", text: "dangerous = perigoso.", example: "That road is dangerous at night.", exampleTranslation: "Aquela estrada é perigosa à noite." },
    ],
  },
  {
    term: "dark",
    translation: "escuro / escuridão",
    example: "We need to set up the tent before it gets dark.",
    exampleTranslation: "Precisamos montar a barraca antes de escurecer.",
    more: [
      { label: "Expressão", text: "get dark = escurecer.", example: "It gets dark early in winter.", exampleTranslation: "Escurece cedo no inverno." },
      { label: "Em tecnologia", text: "dark mode = modo escuro.", example: "I always turn on dark mode at night.", exampleTranslation: "Eu sempre ligo o modo escuro à noite." },
    ],
  },
  {
    term: "data",
    translation: "dados",
    example: "The server may crash, or worse, lose data.",
    exampleTranslation: "O servidor pode cair, ou pior, perder dados.",
    more: [
      { label: "Uso", text: "Tecnicamente é plural de datum, mas no dia a dia é tratado como incontável: the data is." },
      { label: "Exemplo", example: "The data breach exposed thousands of emails.", exampleTranslation: "O vazamento de dados expôs milhares de e-mails." },
    ],
  },
  {
    term: "database",
    translation: "banco de dados",
    example: "The database leaked thousands of passwords.",
    exampleTranslation: "O banco de dados vazou milhares de senhas.",
  },
  {
    term: "day",
    translation: "dia",
    example: "I get up at 6am every day.",
    exampleTranslation: "Eu levanto às 6 da manhã todo dia.",
    more: [
      { label: "Expressão", text: "have a nice day = tenha um bom dia.", example: "Thanks for coming, have a nice day!", exampleTranslation: "Obrigado por vir, tenha um bom dia!" },
      { label: "Expressão", text: "how's your day going? = como tá indo seu dia?", example: "Hi! How's your day going?", exampleTranslation: "Oi! Como tá sendo seu dia?" },
    ],
  },
  {
    term: "deal",
    translation: "negócio, acordo / lidar",
    example: "It's a deal!",
    exampleTranslation: "Fechado!",
    conjugation: { base: "deal", past: "dealt", participle: "dealt", irregular: true },
    more: [
      { label: "Verbo", text: "deal with = lidar com.", example: "I'll deal with it.", exampleTranslation: "Eu resolvo isso." },
      { label: "Expressão", text: "a big deal = algo importante.", example: "Passing the exam was a big deal for her.", exampleTranslation: "Passar na prova foi algo importante pra ela." },
      { label: "Expressão", text: "it's not a big deal = não é grande coisa. Geralmente usada pra acalmar alguém, dizendo que aquilo não é um problema tão grande.", example: "Don't worry about being late, it's not a big deal.", exampleTranslation: "Não se preocupa com o atraso, não é grande coisa." },
      { label: "Expressão", text: "no big deal = nada demais, sem problema.", example: "“Sorry I'm late!” “No big deal.”", exampleTranslation: "“Desculpa o atraso!” “Sem problema.”" },
    ],
  },
  {
    term: "dear",
    translation: "querido(a); caro, prezado (em cartas)",
    example: "Come here, my dear.",
    exampleTranslation: "Venha aqui, minha querida.",
    more: [
      { label: "Expressão", text: "Dear John = Prezado John (em cartas e e-mails).", example: "Dear John, thank you for your quick reply.", exampleTranslation: "Prezado John, obrigado pela resposta rápida." },
      { label: "Expressão", text: "Oh dear! = Ai, meu Deus!", example: "Oh dear! I forgot her birthday.", exampleTranslation: "Ai, meu Deus! Esqueci o aniversário dela." },
    ],
  },
  {
    term: "decision",
    translation: "decisão",
    example: "Decisions grounded in real use cases.",
    exampleTranslation: "Decisões baseadas em casos de uso reais.",
    more: [
      { label: "Expressão", text: "make a decision = tomar uma decisão.", example: "We need to make a decision today.", exampleTranslation: "A gente precisa tomar uma decisão hoje." },
      { label: "Verbo", text: "decide = decidir.", example: "I can't decide what to eat.", exampleTranslation: "Não consigo decidir o que comer." },
    ],
  },
  {
    term: "deeply",
    translation: "profundamente",
    example: "Think deeply about security.",
    exampleTranslation: "Pense profundamente sobre segurança.",
    more: [
      { label: "Adjetivo", text: "deep = fundo, profundo.", example: "The lake is very deep.", exampleTranslation: "O lago é bem fundo." },
    ],
  },
  {
    term: "delay",
    translation: "atraso, demora; atrasar",
    example: "Sorry for the delay.",
    exampleTranslation: "Desculpa a demora.",
    conjugation: { base: "delay", past: "delayed", participle: "delayed", irregular: false },
    more: [
      { label: "Verbo", text: "delay = atrasar, adiar.", example: "Our flight was delayed by two hours.", exampleTranslation: "Nosso voo atrasou duas horas." },
      { label: "Expressão", text: "without delay = sem demora.", example: "Call the doctor without delay.", exampleTranslation: "Liga pro médico sem demora." },
    ],
  },
  {
    term: "delivery",
    translation: "entrega",
    example: "The delivery should arrive tomorrow.",
    exampleTranslation: "A entrega deve chegar amanhã.",
  },
  {
    term: "denial",
    translation: "negação",
    example: "His denial didn't convince anyone.",
    exampleTranslation: "A negação dele não convenceu ninguém.",
  },
  {
    term: "dentist",
    translation: "dentista",
    example: "She was calm throughout her visit to the dentist.",
    exampleTranslation: "Ela ficou calma durante toda a consulta no dentista.",
  },
  {
    term: "departure",
    translation: "partida, saída",
    example: "Check the departure time on the board.",
    exampleTranslation: "Confere o horário de partida no painel.",
    more: [
      { label: "Expressão", text: "departures = embarque, a área e o painel dos voos que saem.", example: "Departures are on the second floor.", exampleTranslation: "O embarque fica no segundo andar." },
      { label: "Verbo", text: "depart = partir, sair.", example: "The train departs at nine.", exampleTranslation: "O trem sai às nove." },
    ],
  },
  {
    term: "despite",
    translation: "apesar de",
    example: "Despite the rain, we went out.",
    exampleTranslation: "Apesar da chuva, a gente saiu.",
    more: [
      { label: "Uso", text: "Vai sem of, seguido de substantivo ou de verbo com -ing.", example: "Despite being tired, she finished the work.", exampleTranslation: "Apesar de estar cansada, ela terminou o trabalho." },
      { label: "Parecido", text: "in spite of." },
    ],
  },
  {
    term: "developer",
    translation: "desenvolvedor",
    example: "Several developers use this API.",
    exampleTranslation: "Vários desenvolvedores usam essa API.",
    more: [
      { label: "Verbo", text: "develop = desenvolver.", example: "She wants to develop her own game.", exampleTranslation: "Ela quer desenvolver o próprio jogo." },
    ],
  },
  {
    term: "diagonal",
    translation: "diagonal",
    example: "The bishop controls the long diagonal.",
    exampleTranslation: "O bispo controla a diagonal longa.",
    more: [
      { label: "Advérbio", text: "diagonally = na diagonal.", example: "The bishop moves diagonally.", exampleTranslation: "O bispo se move na diagonal." },
    ],
  },
  {
    term: "dictionary",
    translation: "dicionário",
    example: "I'll look up the word in the dictionary.",
    exampleTranslation: "Vou pesquisar a palavra no dicionário.",
    more: [
      { label: "Em tecnologia", text: "dict, no Python, é um dicionário: pares de chave e valor.", example: "Store the settings in a dict.", exampleTranslation: "Guarda as configurações num dict." },
    ],
  },
  {
    term: "difficult",
    translation: "difícil",
    example: "I went through a really difficult time last year.",
    exampleTranslation: "Passei por um momento muito difícil no ano passado.",
    more: [
      { label: "Parecido", text: "hard, mais comum na fala." },
    ],
  },
  {
    term: "dinner",
    translation: "janta",
    example: "We're having dinner at 8pm.",
    exampleTranslation: "Vamos jantar às 8 da noite.",
  },
  {
    term: "direction",
    translation: "direção",
    example: "We're going in the wrong direction.",
    exampleTranslation: "A gente tá indo na direção errada.",
    more: [
      { label: "Expressão", text: "directions = instruções de como chegar.", example: "Can you give me directions to the station?", exampleTranslation: "Você pode me explicar como chegar na estação?" },
    ],
  },
  {
    term: "disaster",
    translation: "desastre",
    example: "The trip was a total disaster.",
    exampleTranslation: "A viagem foi um desastre total.",
  },
  {
    term: "disastrous",
    translation: "desastroso",
    example: "A weak password policy can be disastrous.",
    exampleTranslation: "Uma política de senhas fraca pode ser desastrosa.",
    more: [
      { label: "Origem", text: "Vem de disaster (desastre)." },
      { label: "Advérbio", text: "disastrously = desastrosamente.", example: "The first test went disastrously.", exampleTranslation: "O primeiro teste foi desastroso." },
      { label: "Advérbio", example: "The launch went disastrously wrong.", exampleTranslation: "O lançamento deu desastrosamente errado." },
    ],
  },
  {
    term: "discoverable",
    translation: "que dá pra descobrir, explorável",
    example: "GraphQL is natively discoverable.",
    exampleTranslation: "O GraphQL é nativamente explorável.",
  },
  {
    term: "discovery",
    translation: "descoberta",
    example: "The discovery changed everything.",
    exampleTranslation: "A descoberta mudou tudo.",
  },
  {
    term: "dish",
    translation: "prato (louça ou receita)",
    example: "Pasta is my favorite dish.",
    exampleTranslation: "Massa é meu prato favorito.",
    more: [
      { label: "Expressão", text: "wash the dishes = lavar a louça.", example: "I'll wash the dishes after dinner.", exampleTranslation: "Eu lavo a louça depois do jantar." },
    ],
  },
  {
    term: "dishwasher",
    translation: "lava-louças",
    example: "Put the plates in the dishwasher.",
    exampleTranslation: "Coloque os pratos na lava-louças.",
    more: [
      { label: "Expressão", text: "load the dishwasher = encher a lava-louças.", example: "I'll load the dishwasher after dinner.", exampleTranslation: "Eu encho a lava-louças depois do jantar." },
      { label: "Outro sentido", text: "quem lava louça (num restaurante).", example: "He works as a dishwasher at a restaurant.", exampleTranslation: "Ele trabalha como lavador de pratos num restaurante." },
    ],
  },
  {
    term: "disrespectful",
    translation: "desrespeitoso",
    example: "His tone was disrespectful.",
    exampleTranslation: "O tom dele foi desrespeitoso.",
    more: [
      { label: "Origem", text: "Sufixo -ful = cheio de. Ex.: respectful, helpful." },
    ],
  },
  {
    term: "dizzy",
    translation: "tonto",
    example: "I feel dizzy.",
    exampleTranslation: "Tô tonto.",
    more: [
      { label: "Adjetivo", text: "dizzying = vertiginoso, de deixar tonto.", example: "the dizzying speed of the changes", exampleTranslation: "a velocidade vertiginosa das mudanças" },
    ],
  },
  {
    term: "dog",
    translation: "cachorro",
    example: "Can you look after my dog this weekend?",
    exampleTranslation: "Você pode cuidar do meu cachorro nesse fim de semana?",
    more: [
      { label: "Exemplo", example: "I'm dog tired after moving all that furniture.", exampleTranslation: "Tô morto de cansado depois de mover todos aqueles móveis." },
    ],
  },
  {
    term: "door",
    translation: "porta",
    example: "Come in, the door is open.",
    exampleTranslation: "Entra, a porta tá aberta.",
  },
  {
    term: "dose",
    translation: "dose",
    example: "Don't take more than the recommended dose.",
    exampleTranslation: "Não tome mais que a dose recomendada.",
  },
  {
    term: "down",
    translation: "para baixo, embaixo",
    example: "Sit down, dinner is ready.",
    exampleTranslation: "Senta, o jantar tá pronto.",
    more: [
      { label: "Uso", text: "Aparece em muitos phrasal verbs: calm down, slow down, break down, shut down, boil down to." },
      { label: "Expressão", text: "down = fora do ar (sistema).", example: "The server is down.", exampleTranslation: "O servidor está fora do ar." },
      { label: "Expressão", text: "I'm down = tô dentro, topo.", example: "Pizza tonight? I'm down.", exampleTranslation: "Pizza hoje? Tô dentro." },
      { label: "Expressão", text: "feel down = ficar pra baixo, triste.", example: "I'm feeling down today.", exampleTranslation: "Tô meio pra baixo hoje." },
    ],
  },
  {
    term: "drama",
    translation: "drama",
    example: "juicy family drama",
    exampleTranslation: "drama de família suculento",
  },
  {
    term: "dream",
    translation: "sonho / sonhar",
    example: "Don't give up on your dreams.",
    exampleTranslation: "Não desista dos seus sonhos.",
    conjugation: { base: "dream", past: "dreamed / dreamt", participle: "dreamed / dreamt", irregular: false },
    more: [
      { label: "Verbo", text: "dream = sonhar.", example: "I dreamed about you.", exampleTranslation: "Sonhei com você." },
      { label: "Expressão", text: "chase your dreams = correr atrás dos seus sonhos.", example: "It's never too late to chase your dreams.", exampleTranslation: "Nunca é tarde demais pra correr atrás dos seus sonhos." },
    ],
  },
  {
    term: "drug",
    translation: "remédio, medicamento; droga",
    example: "This drug can make you sleepy.",
    exampleTranslation: "Esse remédio pode dar sono.",
    more: [
      { label: "Uso", text: "Em contexto médico, drug é só medicamento; fora dele, costuma ser droga ilegal." },
      { label: "Expressão", text: "drugstore = farmácia (EUA).", example: "I'll stop by the drugstore on my way home.", exampleTranslation: "Vou passar na farmácia no caminho de casa." },
    ],
  },
  {
    term: "drunken",
    translation: "bêbado",
    example: "A drunken man shouted.",
    exampleTranslation: "Um homem bêbado gritou.",
    more: [
      { label: "Uso", text: "drunken vem antes do substantivo (a drunken man). Depois do verbo, usa drunk (He is drunk)." },
    ],
  },
  {
    term: "dude",
    translation: "cara, mano",
    example: "Dude, you won't believe this!",
    exampleTranslation: "Cara, você não vai acreditar!",
    more: [
      { label: "Exemplo", example: "Dude, that's awesome!", exampleTranslation: "Cara, isso é demais!" },
      { label: "Uso", text: "Informal, americano. Parecidos: bro, man." },
    ],
  },
  {
    term: "due",
    translation: "devido; com prazo, que vence",
    example: "The report is due on Friday.",
    exampleTranslation: "O relatório vence na sexta.",
    more: [
      { label: "Expressão", text: "due to = devido a.", example: "The error happened due to a missing scope.", exampleTranslation: "O erro aconteceu devido a um scope faltando." },
    ],
  },
  {
    term: "dumb",
    translation: "burro, bobo",
    example: "That was a dumb mistake.",
    exampleTranslation: "Aquele foi um erro burro.",
  },
  {
    term: "duty",
    translation: "dever, função, obrigação",
    example: "Cleaning the kitchen is one of my duties.",
    exampleTranslation: "Limpar a cozinha é um dos meus deveres.",
    more: [
      { label: "Expressão", text: "on duty = de plantão, em serviço.", example: "Which doctor is on duty tonight?", exampleTranslation: "Qual médico tá de plantão hoje à noite?" },
      { label: "Plural", text: "duties." },
    ],
  },
];
