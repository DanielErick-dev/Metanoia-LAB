"use client";

import { CSSProperties, useEffect, useRef, useState } from "react";
import { Mic, Square } from "lucide-react";
import { AnswerVerdict } from "@/lib/answer-match";
import { stopSpeaking } from "@/lib/speak";
import { Recognition, createRecognition } from "@/lib/speech-recognition";

const MAX_ATTEMPTS = 3;

const ERRORS: Record<string, string> = {
  "not-allowed": "O microfone está bloqueado. Libere o acesso nas permissões do navegador.",
  "service-not-allowed": "O reconhecimento de voz está bloqueado neste navegador.",
  "audio-capture": "Não encontrei nenhum microfone.",
  network: "O reconhecimento de voz precisa de internet.",
  "language-not-supported": "Este navegador não reconhece este idioma.",
};

interface SpeakAnswerProps {
  lang: string;
  label: string;
  check: (heard: string[]) => AnswerVerdict;
  describe?: (heard: string) => string;
  accent: string;
  buttonClass: string;
  buttonStyle: CSSProperties;
  onAnswer: (verdict: AnswerVerdict) => void;
}

export function SpeakAnswer({ lang, label, check, describe, accent, buttonClass, buttonStyle, onAnswer }: SpeakAnswerProps) {
  const [listening, setListening] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [message, setMessage] = useState("");
  const recognitionRef = useRef<Recognition | null>(null);

  function release() {
    const recognition = recognitionRef.current;
    if (!recognition) return;
    recognitionRef.current = null;
    recognition.onresult = null;
    recognition.onerror = null;
    recognition.onend = null;
    recognition.abort();
  }

  useEffect(() => release, []);

  function stop() {
    release();
    setListening(false);
  }

  function listen() {
    const recognition = createRecognition(lang);
    if (!recognition) return;
    release();
    stopSpeaking();
    setMessage("");
    recognitionRef.current = recognition;
    recognition.onresult = (event) => {
      const heard = Array.from(event.results[0] ?? [], (option) => option.transcript);
      stop();
      const verdict = check(heard);
      const used = attempts + 1;
      if (verdict !== "wrong" || used >= MAX_ATTEMPTS) {
        onAnswer(verdict);
        return;
      }
      setAttempts(used);
      const first = heard[0] ?? "";
      setMessage(`Entendi «${describe ? describe(first) : first}». Tente de novo (${used} de ${MAX_ATTEMPTS}).`);
    };
    recognition.onerror = (event) => {
      stop();
      setMessage(ERRORS[event.error ?? ""] ?? "Não ouvi nada. Tente de novo, mais perto do microfone.");
    };
    recognition.onend = () => {
      stop();
      setMessage("Não ouvi nada. Tente de novo, mais perto do microfone.");
    };
    try {
      recognition.start();
      setListening(true);
    } catch {
      stop();
      setMessage("Não consegui ligar o microfone. Tente de novo.");
    }
  }

  return (
    <div className="mt-4 lg:mt-0 flex flex-col items-center gap-4 text-center">
      <button
        type="button"
        onClick={listening ? stop : listen}
        aria-pressed={listening}
        className={`${buttonClass} inline-flex items-center gap-2`}
        style={listening ? { color: accent, borderColor: accent, backgroundColor: `${accent}14` } : buttonStyle}
      >
        {listening ? <Square size={16} /> : <Mic size={16} />}
        {listening ? "Parar" : label}
      </button>
      <p aria-live="polite" className="text-sm text-stone-400 min-h-5">
        {listening ? "Ouvindo..." : message}
      </p>
    </div>
  );
}
