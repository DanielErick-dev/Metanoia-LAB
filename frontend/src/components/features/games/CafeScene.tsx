"use client";

import { DialogueMood, DialogueSceneProps } from "@/lib/types/dialogue";
import { CAFE_MENU, CAFE_MENU_NOTES } from "@/lib/dialogues/cafe";
import styles from "./CafeScene.module.css";

const CHALK = "var(--font-lora), Georgia, serif";

const BROWS: Record<DialogueMood, string> = {
  neutral: "M762 278 q14 -6 28 0 M810 278 q14 -6 28 0",
  happy: "M762 274 q14 -10 28 -2 M810 272 q14 -8 28 2",
  confused: "M762 270 q14 2 28 10 M810 280 q14 -12 28 -10",
};

const MOUTHS: Record<DialogueMood, string> = {
  neutral: "M786 336 q14 8 28 0",
  happy: "M780 332 q20 20 40 0 z",
  confused: "M788 340 q12 -5 24 2",
};

function Barista({ talking, mood }: { talking: boolean; mood: DialogueMood }) {
  return (
    <g className={styles.barista}>
      <path d="M690 520 q0 -120 110 -130 q110 10 110 130 z" fill="#f5f5f4" />
      <path d="M735 520 v-98 q65 22 130 0 v98 z" fill="#166534" />
      <path d="M752 424 l-14 -36 M848 424 l14 -36" stroke="#166534" strokeWidth="8" strokeLinecap="round" />
      <circle cx="800" cy="468" r="14" fill="#fef3c7" />
      <path d="M793 468 q7 -10 14 0 q-7 10 -14 0" fill="#166534" />
      <path d="M690 520 q-8 -60 18 -100" stroke="#f5f5f4" strokeWidth="34" strokeLinecap="round" fill="none" />
      <path d="M910 520 q8 -60 -18 -100" stroke="#f5f5f4" strokeWidth="34" strokeLinecap="round" fill="none" />
      <rect x="784" y="352" width="32" height="34" rx="8" fill="#d4a373" />
      <circle cx="800" cy="300" r="62" fill="#e0b088" />
      <path d="M738 300 q-4 -78 62 -80 q66 2 62 80 q-10 -46 -62 -48 q-52 2 -62 48 z" fill="#3b2314" />
      <circle cx="800" cy="216" r="26" fill="#3b2314" />
      <circle cx="738" cy="308" r="10" fill="#d49d74" />
      <circle cx="862" cy="308" r="10" fill="#d49d74" />
      <g className={styles.eyes}>
        <ellipse cx="776" cy="300" rx="6" ry="7" fill="#1c1917" />
        <ellipse cx="824" cy="300" rx="6" ry="7" fill="#1c1917" />
      </g>
      <path d={BROWS[mood]} stroke="#3b2314" strokeWidth="4" strokeLinecap="round" fill="none" />
      <circle cx="764" cy="322" r="8" fill="#f43f5e" opacity="0.18" />
      <circle cx="836" cy="322" r="8" fill="#f43f5e" opacity="0.18" />
      {talking ? (
        <ellipse className={styles.mouthTalk} cx="800" cy="338" rx="11" ry="8" fill="#7f1d1d" />
      ) : (
        <path d={MOUTHS[mood]} stroke="#7f1d1d" strokeWidth="4" strokeLinecap="round" fill={mood === "happy" ? "#7f1d1d" : "none"} />
      )}
    </g>
  );
}

function Menu() {
  return (
    <g>
      <rect x="80" y="60" width="440" height="330" rx="10" fill="#7c4a26" />
      <rect x="96" y="76" width="408" height="298" rx="4" fill="#1f2a24" />
      <text x="300" y="124" textAnchor="middle" fill="#fef3c7" fontSize="34" fontStyle="italic" fontFamily={CHALK}>
        Menu
      </text>
      {CAFE_MENU.map(([item, cost], i) => (
        <g key={item} fill="#f5f5f4" fontSize="22" fontFamily={CHALK}>
          <text x="130" y={178 + i * 40}>
            {item}
          </text>
          <text x="470" y={178 + i * 40} textAnchor="end" fill="#fde68a">
            {cost}
          </text>
        </g>
      ))}
      {CAFE_MENU_NOTES.map((note, i) => (
        <text key={note} x="300" y={334 + i * 24} textAnchor="middle" fill="#a8a29e" fontSize="16" fontFamily={CHALK}>
          {note}
        </text>
      ))}
    </g>
  );
}

