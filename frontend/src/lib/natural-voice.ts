import type { KokoroTTS } from "kokoro-js";
import { speak, stopSpeaking } from "./speak";

const MODEL_ID = "onnx-community/Kokoro-82M-v1.0-ONNX";
const GENERATE_TIMEOUT_MS = 9000;

export type NaturalVoiceStatus = "idle" | "loading" | "ready" | "failed";

interface Handlers {
  onStart?: () => void;
  onEnd?: () => void;
}

let model: Promise<KokoroTTS> | null = null;
let status: NaturalVoiceStatus = "idle";
let progress = 0;
let current: HTMLAudioElement | null = null;
let currentUrl: string | null = null;
let token = 0;
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

export function subscribeNaturalVoice(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function naturalVoiceState(): { status: NaturalVoiceStatus; progress: number } {
  return { status, progress };
}

let snapshot = naturalVoiceState();
export function naturalVoiceSnapshot() {
  if (snapshot.status !== status || snapshot.progress !== progress) snapshot = naturalVoiceState();
  return snapshot;
}

export function canUseNaturalVoice(): boolean {
  if (typeof window === "undefined" || typeof WebAssembly === "undefined") return false;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (memory !== undefined && memory < 4) return false;
  return true;
}

export function loadNaturalVoice(): Promise<KokoroTTS> | null {
  if (!canUseNaturalVoice()) return null;
  if (model) return model;
  status = "loading";
  progress = 0;
  notify();
  model = import("kokoro-js")
    .then(({ KokoroTTS }) =>
      KokoroTTS.from_pretrained(MODEL_ID, {
        dtype: "q8",
        device: "wasm",
        progress_callback: (event: { status?: string; progress?: number }) => {
          if (event.status === "progress" && typeof event.progress === "number") {
            progress = Math.max(progress, Math.round(event.progress));
            notify();
          }
        },
      }),
    )
    .then((tts) => {
      status = "ready";
      progress = 100;
      notify();
      return tts;
    })
    .catch((error: unknown) => {
      console.error("[natural-voice]", error);
      status = "failed";
      model = null;
      notify();
      throw error;
    });
  return model;
}

function releaseAudio() {
  if (current) {
    current.onended = null;
    current.onerror = null;
    current.pause();
  }
  if (currentUrl) URL.revokeObjectURL(currentUrl);
  current = null;
  currentUrl = null;
}

export function stopNaturalVoice() {
  token++;
  releaseAudio();
  stopSpeaking();
}

function timeout(ms: number): Promise<never> {
  return new Promise((_, reject) => setTimeout(() => reject(new Error("natural voice timeout")), ms));
}

export async function speakNatural(text: string, voice: string, handlers: Handlers = {}) {
  stopNaturalVoice();
  const mine = token;
  if (status !== "ready" || !model) {
    speak(text, handlers);
    return;
  }
  try {
    const tts = await model;
    const audio = await Promise.race([tts.generate(text, { voice: voice as never }), timeout(GENERATE_TIMEOUT_MS)]);
    if (mine !== token) return;
    currentUrl = URL.createObjectURL(audio.toBlob());
    current = new Audio(currentUrl);
    current.onended = () => {
      handlers.onEnd?.();
      releaseAudio();
    };
    current.onerror = () => {
      handlers.onEnd?.();
      releaseAudio();
    };
    handlers.onStart?.();
    await current.play();
  } catch (error) {
    if (mine !== token) return;
    console.error("[natural-voice]", error);
    releaseAudio();
    speak(text, handlers);
  }
}
