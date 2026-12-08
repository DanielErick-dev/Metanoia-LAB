"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import { VocabEntry } from "@/lib/types/topic";
import { speak, stopSpeaking } from "@/lib/speak";
import { shuffle } from "@/lib/random";
import { SERIF } from "@/lib/fonts";
import { SceneConfig, centerOn, sceneActionFor } from "./scenes";
import { SceneContext } from "./SceneSpot";
import { GameToast, useToast } from "@/components/features/games/GameToast";
import { GameShell } from "@/components/features/games/GameShell";
import { AccentButton } from "@/components/features/games/AccentButton";
import { SpeakerIcon } from "@/components/features/topic/SpeakButton";
import styles from "./Scene.module.css";

const NEXT_DELAY = 1600;

type Clue = "word" | "audio";
type Exercise = "objects" | "actions";
type Phase = "setup" | "playing" | "done";
type Feedback = { kind: "wrong"; term: string } | { kind: "right" } | { kind: "reveal" } | null;

interface Item {
  key: string;
  prompt: string;
  answers: string[];
  action: string | null;
}

interface Round {
  queue: Item[];
  index: number;
  misses: number;
  firstTry: number;
  missed: Item[];
}

const CLUES: { value: Clue; label: string; note: string }[] = [
  { value: "word", label: "Palavra", note: "A palavra em inglês na tela; a voz confirma quando você acerta" },
  { value: "audio", label: "Só áudio", note: "Difícil: só a voz, sem a palavra" },
];

const SIZES = [5, 10, 20].map((value) => ({ value, label: String(value) }));

const EXERCISES: { value: Exercise; label: string; note: string }[] = [
  { value: "objects", label: "Objetos", note: "Where is…? Encontre o objeto pelo nome" },
  { value: "actions", label: "Ações", note: "Leia a frase e clique em quem ou no que combina" },
];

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

