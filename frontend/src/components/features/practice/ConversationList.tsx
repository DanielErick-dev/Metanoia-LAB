"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { SituationKind } from "@/lib/types/dialogue";
import { GAME_BACKGROUNDS } from "@/lib/stage-backgrounds";
import { SERIF } from "@/lib/fonts";

const SituationGame = dynamic(() => import("@/components/features/games/SituationGame").then((module) => module.SituationGame), { ssr: false });

type ConversationMode = "script" | "free";

interface Conversation {
  kind: SituationKind;
  title: string;
  accent: string;
  goal: string;
}

const CONVERSATIONS: Conversation[] = [
  { kind: "cafe", title: "Cafeteria", accent: "#34d399", goal: "Peça uma bebida no balcão, do oi ao pagamento." },
  { kind: "pharmacy", title: "Farmácia", accent: "#2dd4bf", goal: "Explique o que está sentindo e entenda como tomar o remédio." },
  { kind: "supermarket", title: "Supermercado", accent: "#fbbf24", goal: "Passe as compras no caixa e responda às perguntas de sempre." },
  { kind: "checkin", title: "Aeroporto: check-in", accent: "#60a5fa", goal: "Despache a mala, escolha o assento e pegue o cartão de embarque." },
  { kind: "interview", title: "Entrevista de emprego (dev)", accent: "#fb923c", goal: "Apresente-se, fale de um projeto e de um bug difícil." },
];

const BUTTON = "cursor-pointer text-sm px-4 py-2 rounded-full border transition-colors hover:brightness-125";

export function ConversationList() {
  const [playing, setPlaying] = useState<{ conversation: Conversation; mode: ConversationMode } | null>(null);

  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CONVERSATIONS.map((conversation) => (
          <li
            key={conversation.kind}
            className="rounded-2xl border border-stone-800 p-5 flex flex-col"
            style={{ backgroundColor: GAME_BACKGROUNDS[conversation.kind] }}
          >
            <h3 className="text-lg font-semibold text-white" style={SERIF}>
              {conversation.title}
            </h3>
            <p className="text-sm text-stone-400 mt-1 mb-5 flex-1">{conversation.goal}</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setPlaying({ conversation, mode: "script" })}
                className={`${BUTTON} font-medium`}
                style={{ color: "#17110c", backgroundColor: conversation.accent, borderColor: conversation.accent }}
              >
                Com respostas prontas
              </button>
              <button
                type="button"
                onClick={() => setPlaying({ conversation, mode: "free" })}
                className={BUTTON}
                style={{ color: conversation.accent, borderColor: `${conversation.accent}55`, backgroundColor: `${conversation.accent}14` }}
              >
                Conversa livre com IA
              </button>
            </div>
          </li>
        ))}
      </ul>
      {playing && (
        <SituationGame
          kind={playing.conversation.kind}
          title={playing.conversation.title}
          accent={playing.conversation.accent}
          initialMode={playing.mode}
          onExit={() => setPlaying(null)}
        />
      )}
    </>
  );
}
