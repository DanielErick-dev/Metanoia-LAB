"use client";

import { useState } from "react";
import { SituationKind } from "@/lib/types/dialogue";
import { GAME_BACKGROUNDS } from "@/lib/stage-backgrounds";
import { GAMES } from "./games";
import { DialogueGame } from "./DialogueGame";
import { FreeTalkGame } from "./FreeTalkGame";

export function SituationGame({
  kind,
  title,
  accent,
  onExit,
}: {
  kind: SituationKind;
  title: string;
  accent: string;
  onExit: () => void;
}) {
  const [mode, setMode] = useState<"script" | "free">("script");
  const game = GAMES[kind];
  const background = GAME_BACKGROUNDS[kind];

  if (mode === "free") {
    return (
      <FreeTalkGame
        kind={kind}
        game={game}
        background={background}
        title={title}
        accent={accent}
        onExit={onExit}
        onScript={() => setMode("script")}
      />
    );
  }

  return (
    <DialogueGame kind={kind} game={game} background={background} title={title} accent={accent} onExit={onExit} onFreeTalk={() => setMode("free")} />
  );
}
