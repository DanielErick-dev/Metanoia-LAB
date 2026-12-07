"use client";

import { useEffect, useRef, useState } from "react";
import { VocabEntry } from "@/lib/types/topic";
import { speak } from "@/lib/speak";
import { SceneConfig, centerOn, sceneActionFor } from "./scenes";
import { SceneContext } from "./SceneSpot";
import styles from "./Scene.module.css";

const SANS = { fontFamily: "var(--font-dm-sans), sans-serif" };
const SERIF = { fontFamily: "var(--font-lora), Georgia, serif" };
const ROUND_SIZE = 10;
const NEXT_DELAY = 1600;

type Clue = "en" | "pt" | "audio";
type Mode = Clue | "mix";
type Phase = "intro" | "playing" | "done";
type Feedback = { kind: "wrong"; term: string } | { kind: "right" } | { kind: "reveal" } | null;

interface Round {
  queue: string[];
  clues: Clue[];
  index: number;
  misses: number;
  firstTry: number;
  missed: string[];
}

const MODES: { value: Mode; label: string }[] = [
  { value: "mix", label: "Misturado" },
  { value: "en", label: "Inglês" },
  { value: "pt", label: "Português" },
  { value: "audio", label: "Áudio" },
];

const CLUES: Clue[] = ["en", "pt", "audio"];

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function clueFor(mode: Mode): Clue {
  return mode === "mix" ? CLUES[Math.floor(Math.random() * CLUES.length)] : mode;
}

