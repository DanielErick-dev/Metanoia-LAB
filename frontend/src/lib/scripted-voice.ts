import type { SituationKind } from "./types/dialogue";
import { VOICE_FILES } from "./voice-files";
import { PERSONAS } from "./conversation/personas";
import { loadNaturalVoice, speakNatural, stopNaturalVoice } from "./natural-voice";

interface Handlers {
  onStart?: () => void;
  onEnd?: () => void;
}

export function voiceKey(text: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

const available = new Map(Object.entries(VOICE_FILES).map(([kind, keys]) => [kind, new Set(keys)]));

export function scriptedVoiceUrl(kind: SituationKind, text: string): string | null {
  const key = voiceKey(text);
  return available.get(kind)?.has(key) ? `/voices/${kind}/${key}.mp3` : null;
}

let current: HTMLAudioElement | null = null;
let token = 0;

export function stopScripted() {
  token++;
  if (current) {
    current.onended = null;
    current.onerror = null;
    current.pause();
    current = null;
  }
  stopNaturalVoice();
}

export function prepareScriptedVoice() {
  loadNaturalVoice()?.catch(() => {});
}

export function speakScripted(kind: SituationKind, parts: string[], handlers: Handlers = {}) {
  stopScripted();
  const mine = token;
  let started = false;
  const begin = () => {
    if (started) return;
    started = true;
    handlers.onStart?.();
  };

  function synth(text: string, done: () => void) {
    void speakNatural(text, PERSONAS[kind].voice, { onStart: begin, onEnd: done });
  }

  function play(index: number) {
    if (mine !== token) return;
    const text = parts[index];
    if (text === undefined) {
      handlers.onEnd?.();
      return;
    }
    const done = () => play(index + 1);
    const url = scriptedVoiceUrl(kind, text);
    if (!url) {
      synth(text, done);
      return;
    }
    const audio = new Audio(url);
    current = audio;
    let failed = false;
    const fallback = () => {
      if (failed || mine !== token) return;
      failed = true;
      current = null;
      synth(text, done);
    };
    audio.onended = () => {
      if (current === audio) current = null;
      done();
    };
    audio.onerror = fallback;
    begin();
    audio.play().catch(fallback);
  }

  play(0);
}
