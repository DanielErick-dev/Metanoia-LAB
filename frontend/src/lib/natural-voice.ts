import { speak, stopSpeaking } from "./speak";

const MODEL_ID = "onnx-community/Kokoro-82M-v1.0-ONNX";
const FIRST_CHUNK_TIMEOUT_MS = 9000;

export type NaturalVoiceStatus = "idle" | "loading" | "ready" | "failed";

interface Handlers {
  onStart?: () => void;
  onEnd?: () => void;
}

type WorkerMessage =
  | { type: "progress"; progress: number }
  | { type: "ready" }
  | { type: "failed"; message: string }
  | { type: "chunk"; id: number; samples: Float32Array; rate: number }
  | { type: "done"; id: number }
  | { type: "error"; id: number; message: string };

interface Playback {
  id: number;
  text: string;
  handlers: Handlers;
  started: boolean;
  finished: boolean;
  pending: number;
  nextTime: number;
  sources: AudioBufferSourceNode[];
  timer: ReturnType<typeof setTimeout> | null;
}

let worker: Worker | null = null;
let ready: Promise<void> | null = null;
let settle: { resolve: () => void; reject: (error: Error) => void } | null = null;
let status: NaturalVoiceStatus = "idle";
let progress = 0;
let token = 0;
let playback: Playback | null = null;
let context: AudioContext | null = null;
let analyser: AnalyserNode | null = null;
let levels: Float32Array<ArrayBuffer> | null = null;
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
  if (typeof window === "undefined" || typeof WebAssembly === "undefined" || typeof Worker === "undefined") return false;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (memory !== undefined && memory < 4) return false;
  return true;
}

function audio(): AudioContext {
  if (!context) {
    context = new AudioContext();
    analyser = context.createAnalyser();
    analyser.fftSize = 512;
    analyser.connect(context.destination);
    levels = new Float32Array(analyser.fftSize);
  }
  if (context.state === "suspended") context.resume().catch(() => {});
  return context;
}

export function naturalVoiceLevel(): number {
  if (!analyser || !levels || !playback?.started) return -1;
  analyser.getFloatTimeDomainData(levels);
  let sum = 0;
  for (const value of levels) sum += value * value;
  return Math.min(1, Math.sqrt(sum / levels.length) * 6);
}

function fail(error: unknown) {
  console.error("[natural-voice]", error);
  status = "failed";
  ready = null;
  worker?.terminate();
  worker = null;
  settle?.reject(error instanceof Error ? error : new Error(String(error)));
  settle = null;
  notify();
  const current = playback;
  if (current && !current.started) {
    clearPlayback();
    speak(current.text, current.handlers);
  }
}

function clearPlayback() {
  const current = playback;
  if (!current) return;
  if (current.timer) clearTimeout(current.timer);
  for (const source of current.sources) {
    source.onended = null;
    try {
      source.stop();
    } catch {}
  }
  playback = null;
}

function finishIfDone(current: Playback) {
  if (playback !== current || !current.finished || current.pending > 0) return;
  playback = null;
  if (current.started) current.handlers.onEnd?.();
}

function receive(event: MessageEvent<WorkerMessage>) {
  const data = event.data;
  if (data.type === "progress") {
    progress = Math.max(progress, data.progress);
    notify();
    return;
  }
  if (data.type === "ready") {
    status = "ready";
    progress = 100;
    settle?.resolve();
    settle = null;
    notify();
    return;
  }
  if (data.type === "failed") {
    fail(data.message);
    return;
  }
  const current = playback;
  if (!current || current.id !== data.id) return;
  if (data.type === "error") {
    console.error("[natural-voice]", data.message);
    clearPlayback();
    if (!current.started) speak(current.text, current.handlers);
    else current.handlers.onEnd?.();
    return;
  }
  if (data.type === "done") {
    current.finished = true;
    finishIfDone(current);
    return;
  }
  const ctx = audio();
  const buffer = ctx.createBuffer(1, data.samples.length, data.rate);
  buffer.copyToChannel(new Float32Array(data.samples), 0);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(analyser!);
  const at = Math.max(ctx.currentTime + 0.02, current.nextTime);
  current.nextTime = at + buffer.duration;
  current.pending++;
  current.sources.push(source);
  source.onended = () => {
    current.pending--;
    finishIfDone(current);
  };
  source.start(at);
  if (!current.started) {
    current.started = true;
    if (current.timer) clearTimeout(current.timer);
    current.timer = null;
    current.handlers.onStart?.();
  }
}

export function loadNaturalVoice(): Promise<void> | null {
  if (!canUseNaturalVoice()) return null;
  if (ready) return ready;
  status = "loading";
  progress = 0;
  notify();
  ready = new Promise<void>((resolve, reject) => {
    settle = { resolve, reject };
  });
  try {
    worker = new Worker(new URL("./natural-voice.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = receive;
    worker.onerror = (event) => fail(event.message || "worker error");
    worker.postMessage({ type: "load", model: MODEL_ID });
  } catch (error) {
    const pending = ready;
    fail(error);
    return pending;
  }
  return ready;
}

export function stopNaturalVoice() {
  token++;
  if (playback) worker?.postMessage({ type: "stop", id: playback.id });
  clearPlayback();
  stopSpeaking();
}

export async function speakNatural(text: string, voice: string, handlers: Handlers = {}) {
  stopNaturalVoice();
  if (status !== "ready" || !worker) {
    speak(text, handlers);
    return;
  }
  audio();
  const id = token;
  const current: Playback = { id, text, handlers, started: false, finished: false, pending: 0, nextTime: 0, sources: [], timer: null };
  current.timer = setTimeout(() => {
    if (playback !== current || current.started) return;
    worker?.postMessage({ type: "stop", id });
    clearPlayback();
    speak(text, handlers);
  }, FIRST_CHUNK_TIMEOUT_MS);
  playback = current;
  worker.postMessage({ type: "speak", id, text, voice });
}
