"use client";

import { useState } from "react";
import { GAMES } from "./games";
import { DialogueGame } from "./DialogueGame";
import { GAME_BACKGROUNDS } from "@/lib/stage-backgrounds";

export function GameExperience({ kind, title, accent }: { kind: keyof typeof GAMES; title: string; accent: string }) {
  const game = GAMES[kind];
  const { Scene } = game;
  const background = GAME_BACKGROUNDS[kind];
  const [playing, setPlaying] = useState(false);

  return (
    <div className="relative rounded-3xl overflow-hidden border border-stone-800 aspect-[16/9] sm:aspect-[16/7]" style={{ backgroundColor: background }}>
      <Scene talking={false} mood="neutral" served={false} state={{}} />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/45 text-center px-4">
        <p className="text-stone-200 max-w-md" style={{ fontFamily: "var(--font-dm-sans), sans-serif" }}>
          {game.dialogue.goal}
        </p>
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="text-base font-semibold px-7 py-3 rounded-full cursor-pointer transition-opacity hover:opacity-85"
          style={{ backgroundColor: accent, color: "#14100c", fontFamily: "var(--font-dm-sans), sans-serif" }}
        >
          Entrar na {game.dialogue.place}
        </button>
      </div>
      {playing && <DialogueGame game={game} background={background} title={title} accent={accent} onExit={() => setPlaying(false)} />}
    </div>
  );
}
