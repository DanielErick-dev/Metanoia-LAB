import { TopicData } from "@/lib/types/topic";
import { pickVocabulary as pick } from "./vocabulary-pick";

export const inglesAeroporto: TopicData = {
  slug: "aeroporto",
  title: "Aeroporto",
  subtitle: "Do check-in ao desembarque: o inglês de quem viaja de avião",
  categorySlug: "vocabulario",
  accent: "#38bdf8",
  status: "em-construcao",
  scene: "airport",
  intro:
    "Um aeroporto pra explorar do check-in à esteira de bagagem: clique nas pessoas e nos objetos pra ver como se chamam e nos verbos pra ver o aeroporto funcionando.",
  sections: [
    {
      heading: "Check-in",
      body: "Balcão, mala, balança e etiqueta.",
      reusesVocabulary: true,
      vocabList: pick(["airport", "terminal", "counter", "attendant", "passenger", "ticket", "suitcase", "luggage", "tag", "scale", "cart", "check", "weigh", "pack", "carry"]),
    },
    {
      heading: "Painel",
      body: "Voos, horários, atrasos e cancelamentos.",
      reusesVocabulary: true,
      vocabList: pick(["departure", "depart", "flight", "delay", "late", "cancel", "clock", "time"]),
    },
    {
      heading: "Segurança e imigração",
      body: "Fila, raio-x, passaporte e alfândega.",
      reusesVocabulary: true,
      vocabList: pick(["security", "line", "scanner", "scan", "tray", "officer", "passport", "visa", "stamp", "customs"]),
    },
    {
      heading: "Portão e pista",
      body: "Embarque, espera e o avião saindo.",
      reusesVocabulary: true,
      vocabList: pick(["gate", "board", "seat", "wait", "window", "plane", "runway", "tower", "pilot", "take", "land", "fly"]),
    },
    {
      heading: "Desembarque",
      body: "Chegada e retirada de bagagem.",
      reusesVocabulary: true,
      vocabList: pick(["arrival", "arrive", "carousel"]),
    },
  ],
  relatedSlugs: ["verbos", "geral"],
};
