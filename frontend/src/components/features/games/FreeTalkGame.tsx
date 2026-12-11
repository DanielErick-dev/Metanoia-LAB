"use client";

import { FormEvent, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { DialogueMood, SituationKind } from "@/lib/types/dialogue";
import { AiReply, ChatTurn, ConversationError, MAX_MESSAGE_LENGTH, MAX_PLAYER_TURNS, MAX_TURN_LENGTH, Verdict } from "@/lib/conversation/protocol";
import { PERSONAS } from "@/lib/conversation/personas";
import { speak } from "@/lib/speak";
import { canUseNaturalVoice, loadNaturalVoice, naturalVoiceSnapshot, speakNatural, stopNaturalVoice, subscribeNaturalVoice } from "@/lib/natural-voice";
import { Recognition, createRecognition, isRecognitionSupported } from "@/lib/speech-recognition";
import { LiveError, LiveSession, LiveState, canUseLive, startLive } from "@/lib/live-session";
import type { LineReview } from "@/lib/conversation/gemini";
import { SERIF } from "@/lib/fonts";
import type { GameConfig } from "./games";
import { GameToast, useToast } from "./GameToast";
import { GameShell } from "./GameShell";
import { useEmbeddedStage } from "./EmbeddedStage";
import { AccentButton } from "./AccentButton";

const NOTE_DURATION = 5200;

const ERRORS: Record<ConversationError, string> = {
  unavailable: "A conversa livre ainda não está ligada neste site (falta configurar a chave da IA).",
  rate_limited: "Você chegou no limite de conversas por agora. Tente de novo mais tarde ou use o roteiro.",
  turn_limit: "Essa conversa chegou no limite de falas. Veja como foi e comece outra.",
  invalid: "Não deu pra enviar essa frase. Tente uma frase mais curta.",
  failed: "A IA não respondeu agora. Tente mandar de novo.",
};

type Phase = "intro" | "playing" | "done";

const LIVE_ERRORS: Record<LiveError, string> = {
  mic: "Não deu pra usar o microfone. Libere o acesso no navegador ou siga digitando.",
  rate_limited: "A conversa por voz ao vivo bateu o limite por agora. Seguimos no modo normal.",
  unavailable: "A conversa por voz ao vivo não está ligada neste site. Seguimos no modo normal.",
  failed: "A conversa por voz ao vivo caiu. Seguimos no modo normal, de onde parou.",
};

const LIVE_STATUS: Record<LiveState, string> = {
  connecting: "Connecting…",
  listening: "Listening — just talk",
  speaking: "Speaking…",
  closed: "",
};

interface PlayerLine {
  text: string;
  verdict: Verdict;
  better: string;
  note: string;
}

const subscribeNothing = () => () => {};
const idleVoice = { status: "idle" as const, progress: 0 };

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)] ?? items[0]!;
}

function MicIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </svg>
  );
}

