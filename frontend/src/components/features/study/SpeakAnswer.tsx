"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";
import { AnswerVerdict } from "@/lib/answer-match";
import { Recognition, createRecognition } from "@/lib/speech-recognition";
import styles from "./Flashcards.module.css";

const MAX_ATTEMPTS = 3;
const MAX_SILENCES = 4;
const RESTART_MS = 300;

const FATAL_ERRORS: Record<string, string> = {
  "not-allowed": "O microfone está bloqueado. Libere o acesso nas permissões do navegador e continue.",
  "service-not-allowed": "O reconhecimento de voz está bloqueado neste navegador.",
  "audio-capture": "Não encontrei nenhum microfone.",
  network: "O reconhecimento de voz precisa de internet.",
  "language-not-supported": "Este navegador não reconhece este idioma.",
};

interface SpeakAnswerProps {
  lang: string;
  label: string;
  accent: string;
  listening: boolean;
  paused: boolean;
  maxAttempts?: number;
  check: (heard: string[]) => AnswerVerdict;
  describe?: (heard: string) => string;
  onAnswer: (verdict: AnswerVerdict) => void;
  onPause: (reason: string) => void;
}

export function SpeakAnswer({ lang, label, accent, listening, paused, maxAttempts = MAX_ATTEMPTS, check, describe, onAnswer, onPause }: SpeakAnswerProps) {
  const [message, setMessage] = useState("");
  const attemptsRef = useRef(0);
  const pause = useEffectEvent(onPause);

  const judge = useEffectEvent((heard: string[]): boolean => {
    const verdict = check(heard);
    attemptsRef.current += 1;
    if (verdict !== "wrong" || attemptsRef.current >= maxAttempts) {
      onAnswer(verdict);
      return true;
    }
    const first = heard[0] ?? "";
    setMessage(`Entendi «${describe ? describe(first) : first}». Tente de novo (${attemptsRef.current} de ${maxAttempts}).`);
    return false;
  });

  useEffect(() => {
    if (!listening) return;
    let recognition: Recognition | null = null;
    let timer = 0;
    let silences = 0;

    function release() {
      window.clearTimeout(timer);
      if (!recognition) return;
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      recognition.abort();
      recognition = null;
    }

    function restart() {
      release();
      timer = window.setTimeout(start, RESTART_MS);
    }

    function handleSilence() {
      silences += 1;
      if (silences < MAX_SILENCES) {
        restart();
        return;
      }
      release();
      pause("Pausei porque não ouvi nada por um tempo.");
    }

    function start() {
      recognition = createRecognition(lang);
      if (!recognition) return;
      recognition.onresult = (event) => {
        const heard = Array.from(event.results[0] ?? [], (option) => option.transcript).filter((text) => text.trim());
        if (heard.length === 0) {
          handleSilence();
          return;
        }
        silences = 0;
        release();
        if (!judge(heard)) restart();
      };
      recognition.onerror = (event) => {
        const reason = FATAL_ERRORS[event.error ?? ""];
        if (!reason) return;
        release();
        pause(reason);
      };
      recognition.onend = handleSilence;
      try {
        recognition.start();
      } catch {
        release();
        pause("Não consegui ligar o microfone.");
      }
    }

    start();
    return release;
  }, [listening, lang]);

  return (
    <div className="mt-4 lg:mt-0 flex flex-col items-center gap-3 text-center">
      <span
        className={`${listening ? styles.listening : ""} w-14 h-14 rounded-full grid place-items-center border transition-colors`}
        style={
          listening
            ? { color: accent, borderColor: accent, backgroundColor: `${accent}1f` }
            : { color: "#78716c", borderColor: "#3a3430" }
        }
      >
        {paused ? <MicOff size={22} /> : <Mic size={22} />}
      </span>
      <p aria-live="polite" className="text-sm text-stone-300">
        {paused ? "Em pausa. Nada do que você falar conta." : listening ? `Ouvindo... ${label}` : "Só um instante..."}
      </p>
      {message && !paused && <p aria-live="polite" className="text-sm text-stone-400">{message}</p>}
    </div>
  );
}
