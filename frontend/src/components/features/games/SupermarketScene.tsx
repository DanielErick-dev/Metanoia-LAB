"use client";

import { DialogueMood, DialogueSceneProps } from "@/lib/types/dialogue";
import styles from "./CafeScene.module.css";
import { CharacterFace } from "./CharacterFace";

const SANS_FONT = "var(--font-dm-sans), sans-serif";

function Cashier({ talking, mood }: { talking: boolean; mood: DialogueMood }) {
  return (
    <g className={styles.barista}>
      <path d="M690 520 q0 -120 110 -130 q110 10 110 130 z" fill="#fde68a" />
      <path d="M735 520 v-96 q65 22 130 0 v96 z" fill="#dc2626" />
      <path d="M752 424 l-14 -36 M848 424 l14 -36" stroke="#dc2626" strokeWidth="8" strokeLinecap="round" />
      <rect x="820" y="440" width="38" height="24" rx="4" fill="#f8fafc" />
      <rect x="826" y="448" width="26" height="4" rx="2" fill="#94a3b8" />
      <path d="M690 520 q-8 -60 18 -100" stroke="#fde68a" strokeWidth="34" strokeLinecap="round" fill="none" />
      <path d="M910 520 q8 -60 -18 -100" stroke="#fde68a" strokeWidth="34" strokeLinecap="round" fill="none" />
      <rect x="784" y="352" width="32" height="34" rx="8" fill="#8d5a3b" />
      <path d="M862 260 q40 20 30 110 q-14 -40 -34 -60 z" fill="#422006" />
      <circle cx="800" cy="300" r="62" fill="#8d5a3b" />
      <path d="M738 300 q-4 -78 62 -80 q66 2 62 80 q-16 -40 -62 -44 q-46 4 -62 44 z" fill="#422006" />
      <circle cx="738" cy="308" r="10" fill="#7a4b2f" />
      <circle cx="862" cy="308" r="10" fill="#7a4b2f" />
      <CharacterFace talking={talking} mood={mood} brow="#422006" />
    </g>
  );
}

function Aisles() {
  const colors = ["#f59e0b", "#22c55e", "#ef4444", "#3b82f6", "#eab308", "#a855f7"];
  return (
    <g>
      {[100, 420, 1120, 1440].map((x, a) => (
        <g key={x}>
          <rect x={x - 90} y="120" width="180" height="340" fill="#1f2937" />
          {[180, 260, 340, 420].map((y, r) => (
            <g key={y}>
              <rect x={x - 90} y={y} width="180" height="8" fill="#9ca3af" />
              {Array.from({ length: 6 }, (_, i) => (
                <rect
                  key={i}
                  x={x - 84 + i * 29}
                  y={y - 34}
                  width="24"
                  height="34"
                  rx="3"
                  fill={colors[(i + r + a) % colors.length]}
                  opacity="0.85"
                />
              ))}
            </g>
          ))}
          <rect x={x - 50} y="70" width="100" height="40" rx="6" fill="#0369a1" />
          <text x={x} y="98" textAnchor="middle" fill="#f0f9ff" fontSize="20" fontWeight="700" fontFamily={SANS_FONT}>
            {[3, 4, 6, 7][a]}
          </text>
        </g>
      ))}
    </g>
  );
}

function Groceries({ served, extra }: { served: boolean; extra: boolean }) {
  return (
    <g>
      {!served && (
        <g>
          <rect x="260" y="470" width="44" height="60" rx="8" fill="#f8fafc" />
          <rect x="268" y="462" width="28" height="10" rx="3" fill="#2563eb" />
          <rect x="320" y="500" width="70" height="30" rx="4" fill="#fde68a" />
          <ellipse cx="420" cy="514" rx="16" ry="16" fill="#dc2626" />
          <ellipse cx="450" cy="516" rx="16" ry="15" fill="#16a34a" />
          <rect x="480" y="486" width="40" height="44" rx="4" fill="#78350f" />
          {extra && <rect x="530" y="494" width="30" height="36" rx="4" fill="#b45309" />}
        </g>
      )}
      {served && (
        <g className={styles.served}>
          <path d="M1000 520 l10 -110 h110 l10 110 z" fill="#d6b48a" />
          <rect x="1024" y="390" width="20" height="30" rx="3" fill="#f8fafc" />
          <ellipse cx="1080" cy="404" rx="14" ry="14" fill="#dc2626" />
          <path d="M1150 520 l10 -110 h110 l10 110 z" fill="#d6b48a" />
          <rect x="1176" y="384" width="40" height="34" rx="3" fill="#fde68a" />
        </g>
      )}
    </g>
  );
}

export function SupermarketScene({ talking, mood, served, state }: DialogueSceneProps) {
  return (
    <svg
      viewBox="0 0 1600 720"
      className="block w-full h-full"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="Caixa de um supermercado, com a moça do caixa, a esteira com as compras e os corredores ao fundo"
    >
      <defs>
        <linearGradient id="market-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#334155" />
          <stop offset="1" stopColor="#111827" />
        </linearGradient>
      </defs>
      <rect width="1600" height="720" fill="url(#market-wall)" />
      <Aisles />
      <g>
        <line x1="800" y1="0" x2="800" y2="60" stroke="#64748b" strokeWidth="4" />
        <rect x="740" y="60" width="120" height="70" rx="10" fill="#16a34a" />
        <text x="800" y="108" textAnchor="middle" fill="#f0fdf4" fontSize="36" fontWeight="700" fontFamily={SANS_FONT}>
          3
        </text>
      </g>
      <Cashier talking={talking} mood={mood} />
      <rect x="0" y="512" width="1600" height="20" fill="#1f2937" />
      <rect x="0" y="532" width="1600" height="188" fill="#475569" />
      <rect x="220" y="530" width="560" height="26" rx="6" fill="#111827" />
      <g stroke="#374151" strokeWidth="3">
        {Array.from({ length: 13 }, (_, i) => (
          <line key={i} x1={240 + i * 42} y1="532" x2={240 + i * 42} y2="554" />
        ))}
      </g>
      <g>
        <rect x="880" y="440" width="70" height="90" rx="8" fill="#1f2937" />
        <rect x="890" y="452" width="50" height="30" rx="3" fill="#22d3ee" opacity="0.7" />
        <rect x="896" y="492" width="38" height="24" rx="3" fill="#374151" />
      </g>
      <Groceries served={served} extra={state.extra === "peanut-butter"} />
    </svg>
  );
}
