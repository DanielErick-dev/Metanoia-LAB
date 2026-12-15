import { normalize } from "./text-match";
import { japonesPrimeirasPalavras } from "./topics/japones/primeiras-palavras";
import { TopicData } from "./types/topic";

export interface JapaneseAudio {
  text: string;
  url: string;
}

const JAPANESE_TOPICS: TopicData[] = [japonesPrimeirasPalavras];

function spokenText(native: string): string {
  return (native.split(" / ")[0] ?? native).replace("[nome]", "ダニエル");
}

function fileName(phrase: string): string {
  return normalize(phrase)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function collect(): Map<string, JapaneseAudio> {
  const audios = new Map<string, JapaneseAudio>();
  const add = (phrase?: string, native?: string) => {
    if (phrase && native) audios.set(phrase, { text: spokenText(native), url: `/voices/japones/${fileName(phrase)}.mp3` });
  };
  for (const entry of JAPANESE_TOPICS.flatMap((topic) => topic.sections).flatMap((section) => section.expressions ?? [])) {
    add(entry.phrase, entry.native);
    add(entry.example, entry.exampleNative);
    for (const variant of entry.variants ?? []) add(variant.phrase, variant.native);
  }
  return audios;
}

export const japaneseAudios = collect();
