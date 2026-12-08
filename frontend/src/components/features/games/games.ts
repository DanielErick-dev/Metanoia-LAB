import { ComponentType } from "react";
import { TopicData } from "@/lib/types/topic";
import { Dialogue, DialogueSceneProps } from "@/lib/types/dialogue";
import { cafeDialogue } from "@/lib/dialogues/cafe";
import { CafeScene } from "./CafeScene";

export interface GameConfig {
  dialogue: Dialogue;
  Scene: ComponentType<DialogueSceneProps>;
}

export const GAMES: Record<NonNullable<TopicData["game"]>, GameConfig> = {
  cafe: { dialogue: cafeDialogue, Scene: CafeScene },
};
