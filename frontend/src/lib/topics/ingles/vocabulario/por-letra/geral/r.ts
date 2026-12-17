import { VocabEntry } from "@/lib/types/topic";

export const entries: VocabEntry[] = [
  {
    term: "race",
    translation: "corrida; raça",
    example: "She finished the race quick as a bullet.",
    exampleTranslation: "Ela terminou a corrida rápida como uma bala.",
    more: [
      { label: "Em tecnologia", text: "race condition = condição de corrida, quando dois processos disputam o mesmo recurso.", example: "Two threads writing the same file can cause a race condition.", exampleTranslation: "Duas threads escrevendo no mesmo arquivo podem causar uma condição de corrida." },
    ],
  },
  {
    term: "rain",
    translation: "chuva / chover",
    example: "The rain stopped an hour ago.",
    exampleTranslation: "A chuva parou faz uma hora.",
    conjugation: { base: "rain", past: "rained", participle: "rained", irregular: false },
    more: [
      { label: "Substantivo", text: "rain = chuva.", example: "We went out in spite of the rain.", exampleTranslation: "A gente saiu apesar da chuva." },
      { label: "Adjetivo", text: "rainy = chuvoso.", example: "I love staying home on rainy days.", exampleTranslation: "Adoro ficar em casa em dias chuvosos." },
      { label: "Exemplo", example: "Take an umbrella, it looks like it's gonna rain.", exampleTranslation: "Leva um guarda-chuva, parece que vai chover." },
    ],
  },
  {
    term: "rambunctious",
    translation: "agitado, bagunceiro, cheio de energia",
    example: "The rambunctious kids ran around the yard.",
    exampleTranslation: "As crianças agitadas corriam pelo quintal.",
  },
  {
    term: "rank",
    translation: "posição, patente, fileira / classificar",
    example: "Join our ranks!",
    exampleTranslation: "Junte-se às nossas fileiras!",
    conjugation: { base: "rank", past: "ranked", participle: "ranked", irregular: false },
    more: [
      { label: "Expressão", text: "rise through the ranks = subir de cargo.", example: "She rose through the ranks quickly.", exampleTranslation: "Ela subiu de cargo rapidinho." },
      { label: "Verbo", text: "rank = classificar.", example: "The app ranks first in downloads.", exampleTranslation: "O app está em primeiro lugar em downloads." },
      { label: "No xadrez", text: "rank = fileira, linha do tabuleiro (de 1 até 8).", example: "The pawn reached the eighth rank.", exampleTranslation: "O peão chegou na oitava fileira." },
    ],
  },
  {
    term: "rapid",
    translation: "rápido / rapid (partida de 10 a 15 minutos)",
    example: "I play rapid on weekends.",
    exampleTranslation: "Eu jogo rapid nos fins de semana.",
    more: [
      { label: "Adjetivo", text: "rapid = rápido, veloz.", example: "The city had rapid growth.", exampleTranslation: "A cidade teve um crescimento rápido." },
    ],
  },
  {
    term: "rash",
    translation: "precipitado (adjetivo); assadura, erupção na pele (substantivo)",
    example: "You are so rash.",
    exampleTranslation: "Você é muito precipitado.",
    more: [
      { label: "Uso", text: "so much acompanha verbo (I like it so much = eu gosto muito disso); com adjetivo usa-se so ou very." },
    ],
  },
  {
    term: "rate",
    translation: "taxa, ritmo ou velocidade (depende do contexto)",
    example: "The rate of change in this industry is high.",
    exampleTranslation: "O ritmo de mudança nessa indústria é alto.",
    more: [
      { label: "Expressão", text: "interest rate = taxa de juros.", example: "The bank raised its interest rate again.", exampleTranslation: "O banco aumentou a taxa de juros de novo." },
      { label: "Expressão", text: "heart rate = frequência cardíaca.", example: "My heart rate goes up when I run.", exampleTranslation: "Minha frequência cardíaca sobe quando eu corro." },
      { label: "Expressão", text: "conversion rate = taxa de conversão: a porcentagem de pessoas que fazem a ação desejada (instalar, comprar, cadastrar).", example: "Our signup conversion rate is 5%.", exampleTranslation: "Nossa taxa de conversão de cadastro é de 5%." },
      { label: "Expressão", text: "rate limit = limite de requisições.", example: "The API has a rate limit of 100 requests per minute.", exampleTranslation: "A API tem um limite de 100 requisições por minuto." },
    ],
  },
  {
    term: "rather",
    translation: "bem, um tanto (intensificador)",
    example: "It's rather cold today.",
    exampleTranslation: "Tá bem frio hoje.",
    more: [
      { label: "Uso", text: "Pra 'preferir': would rather + verbo base, sem to.", example: "I'd rather stay home.", exampleTranslation: "Eu prefiro ficar em casa." },
      { label: "Expressão", text: "rather than = em vez de.", example: "Let's talk in person rather than by email.", exampleTranslation: "Vamos conversar pessoalmente em vez de por email." },
    ],
  },
  {
    term: "rating",
    translation: "pontuação (rating); avaliação",
    example: "My rating is around 800.",
    exampleTranslation: "Meu rating está em torno de 800.",
    more: [
      { label: "Expressão", text: "rated game = partida valendo pontos.", example: "Is this a rated game?", exampleTranslation: "Essa partida vale pontos?" },
      { label: "Outro sentido", text: "avaliação, nota.", example: "The app has a high rating.", exampleTranslation: "O app tem uma nota alta." },
    ],
  },
  {
    term: "ravishing",
    translation: "deslumbrante, de tirar o fôlego",
    example: "You look ravishing.",
    exampleTranslation: "Você está deslumbrante.",
    more: [
      { label: "Observação", text: "mais formal e antiquado que gorgeous." },
    ],
  },
  {
    term: "raw",
    translation: "cru",
    example: "Don't eat raw chicken.",
    exampleTranslation: "Não coma frango cru.",
    more: [
      { label: "Em tecnologia", text: "raw data = dados brutos.", example: "The script cleans the raw data.", exampleTranslation: "O script limpa os dados brutos." },
    ],
  },
  {
    term: "readable",
    translation: "legível",
    example: "Make the strings readable.",
    exampleTranslation: "Deixe os textos legíveis.",
    more: [
      { label: "Em tecnologia", text: "readable code = código legível.", example: "Readable code is easier to maintain.", exampleTranslation: "Código legível é mais fácil de manter." },
      { label: "Formação", text: "read + -able." },
    ],
  },
  {
    term: "ready",
    translation: "pronto",
    example: "Sit down, dinner is ready.",
    exampleTranslation: "Senta, o jantar tá pronto.",
    more: [
      { label: "Exemplo", example: "I'll be ready in a little while.", exampleTranslation: "Vou estar pronto daqui a pouquinho." },
    ],
  },
  {
    term: "real",
    translation: "real, de verdade",
    example: "That's a real shame.",
    exampleTranslation: "Que pena mesmo.",
    more: [
      { label: "Advérbio", text: "really = realmente, muito; sério?", example: "I really need a coffee right now.", exampleTranslation: "Eu tô precisando muito de um café agora." },
      { label: "Expressão", text: "for real? = sério mesmo?", example: "You're moving to Canada? For real?", exampleTranslation: "Você vai se mudar pro Canadá? Sério?" },
      { label: "Expressão", text: "for real = sério, de verdade (afirmando).", example: "For real, I'm tired.", exampleTranslation: "Sério, tô cansado." },
    ],
  },
  {
    term: "really",
    translation: "muito; realmente; sério?",
    example: "I went through a really difficult time last year.",
    exampleTranslation: "Passei por um momento muito difícil no ano passado.",
    more: [
      { label: "Expressão", text: "Really? = Sério?", example: "Really? I had no idea.", exampleTranslation: "Sério? Eu não fazia ideia." },
    ],
  },
  {
    term: "realm",
    translation: "reino",
    example: "He lives in the dark realm.",
    exampleTranslation: "Ele vive no reino sombrio.",
  },
  {
    term: "reason",
    translation: "motivo, razão / raciocinar, argumentar",
    example: "There are several reasons why this is safer.",
    exampleTranslation: "Existem vários motivos pelos quais isso é mais seguro.",
    conjugation: { base: "reason", past: "reasoned", participle: "reasoned", irregular: false },
    more: [
      { label: "Expressão", text: "for this reason = por esse motivo.", example: "For this reason, we always validate the input.", exampleTranslation: "Por esse motivo, a gente sempre valida a entrada." },
      { label: "Expressão", text: "reason for + substantivo = o motivo de algo.", example: "What’s the reason for the delay?", exampleTranslation: "Qual é o motivo do atraso?" },
      { label: "Verbo", text: "reason = raciocinar, argumentar.", example: "You can’t reason with him.", exampleTranslation: "Não dá pra argumentar com ele." },
      { label: "Expressão", text: "reason with + pessoa = argumentar, tentar convencer alguém com lógica.", example: "I tried to reason with her, but she wouldn't listen.", exampleTranslation: "Tentei argumentar com ela, mas ela não quis ouvir." },
      { label: "Adjetivo", text: "reasonable = razoável.", example: "That's a reasonable price for a used car.", exampleTranslation: "É um preço razoável pra um carro usado." },
    ],
  },
  {
    term: "receipt",
    translation: "nota, recibo",
    example: "Do you need the receipt?",
    exampleTranslation: "Você quer a nota?",
    more: [
      { label: "Expressão", text: "keep the receipt = guardar a nota.", example: "Keep the receipt in case you need to return it.", exampleTranslation: "Guarda a nota caso precise devolver." },
    ],
  },
  {
    term: "record",
    translation: "registro; recorde / gravar, registrar",
    example: "The database has 1,000 records.",
    exampleTranslation: "O banco de dados tem 1.000 registros.",
    conjugation: { base: "record", past: "recorded", participle: "recorded", irregular: false },
    more: [
      { label: "Em tecnologia", text: "Em banco de dados é uma linha de dados.", example: "Each record in this table is one user.", exampleTranslation: "Cada registro dessa tabela é um usuário." },
      { label: "Verbo", text: "record = gravar, registrar.", example: "We record all requests in a log.", exampleTranslation: "Nós registramos todas as requisições em um log." },
      { label: "Expressão", text: "break a record = bater um recorde.", example: "She broke the world record last year.", exampleTranslation: "Ela bateu o recorde mundial ano passado." },
      { label: "Expressão", text: "on record = oficialmente registrado.", example: "Today is the hottest day on record.", exampleTranslation: "Hoje é o dia mais quente já registrado." },
    ],
  },
  {
    term: "regardless",
    translation: "independentemente, mesmo assim",
    example: "Regardless of the cost, we'll do it.",
    exampleTranslation: "Independentemente do custo, vamos fazer.",
    more: [
      { label: "Uso", text: "regardless of + substantivo." },
      { label: "Outro sentido", text: "sozinho, no fim da frase: mesmo assim.", example: "It was raining, but we went regardless.", exampleTranslation: "Estava chovendo, mas fomos mesmo assim." },
    ],
  },
  {
    term: "relationship",
    translation: "relação, relacionamento",
    example: "The relationship between users and orders is clear.",
    exampleTranslation: "A relação entre usuários e pedidos é clara.",
  },
  {
    term: "replacement",
    translation: "substituição, substituto",
    example: "I need a replacement for this broken part.",
    exampleTranslation: "Eu preciso de uma substituição para essa peça quebrada.",
  },
  {
    term: "report",
    translation: "relatório; reportagem / relatar, denunciar",
    example: "Here it comes, the bug report.",
    exampleTranslation: "Lá vem, o relatório de bug.",
    conjugation: { base: "report", past: "reported", participle: "reported", irregular: false },
    more: [
      { label: "Exemplo", example: "I ran out of time to finish the report.", exampleTranslation: "Fiquei sem tempo pra terminar o relatório." },
      { label: "Verbo", text: "report = relatar, informar, denunciar.", example: "Please report any bugs you find.", exampleTranslation: "Por favor, informa qualquer bug que você encontrar." },
    ],
  },
  {
    term: "reputation",
    translation: "reputação",
    example: "You have a higher stake in your reputation.",
    exampleTranslation: "Você tem mais a perder com a sua reputação.",
  },
  {
    term: "request",
    translation: "requisição, pedido / pedir",
    example: "Send the token along with the request.",
    exampleTranslation: "Mande o token junto com a requisição.",
    conjugation: { base: "request", past: "requested", participle: "requested", irregular: false },
    more: [
      { label: "Verbo", text: "request = pedir, solicitar.", example: "You can request a new password by email.", exampleTranslation: "Você pode pedir uma senha nova por e-mail." },
    ],
  },
  {
    term: "rest",
    translation: "descanso; resto / descansar",
    example: "You need some rest.",
    exampleTranslation: "Você precisa descansar.",
    conjugation: { base: "rest", past: "rested", participle: "rested", irregular: false },
    more: [
      { label: "Expressão", text: "give it a rest = chega, para com isso.", example: "Oh, give it a rest!", exampleTranslation: "Ah, para com isso!" },
      { label: "Outro sentido", text: "the rest = o resto.", example: "I'll finish the rest tomorrow.", exampleTranslation: "Eu termino o resto amanhã." },
      { label: "Em tecnologia", text: "REST é a sigla de Representational State Transfer.", example: "Our API follows the REST style.", exampleTranslation: "Nossa API segue o estilo REST." },
    ],
  },
  {
    term: "retrieval",
    translation: "recuperação, busca (de dados)",
    example: "Fast data retrieval matters.",
    exampleTranslation: "Buscar dados rápido importa.",
    more: [
      { label: "Expressão", text: "API retrieval = buscar dados pela API.", example: "API retrieval is slower than reading from the cache.", exampleTranslation: "Buscar dados pela API é mais lento do que ler do cache." },
      { label: "Verbo", text: "retrieve = recuperar, buscar.", example: "The function retrieves the user from the database.", exampleTranslation: "A função busca o usuário no banco de dados." },
    ],
  },
  {
    term: "revenue",
    translation: "receita, faturamento",
    example: "The company’s annual revenue grew 20%.",
    exampleTranslation: "O faturamento anual da empresa cresceu 20%.",
    more: [
      { label: "Observação", text: "É o dinheiro que entra, antes de descontar custos." },
      { label: "Diferença", text: "profit = lucro (depois dos custos)." },
      { label: "Expressão", text: "revenue stream = fonte de receita.", example: "Ads are our main revenue stream.", exampleTranslation: "Anúncios são nossa principal fonte de receita." },
    ],
  },
  {
    term: "revocation",
    translation: "revogação",
    example: "Token revocation takes effect immediately.",
    exampleTranslation: "A revogação do token vale na hora.",
  },
  {
    term: "right",
    translation: "certo, correto; direita; logo",
    example: "That's the right answer.",
    exampleTranslation: "Essa é a resposta certa.",
    more: [
      { label: "Expressão", text: "right back = já de volta.", example: "Hang on, I'll be right back.", exampleTranslation: "Espera aí, eu já volto." },
      { label: "Exemplo", example: "I'm busy right now, can I call you back?", exampleTranslation: "Tô ocupado agora mesmo, posso te ligar depois?" },
      { label: "Outro sentido", text: "direita (turn right = vire à direita); direito (human rights = direitos humanos).", example: "Turn right at the next corner.", exampleTranslation: "Vira à direita na próxima esquina." },
      { label: "Expressão", text: "is that right? = é isso mesmo?", example: "You traveled last week, is that right?", exampleTranslation: "Você viajou semana passada, é isso mesmo?" },
    ],
  },
  {
    term: "risk",
    translation: "risco",
    example: "The risk is low.",
    exampleTranslation: "O risco é baixo.",
    more: [
      { label: "Expressão", text: "at risk = em risco.", example: "Thousands of jobs are at risk.", exampleTranslation: "Milhares de empregos tão em risco." },
    ],
  },
  {
    term: "rogue",
    translation: "fora de controle, rebelde / trapaceiro",
    example: "A rogue agent went missing.",
    exampleTranslation: "Um agente rebelde sumiu.",
    more: [
      { label: "Expressão", text: "rogue process = processo fora de controle (em tech).", example: "A rogue process was using all the memory.", exampleTranslation: "Um processo fora de controle tava usando toda a memória." },
      { label: "Outro sentido", text: "rogue = ladino (classe de RPG).", example: "I always play as a rogue.", exampleTranslation: "Eu sempre jogo de ladino." },
    ],
  },
  {
    term: "rook",
    translation: "torre",
    example: "The rook moves in straight lines.",
    exampleTranslation: "A torre se move em linhas retas.",
    more: [
      { label: "Variação", text: "castle = nome informal da torre.", example: "He calls the rook a castle.", exampleTranslation: "Ele chama a torre de castle." },
    ],
  },
  {
    term: "room",
    translation: "cômodo; espaço, margem",
    example: "There's room for improvement.",
    exampleTranslation: "Há espaço para melhorias.",
    more: [
      { label: "Observação", text: "Não é só 'quarto' (isso é bedroom). Room é qualquer cômodo, e também espaço/margem." },
      { label: "Exemplo", example: "Chop chop! To your rooms!", exampleTranslation: "Anda logo! Pros seus quartos!" },
    ],
  },
  {
    term: "rough",
    translation: "áspero, difícil, bruto",
    example: "I had a rough day.",
    exampleTranslation: "Tive um dia difícil.",
    more: [
      { label: "Outro sentido", text: "rough = áspero.", example: "His hands were rough from work.", exampleTranslation: "As mãos dele estavam ásperas do trabalho." },
      { label: "Outro sentido", text: "rough = aproximado.", example: "Can you give me a rough estimate?", exampleTranslation: "Você me dá uma estimativa aproximada?" },
    ],
  },
  {
    term: "rubbish",
    translation: "lixo; besteira",
    british: true,
    example: "Take the rubbish out, please.",
    exampleTranslation: "Leva o lixo pra fora, por favor.",
    more: [
      { label: "Outro sentido", text: "besteira, bobagem.", example: "Don't talk rubbish.", exampleTranslation: "Não fala besteira." },
    ],
  },
  {
    term: "ruler",
    translation: "governante; régua",
    example: "The rulers of the kingdom.",
    exampleTranslation: "Os governantes do reino.",
    more: [
      { label: "Outro sentido", text: "régua.", example: "I need a ruler to draw a straight line.", exampleTranslation: "Preciso de uma régua pra desenhar uma linha reta." },
      { label: "Verbo", text: "rule = governar.", example: "The king ruled for forty years.", exampleTranslation: "O rei governou por quarenta anos." },
    ],
  },
  {
    term: "runway",
    translation: "pista (de pouso e decolagem)",
    example: "The plane is moving down the runway.",
    exampleTranslation: "O avião tá correndo pela pista.",
    more: [
      { label: "Outro sentido", text: "passarela de desfile.", example: "The models walked down the runway.", exampleTranslation: "As modelos desfilaram na passarela." },
    ],
  },
];
