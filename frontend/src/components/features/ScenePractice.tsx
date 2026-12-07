"use client";

import { useEffect, useRef, useState } from "react";
import { VocabEntry } from "@/lib/types/topic";
import { speak } from "@/lib/speak";
import { SceneConfig, centerOn, sceneActionFor } from "./scenes";
import { SceneContext } from "./SceneSpot";
import styles from "./Scene.module.css";

const SANS = { fontFamily: "var(--font-dm-sans), sans-serif" };
const SERIF = { fontFamily: "var(--font-lora), Georgia, serif" };
const NEXT_DELAY = 1600;

type Clue = "en" | "pt" | "audio";
type Mode = "mix" | Clue;
type Exercise = "objects" | "actions";
type Phase = "setup" | "playing" | "done";
type Feedback = { kind: "wrong"; term: string } | { kind: "right" } | { kind: "reveal" } | null;

interface Item {
  key: string;
  prompt: string;
  translation: string;
  answers: string[];
  action: string | null;
}

interface Round {
  queue: Item[];
  clues: Clue[];
  index: number;
  misses: number;
  firstTry: number;
  missed: Item[];
}

const MODES: { value: Mode; label: string; note: string }[] = [
  { value: "mix", label: "Misturado", note: "Ora a palavra em inglês, ora em português" },
  { value: "en", label: "Inglês", note: "A palavra em inglês, com a pronúncia" },
  { value: "pt", label: "Português", note: "A tradução, você lembra o objeto" },
  { value: "audio", label: "Só áudio", note: "Difícil: só a voz, sem a palavra" },
];

const SIZES = [5, 10, 20];

const EXERCISES: { value: Exercise; label: string; note: string }[] = [
  { value: "objects", label: "Objetos", note: "Where is…? Encontre o objeto pelo nome" },
  { value: "actions", label: "Ações", note: "Leia a ordem e clique no que usaria pra fazer" },
];

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function clueFor(mode: Mode): Clue {
  if (mode !== "mix") return mode;
  return Math.random() < 0.5 ? "en" : "pt";
}

function announce(item: Item, clue: Clue) {
  if (clue !== "pt") speak(item.prompt);
}

function Highlight({ text, word, accent }: { text: string; word: string; accent: string }) {
  const at = text.toLowerCase().indexOf(word.toLowerCase());
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <span style={{ color: accent }}>{text.slice(at, at + word.length)}</span>
      {text.slice(at + word.length)}
    </>
  );
}

function Choice({ on, accent, onClick, children }: { on: boolean; accent: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={onClick}
      className="text-left px-4 py-3 rounded-xl border cursor-pointer transition-colors"
      style={{
        borderColor: on ? `${accent}aa` : "#44403c",
        backgroundColor: on ? `${accent}1f` : "rgba(28, 25, 23, 0.6)",
      }}
    >
      {children}
    </button>
  );
}

