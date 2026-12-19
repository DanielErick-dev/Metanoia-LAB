"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Lightbulb, Mic, Pause, Play, Puzzle, Repeat, Volume2, X } from "lucide-react";
import { SentenceMatch, matchSentence } from "@/lib/english-speech";
import { ALL_SCOPE, PracticeSummary, Progress, nextCardState, pickSession, summarize } from "@/lib/flashcard-session";
import type { Sentence, SentenceBank } from "@/lib/sentences";
import { speak, stopSpeaking } from "@/lib/speak";
import { isRecognitionSupported } from "@/lib/speech-recognition";
import { readStorage, writeStorage } from "@/lib/storage";
import { SERIF } from "@/lib/fonts";
import { PracticeSettings, PracticeSummaryList } from "@/components/features/study/PracticeSettings";
import { SpeakAnswer } from "@/components/features/study/SpeakAnswer";
import { useOpenMicrophone } from "@/components/features/study/useOpenMicrophone";
import { SentenceWords } from "./SentenceWords";

type Exercise = "build" | "repeat";
type Step = "prompt" | "answer" | "result";
type Length = "short" | "medium" | "any";

interface Settings {
  exercise: Exercise;
  scope: string;
  length: Length;
  size: number;
}

const EXERCISES: { id: Exercise; label: string; hint: string; Icon: typeof Puzzle }[] = [
  { id: "build", label: "Montar a frase", hint: "Veja em português e fale a frase inteira em inglês", Icon: Puzzle },
  { id: "repeat", label: "Repetir", hint: "Ouça a frase em inglês e repita do mesmo jeito", Icon: Repeat },
];

const LENGTHS: { id: Length; label: string; maxWords: number }[] = [
  { id: "short", label: "Curtas (até 6 palavras)", maxWords: 6 },
  { id: "medium", label: "Médias (até 10)", maxWords: 10 },
  { id: "any", label: "Todas", maxWords: Infinity },
];

const SIZES = [5, 10, 20];
const SETTINGS_KEY = "metanoia:praticar:config";
const DEFAULT_SETTINGS: Settings = { exercise: "build", scope: ALL_SCOPE, length: "short", size: 10 };
const SLOW_RATE = 0.7;
const RETRY_DISTANCE = 4;
const PROMPT_BASE_MS = 5000;
const PROMPT_WORD_MS = 600;

const PILL = "cursor-pointer inline-flex items-center justify-center gap-2 text-sm px-4 py-2 rounded-full border transition-colors hover:brightness-125 disabled:opacity-40 disabled:cursor-not-allowed";
const GHOST = { color: "#d6d3d1", borderColor: "#3a3430" };

function progressKey(exercise: Exercise): string {
  return `metanoia:praticar:${exercise}`;
}

function wordCount(text: string): number {
  return text.split(/\s+/).length;
}

function hintFor(text: string, shown: number): string {
  return text
    .split(/\s+/)
    .map((word, i) => (i < shown ? word : word.replace(/[\p{L}\p{N}]/gu, "_")))
    .join(" ");
}