function EspressoMachine() {
  return (
    <g>
      <rect x="1150" y="300" width="300" height="170" rx="14" fill="#a8a29e" />
      <rect x="1150" y="300" width="300" height="40" rx="14" fill="#d6d3d1" />
      <rect x="1175" y="352" width="250" height="56" rx="8" fill="#57534e" />
      <g fill="#1c1917">
        <rect x="1210" y="408" width="40" height="18" rx="3" />
        <rect x="1350" y="408" width="40" height="18" rx="3" />
      </g>
      <circle cx="1300" cy="380" r="16" fill="#e7e5e4" />
      <circle cx="1300" cy="380" r="6" fill="#ef4444" />
      <path d="M1440 360 q30 10 20 70" stroke="#d6d3d1" strokeWidth="6" fill="none" strokeLinecap="round" />
      <rect x="1214" y="440" width="32" height="30" rx="4" fill="#f5f5f4" />
      <rect x="1354" y="440" width="32" height="30" rx="4" fill="#f5f5f4" />
    </g>
  );
}

function Shelf() {
  return (
    <g>
      <rect x="1090" y="200" width="420" height="12" rx="3" fill="#7c4a26" />
      {[1110, 1160, 1210, 1260].map((x) => (
        <g key={x}>
          <path d={`M${x} 200 l4 -36 h32 l4 36 z`} fill="#f5f5f4" />
          <rect x={x + 6} y="176" width="28" height="6" fill="#166534" />
        </g>
      ))}
      <rect x="1320" y="134" width="56" height="66" rx="6" fill="#92400e" />
      <rect x="1328" y="154" width="40" height="22" rx="3" fill="#fef3c7" />
      <rect x="1392" y="146" width="50" height="54" rx="6" fill="#57534e" />
      <rect x="1398" y="162" width="38" height="18" rx="3" fill="#fde68a" />
      <path d="M1462 200 v-40 q0 -12 12 -12 h12 q12 0 12 12 v40 z" fill="#a16207" />
    </g>
  );
}

function PastryCase() {
  return (
    <g>
      <rect x="230" y="408" width="330" height="112" rx="10" fill="#bae6fd" opacity="0.18" stroke="#e0f2fe" strokeOpacity="0.5" strokeWidth="3" />
      <rect x="244" y="462" width="302" height="6" fill="#e7e5e4" opacity="0.6" />
      {[270, 330, 390].map((x) => (
        <g key={x}>
          <rect x={x} y="436" width="40" height="24" rx="4" fill="#d97706" />
          <ellipse cx={x + 20} cy="436" rx="26" ry="15" fill="#92400e" />
          <circle cx={x + 12} cy="432" r="3" fill="#4c1d95" />
          <circle cx={x + 26} cy="428" r="3" fill="#4c1d95" />
          <circle cx={x + 20} cy="440" r="3" fill="#4c1d95" />
        </g>
      ))}
      {[460, 510].map((x) => (
        <path key={x} d={`M${x - 24} 512 q24 -40 48 0 q-24 -10 -48 0 z`} fill="#f59e0b" />
      ))}
      {[270, 330, 390].map((x) => (
        <path key={x} d={`M${x - 6} 512 q26 -26 52 0 z`} fill="#fbbf24" />
      ))}
    </g>
  );
}

