import { japaneseAudios } from "./japanese-audio";

interface SpeakHandlers {
  onStart?: () => void;
  onEnd?: () => void;
  rate?: number;
}

const PREFERRED_VOICES = ["Samantha", "Google US English", "Microsoft Aria", "Microsoft Jenny"];

let cachedVoices: SpeechSynthesisVoice[] = [];
let watchingVoices = false;

function englishVoices(): SpeechSynthesisVoice[] {
  if (!watchingVoices) {
    watchingVoices = true;
    window.speechSynthesis.addEventListener("voiceschanged", () => {
      cachedVoices = window.speechSynthesis.getVoices();
    });
  }
  if (cachedVoices.length === 0) cachedVoices = window.speechSynthesis.getVoices();
  return cachedVoices.filter((voice) => voice.lang.startsWith("en"));
}

function pickVoice(): SpeechSynthesisVoice | undefined {
  const voices = englishVoices();
  return PREFERRED_VOICES.map((name) => voices.find((voice) => voice.name.includes(name))).find(Boolean) ?? voices[0];
}

let currentAudio: HTMLAudioElement | null = null;
let openOutput: AudioContext | null = null;

const INAUDIBLE_GAIN = 0.0001;
const INAUDIBLE_HZ = 20;

export function holdAudioOutput(): () => void {
  const context = new AudioContext();
  const tone = context.createOscillator();
  const volume = context.createGain();
  tone.frequency.value = INAUDIBLE_HZ;
  volume.gain.value = INAUDIBLE_GAIN;
  tone.connect(volume).connect(context.destination);
  tone.start();
  context.resume().catch(() => undefined);
  openOutput = context;
  return () => {
    if (openOutput === context) openOutput = null;
    context.close().catch(() => undefined);
  };
}

function stopAudio() {
  currentAudio?.pause();
  currentAudio = null;
}

export function speak(text: string, handlers: SpeakHandlers = {}) {
  stopSpeaking();
  const japanese = japaneseAudios.get(text);
  if (!japanese) {
    synthesize(text, "en-US", handlers);
    return;
  }
  const audio = new Audio(japanese.url);
  currentAudio = audio;
  if (openOutput?.state === "running") openOutput.createMediaElementSource(audio).connect(openOutput.destination);
  audio.onplay = () => handlers.onStart?.();
  audio.onended = () => handlers.onEnd?.();
  audio.play().catch(() => {
    if (currentAudio !== audio) return;
    currentAudio = null;
    synthesize(japanese.text, "ja-JP", handlers);
  });
}

function synthesize(text: string, lang: "en-US" | "ja-JP", handlers: SpeakHandlers) {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    handlers.onEnd?.();
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  if (handlers.rate) utterance.rate = handlers.rate;
  const voice = lang === "en-US" ? pickVoice() : window.speechSynthesis.getVoices().find((v) => v.lang.startsWith("ja"));
  if (voice) utterance.voice = voice;
  utterance.onstart = () => handlers.onStart?.();
  utterance.onend = () => handlers.onEnd?.();
  utterance.onerror = () => handlers.onEnd?.();
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  stopAudio();
  if (typeof window !== "undefined") window.speechSynthesis?.cancel();
}
