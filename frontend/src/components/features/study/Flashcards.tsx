"use client";

import { CSSProperties, FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Flame, Image as ImageIcon, Keyboard, Layers, ListChecks, Mic, Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import { Flashcard } from "@/lib/flashcards";
import { TopicData } from "@/lib/types/topic";
import { speak, stopSpeaking } from "@/lib/speak";
import { isRecognitionSupported } from "@/lib/speech-recognition";
import { AnswerVerdict, checkAnswer, checkSpokenAnswer } from "@/lib/answer-match";
import { checkSpokenJapanese, toRomaji } from "@/lib/japanese-speech";
import { checkSpokenEnglish } from "@/lib/english-speech";
import { ALL_SCOPE, PracticeSummary, Progress, SESSION_SIZES, nextCardState, pickSession, practiceScopes, summarize } from "@/lib/flashcard-session";
import { normalize } from "@/lib/text-match";
import { SCENES, SceneConfig, sceneObjectFor } from "@/components/features/scenes/scenes";
import { SpeakButton } from "@/components/features/topic/SpeakButton";
import { BritishTag } from "@/components/features/topic/BritishTag";
import { AmericanTag } from "@/components/features/topic/AmericanTag";
import { CardImage } from "@/components/features/library/CardImage";
import { Fireworks } from "./Fireworks";
import { PracticeSettings, PracticeSummaryList } from "./PracticeSettings";
import { SpeakAnswer } from "./SpeakAnswer";
import { useOpenMicrophone } from "./useOpenMicrophone";
import styles from "./Flashcards.module.css";
import { shuffle } from "@/lib/random";
import { readStorage, writeStorage } from "@/lib/storage";
import { SANS, SERIF } from "@/lib/fonts";

interface FlashcardsProps {
  cards: Flashcard[];
  accent: string;
  storageKey: string;
  scene?: TopicData["scene"];
  images?: Record<string, string>;
}

type Mode = "choice" | "type" | "flip" | "speak" | "listen";

type Difficulty = "easy" | "hard";

interface Option {
  value: string;
  hint: string;
}

interface QueueItem {
  card: Flashcard;
  options: Option[];
}

interface SessionRecord {
  date: string;
  mode: Mode;
  difficulty?: Difficulty;
  correct: number;
  total: number;
}

interface Answer {
  picked?: string;
  typed?: string;
  skipped?: boolean;
  verdict: AnswerVerdict;
  previousBox: number;
}

const AUDIO_KEY = "metanoia:flashcards:audio";
const MODE_KEY = "metanoia:flashcards:mode";
const DIFFICULTY_KEY = "metanoia:flashcards:difficulty";
const SIZE_KEY = "metanoia:flashcards:size";
const DEFAULT_SIZE = 10;
const HISTORY_LIMIT = 10;
const PROMPT_LIMIT_MS = 6000;
const RIGHT = "#4ade80";
const WRONG = "#f87171";

const MODES: { id: Mode; label: string; hint: string; Icon: typeof ListChecks }[] = [
  { id: "choice", label: "Múltipla escolha", hint: "Escolha a resposta entre 4 opções", Icon: ListChecks },
  { id: "type", label: "Digitar", hint: "Escreva a resposta de memória", Icon: Keyboard },
  { id: "flip", label: "Virar cartão", hint: "Vire e diga se lembrou", Icon: Layers },
  { id: "speak", label: "Falar", hint: "Responda em voz alta", Icon: Mic },
];

const JAPANESE_MODES: Mode[] = ["choice", "speak"];

const MODE_LABEL: Record<Mode, string> = {
  choice: "Múltipla escolha",
  type: "Digitar",
  flip: "Virar cartão",
  speak: "Falar",
  listen: "Ouvir e traduzir",
};

function sameImage(config: SceneConfig | undefined, a: Flashcard, b: Flashcard): boolean {
  if (!config) return false;
  if (config.actions.has(a.front) || config.actions.has(b.front)) return false;
  return sceneObjectFor(config, a.front) === sceneObjectFor(config, b.front);
}

function buildEasyOptions(card: Flashcard, all: Flashcard[]): Option[] {
  const seen = new Set([normalize(card.translation)]);
  const distractors: Option[] = [];
  for (const other of shuffle(all)) {
    const key = normalize(other.translation);
    if (seen.has(key)) continue;
    seen.add(key);
    distractors.push({ value: other.translation, hint: other.front });
    if (distractors.length === 3) break;
  }
  return shuffle([{ value: card.translation, hint: card.front }, ...distractors]);
}

function buildHardOptions(card: Flashcard, all: Flashcard[], config: SceneConfig | undefined): Option[] {
  const blockedTranslation = normalize(card.translation);
  const tiers: Flashcard[][] = [[], [], [], []];
  for (const other of shuffle(all)) {
    if (other.id === card.id) continue;
    if (normalize(other.translation) === blockedTranslation) continue;
    if (sameImage(config, card, other)) continue;
    const closeness = (Boolean(other.verb) === Boolean(card.verb) ? 2 : 0) + (other.group === card.group ? 1 : 0);
    tiers[3 - closeness]?.push(other);
  }
  const seen = new Set([normalize(card.front)]);
  const distractors: Option[] = [];
  for (const other of tiers.flat()) {
    const key = normalize(other.front);
    if (seen.has(key)) continue;
    seen.add(key);
    distractors.push({ value: other.front, hint: other.translation });
    if (distractors.length === 3) break;
  }
  return shuffle([{ value: card.front, hint: card.translation }, ...distractors]);
}

function spokenAnswers(card: Flashcard, all: Flashcard[]): string[] {
  const meaning = normalize(card.translation);
  return [card, ...all.filter((other) => normalize(other.translation) === meaning)].map((other) => other.front);
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
}

function sessionLabel(mode: Mode, difficulty: Difficulty | undefined): string {
  return difficulty === "hard" ? `${MODE_LABEL[mode]} · Difícil` : MODE_LABEL[mode];
}

export function Flashcards({ cards, accent, storageKey, scene, images = {} }: FlashcardsProps) {
  const historyKey = `${storageKey}:history`;
  const scopeKey = `${storageKey}:scope`;
  const sceneConfig = scene ? SCENES[scene] : undefined;
  const [started, setStarted] = useState(false);
  const [caughtUp, setCaughtUp] = useState(false);
  const [finished, setFinished] = useState(false);
  const [mode, setMode] = useState<Mode>("choice");
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [autoAudio, setAutoAudio] = useState(false);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [typed, setTyped] = useState("");
  const [firstTry, setFirstTry] = useState<Record<string, boolean>>({});
  const [progress, setProgress] = useState<Progress>({});
  const [history, setHistory] = useState<SessionRecord[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [canRecognize, setCanRecognize] = useState(false);
  const [paused, setPaused] = useState(false);
  const [pauseReason, setPauseReason] = useState("");
  const [promptDone, setPromptDone] = useState(-1);
  const [streak, setStreak] = useState(0);
  const [celebrations, setCelebrations] = useState(0);
  const [scopeId, setScopeId] = useState(ALL_SCOPE);
  const [size, setSize] = useState(DEFAULT_SIZE);
  const [summary, setSummary] = useState<PracticeSummary | null>(null);
  const [sentence, setSentence] = useState<AnswerVerdict | "listening" | null>(null);
  const [noImage, setNoImage] = useState<Record<string, boolean>>({});
  const inputRef = useRef<HTMLInputElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const fireworkColors = useMemo(() => [accent, "#fde68a", RIGHT, "#f5f5f4"], [accent]);

  const current = queue[index];
  const currentId = current?.card.id;
  const isJapanese = cards.some((card) => card.native);
  const modes = isJapanese ? MODES.filter((m) => JAPANESE_MODES.includes(m.id)) : MODES;
  const scopes = useMemo(() => practiceScopes(cards), [cards]);
  const scope = scopes.find((s) => s.id === scopeId) ?? scopes[0];
  const scopeCards = scope?.cards ?? cards;
  const spoken = mode === "speak" || mode === "listen";
  const progressKey = mode === "listen" ? `${storageKey}:listen` : storageKey;
  const hard = mode === "speak" || (difficulty === "hard" && mode !== "listen");
  const sessionDifficulty = spoken ? undefined : difficulty;
  const revealed = answer !== null || (mode === "flip" && flipped);
  const speakingSession = spoken && started && !finished && !caughtUp;
  const micReady = useOpenMicrophone(speakingSession && !paused);
  const listening = micReady && !answer && (mode === "speak" || promptDone === index);
  const pending = summary ? summary.review + summary.fresh : scopeCards.length;
  const nextSize = size > 0 ? Math.min(size, pending) : pending;

  const markNoImage = useCallback(() => {
    if (!currentId) return;
    setNoImage((value) => ({ ...value, [currentId]: true }));
  }, [currentId]);

  useEffect(() => {
    const savedMode = readStorage<Mode>(MODE_KEY, "choice");
    const savedDifficulty = readStorage<Difficulty>(DIFFICULTY_KEY, "easy");
    const savedAudio = readStorage<boolean>(AUDIO_KEY, false);
    const savedHistory = readStorage<SessionRecord[]>(historyKey, []);
    const savedScope = readStorage<string>(scopeKey, ALL_SCOPE);
    const savedSize = readStorage<number>(SIZE_KEY, DEFAULT_SIZE);
    const recognition = isRecognitionSupported();
    queueMicrotask(() => {
      const available =
        savedMode === "speak" || savedMode === "listen"
          ? recognition
          : MODES.some((m) => m.id === savedMode) && (!isJapanese || JAPANESE_MODES.includes(savedMode));
      setMode(available ? savedMode : "choice");
      setCanRecognize(recognition);
      setDifficulty(savedDifficulty === "hard" ? "hard" : "easy");
      setAutoAudio(savedAudio);
      setHistory(savedHistory);
      setScopeId(savedScope);
      setSize(SESSION_SIZES.includes(savedSize) ? savedSize : DEFAULT_SIZE);
      setLoaded(true);
    });
  }, [historyKey, scopeKey, isJapanese]);

  useEffect(() => {
    if (started && !finished) return;
    queueMicrotask(() => setSummary(summarize(scopeCards, readStorage<Progress>(progressKey, {}), Date.now())));
  }, [started, finished, scopeCards, progressKey]);

  useEffect(() => {
    if (!started || finished || caughtUp || !current) return;
    if (!autoAudio || (spoken ? !revealed : hard !== revealed)) return;
    speak(current.card.front);
  }, [autoAudio, started, finished, caughtUp, current, hard, revealed, spoken]);

  useEffect(() => {
    if (mode !== "listen" || !speakingSession || !current || answer || !micReady || promptDone === index) return;
    let active = true;
    const finish = () => {
      if (active) setPromptDone(index);
    };
    const timer = window.setTimeout(finish, PROMPT_LIMIT_MS);
    speak(current.card.front, { onEnd: finish });
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [mode, speakingSession, current, answer, micReady, promptDone, index]);

  useEffect(() => {
    if (!speakingSession) return;
    function handleVisibility() {
      if (!document.hidden) return;
      stopSpeaking();
      setPaused(true);
      setPauseReason("Pausei porque você saiu desta aba.");
    }
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [speakingSession]);

  useEffect(() => {
    if (!started || finished || !current) return;
    if (mode === "type" && !answer) inputRef.current?.focus();
    if (answer) nextRef.current?.focus();
  }, [started, finished, current, mode, answer]);

  function chooseMode(next: Mode) {
    setMode(next);
    writeStorage(MODE_KEY, next);
  }

  function chooseDifficulty(next: Difficulty) {
    setDifficulty(next);
    writeStorage(DIFFICULTY_KEY, next);
  }

  function chooseScope(next: string) {
    setScopeId(next);
    writeStorage(scopeKey, next);
  }

  function chooseSize(next: number) {
    setSize(next);
    writeStorage(SIZE_KEY, next);
  }

  function practiceSentence() {
    stopSpeaking();
    resumePractice();
    setSentence("listening");
  }

  function pausePractice(reason = "") {
    stopSpeaking();
    setPaused(true);
    setPauseReason(reason);
  }

  function resumePractice() {
    setPaused(false);
    setPauseReason("");
  }

  function toggleAudio() {
    const next = !autoAudio;
    setAutoAudio(next);
    writeStorage(AUDIO_KEY, next);
    if (spoken && !revealed) return;
    if (next && started && !finished && current && !spoken && hard === revealed) speak(current.card.front);
    if (!next) stopSpeaking();
  }

  const language = isJapanese ? "japonês" : "inglês";

  function expectedOf(card: Flashcard): string {
    return hard ? card.front : card.translation;
  }

  function handleStart(forceAll = false) {
    const saved = readStorage<Progress>(progressKey, {});
    const pool = pickSession(scopeCards, saved, size, Date.now(), forceAll);
    setProgress(saved);
    setFinished(false);
    setStarted(true);
    if (pool.length === 0) {
      setCaughtUp(true);
      return;
    }
    setQueue(
      pool.map((card) => ({
        card,
        options: hard ? buildHardOptions(card, cards, sceneConfig) : buildEasyOptions(card, cards),
      }))
    );
    setIndex(0);
    setFlipped(false);
    setAnswer(null);
    setTyped("");
    setSentence(null);
    setFirstTry({});
    setPromptDone(-1);
    resumePractice();
    setStreak(0);
    setCaughtUp(false);
  }

  function saveSession(results: Record<string, boolean>) {
    const total = Object.keys(results).length;
    if (total === 0) return;
    const correct = Object.values(results).filter(Boolean).length;
    const record: SessionRecord = { date: new Date().toISOString(), mode, difficulty: sessionDifficulty, correct, total };
    const nextHistory = [record, ...history].slice(0, HISTORY_LIMIT);
    setHistory(nextHistory);
    writeStorage(historyKey, nextHistory);
  }

  function grade(remembered: boolean) {
    if (!current) return;
    const id = current.card.id;
    const nextProgress = { ...progress, [id]: nextCardState(progress[id], remembered, Date.now()) };
    setProgress(nextProgress);
    writeStorage(progressKey, nextProgress);
    if (!(id in firstTry)) setFirstTry((f) => ({ ...f, [id]: remembered }));
    if (remembered) {
      setStreak((s) => s + 1);
      setCelebrations((c) => c + 1);
    } else {
      setStreak(0);
    }
  }

  function advance(remembered: boolean) {
    if (!current) return;
    let nextQueue = queue;
    if (!remembered) {
      nextQueue = [...queue];
      const reinsertAt = Math.min(index + 4, nextQueue.length);
      nextQueue.splice(reinsertAt, 0, { card: current.card, options: shuffle(current.options) });
    }
    const nextIndex = index + 1;
    setFlipped(false);
    setAnswer(null);
    setTyped("");
    setSentence(null);
    if (nextIndex >= nextQueue.length) {
      const results = current.card.id in firstTry ? firstTry : { ...firstTry, [current.card.id]: remembered };
      saveSession(results);
      setFinished(true);
      return;
    }
    setQueue(nextQueue);
    setIndex(nextIndex);
  }

  function handleFlipGrade(remembered: boolean) {
    grade(remembered);
    advance(remembered);
  }

  function handlePick(option: string) {
    if (!current || answer) return;
    const verdict: AnswerVerdict = option === expectedOf(current.card) ? "correct" : "wrong";
    setAnswer({ picked: option, verdict, previousBox: progress[current.card.id]?.box ?? 0 });
    grade(verdict === "correct");
  }

  function handleSkip() {
    if (!current || answer) return;
    setAnswer({ skipped: true, verdict: "wrong", previousBox: progress[current.card.id]?.box ?? 0 });
    grade(false);
  }

  function handleType(e: FormEvent) {
    e.preventDefault();
    if (!current || answer || !typed.trim()) return;
    const card = current.card;
    const accepted = hard
      ? [card.front, ...cards.filter((other) => other.id !== card.id && sameImage(sceneConfig, card, other)).map((other) => other.front)]
      : [card.translation];
    const verdicts = accepted.map((expected) => checkAnswer(typed, expected));
    const verdict: AnswerVerdict = verdicts.includes("correct") ? "correct" : verdicts.includes("close") ? "close" : "wrong";
    setAnswer({ typed, verdict, previousBox: progress[card.id]?.box ?? 0 });
    grade(verdict !== "wrong");
  }

  function handleSpoken(verdict: AnswerVerdict) {
    if (!current || answer) return;
    setAnswer({ verdict, previousBox: progress[current.card.id]?.box ?? 0 });
    grade(verdict !== "wrong");
  }

  function overrideAsCorrect() {
    if (!current || !answer) return;
    const id = current.card.id;
    const nextProgress = { ...progress, [id]: nextCardState({ box: answer.previousBox, due: "" }, true, Date.now()) };
    setProgress(nextProgress);
    writeStorage(progressKey, nextProgress);
    setFirstTry((f) => ({ ...f, [id]: true }));
    setAnswer({ ...answer, verdict: "correct" });
  }

  function handleExit() {
    stopSpeaking();
    if (Object.keys(firstTry).length > 0) {
      saveSession(firstTry);
      setFinished(true);
      return;
    }
    setStarted(false);
    setCaughtUp(false);
  }

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (!started || finished || caughtUp || !current) return;
      if (e.target instanceof HTMLInputElement) return;
      if (mode !== "choice" || answer) return;
      if (e.key === "0") {
        handleSkip();
        return;
      }
      const n = Number(e.key);
      const option = current.options[n - 1];
      if (option) handlePick(option.value);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  const pillStyle = {
    color: accent,
    borderColor: `${accent}55`,
    backgroundColor: `${accent}14`,
  };
  const pillClass =
    "cursor-pointer text-sm font-medium tracking-widest uppercase px-6 py-3 rounded-full border transition-colors hover:brightness-125 disabled:opacity-40 disabled:cursor-not-allowed";
  const solidStyle = { color: "#17110c", backgroundColor: accent, borderColor: accent };
  const ghostStyle = { color: "#a8a29e", borderColor: "#3a3430" };
  const stageStyle: CSSProperties = {
    borderColor: "#2a2420",
    background: `radial-gradient(120% 70% at 50% 0%, ${accent}16, transparent 60%), linear-gradient(180deg, #17130f, #110f0d)`,
  };

  const audioButton = (
    <button
      type="button"
      onClick={toggleAudio}
      aria-pressed={autoAudio}
      title={autoAudio ? "Desligar áudio automático" : "Ligar áudio automático"}
      className="cursor-pointer inline-flex items-center gap-2 text-xs tracking-wide px-3 py-1.5 rounded-full border transition-colors"
      style={autoAudio ? pillStyle : { color: "#78716c", borderColor: "#2e2925", backgroundColor: "transparent" }}
    >
      {autoAudio ? <Volume2 size={14} /> : <VolumeX size={14} />}
      Áudio automático {autoAudio ? "ligado" : "desligado"}
    </button>
  );

  if (!started) {
    const best = history
      .filter((h) => h.mode === mode && (spoken || (h.difficulty ?? "easy") === difficulty))
      .reduce<SessionRecord | null>((acc, h) => {
        if (!acc) return h;
        return h.correct / h.total > acc.correct / acc.total ? h : acc;
      }, null);
    const difficulties: { id: Difficulty; label: string; hint: string }[] = [
      {
        id: "easy",
        label: "Fácil",
        hint: sceneConfig ? "Palavra em inglês com a imagem; opções em português" : `Palavra em ${language}, opções em português`,
      },
      {
        id: "hard",
        label: "Difícil",
        hint: sceneConfig
          ? "Só a imagem da cena; opções em inglês parecidas entre si"
          : `Só a tradução; opções em ${language} parecidas entre si`,
      },
    ];
    const directions: { id: Mode; label: string; hint: string }[] = [
      { id: "speak", label: `Responder em ${language}`, hint: `Veja em português e fale em ${language}` },
      { id: "listen", label: "Responder em português", hint: `Ouça em ${language} e fale o que significa` },
    ];
    const choices = spoken
      ? directions.map((d) => ({ ...d, active: mode === d.id, choose: () => chooseMode(d.id) }))
      : difficulties.map((d) => ({ ...d, active: difficulty === d.id, choose: () => chooseDifficulty(d.id) }));
    return (
      <div
        className="rounded-3xl border p-5 sm:p-8 grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10"
        style={{ ...stageStyle, ...SANS }}
      >
        <div className="lg:border-r lg:border-[#2a2420] lg:pr-10">
          <div className="flex flex-wrap items-end justify-between gap-4 lg:block">
            <div>
            <p className="text-4xl font-semibold text-white" style={SERIF}>
              {scopeCards.length}
              <span className="text-lg text-stone-400 font-normal ml-2">{scopeCards.length === 1 ? "cartão" : "cartões"}</span>
            </p>
            <p className="text-stone-500 text-sm mt-2 max-w-md">
              Repetição espaçada: você revê cada cartão pouco antes de esquecer. O que você erra volta mais cedo.
            </p>
          </div>
            <div className="lg:mt-5">{audioButton}</div>
          </div>

          {summary && <PracticeSummaryList summary={summary} accent={accent} />}

          {history.length > 0 && (
            <div className="border-t border-[#2a2420] mt-8 pt-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                <p className="text-xs text-stone-500 tracking-widest uppercase">Seus resultados</p>
                {best && (
                  <p className="text-xs text-stone-500">
                    Melhor em {sessionLabel(mode, sessionDifficulty)}:{" "}
                    <span style={{ color: accent }}>{Math.round((best.correct / best.total) * 100)}%</span>
                  </p>
                )}
              </div>
              <ul className="space-y-2">
                {history.slice(0, 5).map((h) => {
                  const pct = Math.round((h.correct / h.total) * 100);
                  return (
                    <li key={h.date} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 text-sm">
                      <span className="text-stone-500 truncate">
                        {formatDate(h.date)} · {sessionLabel(h.mode, h.difficulty)}
                      </span>
                      <span className="text-stone-300 tabular-nums">
                        {h.correct}/{h.total} · {pct}%
                      </span>
                      <span className="col-span-2 h-1 rounded-full bg-[#221d19] overflow-hidden">
                        <span className="block h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: `${accent}90` }} />
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        <div>
          <p className="text-xs tracking-widest uppercase mb-3" style={{ color: accent }}>
            Como praticar
          </p>
          <div className={`grid grid-cols-1 gap-3 mb-8 ${modes.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 xl:grid-cols-4"}`}>
            {modes.map((m) => {
              const active = loaded && (mode === m.id || (m.id === "speak" && spoken));
              const unavailable = loaded && m.id === "speak" && !canRecognize;
              return (
                <button
                  key={m.id}
                  type="button"
                  disabled={unavailable}
                  onClick={() => !active && chooseMode(m.id)}
                  aria-pressed={active}
                  className={`${styles.option} cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 text-left p-4 rounded-2xl border flex sm:flex-col gap-3`}
                  style={
                    active
                      ? { borderColor: accent, backgroundColor: `${accent}14` }
                      : { borderColor: "#2e2925", backgroundColor: "#1a161380" }
                  }
                >
                  <span
                    className="shrink-0 w-9 h-9 rounded-xl grid place-items-center"
                    style={{ color: active ? "#17110c" : accent, backgroundColor: active ? accent : `${accent}18` }}
                  >
                    <m.Icon size={18} />
                  </span>
                  <span>
                    <span className="block text-sm font-medium" style={{ color: active ? accent : "#e7e5e4" }}>
                      {m.label}
                    </span>
                    <span className="block text-xs text-stone-500 mt-1">{unavailable ? "Este navegador não reconhece voz. Tente no Chrome, Edge ou Safari" : m.hint}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <p className="text-xs tracking-widest uppercase mb-3" style={{ color: accent }}>
            {spoken ? "Direção" : "Dificuldade"}
          </p>
          <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl border border-[#2e2925] bg-[#120f0d] mb-8" role="radiogroup" aria-label={spoken ? "Direção" : "Dificuldade"}>
            {choices.map((d) => {
              const active = loaded && d.active;
              return (
                <button
                  key={d.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={d.choose}
                  className="cursor-pointer text-left px-4 py-3 rounded-xl transition-colors"
                  style={active ? { backgroundColor: `${accent}1f`, boxShadow: `inset 0 0 0 1px ${accent}70` } : undefined}
                >
                  <span className="flex items-center gap-2 text-sm font-medium" style={{ color: active ? accent : "#e7e5e4" }}>
                    {d.id === "hard" && sceneConfig && <ImageIcon size={14} />}
                    {d.label}
                  </span>
                  <span className="block text-xs text-stone-500 mt-1 leading-relaxed">{d.hint}</span>
                </button>
              );
            })}
          </div>

          <PracticeSettings accent={accent} scopes={scopes} scopeId={scope?.id ?? ALL_SCOPE} onScope={chooseScope} size={size} sizes={SESSION_SIZES} sizeLabel="Cartões por sessão" onSize={chooseSize} />

          <button onClick={() => handleStart()} className={`${pillClass} w-full sm:w-auto`} style={solidStyle}>
            {nextSize > 0 ? `Começar com ${nextSize} ${nextSize === 1 ? "cartão" : "cartões"}` : "Começar"}
          </button>
        </div>
      </div>
    );
  }

  if (caughtUp) {
    return (
      <div className="text-center rounded-3xl border px-5 py-14" style={{ ...stageStyle, ...SANS }}>
        <p className="text-2xl text-stone-100 mb-3" style={SERIF}>
          Tudo em dia! 🎉
        </p>
        <p className="text-stone-500 mb-10 max-w-md mx-auto">
          Nenhum cartão está no prazo de revisão agora. Volte mais tarde, ou revise de novo mesmo assim.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button onClick={() => handleStart(true)} className={pillClass} style={solidStyle}>
            Revisar mesmo assim
          </button>
          <button onClick={() => setStarted(false)} className={pillClass} style={ghostStyle}>
            Voltar
          </button>
        </div>
      </div>
    );
  }

  if (finished) {
    const total = Object.keys(firstTry).length;
    const correct = Object.values(firstTry).filter(Boolean).length;
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;
    const missed = queue
      .map((item) => item.card)
      .filter((card, i, arr) => firstTry[card.id] === false && arr.findIndex((c) => c.id === card.id) === i);
    return (
      <div className="rounded-3xl border p-5 sm:p-8" style={{ ...stageStyle, ...SANS }}>
        <div className="text-center">
          <p className="text-xs tracking-widest uppercase mb-6" style={{ color: accent }}>
            Resultado · {sessionLabel(mode, sessionDifficulty)}
          </p>
          <div
            className={`${styles.pop} mx-auto mb-5 w-36 h-36 rounded-full grid place-items-center`}
            style={{ background: `conic-gradient(${accent} ${percentage * 3.6}deg, #2a2420 0deg)` }}
          >
            <div className="w-[7.75rem] h-[7.75rem] rounded-full bg-[#14110e] grid place-items-center">
              <span className="text-4xl font-semibold text-white" style={SERIF}>
                {percentage}%
              </span>
            </div>
          </div>
          <p className="text-stone-300 mb-1">
            {correct} de {total} de primeira
          </p>
          <p className="text-xs text-stone-600 mb-10">Resultado salvo neste navegador.</p>
        </div>

        {missed.length > 0 && (
          <div className="mb-10">
            <p className="text-xs text-stone-500 tracking-widest uppercase mb-3">Pra revisar</p>
            <ul className="divide-y divide-[#2a2420] border border-[#2a2420] rounded-2xl bg-[#14110e80]">
              {missed.map((card) => (
                <li key={card.id} className="flex items-center justify-between gap-4 px-4 py-3">
                  <span className="flex items-center gap-2 text-stone-200" style={SERIF}>
                    {card.front}
                    <SpeakButton text={card.front} accent={accent} />
                  </span>
                  <span className="text-sm text-right" style={{ color: accent }}>
                    {card.translation}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-3">
          <button onClick={() => handleStart(true)} className={pillClass} style={solidStyle}>
            {nextSize > 0 ? `Mais ${nextSize} ${nextSize === 1 ? "cartão" : "cartões"}` : "Praticar de novo"}
          </button>
          <button
            onClick={() => {
              setStarted(false);
              setFinished(false);
            }}
            className={pillClass}
            style={ghostStyle}
          >
            Trocar modo ou tema
          </button>
        </div>
      </div>
    );
  }

  if (!current) return null;

  const card = current.card;
  const correctCount = Object.values(firstTry).filter(Boolean).length;
  const hasImage = Boolean(sceneConfig && scene && !noImage[card.id]);
  const result = answer ? (answer.verdict === "wrong" ? "wrong" : "right") : undefined;
  const expected = expectedOf(card);
  const regionTag = card.british ? <BritishTag /> : card.american ? <AmericanTag /> : null;
  const canPracticeSentence = spoken && !isJapanese && answer !== null && Boolean(card.example);

  return (
    <div style={SANS}>
      <Fireworks trigger={celebrations} anchor={stageRef} colors={fireworkColors} />
      <div ref={stageRef} className="relative z-10 rounded-3xl border p-4 sm:p-7" style={stageStyle}>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-full bg-[#221d19] text-stone-400 tabular-nums">
              {index + 1} / {queue.length}
            </span>
            <span className="px-2.5 py-1 rounded-full tabular-nums inline-flex items-center gap-1" style={{ color: RIGHT, backgroundColor: `${RIGHT}14` }}>
              <Check size={12} /> {correctCount}
            </span>
            {streak >= 2 && (
              <span
                key={streak}
                className={`${styles.pop} px-2.5 py-1 rounded-full tabular-nums inline-flex items-center gap-1`}
                style={{ color: accent, backgroundColor: `${accent}18` }}
                title="Acertos seguidos"
              >
                <Flame size={12} /> {streak}
              </span>
            )}
            {sessionDifficulty === "hard" && <span className="px-2.5 py-1 rounded-full bg-[#221d19] text-stone-400">Difícil</span>}
          </div>
          <button
            type="button"
            onClick={handleExit}
            className="cursor-pointer inline-flex items-center gap-1 text-xs text-stone-500 hover:text-stone-200 transition-colors tracking-wide"
          >
            <X size={14} />
            Sair
          </button>
        </div>
        <div className="h-1.5 rounded-full bg-[#221d19] mb-6 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${(index / queue.length) * 100}%`,
              background: `linear-gradient(90deg, ${accent}90, ${accent})`,
              boxShadow: `0 0 12px ${accent}80`,
            }}
          />
        </div>

        <div className="grid gap-4 lg:gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start">
          <div
            key={`${index}-${card.id}`}
            data-result={result}
            className={`${styles.card} rounded-2xl border p-4 sm:p-6 min-h-56 flex flex-col items-center justify-center text-center`}
            style={{
              borderColor: result === "right" ? `${RIGHT}70` : result === "wrong" ? `${WRONG}60` : "#2e2925",
              background: "linear-gradient(180deg, #1c1814, #161310)",
              boxShadow: "inset 0 1px 0 #ffffff08",
            }}
          >
            {regionTag && <div className="mb-3">{regionTag}</div>}
            {mode === "listen" && !revealed ? (
              <div className={`${styles.rise} flex flex-col items-center gap-4`}>
                <p className="text-xs tracking-widest uppercase text-stone-500">{isJapanese ? "O que ela disse?" : "O que você ouviu?"}</p>
                <button
                  type="button"
                  onClick={() => (paused ? speak(card.front) : setPromptDone(-1))}
                  className={`${pillClass} inline-flex items-center gap-2`}
                  style={pillStyle}
                >
                  <Volume2 size={16} /> Ouvir de novo
                </button>
              </div>
            ) : hasImage && scene && hard ? (
              <div className="w-full max-w-xl">
                <CardImage kind={scene} term={card.front} images={images} onMissing={markNoImage} />
                {!revealed && (
                  <p className="mt-4 text-sm text-stone-400">
                    {mode === "speak" ? `Como se diz «${card.translation}» em inglês?` : "Que palavra é essa em inglês?"}
                  </p>
                )}
              </div>
            ) : hasImage && scene ? (
              <div className={`${styles.rise} w-full max-w-xl`}>
                <CardImage kind={scene} term={card.front} images={images} onMissing={markNoImage} />
                <div className="mt-4 flex items-center justify-center gap-3">
                  <p className="text-3xl sm:text-4xl text-stone-50 break-words" style={SERIF}>
                    {card.front}
                  </p>
                  <SpeakButton text={card.front} accent={accent} />
                </div>
              </div>
            ) : hard ? (
              <div className={styles.rise}>
                <p className="text-xs tracking-widest uppercase text-stone-500 mb-2">Em {language}</p>
                <p className="text-2xl sm:text-3xl text-stone-100 break-words" style={SERIF}>
                  {card.translation}
                </p>
              </div>
            ) : (
              <div className={`${styles.rise} flex items-center gap-3`}>
                <p className="text-3xl sm:text-4xl text-stone-50 break-words" style={SERIF}>
                  {card.front}
                </p>
                <SpeakButton text={card.front} accent={accent} />
              </div>
            )}

            {revealed && (
              <div className={`${styles.rise} w-full border-t border-[#2e2925] pt-4 mt-4 space-y-3`}>
                {hard ? (
                  <div className="flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1">
                    <span className="text-3xl text-stone-50" style={SERIF}>
                      {card.front}
                    </span>
                    <SpeakButton text={card.front} accent={accent} />
                    <span className="text-lg" style={{ color: accent, ...SERIF }}>
                      {card.translation}
                    </span>
                  </div>
                ) : (
                  <p className="text-xl" style={{ color: accent, ...SERIF }}>
                    {card.translation}
                  </p>
                )}
                {card.native && (
                  <p lang="ja" className="text-lg text-stone-300">
                    {card.native}
                  </p>
                )}
                {card.regionTips?.map((tip) => (
                  <p key={`${tip.label}-${tip.text}`} className="text-sm text-stone-400 leading-relaxed">
                    {tip.british && <BritishTag className="mr-2" />}
                    {tip.text}
                  </p>
                ))}
                {card.note && <p className="text-sm text-stone-500 leading-relaxed">{card.note}</p>}
                {card.example && (
                  <div className="pl-4 border-l-2 text-left" style={{ borderColor: `${accent}50` }}>
                    <p className="italic text-stone-300 leading-relaxed flex items-baseline gap-2">
                      <span>“{card.example}”</span>
                      <SpeakButton text={card.example} accent={accent} />
                    </p>
                    {card.exampleNative && (
                      <p lang="ja" className="text-sm text-stone-400 mt-1">
                        {card.exampleNative}
                      </p>
                    )}
                    {card.exampleTranslation && <p className="text-sm text-stone-500 mt-1">{card.exampleTranslation}</p>}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-col">
            {answer && mode !== "flip" && (
              <div
                className={`${styles.rise} mb-4 rounded-xl px-4 py-3 text-sm flex flex-wrap items-center gap-x-4 gap-y-2`}
                style={
                  answer.verdict === "wrong"
                    ? { color: WRONG, backgroundColor: `${WRONG}10` }
                    : { color: RIGHT, backgroundColor: `${RIGHT}10` }
                }
              >
                {answer.verdict === "correct" && (
                  <span className="inline-flex items-center gap-2">
                    <Check size={16} /> Acertou!
                  </span>
                )}
                {answer.verdict === "close" && <span>Quase perfeito, conta como acerto. {mode === "speak" ? "Ouça e compare a pronúncia." : mode === "listen" ? "Confira a tradução." : "Confira a grafia acima."}</span>}
                {answer.verdict === "wrong" && answer.skipped && (
                  <span className="text-stone-300">Sem problema: era «{expected}». Esse volta daqui a pouco.</span>
                )}
                {answer.verdict === "wrong" && !answer.skipped && <span>Não foi dessa vez: era «{expected}».</span>}
                {answer.verdict === "wrong" && !answer.skipped && (mode === "type" || spoken) && (
                  <button
                    type="button"
                    onClick={overrideAsCorrect}
                    className="cursor-pointer text-xs text-stone-400 hover:text-stone-100 underline underline-offset-4"
                  >
                    Minha resposta também está certa
                  </button>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2 lg:order-last lg:mt-6">
              {spoken && (
                <button
                  type="button"
                  onClick={paused ? resumePractice : () => pausePractice()}
                  className="cursor-pointer inline-flex items-center gap-2 text-xs tracking-wide px-3 py-1.5 rounded-full border transition-colors hover:brightness-125"
                  style={paused ? solidStyle : pillStyle}
                >
                  {paused ? <Play size={14} /> : <Pause size={14} />}
                  {paused ? "Ligar microfone e continuar" : "Pausar microfone"}
                </button>
              )}
              {audioButton}
              {spoken && paused && pauseReason && <p className="w-full text-right text-xs text-stone-400">{pauseReason}</p>}
            </div>

            {mode === "choice" && (
              <div className="mt-4 lg:mt-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                {current.options.map((option, i) => {
                  const isCorrect = option.value === expected;
                  const isPicked = answer?.picked === option.value;
                  let style: CSSProperties = { borderColor: "#2e2925", color: "#e7e5e4", backgroundColor: "#1a161399" };
                  if (answer && isCorrect) style = { borderColor: RIGHT, color: RIGHT, backgroundColor: `${RIGHT}12` };
                  else if (answer && isPicked) style = { borderColor: WRONG, color: WRONG, backgroundColor: `${WRONG}12` };
                  else if (answer) style = { borderColor: "#26211d", color: "#6b635c", backgroundColor: "transparent" };
                  return (
                    <button
                      key={option.value}
                      type="button"
                      disabled={answer !== null}
                      onClick={() => handlePick(option.value)}
                      className={`${styles.option} cursor-pointer disabled:cursor-default text-left px-4 py-3 rounded-xl border hover:enabled:border-stone-500 flex items-center gap-3`}
                      style={style}
                    >
                      <span
                        className="shrink-0 w-6 h-6 rounded-md border grid place-items-center text-[11px] tabular-nums"
                        style={{ borderColor: "currentColor", opacity: 0.55 }}
                      >
                        {answer && isCorrect ? <Check size={13} /> : answer && isPicked ? <X size={13} /> : i + 1}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm leading-relaxed" style={hard ? SERIF : undefined}>
                          {option.value}
                        </span>
                        {answer && <span className="block text-xs text-stone-500 mt-0.5">{option.hint}</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {mode === "type" && (
              <form onSubmit={handleType} className="mt-4 lg:mt-0">
                <div className="flex flex-col sm:flex-row lg:flex-col gap-3">
                  <input
                    ref={inputRef}
                    value={typed}
                    onChange={(e) => setTyped(e.target.value)}
                    disabled={answer !== null}
                    placeholder={hard ? `Palavra em ${language}` : "Tradução em português"}
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    className="flex-1 min-w-0 bg-[#120f0d] border rounded-xl px-4 py-3 text-stone-100 placeholder:text-stone-600 outline-none transition-colors focus:border-stone-500"
                    style={{ borderColor: answer?.verdict === "wrong" ? WRONG : answer ? RIGHT : "#3a3430" }}
                  />
                  {!answer && (
                    <button type="submit" disabled={!typed.trim()} className={pillClass} style={solidStyle}>
                      Responder
                    </button>
                  )}
                </div>
              </form>
            )}

            {spoken && !answer && (
              <SpeakAnswer
                key={`${index}-${card.id}`}
                lang={mode === "listen" ? "pt-BR" : isJapanese ? "ja-JP" : card.british ? "en-GB" : "en-US"}
                label={mode === "listen" ? "Responda em português" : `Responda em ${language}`}
                check={(heard) =>
                  mode === "listen"
                    ? checkSpokenAnswer(heard, card.translation, card.accept)
                    : isJapanese
                      ? checkSpokenJapanese(heard, card.native ?? card.front)
                      : checkSpokenEnglish(heard, spokenAnswers(card, cards))
                }
                describe={mode === "speak" && isJapanese ? toRomaji : undefined}
                accent={accent}
                listening={listening}
                paused={paused}
                onAnswer={handleSpoken}
                onPause={pausePractice}
              />
            )}

            {canPracticeSentence && sentence === "listening" && (
              <SpeakAnswer
                key={`sentence-${index}-${card.id}`}
                lang={card.british ? "en-GB" : "en-US"}
                label="Leia a frase de exemplo em voz alta"
                check={(heard) => checkSpokenEnglish(heard, [card.example ?? ""])}
                accent={accent}
                listening={micReady}
                paused={paused}
                onAnswer={setSentence}
                onPause={pausePractice}
              />
            )}
            {canPracticeSentence && sentence !== "listening" && (
              <div className="flex flex-col items-center gap-2 text-center">
                {sentence && (
                  <p aria-live="polite" className="text-sm" style={{ color: sentence === "wrong" ? "#d6d3d1" : RIGHT }}>
                    {sentence === "correct"
                      ? "Frase perfeita!"
                      : sentence === "close"
                        ? "Quase toda certa. Ouça a frase e compare."
                        : "Não reconheci a frase. Ouça e tente de novo, isso não conta como erro."}
                  </p>
                )}
                <button
                  type="button"
                  onClick={practiceSentence}
                  className="cursor-pointer inline-flex items-center gap-2 text-sm px-4 py-2 rounded-full border transition-colors hover:brightness-125"
                  style={pillStyle}
                >
                  <Mic size={14} /> {sentence ? "Falar a frase de novo" : "Falar a frase de exemplo"}
                </button>
              </div>
            )}

            {mode !== "flip" && !answer && (
              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={handleSkip}
                  className="cursor-pointer text-sm text-stone-500 hover:text-stone-200 transition-colors px-4 py-2 rounded-full border border-transparent hover:border-[#3a3430]"
                >
                  Não sei
                  {mode === "choice" && <span className="hidden sm:inline text-xs text-stone-600 ml-2">(tecla 0)</span>}
                </button>
              </div>
            )}

            <div className="mt-5 flex flex-wrap justify-center gap-3">
              {mode === "flip" && !flipped && (
                <button onClick={() => setFlipped(true)} className={pillClass} style={solidStyle}>
                  Virar cartão
                </button>
              )}
              {mode === "flip" && flipped && (
                <>
                  <button
                    onClick={() => handleFlipGrade(false)}
                    className={pillClass}
                    style={{ color: WRONG, borderColor: `${WRONG}40`, backgroundColor: `${WRONG}12` }}
                  >
                    Não lembrei
                  </button>
                  <button
                    onClick={() => handleFlipGrade(true)}
                    className={pillClass}
                    style={{ color: RIGHT, borderColor: `${RIGHT}40`, backgroundColor: `${RIGHT}12` }}
                  >
                    Lembrei
                  </button>
                </>
              )}
              {mode !== "flip" && answer && (
                <button ref={nextRef} onClick={() => advance(answer.verdict !== "wrong")} className={pillClass} style={solidStyle}>
                  Próximo →
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