export function FreeTalkGame({
  kind,
  game,
  background,
  title,
  accent,
  onExit,
  onScript,
}: {
  kind: SituationKind;
  game: GameConfig;
  background: string;
  title: string;
  accent: string;
  onExit: () => void;
  onScript: () => void;
}) {
  const { dialogue, Scene } = game;
  const [phase, setPhase] = useState<Phase>("intro");
  const [history, setHistory] = useState<ChatTurn[]>([]);
  const [lines, setLines] = useState<PlayerLine[]>([]);
  const [input, setInput] = useState("");
  const [bubble, setBubble] = useState("");
  const [talking, setTalking] = useState(false);
  const [mood, setMood] = useState<DialogueMood>("neutral");
  const embedded = useEmbeddedStage(mood, talking);
  const [loading, setLoading] = useState(false);
  const [finished, setFinished] = useState(false);
  const [listening, setListening] = useState(false);
  const { toast, notify, clear } = useToast();
  const recognition = useRef<Recognition | null>(null);
  const request = useRef<AbortController | null>(null);
  const micSupported = useSyncExternalStore(subscribeNothing, isRecognitionSupported, () => false);
  const voiceCapable = useSyncExternalStore(subscribeNothing, canUseNaturalVoice, () => false);
  const voiceState = useSyncExternalStore(subscribeNaturalVoice, naturalVoiceSnapshot, () => idleVoice);
  const [naturalChoice, setNaturalChoice] = useState(true);
  const natural = voiceCapable && naturalChoice;
  const liveCapable = useSyncExternalStore(subscribeNothing, canUseLive, () => false);
  const [live, setLive] = useState<LiveState | null>(null);
  const [muted, setMuted] = useState(false);
  const [heard, setHeard] = useState("");
  const session = useRef<LiveSession | null>(null);
  const historyRef = useRef<ChatTurn[]>([]);
  useEffect(() => {
    historyRef.current = history;
  }, [history]);

  const playerTurns = history.filter((turn) => turn.role === "player").length;
  const outOfTurns = playerTurns >= MAX_PLAYER_TURNS;

  useEffect(
    () => () => {
      stopNaturalVoice();
      recognition.current?.abort();
      request.current?.abort();
      session.current?.stop();
    },
    [],
  );

  function stopListening() {
    recognition.current?.abort();
    recognition.current = null;
    setListening(false);
  }

  function say(text: string) {
    stopListening();
    setBubble(text);
    const handlers = { onStart: () => setTalking(true), onEnd: () => setTalking(false) };
    if (natural) void speakNatural(text, PERSONAS[kind].voice, handlers);
    else speak(text, handlers);
  }

  function start() {
    request.current?.abort();
    if (natural) loadNaturalVoice()?.catch(() => {});
    const opening = pick(PERSONAS[kind].openings);
    setHistory([{ role: "character", text: opening }]);
    setLines([]);
    setInput("");
    setFinished(false);
    setMood("neutral");
    clear();
    setPhase("playing");
    say(opening);
  }

  function stopLive() {
    const current = session.current;
    session.current = null;
    current?.stop();
    setLive(null);
    setTalking(false);
  }

  async function review(before: ChatTurn[], message: string, answer: string) {
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, history: before.slice(-MAX_PLAYER_TURNS * 2), message: message.slice(0, MAX_MESSAGE_LENGTH), answer }),
      });
      if (!response.ok) return;
      const result = (await response.json()) as LineReview;
      setLines((current) => [...current, { text: message, verdict: result.verdict, better: result.better, note: result.note }]);
      setMood(result.mood);
      showFeedback({ ...result, reply: answer });
      if (result.done) setFinished(true);
    } catch {}
  }

  async function startLiveTalk() {
    request.current?.abort();
    stopNaturalVoice();
    setHistory([]);
    historyRef.current = [];
    setLines([]);
    setInput("");
    setHeard("");
    setBubble("");
    setFinished(false);
    setMuted(false);
    setMood("thinking");
    clear();
    setPhase("playing");
    setLive("connecting");
    const opened = await startLive(kind, {
      onState: (state) => {
        if (state === "closed") return;
        setLive(state);
        setTalking(state === "speaking");
        if (state === "listening") setMood((current) => (current === "thinking" ? "neutral" : current));
      },
      onUserText: (text) => setHeard(text),
      onCharacterText: (text) => setBubble(text),
      onTurn: (user, character) => {
        const before = historyRef.current;
        const added: ChatTurn[] = [];
        if (user) added.push({ role: "player", text: user.slice(0, MAX_TURN_LENGTH) });
        if (character) added.push({ role: "character", text: character.slice(0, MAX_TURN_LENGTH) });
        const next = [...before, ...added];
        historyRef.current = next;
        setHistory(next);
        setHeard("");
        if (user) void review(before, user, character);
        if (next.filter((turn) => turn.role === "player").length >= MAX_PLAYER_TURNS) {
          setFinished(true);
          setTimeout(stopLive, 4000);
        }
      },
      onError: (error) => {
        session.current = null;
        setLive(null);
        setTalking(false);
        setMood("neutral");
        notify("wrong", LIVE_ERRORS[error], NOTE_DURATION);
        if (historyRef.current.length === 0) {
          const opening = pick(PERSONAS[kind].openings);
          setHistory([{ role: "character", text: opening }]);
          say(opening);
        }
      },
    });
    if (opened) session.current = opened;
  }

  const liveMode = useRef(false);

  function begin(useLive: boolean) {
    liveMode.current = useLive;
    if (useLive) void startLiveTalk();
    else start();
  }

  function finish() {
    stopLive();
    stopNaturalVoice();
    setPhase("done");
  }

  function toggleMute() {
    const next = !muted;
    setMuted(next);
    session.current?.setMuted(next);
  }

  function showFeedback(reply: AiReply) {
    if (reply.verdict === "natural") {
      notify("right", "Natural!", 1600);
      return;
    }
    const better = reply.better ? `More natural: “${reply.better}”` : "";
    const text = [better, reply.note].filter(Boolean).join(" · ");
    notify(reply.verdict === "ok" ? "reveal" : "wrong", text || "Try saying it another way.", NOTE_DURATION);
  }

  async function send(raw: string) {
    const message = raw.trim().slice(0, MAX_MESSAGE_LENGTH);
    if (!message || loading || finished || outOfTurns) return;
    if (session.current) {
      session.current.sendText(message);
      setInput("");
      return;
    }
    stopListening();
    stopNaturalVoice();
    setInput("");
    setLoading(true);
    setMood("thinking");
    const controller = new AbortController();
    request.current = controller;
    try {
      const response = await fetch("/api/conversation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, history, message }),
        signal: controller.signal,
      });
      const data = await response.json().catch(() => ({ error: "failed" }));
      if (!response.ok) {
        const error = (data as { error?: ConversationError }).error ?? "failed";
        setMood("confused");
        notify("wrong", ERRORS[error] ?? ERRORS.failed, NOTE_DURATION);
        if (error !== "invalid" && error !== "failed") setInput(message);
        if (error === "turn_limit") setFinished(true);
        return;
      }
      const reply = data as AiReply;
      setHistory((current) => [...current, { role: "player", text: message }, { role: "character", text: reply.reply }]);
      setLines((current) => [...current, { text: message, verdict: reply.verdict, better: reply.better, note: reply.note }]);
      setMood(reply.mood);
      showFeedback(reply);
      say(reply.reply);
      if (reply.done || playerTurns + 1 >= MAX_PLAYER_TURNS) setFinished(true);
    } catch {
      if (controller.signal.aborted) return;
      setMood("confused");
      setInput(message);
      notify("wrong", ERRORS.failed, NOTE_DURATION);
    } finally {
      if (request.current === controller) request.current = null;
      setLoading(false);
    }
  }

  const sendRef = useRef(send);
  useEffect(() => {
    sendRef.current = send;
  });

  function listen() {
    if (listening) {
      stopListening();
      return;
    }
    const instance = createRecognition();
    if (!instance) return;
    recognition.current = instance;
    instance.onresult = (event) => {
      if (recognition.current !== instance) return;
      const heard = event.results[0]?.[0]?.transcript ?? "";
      if (heard) void sendRef.current(heard);
    };
    instance.onerror = () => setListening(false);
    instance.onend = () => setListening(false);
    stopNaturalVoice();
    setListening(true);
    instance.start();
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void send(input);
  }

  const naturalCount = lines.filter((line) => line.verdict === "natural").length;
  const toReview = lines.filter((line) => line.verdict !== "natural");

  const bubbleView = phase === "playing" && (bubble || loading) && (
    <div className="absolute top-3 sm:top-6 left-1/2 -translate-x-1/2 w-[min(92%,40rem)]">
      <div className="relative rounded-3xl bg-stone-50 text-stone-900 px-5 py-3 shadow-2xl">
        <p className="text-[0.7rem] font-bold uppercase tracking-[0.14em] text-stone-500">{dialogue.character}</p>
        <p className="text-lg sm:text-xl leading-snug" style={SERIF}>
          {loading ? "…" : bubble}
        </p>
        {!loading && (
          <button
            type="button"
            onClick={() => say(bubble)}
            aria-label="Ouvir de novo"
            className="absolute top-2 right-3 text-stone-400 hover:text-stone-700 cursor-pointer text-sm"
          >
            ↻
          </button>
        )}
        <span className="absolute -bottom-2 left-1/2 w-4 h-4 bg-stone-50 rotate-45 -translate-x-1/2" />
      </div>
    </div>
  );

  const intro = (
    <div className="space-y-5">
      <div>
        <p className="text-xs uppercase tracking-[0.14em]" style={{ color: accent }}>
          Conversa livre · IA
        </p>
        <h2 className="text-3xl font-semibold text-white mt-1" style={SERIF}>
          {title}
        </h2>
      </div>
      <p className="text-stone-300">{dialogue.goal}</p>
      <ul className="text-sm text-stone-400 space-y-1.5 list-disc pl-5">
        <li>Aqui não tem opções: você fala{micSupported ? " no microfone" : ""} ou escreve o que quiser, como faria lá de verdade.</li>
        <li>
          {dialogue.characterIntro.charAt(0).toUpperCase() + dialogue.characterIntro.slice(1)} responde na hora, e cada frase sua recebe um retorno: natural, dá
          pra melhorar ou não deu pra entender.
        </li>
        <li>Até {MAX_PLAYER_TURNS} falas por conversa. Precisa de internet.</li>
      </ul>
      {voiceCapable && (
        <label className="flex items-start gap-3 rounded-xl border border-stone-800 p-3 text-sm text-stone-300 cursor-pointer">
          <input
            type="checkbox"
            checked={naturalChoice}
            onChange={(event) => setNaturalChoice(event.target.checked)}
            className="mt-1 accent-current"
            style={{ color: accent }}
          />
          <span>Voz natural (roda no seu aparelho). Na primeira vez baixa cerca de 90 MB; enquanto carrega, a voz do navegador fala no lugar.</span>
        </label>
      )}
      {liveCapable && (
        <AccentButton accent={accent} onClick={() => begin(true)} className="w-full text-base py-3 flex items-center justify-center gap-2">
          <MicIcon /> Conversar por voz, ao vivo
        </AccentButton>
      )}
      {liveCapable ? (
        <button
          type="button"
          onClick={() => begin(false)}
          className="w-full py-3 rounded-full border border-stone-700 text-stone-200 hover:border-stone-500 cursor-pointer transition-colors"
        >
          Conversar digitando ou falando por vez
        </button>
      ) : (
        <AccentButton accent={accent} onClick={() => begin(false)} className="w-full text-base py-3">
          Começar a conversa
        </AccentButton>
      )}
      <button type="button" onClick={onScript} className="w-full text-sm text-stone-400 hover:text-stone-200 cursor-pointer">
        Prefiro o roteiro com opções
      </button>
    </div>
  );

  const summary = (
    <div className="space-y-5">
      <div>
        <p className="text-xs uppercase tracking-[0.14em] text-stone-500">Fim da conversa</p>
        <h2 className="text-3xl font-semibold text-white mt-1" style={SERIF}>
          {naturalCount} de {lines.length} frases naturais
        </h2>
      </div>
      {toReview.length > 0 ? (
        <ul className="space-y-3">
          {toReview.map((line, index) => (
            <li key={index} className="rounded-xl border border-stone-800 p-3 space-y-1" style={SERIF}>
              <p className="text-stone-400 text-sm">You said: “{line.text}”</p>
              {line.better && <p className="text-emerald-300">More natural: “{line.better}”</p>}
              {line.note && <p className="text-stone-400 text-sm">{line.note}</p>}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-stone-300">{lines.length > 0 ? "Todas as frases soaram naturais." : "Você ainda não falou nada nessa conversa."}</p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <AccentButton accent={accent} onClick={() => begin(liveMode.current)} className="text-sm py-3">
          Conversar de novo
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

  const footer = phase === "playing" && (
    <div className="border-t border-stone-800 bg-black/40 px-4 sm:px-8 py-4">
      <div className="max-w-4xl mx-auto space-y-3">
        {live && (
          <div className="flex items-center gap-3">
            <span
              className="flex-1 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm"
              style={{ borderColor: `${accent}70`, color: live === "listening" && !muted ? accent : "#d6d3d1" }}
              aria-live="polite"
            >
              <span
                className={`w-2.5 h-2.5 rounded-full ${live === "listening" && !muted ? "animate-pulse" : ""}`}
                style={{ backgroundColor: live === "speaking" ? "#a8a29e" : muted ? "#57534e" : accent }}
              />
              {muted ? "Microphone off" : LIVE_STATUS[live]}
              {heard && (
                <span className="text-stone-300 truncate" style={SERIF}>
                  “{heard}”
                </span>
              )}
            </span>
            <button
              type="button"
              onClick={toggleMute}
              aria-pressed={muted}
              className="px-4 py-3 rounded-xl border border-stone-700 text-stone-200 hover:border-stone-500 cursor-pointer text-xs font-semibold"
            >
              {muted ? "Unmute" : "Mute"}
            </button>
          </div>
        )}
        {!heard && lines.length > 0 && (
          <p className="text-sm text-stone-400" style={SERIF}>
            You: <span className="text-stone-200">“{lines[lines.length - 1]!.text}”</span>
          </p>
        )}
        {finished || outOfTurns ? (
          <AccentButton accent={accent} onClick={finish} className="w-full text-base py-3">
            See how you did
          </AccentButton>
        ) : (
          <form onSubmit={submit} className="flex flex-col sm:flex-row gap-3">
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              maxLength={MAX_MESSAGE_LENGTH}
              disabled={loading}
              placeholder="Type what you'd say…"
              aria-label="Sua fala em inglês"
              className="flex-1 rounded-xl border border-stone-700 bg-stone-900/70 px-4 py-3 text-stone-100 placeholder:text-stone-500 outline-none focus:border-stone-500 disabled:opacity-60"
              style={SERIF}
            />
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="flex-1 sm:flex-none px-5 py-3 rounded-xl border border-stone-700 text-stone-200 hover:border-stone-500 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-default"
              >
                Send
              </button>
              {micSupported && !live && (
                <button
                  type="button"
                  onClick={listen}
                  disabled={loading}
                  aria-pressed={listening}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-3 rounded-xl border cursor-pointer transition-colors disabled:opacity-50"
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
          </form>
        )}
        <div className="flex justify-between text-xs text-stone-500">
          <span>
            {playerTurns} / {MAX_PLAYER_TURNS}
          </span>
          {!finished && lines.length > 0 && (
            <button type="button" onClick={finish} className="hover:text-stone-300 cursor-pointer">
              End conversation
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <GameShell
      title={`${title} · ${dialogue.character} · AI`}
      status={
        phase === "playing"
          ? live
            ? LIVE_STATUS[live]
            : natural && voiceState.status === "loading"
              ? `Loading voice ${voiceState.progress}%`
              : loading
                ? "Thinking…"
                : `${playerTurns} / ${MAX_PLAYER_TURNS}`
          : undefined
      }
      background={background}
      accent={accent}
      onExit={onExit}
      overlay={phase === "intro" ? intro : phase === "done" ? summary : undefined}
      footer={footer}
    >
      {!embedded && <Scene talking={talking} mood={mood} served={finished} state={{}} />}
      {bubbleView}
      <GameToast toast={toast} className="bottom-4" />
    </GameShell>
  );
}