function ServedOrder({ state }: { state: DialogueSceneProps["state"] }) {
  return (
    <g className={styles.served}>
      <path d="M620 520 l-8 -86 h88 l-8 86 z" fill="#f5f5f4" />
      <rect x="608" y="424" width="96" height="14" rx="4" fill="#e7e5e4" />
      <rect x="616" y="458" width="80" height="34" fill="#a16207" />
      <text x="656" y="481" textAnchor="middle" fill="#fef3c7" fontSize="18" fontFamily="var(--font-dm-sans), sans-serif">
        {state.name ?? ""}
      </text>
      <path className={styles.steam} d="M640 412 q-8 -14 0 -26 q8 -12 0 -24" stroke="#e7e5e4" strokeWidth="4" fill="none" opacity="0" />
      <path className={styles.steam} d="M670 412 q-8 -14 0 -26 q8 -12 0 -24" stroke="#e7e5e4" strokeWidth="4" fill="none" opacity="0" />
      {state.extra === "muffin" && (
        <g>
          <ellipse cx="760" cy="518" rx="44" ry="6" fill="#e7e5e4" />
          <rect x="740" y="490" width="40" height="26" rx="4" fill="#d97706" />
          <ellipse cx="760" cy="490" rx="26" ry="15" fill="#92400e" />
          <circle cx="752" cy="486" r="3" fill="#4c1d95" />
          <circle cx="766" cy="482" r="3" fill="#4c1d95" />
        </g>
      )}
    </g>
  );
}

export function CafeScene({ talking, mood, served, state }: DialogueSceneProps) {
  return (
    <svg
      viewBox="0 0 1600 720"
      className="block w-full h-full"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="Balcão de uma cafeteria, com a barista atrás do balcão"
    >
      <defs>
        <linearGradient id="cafe-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b2a1e" />
          <stop offset="1" stopColor="#24180f" />
        </linearGradient>
        <radialGradient id="cafe-lamp" cx="0.5" cy="0" r="0.9">
          <stop offset="0" stopColor="#fbbf24" stopOpacity="0.25" />
          <stop offset="1" stopColor="#fbbf24" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cafe-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7c4a26" />
          <stop offset="1" stopColor="#4a2c17" />
        </linearGradient>
      </defs>

      <rect width="1600" height="720" fill="url(#cafe-wall)" />
      <g stroke="#2a1c12" strokeWidth="2" opacity="0.7">
        {[120, 180, 240, 300, 360, 420].map((y) => (
          <line key={y} x1="0" y1={y} x2="1600" y2={y} />
        ))}
      </g>
      {[650, 950].map((x) => (
        <g key={x}>
          <line x1={x} y1="0" x2={x} y2="70" stroke="#57534e" strokeWidth="3" />
          <path d={`M${x - 34} 100 q34 -50 68 0 z`} fill="#1c1917" />
          <ellipse cx={x} cy="100" rx="22" ry="6" fill="#fde68a" />
          <ellipse cx={x} cy="300" rx="260" ry="240" fill="url(#cafe-lamp)" />
        </g>
      ))}

      <Menu />
      <Shelf />
      <rect x="1080" y="470" width="440" height="50" fill="#3f2a1b" />
      <EspressoMachine />

      <Barista talking={talking} mood={mood} />

      <rect x="0" y="512" width="1600" height="20" fill="#a16f47" />
      <rect x="0" y="532" width="1600" height="188" fill="url(#cafe-wood)" />
      <g stroke="#3b2414" strokeWidth="3" fill="none" opacity="0.8">
        {[60, 420, 780, 1140].map((x) => (
          <rect key={x} x={x} y="560" width="320" height="130" rx="6" />
        ))}
      </g>

      <PastryCase />
      <g>
        <rect x="1060" y="460" width="120" height="60" rx="8" fill="#292524" />
        <rect x="1072" y="470" width="96" height="30" rx="4" fill="#0f766e" />
        <text x="1120" y="491" textAnchor="middle" fill="#ccfbf1" fontSize="14" fontFamily="var(--font-dm-sans), sans-serif">
          TAP
        </text>
        <path d="M960 520 v-50 q0 -8 8 -8 h40 q8 0 8 8 v50 z" fill="#bae6fd" opacity="0.35" />
        <text x="988" y="500" textAnchor="middle" fill="#fef3c7" fontSize="13" fontFamily="var(--font-dm-sans), sans-serif">
          TIPS
        </text>
      </g>

      {served && <ServedOrder state={state} />}
    </svg>
  );
}
