"use client";

import { createContext, useContext, useEffect } from "react";
import type { DialogueMood } from "@/lib/types/dialogue";

export interface StageBridge {
  onCharacter: (mood: DialogueMood, talking: boolean) => void;
}

export const EmbeddedStage = createContext<StageBridge | null>(null);

export function useEmbeddedStage(mood: DialogueMood, talking: boolean): boolean {
  const stage = useContext(EmbeddedStage);
  useEffect(() => {
    stage?.onCharacter(mood, talking);
  }, [stage, mood, talking]);
  return stage !== null;
}
