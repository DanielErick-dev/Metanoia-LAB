import { TopicData } from "../../types/topic";

export const japonesPrimeirasPalavras: TopicData = {
  slug: "primeiras-palavras",
  title: "Primeiras palavras",
  subtitle: "Cumprimentos, desculpas e como se apresentar",
  categorySlug: "japones",
  accent: "#f87171",
  intro:
    "As primeiras palavras e frases que aprendi em japonês: cumprimentar, pedir desculpa, se apresentar, falar com a família e comemorar. Cada uma vem com a escrita japonesa, um exemplo e áudio.",
  sections: [
    {
      heading: "Cumprimentos",
      body: "O que dizer em cada hora do dia e como perguntar se a pessoa está bem.",
      expressions: [
        {
          phrase: "ohayō gozaimasu",
          native: "おはようございます",
          translation: "bom dia",
          explanation:
            "Uso formal ou educado pela manhã (até por volta das 10h/11h). Entre amigos e família, você pode encurtar apenas para ohayō (おはよう).",
          example: "Ohayō gozaimasu, minna-san!",
          exampleNative: "おはようございます、みなさん！",
          exampleTranslation: "Bom dia, pessoal!",
          variants: [{ phrase: "ohayō", native: "おはよう", translation: "bom dia (informal)" }],
        },
        {
          phrase: "konnichiwa",
          native: "こんにちは",
          translation: "boa tarde, olá",
          accept: ["oi"],
          explanation:
            "É o cumprimento padrão durante o dia (do fim da manhã até o pôr do sol). Também funciona como um \"olá\" neutro fora da manhã e da noite.",
          example: "Konnichiwa, genki desu ka?",
          exampleNative: "こんにちは、元気ですか？",
          exampleTranslation: "Olá / Boa tarde, tudo bem?",
        },
        {
          phrase: "konbanwa",
          native: "こんばんは",
          translation: "boa noite (ao chegar)",
          explanation:
            "Usado exclusivamente como cumprimento ao encontrar alguém ou chegar a algum lugar à noite. Não é usado para se despedir.",
          example: "Konbanwa! Kyō wa atsui desu ne.",
          exampleNative: "こんばんは！今日は暑いですね。",
          exampleTranslation: "Boa noite! Hoje está quente, né?",
        },
        {
          phrase: "oyasumi nasai",
          native: "おやすみなさい",
          translation: "boa noite (ao ir dormir)",
          explanation:
            "Usado apenas na hora de ir dormir ou ao se despedir bem tarde da noite. Entre amigos próximos, encurta-se para oyasumi (おやすみ).",
          example: "Jā, mata ashita. Oyasumi nasai!",
          exampleNative: "じゃあ、また明日。おやすみなさい！",
          exampleTranslation: "Então, até amanhã. Boa noite!",
          variants: [{ phrase: "oyasumi", native: "おやすみ", translation: "boa noite (informal)" }],
        },
        {
          phrase: "genki desu ka?",
          native: "元気ですか？ / げんきですか？",
          translation: "tudo bem?, como você está?",
          accept: ["como vai"],
          explanation:
            "Literalmente pergunta se você \"está com energia/saúde\". A resposta padrão é Hai, genki desu (はい、元気です) = \"Sim, estou bem\". Em conversas informais, basta perguntar Genki? (元気？).",
          example: "Hisashiburi! Genki desu ka?",
          exampleNative: "久しぶり！元気ですか？",
          exampleTranslation: "Quanto tempo! Tudo bem?",
          variants: [
            { phrase: "Hai, genki desu", native: "はい、元気です", translation: "sim, estou bem" },
            { phrase: "Genki?", native: "元気？", translation: "tudo bem? (informal)" },
          ],
        },
      ],
    },
    {
      heading: "Desculpas e licença",
      body: "Para um esbarrão, para chamar alguém e para quando o erro foi seu.",
      expressions: [
        {
          phrase: "sumimasen",
          native: "すみません",
          translation: "desculpa, com licença, obrigado (formal)",
          accept: ["desculpe", "licença", "obrigada"],
          explanation:
            "É a palavra mais versátil do japonês: serve para pedir desculpas por um esbarrão leve, chamar a atenção de alguém (como um garçom) ou pedir licença para passar.",
          example: "Sumimasen, eki wa doko desu ka?",
          exampleNative: "すみません、駅はどこですか？",
          exampleTranslation: "Com licença, onde fica a estação?",
        },
        {
          phrase: "gomen nasai",
          native: "ごめんなさい",
          translation: "desculpa, me perdoe",
          accept: ["desculpe", "perdão", "me perdoa"],
          explanation:
            "Pedido de desculpas mais pessoal e direto quando você comete um erro real. Entre amigos e família, usa-se a versão curta gomen (ごめん) ou gomen ne (ごめんね).",
          example: "Okurete gomen nasai!",
          exampleNative: "遅れてごめんなさい！",
          exampleTranslation: "Desculpa pelo atraso!",
          variants: [
            { phrase: "gomen", native: "ごめん", translation: "desculpa (informal)" },
            { phrase: "gomen ne", native: "ごめんね", translation: "desculpa, tá? (informal)" },
          ],
        },
      ],
    },
    {
      heading: "Apresentação",
      body: "Na ordem em que aparecem numa apresentação: prazer, nome, idade e o fechamento.",
      expressions: [
        {
          phrase: "hajimemashite",
          native: "はじめまして",
          translation: "prazer em te conhecer",
          accept: ["prazer"],
          explanation:
            "Literalmente significa \"é a primeira vez\". É sempre a primeira palavra dita ao se apresentar para alguém que você acabou de conhecer.",
          example: "Hajimemashite! Daniel desu.",
          exampleNative: "はじめまして！ダニエルです。",
          exampleTranslation: "Prazer em te conhecer! Sou o Daniel.",
        },
        {
          phrase: "watashi wa [nome] desu",
          native: "私は[nome]です",
          translation: "eu sou [nome], me chamo [nome]",
          accept: ["meu nome é [nome]"],
          explanation:
            "O watashi wa (私は) significa \"eu\" (como tópico da frase), mas no japonês falado do dia a dia ele costuma ser omitido porque já fica óbvio que você está falando de si mesmo. Dizer direto Daniel desu (ダニエルです) soa bem mais natural.",
          example: "Watashi wa Daniel desu.",
          exampleNative: "私はダニエルです。",
          exampleTranslation: "Eu sou o Daniel.",
          variants: [{ phrase: "Daniel desu", native: "ダニエルです", translation: "sou o Daniel (mais natural)" }],
        },
        {
          phrase: "nijū-ni sai desu",
          native: "22歳です / にじゅうにさいです",
          translation: "tenho 22 anos",
          explanation:
            "Nijū (20) + ni (2) forma o número 22. O sufixo sai (歳) indica anos de idade, e o desu (です) fecha a frase de forma educada (\"sou/tenho\").",
          example: "Watashi wa nijū-ni sai desu.",
          exampleNative: "私は22歳です。",
          exampleTranslation: "Eu tenho 22 anos.",
        },
        {
          phrase: "yoroshiku onegaishimasu",
          native: "よろしくお願いします",
          translation: "muito prazer, conto com você",
          explanation:
            "Fecha a apresentação depois de dizer seu nome/idade. Também é usado no trabalho ou estudos para dizer \"conto com sua colaboração/gentileza\". Na forma informal, usa-se apenas yoroshiku (よろしく).",
          example: "Nijū-ni sai desu. Yoroshiku onegaishimasu!",
          exampleNative: "22歳です。よろしくお願いします！",
          exampleTranslation: "Tenho 22 anos. Muito prazer!",
          variants: [{ phrase: "yoroshiku", native: "よろしく", translation: "muito prazer, conto com você (informal)" }],
        },
      ],
    },
    {
      heading: "Em casa",
      body: "O ritual de chegar em casa, como chamar a mãe e como dizer que adora alguém ou alguma coisa.",
      expressions: [
        {
          phrase: "tadaima",
          native: "ただいま",
          translation: "cheguei! (ao chegar em casa)",
          accept: ["estou em casa"],
          explanation:
            "É o que se diz ao entrar em casa. Quem está lá responde okaeri (おかえり) ou, mais educado, okaeri nasai (おかえりなさい).",
          example: "Tadaima! — Okaeri!",
          exampleNative: "ただいま！ — おかえり！",
          exampleTranslation: "Cheguei! — Bem-vindo de volta!",
          variants: [
            { phrase: "okaeri", native: "おかえり", translation: "bem-vindo de volta (informal)" },
            { phrase: "okaeri nasai", native: "おかえりなさい", translation: "bem-vindo de volta" },
          ],
        },
        {
          phrase: "okāsan",
          native: "お母さん",
          translation: "mãe",
          accept: ["mamãe"],
          explanation:
            "É o jeito respeitoso de chamar a própria mãe ou de falar da mãe dos outros. Para falar da sua mãe com alguém de fora da família, usa-se haha (母).",
          example: "Okāsan, tadaima!",
          exampleNative: "お母さん、ただいま！",
          exampleTranslation: "Mãe, cheguei!",
        },
        {
          phrase: "daisuki desu",
          native: "大好きです",
          translation: "gosto muito, adoro",
          accept: ["eu te adoro"],
          explanation:
            "Dai (大) é \"grande\" e suki (好き) é \"gostar\". Para dizer do que você gosta, use [coisa] ga daisuki desu e troque só a palavra do começo. Numa declaração romântica, o mais comum é suki desu (好きです); aishiteru (愛してる) é o \"eu te amo\" mais forte e raro.",
          example: "Okāsan, daisuki desu!",
          exampleNative: "お母さん、大好きです！",
          exampleTranslation: "Mãe, eu te adoro!",
          variants: [{ phrase: "Pizza ga daisuki desu", native: "ピザが大好きです", translation: "eu adoro pizza" }],
        },
      ],
    },
    {
      heading: "No trabalho",
      body: "Para reconhecer o esforço dos colegas.",
      expressions: [
        {
          phrase: "otsukaresama desu",
          native: "お疲れ様です",
          translation: "valeu pelo esforço, bom trabalho",
          accept: ["obrigado pelo esforço"],
          explanation:
            "Usado no trabalho para cumprimentar os colegas e na hora de ir embora. Quando o trabalho já acabou, vira otsukaresama deshita (お疲れ様でした), no passado. Entre amigos, basta otsukare (お疲れ).",
          example: "Otsukaresama deshita!",
          exampleNative: "お疲れ様でした！",
          exampleTranslation: "Valeu pelo trabalho de hoje!",
          variants: [{ phrase: "otsukare", native: "お疲れ", translation: "valeu, bom trabalho (informal)" }],
        },
      ],
    },
    {
      heading: "Comemoração",
      body: "Para quando alguma coisa dá certo.",
      expressions: [
        {
          phrase: "yatta!",
          native: "やった！",
          translation: "conseguimos!, deu certo!, eba!",
          accept: ["consegui"],
          explanation:
            "Exclamação bem espontânea e informal de comemoração, alegria ou vitória quando algo dá certo.",
          example: "Yatta! Shiken ni gōkaku shita!",
          exampleNative: "やった！試験に合格した！",
          exampleTranslation: "Deu certo! Passei na prova!",
        },
      ],
    },
  ],
  relatedSlugs: [],
  audioCredit: { text: "VOICEVOX:四国めたん", url: "https://voicevox.hiroshiba.jp/" },
};
