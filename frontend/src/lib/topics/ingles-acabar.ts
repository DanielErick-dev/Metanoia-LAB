import { TopicData } from "@/lib/types/topic";

export const inglesAcabar: TopicData = {
  slug: "acabar",
  title: "Como dizer acabar",
  subtitle: "Finish, end, run out e just: quem acaba, o que acaba e o que acabou de acontecer",
  categorySlug: "gramatica",
  accent: "#f472b6",
  status: "em-construcao",
  intro:
    "Acabar em português cobre coisas bem diferentes: alguém terminar uma tarefa, um filme chegar ao fim, o suco acabar e até algo que acabou de acontecer. Em inglês cada uma dessas ideias tem a sua palavra.",
  sections: [
    {
      heading: "Visão geral",
      body: "A pergunta que resolve: alguém terminou algo, algo chegou ao fim, um recurso esgotou, ou é algo que acabou de acontecer?",
      table: {
        headers: ["Em português", "Em inglês", "Ideia"],
        rows: [
          ["Eu terminei minha lição de casa.", "I finished my homework.", "Alguém termina algo (finish)"],
          ["O filme acabou.", "The movie ended.", "Um evento chega ao fim (end)"],
          ["O suco acabou.", "We ran out of juice.", "O estoque, o recurso esgota (run out)"],
          ["Eu acabei de chegar em casa.", "I just got home.", "Ação recente (just)"],
        ],
      },
    },
    {
      heading: "Finish: alguém termina algo",
      body: "Finish é terminar uma tarefa, um trabalho, uma atividade. Tem sempre alguém que termina.",
      expressions: [
        {
          phrase: "I finished my homework.",
          translation: "Eu terminei minha lição de casa.",
        },
      ],
    },
    {
      heading: "End: chegar ao fim",
      body: "End é quando um evento chega ao fim: um filme, uma aula, uma reunião. Também pode ter alguém encerrando algo.",
      expressions: [
        {
          phrase: "The movie ended.",
          translation: "O filme acabou.",
        },
        {
          phrase: "The class ended at five.",
          translation: "A aula acabou às cinco.",
        },
        {
          phrase: "She ended the call.",
          translation: "Ela encerrou a ligação.",
          explanation: "Com alguém fazendo a ação.",
        },
      ],
    },
    {
      heading: "Run out (of): acabar o estoque, o recurso",
      body: "Quando algo se esgota (comida, dinheiro, tempo), o inglês diz que nós ficamos sem: run out of. Pra falar do estado, sem a ideia de ter acabado agora, usa be out of.",
      expressions: [
        {
          phrase: "We ran out of juice.",
          translation: "O suco acabou.",
          explanation: "Também: ficamos sem suco.",
        },
        {
          phrase: "We're out of juice.",
          translation: "Estamos sem suco.",
        },
        {
          phrase: "We ran out of time.",
          translation: "O tempo acabou.",
        },
      ],
    },
    {
      heading: "Just: acabar de",
      body: "Pra algo que acabou de acontecer, o inglês usa just antes do verbo. Com o present perfect (I've just) é mais comum no inglês britânico.",
      expressions: [
        {
          phrase: "I just got home.",
          translation: "Eu acabei de chegar em casa.",
        },
        {
          phrase: "I've just arrived.",
          translation: "Acabei de chegar.",
          explanation: "Present perfect, mais britânico.",
        },
      ],
    },
    {
      heading: "Resumo rápido pra fixar",
      body: "Alguém terminou algo → finish. Um evento chegou ao fim → end. Um recurso esgotou → run out of (ou be out of). Acabou de acontecer → just.",
    },
  ],
  relatedSlugs: ["faltar", "verbos"],
};