function Choice({ on, accent, onClick, children }: { on: boolean; accent: string; onClick: () => void; children: ReactNode }) {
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

function ChoiceGroup<T extends string | number>({
  label,
  options,
  value,
  accent,
  columns,
  onChange,
}: {
  label: string;
  options: { value: T; label: string; note?: string }[];
  value: T;
  accent: string;
  columns: string;
  onChange: (value: T) => void;
}) {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.14em] text-stone-500 mb-2">{label}</p>
      <div className={`grid gap-2 ${columns}`} role="radiogroup" aria-label={label}>
        {options.map((option) => (
          <Choice key={option.value} on={option.value === value} accent={accent} onClick={() => onChange(option.value)}>
            <span
              className={`block font-semibold ${option.note ? "text-sm" : "text-center text-lg"}`}
              style={{ color: option.value === value ? accent : "#e7e5e4" }}
            >
              {option.label}
            </span>
            {option.note && <span className="block text-xs text-stone-400 mt-0.5">{option.note}</span>}
          </Choice>
        ))}
      </div>
    </div>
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
  const [phase, setPhase] = useState<Phase>("setup");
  const [exercise, setExercise] = useState<Exercise>("objects");
  const [clue, setClue] = useState<Clue>("word");
  const { toast, notify, clear } = useToast();
  const [size, setSize] = useState(10);
  const [round, setRound] = useState<Round | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);

  const target = round && phase === "playing" ? (round.queue[round.index] ?? null) : null;
  const isRepeat = round !== null && target !== null && round.queue.indexOf(target) < round.index;
  const isMission = exercise === "actions";
  const heading = isMission ? "Ações" : "Where is…?";
  const place = config.practice?.place ?? "scene";
  const revealed = feedback?.kind === "right" || feedback?.kind === "reveal";

  useEffect(() => stopSpeaking, []);

  function buildPool(): Item[] {
    const onScreen = new Set(
      Array.from(scroller.current?.querySelectorAll<SVGElement>("[data-spot]") ?? []).map((node) => node.dataset.spot ?? ""),
    );
    if (exercise === "actions") {
      return (config.practice?.missions ?? [])
        .filter((mission) => mission.answers.some((answer) => onScreen.has(answer)))
        .map((mission) => ({
          key: mission.verb,
          prompt: mission.sentence,
          answers: mission.answers.filter((answer) => onScreen.has(answer)),
          action: mission.action ?? (config.actions.has(mission.verb) ? mission.verb : null),
        }));
    }
    const skip = new Set(config.practice?.skip ?? []);
    return entries
      .filter((entry) => onScreen.has(entry.term) && !skip.has(entry.term))
      .map((entry) => ({
        key: entry.term,
        prompt: entry.term,
        answers: [entry.term],
        action: sceneActionFor(config, entry.term),
      }));
  }

  function start() {
    const queue = shuffle(buildPool()).slice(0, size);
    if (queue.length === 0) {
      setPhase("setup");
      return;
    }
    setRound({ queue, index: 0, misses: 0, firstTry: 0, missed: [] });
    setFeedback(null);
    clear();
    setPhase("playing");
    if (clue === "audio" && queue[0]) speak(queue[0].prompt);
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
    const next = round.queue[index];
    if (clue === "audio" && next) speak(next.prompt);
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
      if (clue === "word") speak(target.prompt);
      notify("right", `Correct! ${term}`);
      const firstTry = round.misses === 0 && !isRepeat && !round.missed.includes(target);
      setRound({ ...round, firstTry: round.firstTry + (firstTry ? 1 : 0) });
      setFeedback({ kind: "right" });
      return;
    }
    const misses = round.misses + 1;
    const missed = round.missed.includes(target) ? round.missed : [...round.missed, target];
    if (misses >= 2) {
      const queue = isRepeat ? round.queue : [...round.queue, target];
      setRound({ ...round, misses, missed, queue });
      setFeedback({ kind: "reveal" });
      notify("reveal", isMission ? `Use: ${target.answers.join(" or ")}` : `Here it is: ${target.prompt}`, 2800);
      centerOn(scroller.current, config, target.answers[0] ?? target.key, true);
      return;
    }
    setRound({ ...round, misses, missed });
    setFeedback({ kind: "wrong", term });
    notify("wrong", `Not this one: ${term}`);
  }

  const active = revealed && target ? (target.answers[0] ?? null) : feedback?.kind === "wrong" ? feedback.term : null;
  const action = feedback?.kind === "right" && target ? target.action : null;
  const total = round ? new Set(round.queue.map((item) => item.key)).size : 0;
  const position = round ? Math.min(round.index + 1, round.queue.length) : 0;
  const showWord = clue === "word" || revealed;

  const hud = phase === "playing" && round && target && (
    <div className="px-4 sm:px-8 pt-5 pb-4 flex flex-col items-center text-center gap-2">
      <span className="text-sm text-stone-400">{isMission ? (config.practice?.missionQuestion ?? "What would you use?") : "Where is…"}</span>
      <div className="flex items-center gap-3">
        {showWord ? (
          <span className={`${isMission ? "text-3xl sm:text-4xl" : "text-4xl sm:text-5xl"} font-semibold text-white`} style={SERIF}>
            {isMission ? <Highlight text={target.prompt} word={target.key} accent={accent} /> : target.prompt}
          </span>
        ) : (
          <span className="text-4xl sm:text-5xl font-semibold text-stone-600" style={SERIF}>
            ? ? ?
          </span>
        )}
        {clue === "audio" && (
          <button
            type="button"
            onClick={() => speak(target.prompt)}
            aria-label="Ouvir de novo"
            className="w-10 h-10 inline-flex items-center justify-center rounded-full border cursor-pointer transition-opacity hover:opacity-80"
            style={{ color: accent, borderColor: `${accent}70` }}
          >
            <SpeakerIcon />
          </button>
        )}
      </div>
      {feedback?.kind === "reveal" ? (
        <AccentButton accent={accent} onClick={advance} className="text-sm px-5 py-2">
          Next
        </AccentButton>
      ) : (
        <p className="text-sm text-stone-500">{isMission ? (config.practice?.missionHint ?? "Click what you would use.") : `Find it in the ${place}.`}</p>
      )}
    </div>
  );

  const setup = (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-semibold text-white" style={SERIF}>
          Praticar · {title}
        </h2>
        <p className="text-stone-300 mt-2">
          Os nomes somem e você responde clicando na cena. Errou duas vezes, a cena mostra a resposta e ela volta no fim da rodada.
        </p>
      </div>
      <ChoiceGroup label="Exercício" options={EXERCISES} value={exercise} accent={accent} columns="grid-cols-1 sm:grid-cols-2" onChange={setExercise} />
      <ChoiceGroup label="Pista" options={CLUES} value={clue} accent={accent} columns="grid-cols-1 sm:grid-cols-2" onChange={setClue} />
      <ChoiceGroup label="Palavras por rodada" options={SIZES} value={size} accent={accent} columns="grid-cols-3" onChange={setSize} />
      <AccentButton accent={accent} onClick={start} className="w-full text-base py-3">
        {config.practice?.enterLabel ?? "Começar"}
      </AccentButton>
    </div>
  );

  const summary = round && (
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
                {isMission && <span className="text-stone-500"> · {item.answers.join(" / ")}</span>}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-stone-300">Acertou todas sem errar nenhuma.</p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <AccentButton accent={accent} onClick={start} className="text-sm py-3">
          Nova rodada
        </AccentButton>
        <button
          type="button"
          onClick={() => setPhase("setup")}
          className="text-sm py-3 rounded-full border border-stone-700 text-stone-300 hover:border-stone-500 cursor-pointer transition-colors"
        >
          Mudar as opções
        </button>
      </div>
    </div>
  );

  return (
    <GameShell
      title={`${heading} · ${title}`}
      status={phase === "playing" && round ? `${isRepeat ? "Again" : `${position} / ${round.queue.length}`} · ${round.firstTry} first try` : undefined}
      background="#0c0907"
      accent={accent}
      onExit={onExit}
      hud={hud}
      overlay={phase === "setup" ? setup : phase === "done" ? summary : undefined}
    >
      <div className="h-full flex items-center">
        <div ref={scroller} className={`${styles.scroller} w-full`}>
          <SceneContext.Provider value={{ active, showLabels: false, standIns: {}, onSelect: phase === "playing" ? choose : () => {} }}>
            <Scene action={action} />
          </SceneContext.Provider>
        </div>
      </div>
      <GameToast toast={toast} />
    </GameShell>
  );
}
