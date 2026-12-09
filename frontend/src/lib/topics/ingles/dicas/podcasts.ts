import { TopicData } from "@/lib/types/topic";

export const inglesDicasPodcasts: TopicData = {
  slug: "podcasts-e-videos",
  title: "Podcasts e vídeos",
  subtitle: "Podcasts, canais e programas em inglês que achei interessantes pra treinar o ouvido",
  categorySlug: "dicas",
  accent: "#facc15",
  status: "em-construcao",
  intro:
    "Ouvir gente falando de verdade, com gíria, risada e interrupção, é o que mais treina o ouvido. Aqui ficam os podcasts, canais e programas que fui encontrando, separados por assunto, com o que achei de cada um. Nenhum link aqui é patrocinado.",
  sections: [
    {
      heading: "Conversa e entretenimento",
      body: "Inglês do dia a dia, descontraído, do jeito que se fala entre amigos ou num programa de TV.",
      table: {
        headers: ["Nome", "Formato", "O que achei"],
        rows: [
          ["anything goes with emma chamberlain", "Podcast em vídeo no YouTube", "Mais descontraído: a Emma conversa sobre o dia a dia, conta histórias e responde dilemas dos ouvintes"],
          ["The Tonight Show Starring Jimmy Fallon", "Programa de TV (talk show)", "Entrevista atores e cantores famosos, até o Tom Holland. As conversas são curtas, engraçadas e cheias de expressão do dia a dia"],
        ],
      },
      links: [
        { text: "anything goes with emma chamberlain no YouTube", url: "https://www.youtube.com/@anythinggoeswithemma" },
        { text: "Entrevistas do Tom Holland no Tonight Show (NBC)", url: "https://www.nbc.com/the-tonight-show/guests/tom-holland/f7d6ba1a88b63bbe201568153486d662cedcd107" },
      ],
    },
    {
      heading: "Desenvolvimento pessoal",
      body: "Hábitos, rotina, estresse e produtividade, normalmente com especialistas convidados.",
      table: {
        headers: ["Nome", "Formato", "O que achei"],
        rows: [["The Mel Robbins Podcast", "Podcast", "Não me chamou atenção, mas pode chamar a de outras pessoas"]],
      },
      links: [{ text: "The Mel Robbins Podcast no Apple Podcasts", url: "https://podcasts.apple.com/us/podcast/the-mel-robbins-podcast/id1646101002" }],
    },
  ],
  relatedSlugs: ["expressoes-girias", "conversas-informais"],
};