export function SentencePractice({ bank, accent, onRunning }: { bank: SentenceBank; accent: string; onRunning: (running: boolean) => void }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [canRecognize, setCanRecognize] = useState(true);
  const [summary, setSummary] = useState<PracticeSummary | null>(null);
  const [queue, setQueue] = useState<Sentence[]>([]);
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState<"setup" | "running" | "finished">("setup");
  const [task, setTask] = useState<Exercise>("build");
  const [step, setStep] = useState<Step>("answer");
  const [attempt, setAttempt] = useState(0);
  const [match, setMatch] = useState<SentenceMatch | null>(null);
  const [firstTry, setFirstTry] = useState<Record<string, boolean>>({});
  const [hints, setHints] = useState(0);
  const [paused, setPaused] = useState(false);
  const [pauseReason, setPauseReason] = useState("");
  const nextRef = useRef<HTMLButtonElement>(null);

  const { exercise, scope, length, size } = settings;
  const running = status === "running";
  const current = queue[index];
  const micReady = useOpenMicrophone(running && !paused);

  const fitting = useMemo(() => {
    const limit = LENGTHS.find((option) => option.id === length)?.maxWords ?? Infinity;
    return bank.sentences.filter((sentence) => wordCount(sentence.en) <= limit);
  }, [bank, length]);

  const scopes = useMemo(
    () => [
      { id: ALL_SCOPE, label: "Tudo", cards: fitting },
      ...bank.scopes
        .map((label, i) => ({ id: label, label, cards: fitting.filter((sentence) => sentence.scopes.includes(i)) }))
        .filter((option) => option.cards.length > 0),
    ],
    [bank, fitting],
  );
  const activeScope = scopes.find((option) => option.id === scope) ?? scopes[0];
  const pool = activeScope?.cards ?? fitting;
  const pending = summary ? summary.review + summary.fresh : pool.length;
  const nextSize = Math.min(size, pending > 0 ? pending : pool.length);

  useEffect(() => {
    queueMicrotask(() => {
      setSettings({ ...DEFAULT_SETTINGS, ...readStorage<Partial<Settings>>(SETTINGS_KEY, {}) });
      setCanRecognize(isRecognitionSupported());
    });
    return stopSpeaking;
  }, []);

  useEffect(() => {
    if (running) return;
    queueMicrotask(() => setSummary(summarize(pool, readStorage<Progress>(progressKey(exercise), {}), Date.now())));
  }, [running, pool, exercise]);

  useEffect(() => {
    if (!running || step !== "prompt" || !micReady || !current) return;
    let active = true;
    const finish = () => {
      if (active) setStep("answer");
    };
    const timer = window.setTimeout(finish, PROMPT_BASE_MS + wordCount(current.en) * PROMPT_WORD_MS);
    speak(current.en, { onEnd: finish });
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [running, step, micReady, current, attempt]);

  useEffect(() => {
    if (!running) return;
    function handleVisibility() {
      if (document.hidden) pause("Pausei porque você saiu desta aba.");
    }
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [running]);

  useEffect(() => {
    if (running && step === "result") nextRef.current?.focus();
  }, [running, step]);

  function update(change: Partial<Settings>) {
    const next = { ...settings, ...change };
    setSettings(next);
    writeStorage(SETTINGS_KEY, next);
  }

  function pause(reason = "") {
    stopSpeaking();
    setPaused(true);
    setPauseReason(reason);
  }

  function resume() {
    setPaused(false);
    setPauseReason("");
  }

  function openSentence() {
    setTask(exercise);
    setStep(exercise === "repeat" ? "prompt" : "answer");
    setAttempt((value) => value + 1);
    setMatch(null);
    setHints(0);
  }

  function start() {
    const saved = readStorage<Progress>(progressKey(exercise), {});
    setQueue(pickSession(pool, saved, size, Date.now(), true));
    setIndex(0);
    setFirstTry({});
    resume();
    openSentence();
    setStatus("running");
    onRunning(true);
  }

  function leave(next: "setup" | "finished") {
    stopSpeaking();
    setStatus(next);
    onRunning(false);
  }

  function save(sentence: Sentence, remembered: boolean) {
    const key = progressKey(exercise);
    const progress = readStorage<Progress>(key, {});
    writeStorage(key, { ...progress, [sentence.id]: nextCardState(progress[sentence.id], remembered, Date.now()) });
    setFirstTry((results) => ({ ...results, [sentence.id]: remembered }));
  }

  function finishAttempt(remembered: boolean) {
    if (!current) return;
    if (!(current.id in firstTry)) {
      save(current, remembered);
      if (!remembered) {
        const at = Math.min(index + RETRY_DISTANCE, queue.length);
        setQueue([...queue.slice(0, at), current, ...queue.slice(at)]);
      }
    }
    setStep("result");
    if (task === "build") speak(current.en);
  }

  function acceptMine() {
    if (!current) return;
    save(current, true);
    setQueue(queue.filter((sentence, i) => i <= index || sentence.id !== current.id));
    setMatch(null);
    advance(true);
  }

  function skip() {
    stopSpeaking();
    setMatch(null);
    finishAttempt(false);
  }

  function repeatAloud() {
    stopSpeaking();
    resume();
    setTask("repeat");
    setMatch(null);
    setStep("prompt");
    setAttempt((value) => value + 1);
  }

  function advance(accepted = false) {
    stopSpeaking();
    const remaining = accepted && current ? queue.slice(index + 1).filter((sentence) => sentence.id !== current.id) : queue.slice(index + 1);
    if (remaining.length === 0) {
      leave("finished");
      return;
    }
    setIndex(index + 1);
    openSentence();
  }

  const solid = { color: "#17110c", backgroundColor: accent, borderColor: accent };
  const tinted = { color: accent, borderColor: `${accent}55`, backgroundColor: `${accent}14` };
  const stage = {
    borderColor: "#2a2420",
    background: `radial-gradient(120% 70% at 50% 0%, ${accent}16, transparent 60%), linear-gradient(180deg, #17130f, #110f0d)`,
  };

  if (status === "finished") {
    const results = Object.values(firstTry);
    const right = results.filter(Boolean).length;
    const missed = queue.filter((sentence, i) => firstTry[sentence.id] === false && queue.findIndex((other) => other.id === sentence.id) === i);
    return (
      <div className="rounded-3xl border p-5 sm:p-8" style={stage}>
        <p className="text-xs tracking-widest uppercase mb-3" style={{ color: accent }}>
          Resultado
        </p>
        <p className="text-3xl text-white mb-6" style={SERIF}>
          {right} de {results.length} {results.length === 1 ? "frase" : "frases"} de primeira
        </p>
        {missed.length > 0 && (
          <>
            <p className="text-sm text-stone-400 mb-3">Estas voltam na próxima sessão:</p>
            <ul className="divide-y divide-[#2a2420] border border-[#2a2420] rounded-2xl bg-[#14110e80] mb-8">
              {missed.map((sentence) => (
                <li key={sentence.id} className="px-4 py-3 flex items-start justify-between gap-3">
                  <span>
                    <span className="block text-stone-100" style={SERIF}>
                      {sentence.en}
                    </span>
                    <span className="block text-sm text-stone-500">{sentence.pt}</span>
                  </span>
                  <button type="button" aria-label={`Ouvir: ${sentence.en}`} onClick={() => speak(sentence.en)} className="cursor-pointer p-2" style={{ color: accent }}>
                    <Volume2 size={18} />
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={start} className={PILL} style={solid}>
            Mais {nextSize} {nextSize === 1 ? "frase" : "frases"}
          </button>
          <button type="button" onClick={() => setStatus("setup")} className={PILL} style={GHOST}>
            Trocar exercício ou assunto
          </button>
        </div>
      </div>
    );
  }

  if (running && current) {
    const done = step === "result";
    const showEnglish = done || task === "repeat";
    return (
      <div className="rounded-3xl border p-4 sm:p-7" style={stage}>
        <div className="flex items-center justify-between gap-3 mb-3 text-xs">
          <span className="px-2.5 py-1 rounded-full bg-[#221d19] text-stone-400 tabular-nums">
            {index + 1} / {queue.length}
          </span>
          <button
            type="button"
            onClick={() => leave(Object.keys(firstTry).length > 0 ? "finished" : "setup")}
            className="cursor-pointer inline-flex items-center gap-1 text-stone-400 hover:text-stone-100 transition-colors"
          >
            <X size={14} /> Sair
          </button>
        </div>
        <div className="h-1.5 rounded-full bg-[#221d19] mb-8 overflow-hidden">
          <div className="h-full rounded-full transition-all duration-500" style={{ width: `${(index / queue.length) * 100}%`, backgroundColor: accent }} />
        </div>

        <div className="max-w-2xl mx-auto text-center">
          <p className="text-xs tracking-widest uppercase text-stone-500 mb-3">{task === "build" ? "Fale em inglês" : "Ouça e repita"}</p>
          {task === "build" && (
            <p className="text-2xl sm:text-3xl text-stone-50 leading-snug" style={SERIF}>
              {current.pt}
            </p>
          )}
          {showEnglish && (
            <p lang="en" className="text-2xl sm:text-3xl text-stone-50 leading-snug mt-4" style={SERIF}>
              {done && match ? <SentenceWords words={match.words} /> : current.en}
            </p>
          )}
          {task === "repeat" && <p className="text-stone-400 mt-3">{current.pt}</p>}
          {!showEnglish && hints > 0 && (
            <p lang="en" className="text-lg tracking-wide mt-4" style={{ color: accent }}>
              {hintFor(current.en, hints - 1)}
            </p>
          )}

          {done ? (
            <div className="mt-6">
              <p aria-live="polite" className="text-sm text-stone-300">
                {match === null
                  ? "Sem problema. Ouça a frase e repita em voz alta, ela volta daqui a pouco."
                  : match.verdict === "correct"
                    ? "Perfeito, entendi a frase inteira!"
                    : match.verdict === "close"
                      ? match.words.every((word) => word.ok)
                        ? "Quase! Você disse a frase, mas com palavras a mais."
                        : "Quase! Confira o que está em vermelho."
                      : "Ainda não. Compare com o que eu entendi."}
              </p>
              {match && match.verdict !== "correct" && <p className="text-sm text-stone-500 mt-2">Entendi: «{match.heard}»</p>}
              <div className="flex flex-wrap justify-center gap-2 mt-6">
                <button type="button" onClick={() => speak(current.en)} className={PILL} style={GHOST}>
                  <Volume2 size={16} /> Ouvir
                </button>
                <button type="button" onClick={() => speak(current.en, { rate: SLOW_RATE })} className={PILL} style={GHOST}>
                  Devagar
                </button>
                <button type="button" onClick={repeatAloud} className={PILL} style={tinted}>
                  <Mic size={16} /> {task === "repeat" ? "Repetir de novo" : "Repetir em voz alta"}
                </button>
                <button ref={nextRef} type="button" onClick={() => advance()} className={PILL} style={solid}>
                  Próxima →
                </button>
              </div>
              {task === "build" && match?.verdict === "wrong" && (
                <button type="button" onClick={acceptMine} className="cursor-pointer mt-4 text-xs text-stone-400 hover:text-stone-100 underline underline-offset-4">
                  Minha frase também está certa
                </button>
              )}
            </div>
          ) : (
            <div className="mt-8">
              <SpeakAnswer
                key={`${attempt}-${task}`}
                lang="en-US"
                label={task === "build" ? "Fale a frase inteira" : "Repita a frase"}
                accent={accent}
                listening={micReady && step === "answer"}
                paused={paused}
                maxAttempts={task === "repeat" ? 1 : undefined}
                check={(heard) => {
                  const result = matchSentence(heard, current.en);
                  setMatch(result);
                  return result.verdict;
                }}
                onAnswer={(verdict) => finishAttempt(verdict !== "wrong")}
                onPause={pause}
              />
              {paused && pauseReason && <p className="text-sm text-stone-400 mt-3">{pauseReason}</p>}
              <div className="flex flex-wrap justify-center gap-2 mt-6">
                {task === "build" && (
                  <button type="button" disabled={hints > wordCount(current.en)} onClick={() => setHints(hints + 1)} className={PILL} style={tinted}>
                    <Lightbulb size={16} /> {hints === 0 ? "Dica" : "Mais uma palavra"}
                  </button>
                )}
                <button type="button" onClick={paused ? resume : () => pause()} className={PILL} style={paused ? solid : GHOST}>
                  {paused ? <Play size={16} /> : <Pause size={16} />}
                  {paused ? "Continuar" : "Pausar"}
                </button>
                <button type="button" onClick={skip} className={PILL} style={GHOST}>
                  {task === "build" ? "Não sei" : "Pular"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border p-5 sm:p-8 grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-10" style={stage}>
      <div className="lg:border-r lg:border-[#2a2420] lg:pr-10">
        <p className="text-4xl font-semibold text-white" style={SERIF}>
          {pool.length}
          <span className="text-lg text-stone-400 font-normal ml-2">{pool.length === 1 ? "frase" : "frases"}</span>
        </p>
        <p className="text-stone-500 text-sm mt-2">O que você erra volta logo. O que acerta volta daqui a alguns dias.</p>
        {summary && <PracticeSummaryList summary={summary} accent={accent} />}
      </div>

      <div>
        <p className="text-xs tracking-widest uppercase mb-3" style={{ color: accent }}>
          Exercício
        </p>
        <div className="grid gap-3 sm:grid-cols-2 mb-8" role="radiogroup" aria-label="Exercício">
          {EXERCISES.map(({ id, label, hint, Icon }) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={id === exercise}
              onClick={() => update({ exercise: id })}
              className="cursor-pointer text-left p-4 rounded-2xl border flex gap-3 transition-colors"
              style={id === exercise ? { borderColor: accent, backgroundColor: `${accent}14` } : { borderColor: "#2e2925", backgroundColor: "#1a161380" }}
            >
              <span className="shrink-0 w-9 h-9 rounded-xl grid place-items-center" style={{ color: accent, backgroundColor: `${accent}18` }}>
                <Icon size={18} />
              </span>
              <span>
                <span className="block text-sm font-medium text-stone-100">{label}</span>
                <span className="block text-xs text-stone-500 mt-1">{hint}</span>
              </span>
            </button>
          ))}
        </div>

        <p className="text-xs tracking-widest uppercase mb-3" style={{ color: accent }}>
          Tamanho das frases
        </p>
        <div className="flex flex-wrap gap-2 mb-8" role="radiogroup" aria-label="Tamanho das frases">
          {LENGTHS.map((option) => (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={option.id === length}
              onClick={() => update({ length: option.id })}
              className="cursor-pointer text-sm px-3.5 py-2 rounded-xl border transition-colors hover:brightness-125"
              style={option.id === length ? { color: accent, borderColor: accent, backgroundColor: `${accent}14` } : { ...GHOST, borderColor: "#2e2925" }}
            >
              {option.label}
            </button>
          ))}
        </div>

        <PracticeSettings
          accent={accent}
          scopes={scopes}
          scopeId={activeScope?.id ?? ALL_SCOPE}
          onScope={(id) => update({ scope: id })}
          size={size}
          sizes={SIZES}
          sizeLabel="Frases por sessão"
          onSize={(value) => update({ size: value })}
        />

        <button type="button" onClick={start} disabled={!canRecognize} className={`${PILL} w-full sm:w-auto font-medium px-6 py-3`} style={solid}>
          <Mic size={16} /> Começar com {nextSize} {nextSize === 1 ? "frase" : "frases"}
        </button>
        {!canRecognize && <p className="text-sm text-stone-400 mt-3">Este navegador não reconhece voz. Tente no Chrome, no Edge ou no Safari.</p>}
      </div>
    </div>
  );
}
