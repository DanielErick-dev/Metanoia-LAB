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
  initialMode = "script",
}: {
  kind: SituationKind;
  title: string;
  accent: string;
  onExit: () => void;
  initialMode?: "script" | "free";
}) {
  const [mode, setMode] = useState(initialMode);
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
