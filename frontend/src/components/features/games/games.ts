import { ComponentType } from "react";
import { Dialogue, DialogueSceneProps, SituationKind } from "@/lib/types/dialogue";
import { cafeDialogue } from "@/lib/dialogues/cafe";
import { checkinDialogue } from "@/lib/dialogues/airport-checkin";
import { CafeScene } from "./CafeScene";
import { CheckinScene } from "./CheckinScene";
import { pharmacyDialogue } from "@/lib/dialogues/pharmacy";
import { supermarketDialogue } from "@/lib/dialogues/supermarket";
import { PharmacyScene } from "./PharmacyScene";
import { SupermarketScene } from "./SupermarketScene";
import { interviewDialogue } from "@/lib/dialogues/interview";
import { InterviewScene } from "./InterviewScene";

export interface GameConfig {
  dialogue: Dialogue;
  Scene: ComponentType<DialogueSceneProps>;
}

export const GAMES: Record<SituationKind, GameConfig> = {
  cafe: { dialogue: cafeDialogue, Scene: CafeScene },
  checkin: { dialogue: checkinDialogue, Scene: CheckinScene },
  pharmacy: { dialogue: pharmacyDialogue, Scene: PharmacyScene },
  supermarket: { dialogue: supermarketDialogue, Scene: SupermarketScene },
  interview: { dialogue: interviewDialogue, Scene: InterviewScene },
};
