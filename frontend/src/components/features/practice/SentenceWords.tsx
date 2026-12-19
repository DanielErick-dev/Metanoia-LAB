import { SpokenWord } from "@/lib/english-speech";

export function SentenceWords({ words }: { words: SpokenWord[] }) {
  return (
    <>
      {words.map((word, i) => (
        <span key={i}>
          {i > 0 && " "}
          <span
            className={word.ok ? "text-emerald-300" : "text-rose-300 underline decoration-dotted underline-offset-4"}
            title={word.ok ? undefined : "Não reconheci esta palavra"}
          >
            {word.text}
          </span>
        </span>
      ))}
    </>
  );
}
