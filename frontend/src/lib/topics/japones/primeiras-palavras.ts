import { TopicData } from "../../types/topic";

export const japonesPrimeirasPalavras: TopicData = {
  slug: "primeiras-palavras",
  title: "Primeiras palavras",
  subtitle: "Cumprimentos, apresentação, gírias e o dialeto de Kansai",
  categorySlug: "japones",
  accent: "#f87171",
  intro:
    "As primeiras palavras e frases que aprendi em japonês: cumprimentar, pedir desculpa, se despedir, se apresentar, falar com a família, comemorar e até umas gírias e o dialeto de Kansai. Cada uma vem com a escrita japonesa, um exemplo e áudio.",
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
      heading: "Despedidas",
      body: "Para se despedir de amigos.",
      expressions: [
        {
          phrase: "mata ne",
          native: "またね",
          translation: "até mais, até logo",
          accept: ["tchau"],
          explanation:
            "Mata (また) é \"de novo\", como em \"a gente se vê de novo\". Informal, entre amigos.",
          example: "Kyō wa tanoshikatta! Mata ne!",
          exampleNative: "今日は楽しかった！またね！",
          exampleTranslation: "Hoje foi divertido! Até mais!",
        },
        {
          phrase: "jā, mata",
          native: "じゃあ、また",
          translation: "então até mais",
          accept: ["até mais", "bom, até mais"],
          explanation:
            "O jā (じゃあ) abre a despedida e significa \"então\", \"bom\". Também é informal, e dá para juntar com o ne: jā, mata ne (じゃあ、またね).",
          example: "Jā, mata ne!",
          exampleNative: "じゃあ、またね！",
          exampleTranslation: "Bom, até mais!",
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
          phrase: "watashi wa burajiru-jin desu",
          native: "私はブラジル人です",
          translation: "eu sou brasileiro",
          accept: ["eu sou brasileira", "sou brasileiro", "sou brasileira"],
          explanation:
            "O -jin (人) depois do nome do país indica a pessoa daquela nacionalidade, igual ao -eiro ou -ense do português.",
          example: "Hajimemashite! Watashi wa burajiru-jin desu.",
          exampleNative: "はじめまして！私はブラジル人です。",
          exampleTranslation: "Prazer em te conhecer! Eu sou brasileiro.",
        },
        {
          phrase: "watashi wa burajiru kara kimashita",
          native: "私はブラジルから来ました",
          translation: "eu vim do Brasil",
          accept: ["vim do Brasil"],
          explanation:
            "Kara (から) é \"de\" (origem) e kimashita (来ました) é \"vim/veio\". É a forma mais natural para dizer de onde você vem.",
          example: "Daniel desu. Burajiru kara kimashita.",
          exampleNative: "ダニエルです。ブラジルから来ました。",
          exampleTranslation: "Sou o Daniel. Vim do Brasil.",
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
    {
      heading: "Gírias",
      body: "Informais, usadas principalmente pelos jovens no Japão todo.",
      expressions: [
        {
          phrase: "yabai",
          native: "やばい / やば",
          translation: "caramba!, nossa!, que loucura!",
          accept: ["que incrível"],
          explanation:
            "Pode ser negativa (\"estamos encrencados\") ou positiva (\"que incrível!\"), e só o contexto mostra qual é.",
          example: "Yabai! Chikoku suru!",
          exampleNative: "やばい！遅刻する！",
          exampleTranslation: "Caramba! Vou me atrasar!",
          variants: [{ phrase: "yaba", native: "やば", translation: "caramba! (forma curta)" }],
        },
        {
          phrase: "sorena",
          native: "それな",
          translation: "pois é!, exato!, total!",
          accept: ["exatamente"],
          explanation:
            "Usada para concordar com algo que o outro acabou de dizer.",
          example: "Kyō, atsui ne. — Sorena!",
          exampleNative: "今日、暑いね。 — それな！",
          exampleTranslation: "Hoje tá quente, né? — Pois é!",
        },
      ],
    },
    {
      heading: "Dialeto de Kansai",
      body: "O jeito de falar da região de Osaka, Kyoto e Kobe, mais descontraído e engraçado que o japonês padrão de Tóquio. Osaka é a terra da comédia, então muita expressão daqui aparece em programas de humor.",
      expressions: [
        {
          phrase: "kansai-ben",
          native: "関西弁",
          translation: "dialeto de Kansai",
          accept: ["o dialeto de Kansai"],
          explanation:
            "Kansai (関西) é a região e -ben (弁) é \"dialeto\", \"jeito de falar\".",
          example: "Kansai-ben wa omoshiroi desu ne.",
          exampleNative: "関西弁は面白いですね。",
          exampleTranslation: "O dialeto de Kansai é divertido, né?",
        },
        {
          phrase: "uso yan",
          native: "うそやん",
          translation: "mentira!, tá de brincadeira!, não acredito!",
          accept: ["está de brincadeira"],
          explanation:
            "Uso (うそ) é \"mentira\". O -yan (やん) é um final típico de Kansai, equivalente ao -janai (じゃない) do japonês padrão.",
          example: "Boku, ashita Nihon ni iku yo. — Uso yan!",
          exampleNative: "僕、明日日本に行くよ。 — うそやん！",
          exampleTranslation: "Eu vou pro Japão amanhã. — Mentira!",
        },
        {
          phrase: "honma ni?",
          native: "ほんまに？",
          translation: "sério?, de verdade?",
          accept: ["é sério"],
          explanation:
            "No japonês padrão é hontō ni (本当に). Kansai troca hontō por honma.",
          example: "Honma ni? Sugoi na!",
          exampleNative: "ほんまに？すごいな！",
          exampleTranslation: "Sério? Que demais!",
        },
        {
          phrase: "mō ee",
          native: "もうええ",
          translation: "já chega, tá bom, já deu",
          accept: ["chega", "está bom", "deixa pra lá"],
          explanation:
            "Ee (ええ) é o ii (いい, \"bom\") de Kansai. Pode soar seco, tipo \"deixa pra lá\" ou \"chega\".",
          example: "Mō ee, kyō wa kore de owari ya.",
          exampleNative: "もうええ、今日はこれで終わりや。",
          exampleTranslation: "Já deu, por hoje é só.",
        },
        {
          phrase: "nande yanen",
          native: "なんでやねん",
          translation: "como assim?!, que isso!, nada a ver!",
          accept: ["que é isso"],
          explanation:
            "O clássico da comédia de Osaka: é o que a pessoa diz para \"cortar\" a piada do parceiro. Nande (なんで) é \"por quê\".",
          example: "Nande yanen! Sore, chigau yaro!",
          exampleNative: "なんでやねん！それ、違うやろ！",
          exampleTranslation: "Como assim?! Isso tá errado!",
        },
        {
          phrase: "iketara iku wa",
          native: "行けたら行くわ",
          translation: "se der, eu vou",
          accept: ["se eu conseguir, eu vou", "se der eu vou"],
          explanation:
            "Costuma ser uma recusa educada e vaga, parecida com o \"vou ver\" brasileiro: na prática, quase sempre quer dizer que a pessoa não vai. Mas vale ficar atento ao contexto.",
          example: "Ashita, kuru? — Iketara iku wa.",
          exampleNative: "明日、来る？ — 行けたら行くわ。",
          exampleTranslation: "Você vem amanhã? — Se der, eu vou.",
        },
      ],
    },
  ],
  relatedSlugs: [],
  audioCredit: { text: "VOICEVOX:四国めたん", url: "https://voicevox.hiroshiba.jp/" },
};
