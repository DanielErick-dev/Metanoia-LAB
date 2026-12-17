import { VocabEntry } from "@/lib/types/topic";

export const entries: VocabEntry[] = [
  {
    term: "half",
    translation: "metade",
    example: "I ate half of the pizza.",
    exampleTranslation: "Comi metade da pizza.",
    more: [
      { label: "Expressão", text: "half an hour = meia hora.", example: "I'll be there in half an hour.", exampleTranslation: "Chego aí em meia hora." },
      { label: "Expressão", text: "half past two = duas e meia.", example: "The meeting starts at half past two.", exampleTranslation: "A reunião começa às duas e meia." },
      { label: "Plural", text: "halves." },
    ],
  },
  {
    term: "handshake",
    translation: "aperto de mão",
    example: "The TLS handshake sets up the connection.",
    exampleTranslation: "O handshake TLS estabelece a conexão.",
    more: [
      { label: "Em tecnologia", text: "Em redes, é a troca inicial de informações entre as duas pontas.", example: "The handshake failed because the certificate expired.", exampleTranslation: "O handshake falhou porque o certificado expirou." },
    ],
  },
  {
    term: "hard",
    translation: "difícil; duro",
    example: "We learned a hard lesson.",
    exampleTranslation: "Aprendemos uma lição difícil.",
    more: [
      { label: "Advérbio", text: "hard = muito, com esforço.", example: "Throughout the day, I worked hard.", exampleTranslation: "Ao longo do dia eu trabalhei bastante." },
      { label: "Expressão", text: "hard drive = disco rígido.", example: "My hard drive is almost full.", exampleTranslation: "Meu disco rígido tá quase cheio." },
    ],
  },
  {
    term: "harmless",
    translation: "inofensivo",
    example: "It looks harmless, but it’s a trap.",
    exampleTranslation: "Parece inofensivo, mas é uma armadilha.",
    more: [
      { label: "Formação", text: "harm (dano) + -less (sem)." },
      { label: "Oposto", text: "harmful = prejudicial." },
    ],
  },
  {
    term: "hash",
    translation: "resultado de uma função hash",
    example: "Compare the hash.",
    exampleTranslation: "Compare o hash.",
    more: [
      { label: "Em tecnologia", text: "HMAC = hash-based message authentication code (código de autenticação de mensagem baseado em hash).", example: "The server checks the HMAC to make sure the message wasn't changed.", exampleTranslation: "O servidor confere o HMAC pra garantir que a mensagem não foi alterada." },
      { label: "Outro sentido", text: "hash (#) = cerquilha.", example: "Press the hash key to continue.", exampleTranslation: "Aperta a tecla cerquilha pra continuar." },
    ],
  },
  {
    term: "head",
    translation: "cabeça / ir em direção a",
    example: "My head hurts.",
    exampleTranslation: "Minha cabeça dói.",
    conjugation: { base: "head", past: "headed", participle: "headed", irregular: false },
    more: [
      { label: "Verbo", text: "head = ir em direção a.", example: "I'm heading out now, see you later!", exampleTranslation: "Tô saindo agora, até mais!" },
      { label: "Expressão", text: "head of = chefe de.", example: "She's the head of the sales team.", exampleTranslation: "Ela é a chefe do time de vendas." },
      { label: "Expressão", text: "heads up = atenção, fica esperto.", example: "Heads up, the meeting starts at 3.", exampleTranslation: "Atenção, a reunião começa às 3." },
      { label: "Substantivo", text: "a heads-up = um aviso.", example: "Thanks for the heads-up.", exampleTranslation: "Valeu pelo aviso." },
    ],
  },
  {
    term: "headache",
    translation: "dor de cabeça",
    example: "I have a terrible headache.",
    exampleTranslation: "Tô com uma dor de cabeça horrível.",
    more: [
      { label: "Parecido", text: "stomachache (dor de barriga), toothache (dor de dente), backache (dor nas costas).", example: "I have a toothache.", exampleTranslation: "Tô com dor de dente." },
    ],
  },
  {
    term: "header",
    translation: "cabeçalho",
    example: "Send the token in the header.",
    exampleTranslation: "Mande o token no cabeçalho.",
    more: [
      { label: "Em tecnologia", text: "X-Frame-Options é um header que proíbe a página de ser carregada dentro de iframes.", example: "The browser blocks the iframe because of the X-Frame-Options header.", exampleTranslation: "O navegador bloqueia o iframe por causa do header X-Frame-Options." },
      { label: "Oposto", text: "footer = rodapé." },
    ],
  },
  {
    term: "headmaster",
    translation: "diretor",
    example: "The headmaster called a meeting.",
    exampleTranslation: "O diretor convocou uma reunião.",
  },
  {
    term: "headmistress",
    translation: "diretora",
    example: "The headmistress welcomed the new students.",
    exampleTranslation: "A diretora deu boas-vindas aos novos alunos.",
  },
  {
    term: "heart",
    translation: "coração",
    example: "It was a heartbreaking story.",
    exampleTranslation: "Foi uma história de partir o coração.",
    more: [
      { label: "Adjetivo", text: "heartbreaking = de partir o coração, de cortar o coração.", example: "Saying goodbye to my dog was heartbreaking.", exampleTranslation: "Me despedir do meu cachorro foi de partir o coração." },
      { label: "Formação", text: "heart + break + -ing." },
    ],
  },
  {
    term: "heat",
    translation: "calor / esquentar",
    example: "She passed out from the heat.",
    exampleTranslation: "Ela desmaiou por causa do calor.",
    conjugation: { base: "heat", past: "heated", participle: "heated", irregular: false },
    more: [
      { label: "Exemplo", example: "I can't bear this heat.", exampleTranslation: "Eu não aguento esse calor." },
      { label: "Verbo", text: "heat up = esquentar.", example: "Heat up the soup.", exampleTranslation: "Esquenta a sopa." },
    ],
  },
  {
    term: "heir",
    translation: "herdeiro(a)",
    example: "She is the heir to the throne.",
    exampleTranslation: "Ela é a herdeira do trono.",
    more: [
      { label: "Palavra relacionada", text: "inherit = herdar.", example: "She will inherit the throne.", exampleTranslation: "Ela vai herdar o trono." },
    ],
  },
  {
    term: "hell",
    translation: "inferno",
    example: "The room was hot as hell.",
    exampleTranslation: "A sala tava quente como o inferno.",
    more: [
      { label: "Expressão", text: "what the hell? = que diabos?", example: "What the hell is going on here?", exampleTranslation: "Que diabos tá acontecendo aqui?" },
      { label: "Expressão", text: "fresh hell = mais uma desgraça, que inferno é esse agora.", example: "Oh great, what fresh hell is this?", exampleTranslation: "Ah, ótimo, que novo inferno é esse?" },
    ],
  },
  {
    term: "hellbent",
    translation: "obstinado, decidido a todo custo",
    example: "They're hellbent on destruction.",
    exampleTranslation: "Eles estão decididos a destruir tudo.",
    more: [
      { label: "Variação", text: "Também escrito hell-bent." },
      { label: "Uso", text: "hellbent on + substantivo ou -ing. Tom forte e informal.", example: "He's hellbent on winning the title.", exampleTranslation: "Ele tá decidido a ganhar o título a qualquer custo." },
    ],
  },
  {
    term: "hellion",
    translation: "encrenqueiro, pestinha",
    example: "That little hellion broke the window.",
    exampleTranslation: "Esse pestinha quebrou a janela.",
    more: [
      { label: "Uso", text: "Com criança, costuma ser carinhoso." },
      { label: "Origem", text: "Vem de hell (inferno)." },
    ],
  },
  {
    term: "henchman",
    translation: "capanga",
    example: "The villain sent his henchmen.",
    exampleTranslation: "O vilão mandou os capangas.",
    more: [
      { label: "Plural", text: "henchmen." },
    ],
  },
  {
    term: "here",
    translation: "aqui",
    example: "Here it comes, the bug report.",
    exampleTranslation: "Lá vem, o relatório de bug.",
    more: [
      { label: "Exemplo", example: "Is there a good coffee shop around here?", exampleTranslation: "Tem alguma cafeteria boa por aqui?" },
    ],
  },
  {
    term: "hers",
    translation: "dela (pronome possessivo)",
    example: "That book is hers.",
    exampleTranslation: "Esse livro é dela.",
    more: [
      { label: "Uso", text: "her vem antes do substantivo (her book); hers fica sozinho, sem apóstrofo." },
      { label: "Palavra relacionada", text: "mine, yours, his, hers, ours, theirs." },
    ],
  },
  {
    term: "herself",
    translation: "ela mesma",
    example: "She did it herself.",
    exampleTranslation: "Ela mesma fez isso.",
    more: [
      { label: "Uso", text: "Reflexivo de she." },
    ],
  },
  {
    term: "hey",
    translation: "ei, oi",
    example: "Hey, what's up? Long time no see!",
    exampleTranslation: "Ei, e aí? Quanto tempo!",
    more: [
      { label: "Uso", text: "Informal, pra cumprimentar ou chamar atenção." },
    ],
  },
  {
    term: "hi",
    translation: "oi",
    example: "Hi! How's your day going?",
    exampleTranslation: "Oi! Como tá sendo seu dia?",
  },
  {
    term: "high",
    translation: "alto",
    example: "The risk is high.",
    exampleTranslation: "O risco é alto.",
    more: [
      { label: "Forma", text: "Comparativo e superlativo: high → higher → highest.", example: "A higher level of security.", exampleTranslation: "Um nível maior de segurança." },
      { label: "Expressão", text: "high security = alta segurança.", example: "The bank uses high security for every login.", exampleTranslation: "O banco usa alta segurança em todo login." },
      { label: "Substantivo", text: "height = altura.", example: "What's the height of this wall?", exampleTranslation: "Qual é a altura dessa parede?" },
    ],
  },
  {
    term: "highness",
    translation: "alteza",
    example: "Your Highness, please forgive me.",
    exampleTranslation: "Vossa Alteza, perdoe-me.",
  },
  {
    term: "himself",
    translation: "ele mesmo",
    example: "He is pleased with himself.",
    exampleTranslation: "Ele está satisfeito consigo mesmo.",
    more: [
      { label: "Uso", text: "Reflexivo de he." },
    ],
  },
  {
    term: "hoard",
    translation: "acúmulo guardado, estoque escondido (tesouro)",
    example: "The dragon sat on its hoard of gold.",
    exampleTranslation: "O dragão ficava sentado no seu tesouro de ouro.",
    conjugation: { base: "hoard", past: "hoarded", participle: "hoarded", irregular: false },
    more: [
      { label: "Verbo", text: "hoard = acumular, estocar.", example: "People hoarded toilet paper during the pandemic.", exampleTranslation: "As pessoas estocaram papel higiênico na pandemia." },
      { label: "Diferença", text: "horde = horda, multidão. Soa igual a hoard e as duas são confundidas na escrita." },
    ],
  },
  {
    term: "holder",
    translation: "quem segura; portador, titular; suporte",
    example: "Put your drink in the cup holder.",
    exampleTranslation: "Coloca sua bebida no porta-copos.",
    more: [
      { label: "Expressão", text: "card holder = titular de cartão.", example: "Only the card holder can use it.", exampleTranslation: "Só o titular do cartão pode usar." },
      { label: "Expressão", text: "record holder = recordista.", example: "She is the world record holder.", exampleTranslation: "Ela é a recordista mundial." },
      { label: "Origem", text: "hold (segurar) + -er." },
    ],
  },
  {
    term: "hole",
    translation: "buraco",
    example: "Look out! There's a hole in the ground.",
    exampleTranslation: "Cuidado! Tem um buraco no chão.",
  },
  {
    term: "holy",
    translation: "santo, sagrado",
    example: "The Bible is a holy book.",
    exampleTranslation: "A Bíblia é um livro sagrado.",
    more: [
      { label: "Expressão", text: "holy hell = caramba!", example: "Holy hell, that's huge!", exampleTranslation: "Caramba, isso é enorme!" },
      { label: "Expressão", text: "holy cow / holy moly = caramba! (mais leves).", example: "Holy cow, look at that!", exampleTranslation: "Caramba, olha aquilo!" },
      { label: "Uso", text: "holy hell e holy crap podem soar pesadas pra gente religiosa, então evite na igreja." },
    ],
  },
  {
    term: "home",
    translation: "casa, lar",
    example: "Can you pick up some bread on your way home?",
    exampleTranslation: "Você pode pegar pão no caminho de casa?",
    more: [
      { label: "Uso", text: "Com verbos de movimento não leva to: go home, come home." },
      { label: "Diferença", text: "home é o lar; house é o prédio." },
    ],
  },
  {
    term: "hopefully",
    translation: "com sorte, espero que",
    example: "This is what will hopefully be a great year.",
    exampleTranslation: "Isso é o que espero que seja um ótimo ano.",
  },
  {
    term: "horde",
    translation: "horda, multidão",
    example: "A horde of zombies surrounded the house.",
    exampleTranslation: "Uma horda de zumbis cercou a casa.",
    more: [
      { label: "Exemplo", example: "Hordes of tourists visit the city every summer.", exampleTranslation: "Multidões de turistas visitam a cidade todo verão." },
      { label: "Diferença", text: "hoard = tesouro guardado, estoque. Soa igual a horde." },
    ],
  },
  {
    term: "huge",
    translation: "enorme",
    example: "It’s a huge problem.",
    exampleTranslation: "É um problema enorme.",
    more: [
      { label: "Parecido", text: "big, porém mais forte." },
    ],
  },
  {
    term: "hungry",
    translation: "com fome",
    example: "Although I was hungry, I didn't eat anything.",
    exampleTranslation: "Embora eu estivesse com fome, não comi nada.",
    more: [
      { label: "Substantivo", text: "hunger = fome.", example: "Hunger is still a big problem in many countries.", exampleTranslation: "A fome ainda é um grande problema em muitos países." },
    ],
  },
];
