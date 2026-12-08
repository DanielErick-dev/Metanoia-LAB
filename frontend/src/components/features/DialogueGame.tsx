"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { DialogueMood, DialogueOption, DialogueState } from "@/lib/types/dialogue";
import { speak, stopSpeaking } from "@/lib/speak";
import { Recognition, closestMatch, createRecognition, isRecognitionSupported } from "@/lib/speech-recognition";
import { GameConfig } from "./games";
import { GameToast, useToast } from "./GameToast";

const SANS = { fontFamily: "var(--font-dm-sans), sans-serif" };
const SERIF = { fontFamily: "var(--font-lora), Georgia, serif" };
const MATCH_THRESHOLD = 0.6;
const NOTE_DURATION = 4200;

type Phase = "intro" | "playing" | "done";

interface Step {
  option: DialogueOption;
  natural: DialogueOption[];
  attempts: number;
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const subscribeNothing = () => () => {};

function MicIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </svg>
  );
}

export function DialogueGame({
  game,
  background,
  title,
  accent,
  onExit,
}: {
  game: GameConfig;
  background: string;
  title: string;
  accent: string;
  onExit: () => void;
}) {
  const { dialogue, Scene } = game;
  const [phase, setPhase] = useState<Phase>("intro");
  const [nodeId, setNodeId] = useState(dialogue.start);
  const [vars, setVars] = useState<DialogueState>({});
  const [options, setOptions] = useState<DialogueOption[]>([]);
  const [steps, setSteps] = useState<Step[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [bubble, setBubble] = useState("");
  const [reply, setReply] = useState("");
  const [talking, setTalking] = useState(false);
  const [mood, setMood] = useState<DialogueMood>("neutral");
  const [listening, setListening] = useState(false);
  const { toast, notify, clear } = useToast();
  const recognition = useRef<Recognition | null>(null);
  const micSupported = useSyncExternalStore(subscribeNothing, isRecognitionSupported, () => false);

  const node = dialogue.nodes[nodeId];
  const finished = phase !== "intro" && node.options.length === 0;
  const stepCount = Object.values(dialogue.nodes).filter((item) => item.options.length > 0).length;

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
      stopSpeaking();
      recognition.current?.abort();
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

  function stopListening() {
    recognition.current?.abort();
    recognition.current = null;
    setListening(false);
  }

  function say(text: string) {
    stopListening();
    setBubble(text);
    speak(text, { onStart: () => setTalking(true), onEnd: () => setTalking(false) });
  }

  function enter(id: string, state: DialogueState, prefix?: string) {
    const next = dialogue.nodes[id];
    const line = typeof next.line === "function" ? next.line(state) : next.line;
    setNodeId(id);
    setOptions(shuffle(next.options));
    setAttempts(0);
    if (next.options.length === 0) setMood("happy");
    say(prefix ? `${prefix} ${line}` : line);
  }

  function start() {
    setVars({});
    setSteps([]);
    setReply("");
    setMood("neutral");
    clear();
    setPhase("playing");
    enter(dialogue.start, {});
  }

  function choose(option: DialogueOption) {
    if (finished) return;
    stopListening();
    setReply(option.text);
    if (option.tone === "odd" || !option.next) {
      setAttempts(attempts + 1);
      setMood("confused");
      notify("wrong", option.note, NOTE_DURATION);
      say(option.reaction ?? "Sorry?");
      return;
    }
    const state = { ...vars, ...option.set };
    setVars(state);
    setSteps([...steps, { option, natural: node.options.filter((item) => item.tone === "natural"), attempts }]);
    setMood(option.tone === "natural" ? "happy" : "neutral");
    notify(option.tone === "natural" ? "right" : "reveal", option.note, NOTE_DURATION);
    enter(option.next, state, option.reaction);
  }

  const chooseRef = useRef(choose);
  const nodeRef = useRef(nodeId);
  useEffect(() => {
    chooseRef.current = choose;
    nodeRef.current = nodeId;
  });

  function listen() {
    if (listening) {
      stopListening();
      return;
    }
    const instance = createRecognition();
    if (!instance) return;
    recognition.current = instance;
    const askedAt = nodeId;
    instance.onresult = (event) => {
      if (recognition.current !== instance || nodeRef.current !== askedAt) return;
      const heard = Array.from(event.results[0] ?? []).map((alternative) => alternative.transcript);
      const match = closestMatch(heard, options.map((option) => option.text));
      if (match.score >= MATCH_THRESHOLD) {
        chooseRef.current(options[match.index]);
      } else {
        notify("wrong", `I heard: "${heard[0] ?? "…"}". Try again or tap an answer.`, NOTE_DURATION);
      }
    };
    instance.onerror = () => setListening(false);
    instance.onend = () => setListening(false);
    stopSpeaking();
    setListening(true);
    instance.start();
  }

  const ticket = dialogue.ticket(vars);
  const firstTry = steps.filter((step) => step.option.tone === "natural" && step.attempts === 0).length;
  const toReview = steps.filter((step) => step.option.tone !== "natural" || step.attempts > 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Situação: ${title}`}
      className="fixed inset-0 z-50 flex flex-col text-stone-100"
      style={{ ...SANS, backgroundColor: background }}
    >
      <div className="flex items-center justify-between gap-4 px-4 sm:px-8 py-3 border-b border-stone-800/80 bg-black/30">
        <span className="text-xs font-bold tracking-[0.16em] uppercase" style={{ color: accent }}>
          {title} · {dialogue.character}
        </span>
        <div className="flex items-center gap-4">
          {phase === "playing" && (
            <span className="text-xs uppercase tracking-[0.14em] text-stone-400">
              Step {Math.min(steps.length + 1, stepCount)} / {stepCount}
            </span>
          )}
          <button
            type="button"
            onClick={onExit}
            aria-label="Sair da situação"
            className="w-9 h-9 rounded-full border border-stone-700 text-stone-300 hover:border-stone-500 hover:text-white cursor-pointer transition-colors"
          >
            ✕
          </button>
        </div>
      </div>

      <div className="relative flex-1 min-h-0">
        <Scene talking={talking} mood={mood} served={finished} state={vars} />

        {phase === "playing" && bubble && (
          <div className="absolute top-3 sm:top-6 left-1/2 -translate-x-1/2 w-[min(92%,40rem)]">
            <div className="relative rounded-3xl bg-stone-50 text-stone-900 px-5 py-3 shadow-2xl">
              <p className="text-[0.7rem] font-bold uppercase tracking-[0.14em] text-stone-500">{dialogue.character}</p>
              <p className="text-lg sm:text-xl leading-snug" style={SERIF}>
                {bubble}
              </p>
              <button
                type="button"
                onClick={() => say(bubble)}
                aria-label="Ouvir de novo"
                className="absolute top-2 right-3 text-stone-400 hover:text-stone-700 cursor-pointer text-sm"
              >
                ↻
              </button>
              <span className="absolute -bottom-2 left-1/2 w-4 h-4 bg-stone-50 rotate-45 -translate-x-1/2" />
            </div>
          </div>
        )}

        {phase === "playing" && ticket.length > 0 && (
          <div className="hidden md:block absolute right-4 bottom-4 w-52 rounded-xl bg-amber-50 text-stone-800 px-4 py-3 shadow-xl rotate-1">
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-stone-500 mb-1">Your order</p>
            <ul className="text-sm space-y-0.5" style={SERIF}>
              {ticket.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        )}

        <GameToast toast={toast} className="bottom-4" />

        {phase !== "playing" && (
          <div className="absolute inset-0 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[3px]">
            <div className="w-full max-w-lg max-h-full overflow-y-auto rounded-3xl border border-stone-700 bg-stone-900/95 p-6 sm:p-8 shadow-2xl">
              {phase === "intro" && (
                <div className="space-y-5">
                  <h2 className="text-3xl font-semibold text-white" style={SERIF}>
                    {title}
                  </h2>
                  <p className="text-stone-300">{dialogue.goal}</p>
                  <ul className="text-sm text-stone-400 space-y-1.5 list-disc pl-5">
                    <li>Tudo acontece em inglês: a {dialogue.character.toLowerCase()} fala e você responde.</li>
                    <li>Escolha uma resposta{micSupported ? " ou fale no microfone" : ""}.</li>
                    <li>Respostas naturais seguem direto; formais demais funcionam, mas soam estranhas; erradas fazem ela não entender.</li>
                  </ul>
                  <button
                    type="button"
                    onClick={start}
                    autoFocus
                    className="w-full text-base font-semibold py-3 rounded-full cursor-pointer transition-opacity hover:opacity-85"
                    style={{ backgroundColor: accent, color: "#14100c" }}
                  >
                    Entrar na {dialogue.place}
                  </button>
                </div>
              )}

              {phase === "done" && (
                <div className="space-y-5">
                  <div>
                    <p className="text-xs uppercase tracking-[0.14em] text-stone-500">Fim da situação</p>
                    <h2 className="text-3xl font-semibold text-white mt-1" style={SERIF}>
                      {firstTry} de {steps.length} naturais de primeira
                    </h2>
                  </div>
                  {toReview.length > 0 ? (
                    <ul className="space-y-3">
                      {toReview.map((step, index) => (
                        <li key={index} className="rounded-xl border border-stone-800 p-3" style={SERIF}>
                          <p className="text-stone-400 text-sm">You said: “{step.option.text}”</p>
                          {step.natural.length > 0 && (
                            <p className="text-emerald-300">More natural: “{step.natural.map((item) => item.text).join("” or “")}”</p>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-stone-300">Todas as respostas foram naturais de primeira.</p>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={start}
                      className="text-sm font-semibold py-3 rounded-full cursor-pointer transition-opacity hover:opacity-85"
                      style={{ backgroundColor: accent, color: "#14100c" }}
                    >
                      Jogar de novo
                    </button>
                    <button
                      type="button"
                      onClick={onExit}
                      className="text-sm py-3 rounded-full border border-stone-700 text-stone-300 hover:border-stone-500 cursor-pointer transition-colors"
                    >
                      Sair
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {phase === "playing" && (
        <div className="border-t border-stone-800 bg-black/40 px-4 sm:px-8 py-4">
          <div className="max-w-4xl mx-auto space-y-3">
            {reply && (
              <p className="text-sm text-stone-400" style={SERIF}>
                You: <span className="text-stone-200">“{reply}”</span>
              </p>
            )}
            {finished ? (
              <button
                type="button"
                onClick={() => setPhase("done")}
                className="w-full text-base font-semibold py-3 rounded-full cursor-pointer transition-opacity hover:opacity-85"
                style={{ backgroundColor: accent, color: "#14100c" }}
              >
                See how you did
              </button>
            ) : (
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1">
                  {options.map((option) => (
                    <button
                      key={option.text}
                      type="button"
                      onClick={() => choose(option)}
                      className="text-left px-4 py-3 rounded-xl border border-stone-700 bg-stone-900/70 hover:border-stone-500 cursor-pointer transition-colors"
                      style={SERIF}
                    >
                      {option.text}
                    </button>
                  ))}
                </div>
                {micSupported && (
                  <button
                    type="button"
                    onClick={listen}
                    aria-pressed={listening}
                    className="sm:w-28 flex sm:flex-col items-center justify-center gap-2 px-4 py-3 rounded-xl border cursor-pointer transition-colors"
                    style={{
                      color: listening ? "#14100c" : accent,
                      borderColor: `${accent}90`,
                      backgroundColor: listening ? accent : "transparent",
                    }}
                  >
                    <MicIcon />
                    <span className="text-xs font-semibold">{listening ? "Listening…" : "Say it"}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
