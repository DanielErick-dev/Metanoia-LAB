interface SpeakHandlers {
  onStart?: () => void;
  onEnd?: () => void;
}

const PREFERRED_VOICES = ["Samantha", "Google US English", "Microsoft Aria", "Microsoft Jenny"];

function pickVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices().filter((voice) => voice.lang.startsWith("en"));
  return PREFERRED_VOICES.map((name) => voices.find((voice) => voice.name.includes(name))).find(Boolean) ?? voices[0];
}

export function speak(text: string, handlers: SpeakHandlers = {}) {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    handlers.onEnd?.();
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  const voice = pickVoice();
  if (voice) utterance.voice = voice;
  utterance.onstart = () => handlers.onStart?.();
  utterance.onend = () => handlers.onEnd?.();
  utterance.onerror = () => handlers.onEnd?.();
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  if (typeof window !== "undefined") window.speechSynthesis?.cancel();
}