export function ScenePractice({
  config,
  entries,
  accent,
  title,
  onExit,
}: {
  config: SceneConfig;
  entries: VocabEntry[];
  accent: string;
  title: string;
  onExit: () => void;
}) {
  const { Scene } = config;
  const scroller = useRef<HTMLDivElement>(null);
  const startButton = useRef<HTMLButtonElement>(null);
  const [phase, setPhase] = useState<Phase>("setup");
  const [exercise, setExercise] = useState<Exercise>("objects");
  const [mode, setMode] = useState<Mode>("mix");
  const [size, setSize] = useState(10);
  const [round, setRound] = useState<Round | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);

  const target = round && phase === "playing" ? round.queue[round.index] : null;
  const clue = round && phase === "playing" ? round.clues[round.index] : null;
  const isRepeat = round !== null && target !== null && round.queue.indexOf(target) < round.index;
  const isMission = exercise === "actions";
  const heading = isMission ? "Ações" : "Where is…?";
  const revealed = feedback?.kind === "right" || feedback?.kind === "reveal";

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
      window.speechSynthesis?.cancel();
    };
  }, []);

  const exitRef = useRef(onExit);
  useEffect(() => {
    exitRef.current = onExit;
  });

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") exitRef.current();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (phase === "setup") startButton.current?.focus();
  }, [phase]);

  function translationOf(term: string) {
    return entries.find((item) => item.term === term)?.translation ?? "";
  }

  function buildPool(): Item[] {
    const onScreen = new Set(
      Array.from(scroller.current?.querySelectorAll("[role=button][aria-label]") ?? []).map((node) => node.getAttribute("aria-label") ?? ""),
    );
    if (exercise === "actions") {
      return (config.practice?.missions ?? [])
        .filter((mission) => mission.answers.some((answer) => onScreen.has(answer)))
        .map((mission) => ({
          key: mission.verb,
          prompt: mission.sentence,
          translation: mission.translation,
          answers: mission.answers.filter((answer) => onScreen.has(answer)),
          action: config.actions.has(mission.verb) ? mission.verb : null,
        }));
    }
    const skip = new Set(config.practice?.skip ?? []);
    return entries
      .filter((entry) => onScreen.has(entry.term) && !skip.has(entry.term))
      .map((entry) => ({
        key: entry.term,
        prompt: entry.term,
        translation: entry.translation,
        answers: [entry.term],
        action: sceneActionFor(config, entry.term),
      }));
  }

  function start() {
    const queue = shuffle(buildPool()).slice(0, size);
    const clues = queue.map(() => clueFor(mode));
    setRound({ queue, clues, index: 0, misses: 0, firstTry: 0, missed: [] });
    setFeedback(null);
    setPhase("playing");
    announce(queue[0], clues[0]);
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
    announce(round.queue[index], round.clues[index]);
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
    if (target.answers.includes(term)) {
      speak(target.prompt);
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
      centerOn(scroller.current, config, target.answers[0], true);
      return;
    }
    setRound({ ...round, misses, missed });
    setFeedback({ kind: "wrong", term });
  }

  const active = revealed && target ? target.answers[0] : feedback?.kind === "wrong" ? feedback.term : null;
  const action = feedback?.kind === "right" && target ? target.action : null;
  const total = round ? new Set(round.queue.map((item) => item.key)).size : 0;
  const position = round ? Math.min(round.index + 1, round.queue.length) : 0;
  const showWord = clue === "en" || revealed;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Prática: ${title}`}
      className="fixed inset-0 z-50 flex flex-col text-stone-100"
      style={{ ...SANS, backgroundColor: "#0c0907" }}
    >
      <div className="flex items-center justify-between gap-4 px-4 sm:px-8 py-3 border-b border-stone-800/80">
        <span className="text-xs font-bold tracking-[0.16em] uppercase" style={{ color: accent }}>
          {heading} · {title}
        </span>
        <div className="flex items-center gap-4">
          {phase === "playing" && round && (
            <span className="text-xs uppercase tracking-[0.14em] text-stone-400">
              {isRepeat ? "De novo" : `${position} de ${round.queue.length}`} · {round.firstTry} de primeira
            </span>
          )}
          <button
            type="button"
            onClick={onExit}
            aria-label="Sair da prática"
            className="w-9 h-9 rounded-full border border-stone-700 text-stone-300 hover:border-stone-500 hover:text-white cursor-pointer transition-colors"
          >
            ✕
          </button>
        </div>
      </div>

      {phase === "playing" && round && target && (
        <div aria-live="polite" className="px-4 sm:px-8 pt-5 pb-4 flex flex-col items-center text-center gap-2 min-h-[9.5rem]">
          <span className="text-sm text-stone-400">
            {isMission ? (clue === "pt" && !revealed ? "O que você usaria pra…" : "What would you use to…") : clue === "pt" && !revealed ? "Onde está…" : "Where is…"}
          </span>
          <div className="flex items-center gap-3">
            {showWord ? (
              <span className={`${isMission ? "text-3xl sm:text-4xl" : "text-4xl sm:text-5xl"} font-semibold text-white`} style={SERIF}>
                {isMission ? <Highlight text={target.prompt} word={target.key} accent={accent} /> : target.prompt}
              </span>
            ) : clue === "pt" ? (
              <span className={`${isMission ? "text-3xl sm:text-4xl" : "text-4xl sm:text-5xl"} font-semibold text-white`} style={SERIF}>
                {target.translation}
              </span>
            ) : (
              <span className="text-4xl sm:text-5xl font-semibold text-stone-600" style={SERIF}>
                ? ? ?
              </span>
            )}
            {clue !== "pt" && (
              <button
                type="button"
                onClick={() => speak(target.prompt)}
                aria-label="Ouvir de novo"
                className="w-10 h-10 inline-flex items-center justify-center rounded-full border cursor-pointer transition-opacity hover:opacity-80"
                style={{ color: accent, borderColor: `${accent}70` }}
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor" />
                  <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                  <path d="M18.5 5.5a9 9 0 0 1 0 13" />
                </svg>
              </button>
            )}
          </div>

          {feedback === null && (
            <p className="text-sm text-stone-500">{isMission ? "Clique no que você usaria na cozinha." : "Clique no objeto na cozinha."}</p>
          )}
          {feedback?.kind === "wrong" && (
            <p className="text-stone-300">
              Não é esse: você clicou em <strong className="text-white">{feedback.term}</strong>
              {translationOf(feedback.term) && <> ({translationOf(feedback.term)})</>}. Tente de novo.
            </p>
          )}
          {feedback?.kind === "right" && (
            <p className="text-emerald-400">
              Isso! <span className="text-stone-300">{target.translation}</span>
            </p>
          )}
          {feedback?.kind === "reveal" && (
            <div className="flex flex-wrap items-center justify-center gap-3">
              <p className="text-amber-300">
                {isMission ? `Use: ${target.answers.join(" ou ")}` : "Está destacado na cena"}:{" "}
                <span className="text-stone-300">{target.translation}</span>. Volta no fim.
              </p>
              <button
                type="button"
                onClick={advance}
                className="text-sm font-semibold px-5 py-2 rounded-full cursor-pointer transition-opacity hover:opacity-85"
                style={{ backgroundColor: accent, color: "#14100c" }}
              >
                Próxima
              </button>
            </div>
          )}
        </div>
      )}

      <div className="relative flex-1 min-h-0 flex items-center">
        <div ref={scroller} className={`${styles.scroller} w-full`}>
          <SceneContext.Provider
            value={{ active, showLabels: false, standIns: {}, onSelect: phase === "playing" ? choose : () => {} }}
          >
            <Scene action={action} />
          </SceneContext.Provider>
        </div>

        {phase !== "playing" && (
          <div className="absolute inset-0 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[3px]">
            <div className="w-full max-w-lg max-h-full overflow-y-auto rounded-3xl border border-stone-700 bg-stone-900/95 p-6 sm:p-8 shadow-2xl">
              {phase === "setup" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-3xl font-semibold text-white" style={SERIF}>
                      Praticar na {title.toLowerCase()}
                    </h2>
                    <p className="text-stone-300 mt-2">
                      Os nomes somem e você responde clicando na cena. Errou duas vezes, a cena mostra a resposta e ela volta no fim da rodada.
                    </p>
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-[0.14em] text-stone-500 mb-2">Exercício</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="radiogroup" aria-label="Exercício">
                      {EXERCISES.map((option) => (
                        <Choice key={option.value} on={option.value === exercise} accent={accent} onClick={() => setExercise(option.value)}>
                          <span className="block text-sm font-semibold" style={{ color: option.value === exercise ? accent : "#e7e5e4" }}>
                            {option.label}
                          </span>
                          <span className="block text-xs text-stone-400 mt-0.5">{option.note}</span>
                        </Choice>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-[0.14em] text-stone-500 mb-2">Pista</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="radiogroup" aria-label="Tipo de pista">
                      {MODES.map((option) => (
                        <Choice key={option.value} on={option.value === mode} accent={accent} onClick={() => setMode(option.value)}>
                          <span className="block text-sm font-semibold" style={{ color: option.value === mode ? accent : "#e7e5e4" }}>
                            {option.label}
                          </span>
                          <span className="block text-xs text-stone-400 mt-0.5">{option.note}</span>
                        </Choice>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-[0.14em] text-stone-500 mb-2">Palavras por rodada</p>
                    <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Palavras por rodada">
                      {SIZES.map((value) => (
                        <Choice key={value} on={value === size} accent={accent} onClick={() => setSize(value)}>
                          <span className="block text-center text-lg font-semibold" style={{ color: value === size ? accent : "#e7e5e4" }}>
                            {value}
                          </span>
                        </Choice>
                      ))}
                    </div>
                  </div>

                  <button
                    ref={startButton}
                    type="button"
                    onClick={start}
                    className="w-full text-base font-semibold py-3 rounded-full cursor-pointer transition-opacity hover:opacity-85"
                    style={{ backgroundColor: accent, color: "#14100c" }}
                  >
                    Entrar na {title.toLowerCase()}
                  </button>
                </div>
              )}

              {phase === "done" && round && (
                <div className="space-y-5">
                  <div>
                    <p className="text-xs uppercase tracking-[0.14em] text-stone-500">Fim da rodada</p>
                    <h2 className="text-3xl font-semibold text-white mt-1" style={SERIF}>
                      {round.firstTry} de {total} de primeira
                    </h2>
                  </div>
                  {round.missed.length > 0 ? (
                    <div>
                      <p className="text-xs uppercase tracking-[0.14em] text-stone-500 mb-2">Pra revisar</p>
                      <ul className="space-y-1">
                        {round.missed.map((item) => (
                          <li key={item.key} style={SERIF}>
                            <span className="text-white">{item.prompt}</span>
                            <span className="text-stone-400"> · {item.translation}</span>
                            {isMission && <span className="text-stone-500"> ({item.answers.join(" / ")})</span>}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <p className="text-stone-300">Acertou todas sem errar nenhuma.</p>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={start}
                      className="text-sm font-semibold py-3 rounded-full cursor-pointer transition-opacity hover:opacity-85"
                      style={{ backgroundColor: accent, color: "#14100c" }}
                    >
                      Nova rodada
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhase("setup")}
                      className="text-sm py-3 rounded-full border border-stone-700 text-stone-300 hover:border-stone-500 cursor-pointer transition-colors"
                    >
                      Mudar as opções
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
