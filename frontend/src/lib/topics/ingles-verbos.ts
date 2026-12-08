import { TopicData } from "@/lib/types/topic";
import { verbos } from "./vocabulario/verbos";

export const inglesVerbos: TopicData = {
  slug: "verbos",
  title: "Verbos",
  subtitle: "Verbos que vou anotando ao longo das leituras e do estudo",
  categorySlug: "vocabulario",
  accent: "#fb7185",
  status: "em-construcao",
  intro:
    "Uma lista de verbos que fui juntando aos poucos, principalmente através de leitura (atualmente lendo Fate: A Saga Winx, em inglês). Não segue ordem de curso — vai crescendo conforme eu avanço.",
  sections: [
    {
      heading: "Verbos",
      body: "Verbos que fui anotando ao longo da leitura.",
      vocabList: verbos,
    },
  ],
  relatedSlugs: ["geral", "expressoes-girias"],
};
