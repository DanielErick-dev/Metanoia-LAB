import { TopicData } from "@/lib/types/topic";
import { pickVocabulary as pick } from "./vocabulary-pick";

export const inglesFarmacia: TopicData = {
  slug: "farmacia",
  title: "Farmácia",
  subtitle: "Do corredor ao balcão: remédios, sintomas e o que pedir ao farmacêutico",
  categorySlug: "vocabulario",
  accent: "#2dd4bf",
  status: "em-construcao",
  scene: "pharmacy",
  intro:
    "Uma farmácia pra explorar: clique nos produtos, nas pessoas e nos sintomas pra ver como se chamam e nos verbos pra ver cada coisa acontecendo.",
  sections: [
    {
      heading: "Entrada e corredor",
      body: "O que fica nas prateleiras, à mão de quem passa.",
      reusesVocabulary: true,
      vocabList: pick(["pharmacy", "basket", "aisle", "shelf", "toothpaste", "toothbrush", "shampoo", "soap", "sunscreen", "vitamin", "cotton", "mask"]),
    },
    {
      heading: "Balcão",
      body: "Receita, remédio e quem entende de dose.",
      reusesVocabulary: true,
      vocabList: pick(["counter", "pharmacist", "prescription", "prescribe", "medicine", "drug", "painkiller", "pill", "tablet", "capsule", "syrup", "dose", "bottle", "shake", "take", "swallow"]),
    },
    {
      heading: "Primeiros socorros",
      body: "Curativo, pomada e termômetro.",
      reusesVocabulary: true,
      vocabList: pick(["bandage", "cream", "ointment", "syringe", "thermometer", "drop", "apply", "rub", "heal", "cure"]),
    },
    {
      heading: "Sintomas",
      body: "O que você conta pro farmacêutico.",
      reusesVocabulary: true,
      vocabList: pick(["sick", "flu", "cold", "fever", "temperature", "cough", "sneeze", "sore", "headache", "pain", "ache", "hurt", "allergy"]),
    },
    {
      heading: "Caixa",
      body: "Pagar, pegar a nota e subir na balança.",
      reusesVocabulary: true,
      vocabList: pick(["cashier", "receipt", "pay", "scale", "weigh", "measure"]),
    },
  ],
  relatedSlugs: ["verbos", "geral"],
};
