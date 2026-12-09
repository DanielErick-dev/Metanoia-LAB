"use client";

import { DialogueMood, DialogueSceneProps } from "@/lib/types/dialogue";
import { pharmacyProduct } from "@/lib/dialogues/pharmacy";
import styles from "./CafeScene.module.css";
import { CharacterFace } from "./CharacterFace";

const SANS_FONT = "var(--font-dm-sans), sans-serif";
const BOX_COLORS = ["#ef4444", "#3b82f6", "#f59e0b", "#10b981", "#a855f7", "#f97316", "#06b6d4", "#e11d48"];

function Pharmacist({ talking, mood }: { talking: boolean; mood: DialogueMood }) {
  return (
    <g className={styles.barista}>
      <path d="M690 520 q0 -120 110 -130 q110 10 110 130 z" fill="#f8fafc" />
      <path d="M772 394 l28 60 l28 -60 z" fill="#93c5fd" />
      <path d="M792 410 l8 50 l8 -50 z" fill="#1e40af" />
      <path d="M770 394 l-24 46 l38 70 z M830 394 l24 46 l-38 70 z" fill="#e2e8f0" />
      <rect x="836" y="446" width="44" height="16" rx="3" fill="#0d9488" />
      <path d="M690 520 q-8 -60 18 -100" stroke="#f8fafc" strokeWidth="34" strokeLinecap="round" fill="none" />
      <path d="M910 520 q8 -60 -18 -100" stroke="#f8fafc" strokeWidth="34" strokeLinecap="round" fill="none" />
      <rect x="784" y="352" width="32" height="34" rx="8" fill="#f1c7a8" />
      <circle cx="800" cy="300" r="62" fill="#f1c7a8" />
      <path d="M740 290 q-2 -70 60 -72 q62 2 60 72 q-8 -36 -60 -40 q-52 4 -60 40 z" fill="#78716c" />
      <circle cx="738" cy="308" r="10" fill="#e5b090" />
      <circle cx="862" cy="308" r="10" fill="#e5b090" />
      <CharacterFace talking={talking} mood={mood} brow="#57534e" />
      <g stroke="#1c1917" strokeWidth="3" fill="none">
        <rect x="758" y="288" width="34" height="26" rx="8" />
        <rect x="808" y="288" width="34" height="26" rx="8" />
        <path d="M792 298 h16" />
      </g>
    </g>
  );
}

function Shelves() {
  return (
    <g>
      {[140, 260, 380].map((y, row) => (
        <g key={y}>
          <rect x="40" y={y + 70} width="560" height="12" fill="#e2e8f0" />
          {Array.from({ length: 10 }, (_, i) => (
            <rect
              key={i}
              x={56 + i * 54}
              y={y + 70 - (36 + ((i + row) % 3) * 8)}
              width="44"
              height={36 + ((i + row) % 3) * 8}
              rx="3"
              fill={BOX_COLORS[(i + row * 3) % BOX_COLORS.length]}
              opacity="0.85"
            />
          ))}
        </g>
      ))}
      {[140, 260, 380].map((y, row) => (
        <g key={`r${y}`}>
          <rect x="1000" y={y + 70} width="560" height="12" fill="#e2e8f0" />
          {Array.from({ length: 10 }, (_, i) => (
            <rect
              key={i}
              x={1016 + i * 54}
              y={y + 70 - (30 + ((i + row + 1) % 3) * 10)}
              width="44"
              height={30 + ((i + row + 1) % 3) * 10}
              rx="4"
              fill={BOX_COLORS[(i + row * 2 + 1) % BOX_COLORS.length]}
              opacity="0.85"
            />
          ))}
        </g>
      ))}
    </g>
  );
}

function Sign() {
  return (
    <g>
      <rect x="640" y="40" width="320" height="70" rx="10" fill="#0f766e" />
      <path d="M674 60 h12 v12 h12 v12 h-12 v12 h-12 v-12 h-12 v-12 h12 z" fill="#f0fdfa" />
      <text x="820" y="88" textAnchor="middle" fill="#f0fdfa" fontSize="32" fontWeight="700" letterSpacing="6" fontFamily={SANS_FONT}>
        PHARMACY
      </text>
    </g>
  );
}

function Bag({ state }: { state: DialogueSceneProps["state"] }) {
  const product = pharmacyProduct(state);
  return (
    <g className={styles.served} fontFamily={SANS_FONT}>
      <path d="M600 520 l10 -100 h120 l10 100 z" fill="#f5f5f4" />
      <path d="M640 420 q30 -30 60 0" stroke="#d6d3d1" strokeWidth="6" fill="none" />
      <path d="M660 440 h12 v12 h12 v12 h-12 v12 h-12 v-12 h-12 v-12 h12 z" fill="#dc2626" />
      <rect x="760" y="466" width="110" height="52" rx="6" fill="#1d4ed8" />
      <text x="815" y="490" textAnchor="middle" fill="#eff6ff" fontSize="12" fontWeight="700">
        {product.name.split(" ")[0]?.toUpperCase()}
      </text>
      <text x="815" y="507" textAnchor="middle" fill="#bfdbfe" fontSize="10">
        {product.name.split(" ").slice(1).join(" ")}
      </text>
    </g>
  );
}

export function PharmacyScene({ talking, mood, served, state }: DialogueSceneProps) {
  return (
    <svg
      viewBox="0 0 1600 720"
      className="block w-full h-full"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="Balcão de uma farmácia, com o farmacêutico atrás do balcão e prateleiras de remédios"
    >
      <defs>
        <linearGradient id="pharmacy-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#134e4a" />
          <stop offset="1" stopColor="#0c1a19" />
        </linearGradient>
        <linearGradient id="pharmacy-desk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f1f5f9" />
          <stop offset="1" stopColor="#94a3b8" />
        </linearGradient>
      </defs>
      <rect width="1600" height="720" fill="url(#pharmacy-wall)" />
      <Shelves />
      <Sign />
      <Pharmacist talking={talking} mood={mood} />
      <rect x="0" y="512" width="1600" height="20" fill="#e2e8f0" />
      <rect x="0" y="532" width="1600" height="188" fill="url(#pharmacy-desk)" />
      <rect x="0" y="590" width="1600" height="10" fill="#0f766e" />
      <g fontFamily={SANS_FONT}>
        <rect x="1080" y="456" width="150" height="56" rx="8" fill="#0f766e" />
        <text x="1155" y="491" textAnchor="middle" fill="#f0fdfa" fontSize="18" fontWeight="700" letterSpacing="2">
          PICK UP
        </text>
        <rect x="380" y="470" width="90" height="42" rx="6" fill="#292524" />
        <rect x="390" y="478" width="70" height="20" rx="3" fill="#0f766e" />
      </g>
      {served && <Bag state={state} />}
    </svg>
  );
}
