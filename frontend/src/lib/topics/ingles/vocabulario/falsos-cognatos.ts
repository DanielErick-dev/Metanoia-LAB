import { TopicData } from "@/lib/types/topic";
import { pickVocabulary as pick } from "./vocabulary-pick";

export const inglesFalsosCognatos: TopicData = {
  slug: "falsos-cognatos",
  title: "Falsos cognatos",
  subtitle: "Palavras que parecem português mas querem dizer outra coisa",
  categorySlug: "vocabulario",
  accent: "#f97316",
  status: "em-construcao",
  intro:
    "Attend não é atender, pretend não é pretender e push não é puxar. Aqui ficam as palavras que enganam pela aparência, cada uma com o que ela realmente quer dizer e a palavra certa pro que a gente achava que era.",
  sections: [
    {
      heading: "Verbos",
      body: "Parecem verbos nossos, mas a ação é outra.",
      reusesVocabulary: true,
      vocabList: pick(["attend", "assist", "pretend", "push"]),
    },
    {
      heading: "Escola e trabalho",
      body: "Faculdade, professores, estagiário e treinador.",
      reusesVocabulary: true,
      vocabList: pick(["college", "faculty", "trainee", "coach"]),
    },
    {
      heading: "Dia a dia",
      body: "Família, lugares, comida e as coisas de casa.",
      reusesVocabulary: true,
      vocabList: pick(["parent", "library", "lunch", "fabric", "novel", "time"]),
    },
    {
      heading: "Jeito de ser e de falar",
      body: "Adjetivos e advérbios que enganam.",
      reusesVocabulary: true,
      vocabList: pick(["actually", "sensible", "exquisite"]),
    },
  ],
  relatedSlugs: ["geral", "verbos"],
};
