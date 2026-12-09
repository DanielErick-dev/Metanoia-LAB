import { TopicData } from "@/lib/types/topic";

export const SCENE_BACKGROUNDS: Record<NonNullable<TopicData["scene"]>, string> = {
  kitchen: "#14100c",
  church: "#100e18",
  chess: "#0d1210",
  airport: "#0f1623",
  pharmacy: "#0c1a19",
};

export const GAME_BACKGROUNDS: Record<NonNullable<TopicData["game"]>, string> = {
  cafe: "#24180f",
};