export function ScenePractice({
  config,
  entries,
  accent,
  onExit,
}: {
  config: SceneConfig;
  entries: VocabEntry[];
  accent: string;
  onExit: () => void;
}) {
  const { Scene } = config;
  const scroller = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("intro");
  const [mode, setMode] = useState<Mode>("mix");
  const [round, setRound] = useState<Round | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);

  const target = round && phase === "playing" ? round.queue[round.index] : null;
  const clue = round && phase === "playing" ? round.clues[round.index] : null;
  const targetEntry = entries.find((item) => item.term === target);
  const isRepeat = round !== null && target !== null && round.queue.indexOf(target) < round.index;
  const revealed = feedback?.kind === "right" || feedback?.kind === "reveal";

  function translationOf(term: string) {
    return entries.find((item) => item.term === term)?.translation ?? "";
  }

  function start() {
    const onScreen = new Set(
      Array.from(scroller.current?.querySelectorAll("[role=button][aria-label]") ?? []).map((node) => node.getAttribute("aria-label")),
    );
    const skip = new Set(config.practice?.skip ?? []);
    const pool = entries.map((item) => item.term).filter((term) => onScreen.has(term) && !skip.has(term));
    const queue = shuffle(pool).slice(0, ROUND_SIZE);
    const clues = queue.map(() => clueFor(mode));
    setRound({ queue, clues, index: 0, misses: 0, firstTry: 0, missed: [] });
    setFeedback(null);
    setPhase("playing");
    if (clues[0] === "audio") speak(queue[0]);
  }

  function advance() {
    if (!round) return;
    const index = round.index + 1;
    setFeedback(null);
    if (index >= round.queue.length) {
      setPhase("done");
      return;
    }
    setRound({ ...round, index, misses: 0 });
    if (round.clues[index] === "audio") speak(round.queue[index]);
  }

  const advanceRef = useRef(advance);
  useEffect(() => {
    advanceRef.current = advance;
  });

  useEffect(() => {
    if (feedback?.kind !== "right") return;
    const timer = window.setTimeout(() => advanceRef.current(), NEXT_DELAY);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  function choose(term: string) {
    if (!round || !target || revealed) return;
    if (term === target) {
      speak(target);
      const firstTry = round.misses === 0 && !isRepeat && !round.missed.includes(target);
      setRound({ ...round, firstTry: round.firstTry + (firstTry ? 1 : 0) });
      setFeedback({ kind: "right" });
      return;
    }
    const misses = round.misses + 1;
    const missed = round.missed.includes(target) ? round.missed : [...round.missed, target];
    if (misses >= 2) {
      const queue = isRepeat ? round.queue : [...round.queue, target];
      const clues = isRepeat ? round.clues : [...round.clues, clueFor(mode)];
      setRound({ ...round, misses, missed, queue, clues });
      setFeedback({ kind: "reveal" });
      centerOn(scroller.current, config, target, true);
      return;
    }
    setRound({ ...round, misses, missed });
    setFeedback({ kind: "wrong", term });
  }

  const active = revealed ? target : feedback?.kind === "wrong" ? feedback.term : null;
  const action = feedback?.kind === "right" && target ? sceneActionFor(config, target) : null;
  const total = round ? new Set(round.queue).size : 0;
  const position = round ? Math.min(round.index + 1, round.queue.length) : 0;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <p className="text-sm text-stone-400" style={SANS}>
          Where is…? Encontre o objeto na cena, sem os nomes.
        </p>
        <button
          type="button"
          onClick={onExit}
          className="text-xs tracking-wide px-3 py-1.5 rounded-full border border-stone-700 text-stone-300 hover:border-stone-500 cursor-pointer transition-colors"
          style={SANS}
        >
          Sair da prática
        </button>
      </div>

      <div className="rounded-3xl overflow-hidden border border-stone-800">
        <div ref={scroller} className={styles.scroller}>
          <SceneContext.Provider
            value={{ active, showLabels: false, standIns: {}, onSelect: phase === "playing" ? choose : () => {} }}
          >
            <Scene action={action} />
          </SceneContext.Provider>
        </div>
      </div>

      <section aria-live="polite" className="mt-6 rounded-2xl border border-stone-800 bg-stone-900/40 p-5 sm:p-6" style={SANS}>
        {phase === "intro" && (
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-white" style={SERIF}>
              Where is…?
            </h2>
            <p className="text-stone-300">
              Aparece uma palavra e você clica no objeto. São {ROUND_SIZE} palavras por rodada. Errou duas vezes, a cena mostra onde
              está e a palavra volta no fim.
            </p>
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-stone-500 mb-2">Pista</p>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Tipo de pista">
                {MODES.map((option) => {
                  const on = option.value === mode;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setMode(option.value)}
                      className="text-sm px-3 py-1.5 rounded-full border cursor-pointer transition-colors"
                      style={{
                        color: on ? accent : "#d6d3d1",
                        borderColor: on ? `${accent}90` : "#44403c",
                        backgroundColor: on ? `${accent}18` : "transparent",
                      }}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <button
              type="button"
              onClick={start}
              className="text-sm font-semibold px-5 py-2 rounded-full cursor-pointer transition-opacity hover:opacity-85"
              style={{ backgroundColor: accent, color: "#14100c" }}
            >
              Começar
            </button>
          </div>
        )}

        {phase === "playing" && round && target && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 text-xs uppercase tracking-[0.14em] text-stone-500">
              <span>{isRepeat ? "De novo" : `${position} de ${round.queue.length}`}</span>
              <span>
                {round.firstTry} de primeira · {total} palavras
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-stone-400">{clue === "pt" ? "Onde está:" : clue === "audio" ? "Ouça e encontre:" : "Where is:"}</span>
              {clue === "audio" ? (
                <button
                  type="button"
                  onClick={() => speak(target)}
                  className="text-sm px-3 py-1.5 rounded-full border cursor-pointer transition-opacity hover:opacity-80"
                  style={{ color: accent, borderColor: `${accent}60` }}
                >
                  Ouvir de novo
                </button>
              ) : (
                <span className="text-3xl font-semibold text-white" style={SERIF}>
                  {clue === "pt" ? targetEntry?.translation : target}
                </span>
              )}
            </div>

            {feedback?.kind === "wrong" && (
              <p className="text-stone-300">
                Não é esse. Você clicou em <strong className="text-white">{feedback.term}</strong>
                {translationOf(feedback.term) && <> ({translationOf(feedback.term)})</>}. Tente de novo.
              </p>
            )}

            {revealed && (
              <div className="space-y-3">
                <p className={feedback?.kind === "right" ? "text-emerald-400" : "text-amber-300"}>
                  {feedback?.kind === "right" ? "Isso!" : "Está destacado na cena. Essa volta no fim da rodada."}
                </p>
                <p className="text-xl text-white" style={SERIF}>
                  <strong>{target}</strong>
                  <span className="text-stone-300"> · {targetEntry?.translation}</span>
                </p>
                {feedback?.kind === "reveal" && (
                  <button
                    type="button"
                    onClick={advance}
                    className="text-sm font-semibold px-5 py-2 rounded-full cursor-pointer transition-opacity hover:opacity-85"
                    style={{ backgroundColor: accent, color: "#14100c" }}
                  >
                    Próxima
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {phase === "done" && round && (
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-white" style={SERIF}>
              {round.firstTry} de {total} de primeira
            </h2>
            {round.missed.length > 0 ? (
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-stone-500 mb-2">Pra revisar</p>
                <ul className="space-y-1">
                  {round.missed.map((term) => (
                    <li key={term} style={SERIF}>
                      <span className="text-white">{term}</span>
                      <span className="text-stone-400"> · {translationOf(term)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-stone-300">Acertou todas sem errar nenhuma.</p>
            )}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={start}
                className="text-sm font-semibold px-5 py-2 rounded-full cursor-pointer transition-opacity hover:opacity-85"
                style={{ backgroundColor: accent, color: "#14100c" }}
              >
                Nova rodada
              </button>
              <button
                type="button"
                onClick={() => setPhase("intro")}
                className="text-sm px-5 py-2 rounded-full border border-stone-700 text-stone-300 hover:border-stone-500 cursor-pointer transition-colors"
              >
                Trocar a pista
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
