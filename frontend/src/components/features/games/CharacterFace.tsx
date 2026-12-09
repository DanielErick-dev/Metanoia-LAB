import { DialogueMood } from "@/lib/types/dialogue";
import styles from "./CafeScene.module.css";

const BROWS: Record<DialogueMood, string> = {
  neutral: "M762 278 q14 -6 28 0 M810 278 q14 -6 28 0",
  happy: "M762 274 q14 -10 28 -2 M810 272 q14 -8 28 2",
  confused: "M762 270 q14 2 28 10 M810 280 q14 -12 28 -10",
  thinking: "M762 280 q14 -2 28 2 M810 268 q14 -10 28 -4",
  surprised: "M762 266 q14 -12 28 -4 M810 262 q14 -8 28 4",
};

const MOUTHS: Record<DialogueMood, string> = {
  neutral: "M786 336 q14 8 28 0",
  happy: "M780 332 q20 20 40 0 z",
  confused: "M788 340 q12 -5 24 2",
  thinking: "M792 340 h18",
  surprised: "",
};

function Eyes({ mood }: { mood: DialogueMood }) {
  if (mood === "happy") {
    return (
      <path d="M768 302 q8 -10 16 0 M816 302 q8 -10 16 0" stroke="#1c1917" strokeWidth="4" strokeLinecap="round" fill="none" />
    );
  }
  const big = mood === "surprised";
  const lookX = mood === "thinking" ? 4 : 0;
  const lookY = mood === "thinking" ? -4 : 0;
  return (
    <g className={styles.eyes}>
      <ellipse cx={776 + lookX} cy={300 + lookY} rx={big ? 7.5 : 6} ry={big ? 9.5 : 7} fill="#1c1917" />
      <ellipse cx={824 + lookX} cy={300 + lookY} rx={big ? 7.5 : 6} ry={big ? 9.5 : 7} fill="#1c1917" />
      <circle cx={778 + lookX} cy={297 + lookY} r="2" fill="#fff" opacity="0.8" />
      <circle cx={826 + lookX} cy={297 + lookY} r="2" fill="#fff" opacity="0.8" />
    </g>
  );
}

export function CharacterFace({ talking, mood, brow }: { talking: boolean; mood: DialogueMood; brow: string }) {
  return (
    <g>
      <Eyes mood={mood} />
      <path d={BROWS[mood]} stroke={brow} strokeWidth="4" strokeLinecap="round" fill="none" />
      <circle cx="764" cy="322" r="8" fill="#f43f5e" opacity={mood === "happy" ? 0.32 : 0.18} />
      <circle cx="836" cy="322" r="8" fill="#f43f5e" opacity={mood === "happy" ? 0.32 : 0.18} />
      {talking ? (
        <ellipse className={styles.mouthTalk} cx="800" cy="338" rx="11" ry="8" fill="#7f1d1d" />
      ) : mood === "surprised" ? (
        <ellipse cx="800" cy="340" rx="7" ry="9" fill="#7f1d1d" />
      ) : (
        <path d={MOUTHS[mood]} stroke="#7f1d1d" strokeWidth="4" strokeLinecap="round" fill={mood === "happy" ? "#7f1d1d" : "none"} />
      )}
      {mood === "thinking" && !talking && (
        <g fill="#e7e5e4" opacity="0.85">
          <circle cx="880" cy="250" r="6" />
          <circle cx="900" cy="226" r="9" />
          <circle cx="926" cy="196" r="13" />
        </g>
      )}
    </g>
  );
}
