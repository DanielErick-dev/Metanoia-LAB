import { TopicData } from "@/lib/types/topic";

export const inglesSituacaoAeroportoCheckIn: TopicData = {
  slug: "aeroporto-check-in",
  title: "Aeroporto: check-in",
  subtitle: "Faça o check-in no balcão da companhia aérea, do destino ao cartão de embarque, falando com a atendente em inglês",
  categorySlug: "situacoes",
  accent: "#60a5fa",
  status: "em-construcao",
  game: "checkin",
  intro:
    "O balcão de check-in de um aeroporto: a atendente fala em inglês e você responde escolhendo a frase ou falando no microfone. Destino, passaporte, bagagem, assento e cartão de embarque, e no final aparece o que soaria mais natural.",
  sections: [],
  relatedSlugs: ["aeroporto", "cafeteria", "cidade"],
};
