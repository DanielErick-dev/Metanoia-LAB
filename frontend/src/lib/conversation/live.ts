import { SituationKind } from "@/lib/types/dialogue";
import { PERSONAS, liveSystemPrompt } from "./personas";

export const LIVE_MODEL = "gemini-4-live";

export const LIVE_VOICES: Record<SituationKind, string> = {
  cafe: "Aoede",
  checkin: "Kore",
  pharmacy: "Leda",
  supermarket: "Zephyr",
  interview: "Charon",
};

export const LIVE_URL = "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained";

export function liveSetup(kind: SituationKind, model = LIVE_MODEL) {
  return {
    model: `models/${model}`,
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: { languageCode: "en-US", voiceConfig: { prebuiltVoiceConfig: { voiceName: LIVE_VOICES[kind] } } },
    },
    systemInstruction: { parts: [{ text: liveSystemPrompt(PERSONAS[kind]) }] },
    inputAudioTranscription: {},
    outputAudioTranscription: {},
    realtimeInputConfig: {
      automaticActivityDetection: {
        disabled: false,
        startOfSpeechSensitivity: "START_SENSITIVITY_LOW",
        endOfSpeechSensitivity: "END_SENSITIVITY_HIGH",
        prefixPaddingMs: 40,
        silenceDurationMs: 600,
      },
    },
  };
}

export type LiveSetup = ReturnType<typeof liveSetup>;
