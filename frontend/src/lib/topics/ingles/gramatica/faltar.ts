import { TopicData } from "@/lib/types/topic";

export const inglesFaltar: TopicData = {
  slug: "faltar",
  title: "Como dizer faltar",
  subtitle: "Miss, missing, need e left: cada tipo de falta tem o seu jeito em inglês",
  categorySlug: "gramatica",
  accent: "#f472b6",
  status: "em-construcao",
  intro:
    "Em português, faltar serve pra tudo: faltar na aula, faltar uma peça, faltar sal, faltar cinco minutos. Em inglês não existe uma palavra só pra isso. O que muda é o tipo de falta: um compromisso que você perdeu, algo que deveria estar ali, algo que precisa ser acrescentado ou o quanto ainda resta.",
  sections: [
    {
      heading: "Visão geral",
      body: "Antes de traduzir, pergunte: o que está faltando, e em que sentido?",
      table: {
        headers: ["Em português", "Em inglês", "Tipo de falta"],
        rows: [
          ["Eu faltei na aula.", "I missed class.", "Não compareceu a um compromisso"],
          ["Está faltando uma peça.", "A piece is missing.", "Algo que deveria estar ali e sumiu"],
          ["Está faltando sal.", "It needs salt.", "Precisa de mais alguma coisa pra ficar bom"],
          ["Faltam cinco minutos.", "There are five minutes left.", "Quanto ainda resta"],
        ],
      },
    },
    {
      heading: "Miss: faltar num compromisso",
      body: "Quando você não vai a algo que deveria ir (aula, reunião, ônibus), o verbo é miss. É o mesmo verbo de perder o ônibus e de sentir falta de alguém.",
      expressions: [
        {
          phrase: "I missed class.",
          translation: "Eu faltei na aula.",
          explanation: "Faltar na aula, de modo geral.",
        },
        {
          phrase: "I missed the class.",
          translation: "Eu faltei na aula.",
          explanation: "Com the, fala de uma aula específica.",
        },
        {
          phrase: "I missed my bus.",
          translation: "Perdi meu ônibus.",
        },
      ],
    },
    {
      heading: "Missing: algo que deveria estar ali",
      body: "Quando uma coisa sumiu ou não está onde deveria, usa o adjetivo missing, normalmente com o verbo to be.",
      expressions: [
        {
          phrase: "A piece is missing.",
          translation: "Está faltando uma peça.",
        },
      ],
    },
    {
      heading: "Need: falta acrescentar alguma coisa",
      body: "Na comida, no tempero ou em qualquer coisa que ainda não está completa, o mais natural é dizer que ela precisa de algo. Também dá pra usar missing ou reforçar com more.",
      expressions: [
        {
          phrase: "It needs salt.",
          translation: "Está faltando sal.",
          explanation: "A forma mais comum.",
        },
        {
          phrase: "It's missing salt.",
          translation: "Está faltando sal.",
        },
        {
          phrase: "It needs more salt.",
          translation: "Precisa de mais sal.",
        },
      ],
    },
    {
      heading: "Left: quanto ainda resta",
      body: "Pra falar do que ainda falta (de tempo, de distância, de quantidade), o inglês pensa ao contrário: em vez de dizer o que falta, diz o que sobrou. Left é o particípio de leave e aqui significa restante.",
      expressions: [
        {
          phrase: "There are five minutes left.",
          translation: "Faltam cinco minutos.",
        },
        {
          phrase: "We have five minutes left.",
          translation: "Faltam cinco minutos.",
          explanation: "Literalmente: temos cinco minutos sobrando.",
        },
      ],
    },
    {
      heading: "Resumo rápido pra fixar",
      body: "Faltou a um compromisso → miss. Algo sumiu ou não está ali → missing. Precisa acrescentar algo → need. Quanto ainda resta → left.",
    },
  ],
  relatedSlugs: ["acabar", "verbos"],
};
