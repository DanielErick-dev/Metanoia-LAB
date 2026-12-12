import { TopicData } from "@/lib/types/topic";
import { SituationKind } from "@/lib/types/dialogue";

export const SCENE_BACKGROUNDS: Record<NonNullable<TopicData["scene"]>, string> = {
  kitchen: "#14100c",
  church: "#100e18",
  chess: "#0d1210",
  airport: "#0f1623",
  pharmacy: "#0c1a19",
};

export const GAME_BACKGROUNDS: Record<SituationKind, string> = {
  cafe: "#24180f",
  checkin: "#0f1623",
  pharmacy: "#0c1a19",
  supermarket: "#111827",
  interview: "#0f172a",
};

export const MAP_BACKGROUNDS: Record<NonNullable<TopicData["map"]>, string> = {
  city: "#0e1116",
};
