"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { DialogueMood, DialogueOption, DialogueState, SituationKind, dialogueNode, pickLine, pickReaction } from "@/lib/types/dialogue";
import { prepareScriptedVoice, speakScripted, stopScripted } from "@/lib/scripted-voice";
import { Recognition, closestMatch, createRecognition, isRecognitionSupported } from "@/lib/speech-recognition";
import { shuffle } from "@/lib/random";
import { SERIF } from "@/lib/fonts";
import type { GameConfig } from "./games";
import { GameToast, useToast } from "./GameToast";
import { GameShell } from "./GameShell";
import { AccentButton } from "./AccentButton";
import { useEmbeddedStage } from "./EmbeddedStage";
const MATCH_THRESHOLD = 0.6;
const NOTE_DURATION = 4200;

type Phase = "intro" | "playing" | "done";

interface Step {
  option: DialogueOption;
  natural: DialogueOption[];
  attempts: number;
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
  kind,
  game,
  background,
  title,
  accent,
  onExit,
  onFreeTalk,
}: {
  kind: SituationKind;
  game: GameConfig;
  background: string;
  title: string;
  accent: string;
  onExit: () => void;
  onFreeTalk?: () => void;
}) {
  const { dialogue, Scene } = game;
  const [phase, setPhase] = useState<Phase>("intro");
  const [nodeId, setNodeId] = useState(dialogue.start);
  const [vars, setVars] = useState<DialogueState>({});
  const [options, setOptions] = useState<DialogueOption[]>([]);
  const [steps, setSteps] = useState<Step[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [bubble, setBubble] = useState<string[]>([]);
  const [reply, setReply] = useState("");
  const [talking, setTalking] = useState(false);
  const [mood, setMood] = useState<DialogueMood>("neutral");
  const [listening, setListening] = useState(false);
  const { toast, notify, clear } = useToast();
  const recognition = useRef<Recognition | null>(null);
  const micSupported = useSyncExternalStore(subscribeNothing, isRecognitionSupported, () => false);
  const embedded = useEmbeddedStage(mood, talking);

  const node = dialogueNode(dialogue, nodeId);
  const finished = phase !== "intro" && node.options.length === 0;
  const stepCount = Object.values(dialogue.nodes).filter((item) => item.options.length > 0).length;

  useEffect(
    () => () => {
      stopScripted();
      recognition.current?.abort();
    },
    [],
  );

  function stopListening() {
    recognition.current?.abort();
    recognition.current = null;
    setListening(false);
  }

  function say(parts: string[]) {
    stopListening();
    setBubble(parts);
    speakScripted(kind, parts, { onStart: () => setTalking(true), onEnd: () => setTalking(false) });
  }

  function enter(id: string, state: DialogueState, prefix?: string) {
    const next = dialogueNode(dialogue, id);
    const line = pickLine(next.line, state);
    setNodeId(id);
    setOptions(shuffle(next.options));
    setAttempts(0);
    if (next.options.length === 0) setMood("happy");
    say(prefix ? [prefix, line] : [line]);
  }

  function start() {
    setVars({});
    setSteps([]);
    setReply("");
    setMood("neutral");
    clear();
    setPhase("playing");
    prepareScriptedVoice();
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
      say([pickReaction(option.reaction) ?? "Sorry?"]);
      return;
    }
    const state = { ...vars, ...option.set };
    setVars(state);
    setSteps([...steps, { option, natural: node.options.filter((item) => item.tone === "natural"), attempts }]);
    setMood(option.tone === "natural" ? "happy" : "surprised");
    notify(option.tone === "natural" ? "right" : "reveal", option.note, NOTE_DURATION);
    enter(option.next, state, pickReaction(option.reaction));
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
      const picked = options[match.index];
      if (picked && match.score >= MATCH_THRESHOLD) {
        chooseRef.current(picked);
      } else {
        notify("wrong", `I heard: "${heard[0] ?? "…"}". Try again or tap an answer.`, NOTE_DURATION);
      }
    };
    instance.onerror = () => setListening(false);
    instance.onend = () => setListening(false);
    stopScripted();
    setListening(true);
    instance.start();
  }

  const ticket = dialogue.ticket(vars);
  const firstTry = steps.filter((step) => step.option.tone === "natural" && step.attempts === 0).length;
  const toReview = steps.filter((step) => step.option.tone !== "natural" || step.attempts > 0);

  const bubbleView = phase === "playing" && bubble.length > 0 && (
    <div className="absolute top-3 sm:top-6 left-1/2 -translate-x-1/2 w-[min(92%,40rem)]">
      <div className="relative rounded-3xl bg-stone-50 text-stone-900 px-5 py-3 shadow-2xl">
        <p className="text-[0.7rem] font-bold uppercase tracking-[0.14em] text-stone-500">{dialogue.character}</p>
        <p className="text-lg sm:text-xl leading-snug" style={SERIF}>
          {bubble.join(" ")}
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
  );

  const ticketView = phase === "playing" && ticket.length > 0 && (
    <div className="hidden md:block absolute right-4 bottom-4 w-52 rounded-xl bg-amber-50 text-stone-800 px-4 py-3 shadow-xl rotate-1">
      <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-stone-500 mb-1">{dialogue.ticketTitle ?? "Your order"}</p>
      <ul className="text-sm space-y-0.5" style={SERIF}>
        {ticket.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </div>
  );

  const intro = (
    <div className="space-y-5">
      <h2 className="text-3xl font-semibold text-white" style={SERIF}>
        {title}
      </h2>
      <p className="text-stone-300">{dialogue.goal}</p>
      <ul className="text-sm text-stone-400 space-y-1.5 list-disc pl-5">
        <li>Tudo acontece em inglês: {dialogue.characterIntro} fala e você responde.</li>
        <li>Escolha uma resposta{micSupported ? " ou fale no microfone" : ""}.</li>
        <li>Respostas naturais seguem direto; formais demais funcionam, mas soam estranhas; erradas fazem a pessoa não entender.</li>
      </ul>
      <AccentButton accent={accent} onClick={start} className="w-full text-base py-3">
        {dialogue.enterLabel}
      </AccentButton>
      {onFreeTalk && (
        <button
          type="button"
          onClick={onFreeTalk}
          className="w-full text-sm py-3 rounded-full border cursor-pointer transition-colors hover:bg-white/5"
          style={{ borderColor: `${accent}80`, color: accent }}
        >
          Conversa livre com IA (sem opções)
        </button>
      )}
      <p className="text-xs text-stone-500 text-center">
        Vozes do roteiro:{" "}
        <a href="https://elevenlabs.io" target="_blank" rel="noopener noreferrer" className="underline hover:text-stone-300">
          elevenlabs.io
        </a>
      </p>
    </div>
  );

  const summary = (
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
        <AccentButton accent={accent} onClick={start} className="text-sm py-3">
          Jogar de novo
        </AccentButton>
        <button
          type="button"
          onClick={onExit}
          className="text-sm py-3 rounded-full border border-stone-700 text-stone-300 hover:border-stone-500 cursor-pointer transition-colors"
        >
          Sair
        </button>
      </div>
    </div>
  );

  const answers = phase === "playing" && (
    <div className="border-t border-stone-800 bg-black/40 px-4 sm:px-8 py-4">
      <div className="max-w-4xl mx-auto space-y-3">
        {reply && (
          <p className="text-sm text-stone-400" style={SERIF}>
            You: <span className="text-stone-200">“{reply}”</span>
          </p>
        )}
        {finished ? (
          <AccentButton accent={accent} onClick={() => setPhase("done")} className="w-full text-base py-3">
            See how you did
          </AccentButton>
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
  );

  return (
    <GameShell
      title={`${title} · ${dialogue.character}`}
      status={phase === "playing" ? `Step ${Math.min(steps.length + 1, stepCount)} / ${stepCount}` : undefined}
      background={background}
      accent={accent}
      onExit={onExit}
      overlay={phase === "intro" ? intro : phase === "done" ? summary : undefined}
      footer={answers}
    >
      {!embedded && <Scene talking={talking} mood={mood} served={finished} state={vars} />}
      {bubbleView}
      {ticketView}
      <GameToast toast={toast} className="bottom-4" />
    </GameShell>
  );
}
