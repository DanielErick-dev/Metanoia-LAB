"use client";

import { DialogueMood, DialogueSceneProps } from "@/lib/types/dialogue";
import { CHECKIN_FLIGHTS } from "@/lib/dialogues/airport-checkin";
import styles from "./CafeScene.module.css";
import { CharacterFace } from "./CharacterFace";

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
const SANS_FONT = "var(--font-dm-sans), sans-serif";

const BOARD = [
  CHECKIN_FLIGHTS["new-york"],
  CHECKIN_FLIGHTS.chicago,
  { departs: "11:05", city: "London", gate: "C3", status: "DELAYED" },
  { departs: "11:30", city: "Toronto", gate: "A15", status: "ON TIME" },
  { departs: "12:10", city: "Miami", gate: "B4", status: "ON TIME" },
];


function Agent({ talking, mood }: { talking: boolean; mood: DialogueMood }) {
  return (
    <g className={styles.barista}>
      <path d="M690 520 q0 -120 110 -130 q110 10 110 130 z" fill="#1e3a8a" />
      <path d="M770 392 l30 70 l30 -70 z" fill="#dbeafe" />
      <path d="M776 396 q24 26 48 0 l-10 30 q-14 8 -28 0 z" fill="#dc2626" />
      <path d="M770 392 l-26 40 l30 40 z M830 392 l26 40 l-30 40 z" fill="#172554" />
      <rect x="840" y="440" width="40" height="12" rx="3" fill="#fbbf24" />
      <path d="M690 520 q-8 -60 18 -100" stroke="#1e3a8a" strokeWidth="34" strokeLinecap="round" fill="none" />
      <path d="M910 520 q8 -60 -18 -100" stroke="#1e3a8a" strokeWidth="34" strokeLinecap="round" fill="none" />
      <rect x="784" y="352" width="32" height="34" rx="8" fill="#c68863" />
      <circle cx="800" cy="300" r="62" fill="#c68863" />
      <path d="M738 304 q-6 -84 62 -86 q68 2 62 86 q-6 -40 -30 -54 q-40 22 -94 54 z" fill="#1c1917" />
      <circle cx="800" cy="226" r="24" fill="#1c1917" />
      <circle cx="738" cy="308" r="10" fill="#b8784f" />
      <circle cx="862" cy="308" r="10" fill="#b8784f" />
      <circle cx="738" cy="320" r="4" fill="#fbbf24" />
      <circle cx="862" cy="320" r="4" fill="#fbbf24" />
      <CharacterFace talking={talking} mood={mood} brow="#1c1917" />
    </g>
  );
}

function DeparturesBoard() {
  return (
    <g>
      <rect x="70" y="70" width="500" height="300" rx="10" fill="#0b0f17" stroke="#334155" strokeWidth="4" />
      <text x="100" y="112" fill="#fbbf24" fontSize="24" fontWeight="700" letterSpacing="4" fontFamily={SANS_FONT}>
        DEPARTURES
      </text>
      <g fill="#64748b" fontSize="13" letterSpacing="2" fontFamily={SANS_FONT}>
        <text x="100" y="146">TIME</text>
        <text x="180" y="146">DESTINATION</text>
        <text x="380" y="146">GATE</text>
        <text x="450" y="146">STATUS</text>
      </g>
      {BOARD.map((row, i) => {
        const status = "status" in row ? row.status : "ON TIME";
        return (
          <g key={row.city} fontSize="19" fontFamily={MONO} fill="#fde68a">
            <rect x="90" y={160 + i * 40} width="460" height="32" rx="3" fill="#111827" />
            <text x="100" y={183 + i * 40}>
              {row.departs}
            </text>
            <text x="180" y={183 + i * 40}>
              {row.city.toUpperCase()}
            </text>
            <text x="380" y={183 + i * 40}>
              {row.gate}
            </text>
            <text x="450" y={183 + i * 40} fill={status === "DELAYED" ? "#f87171" : "#4ade80"} fontSize="15">
              {status}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function Window() {
  return (
    <g>
      <rect x="1020" y="50" width="520" height="250" rx="8" fill="url(#checkin-sky)" />
      <path d="M1020 250 h520 v50 h-520 z" fill="#334155" opacity="0.6" />
      <g fill="#e2e8f0">
        <path d="M1150 168 l230 -18 q30 0 30 12 q0 12 -30 14 l-230 10 z" />
        <path d="M1260 158 l-50 -50 h26 l70 46 z" />
        <path d="M1260 176 l-40 40 h24 l60 -38 z" />
        <path d="M1160 168 l-24 -40 h18 l30 36 z" />
      </g>
      <g stroke="#1e293b" strokeWidth="10">
        <line x1="1193" y1="50" x2="1193" y2="300" />
        <line x1="1366" y1="50" x2="1366" y2="300" />
      </g>
      <rect x="1020" y="50" width="520" height="250" rx="8" fill="none" stroke="#1e293b" strokeWidth="12" />
    </g>
  );
}

function Scale({ bagged }: { bagged: boolean }) {
  return (
    <g>
      <rect x="250" y="590" width="300" height="40" rx="6" fill="#475569" />
      <g stroke="#334155" strokeWidth="3">
        {[280, 330, 380, 430, 480, 530].map((x) => (
          <line key={x} x1={x} y1="594" x2={x} y2="626" />
        ))}
      </g>
      <rect x="390" y="520" width="80" height="44" rx="6" fill="#0b0f17" stroke="#334155" strokeWidth="3" />
      <text x="430" y="550" textAnchor="middle" fill="#4ade80" fontSize="20" fontFamily={MONO}>
        {bagged ? "41 lb" : "0 lb"}
      </text>
      {bagged && (
        <g className={styles.served}>
          <rect x="290" y="500" width="140" height="92" rx="12" fill="#b91c1c" />
          <rect x="300" y="510" width="120" height="72" rx="8" fill="none" stroke="#7f1d1d" strokeWidth="3" />
          <path d="M335 500 v-16 q0 -6 6 -6 h38 q6 0 6 6 v16" stroke="#1c1917" strokeWidth="6" fill="none" />
          <rect x="400" y="530" width="20" height="30" rx="3" fill="#fef3c7" />
        </g>
      )}
    </g>
  );
}

function BoardingPass({ state }: { state: DialogueSceneProps["state"] }) {
  const flight = state.dest === "chicago" ? CHECKIN_FLIGHTS.chicago : CHECKIN_FLIGHTS["new-york"];
  return (
    <g className={styles.served} fontFamily={SANS_FONT}>
      <g transform="rotate(-4 725 490)">
        <rect x="600" y="470" width="250" height="40" rx="6" fill="#f8fafc" />
        <rect x="600" y="470" width="56" height="40" rx="6" fill="#1e3a8a" />
        <text x="628" y="495" textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="700">
          ✈
        </text>
        <text x="668" y="487" fill="#1e3a8a" fontSize="11" fontWeight="700" letterSpacing="1.5">
          BOARDING PASS
        </text>
        <text x="668" y="503" fill="#334155" fontSize="12">
          {flight.city.toUpperCase()} · SEAT {state.seat ?? "14A"} · {flight.gate}
        </text>
      </g>
    </g>
  );
}

export function CheckinScene({ talking, mood, served, state }: DialogueSceneProps) {
  return (
    <svg
      viewBox="0 0 1600 720"
      className="block w-full h-full"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="Balcão de check-in de um aeroporto, com a atendente atrás do balcão e o painel de partidas"
    >
      <defs>
        <linearGradient id="checkin-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1e293b" />
          <stop offset="1" stopColor="#0f1623" />
        </linearGradient>
        <linearGradient id="checkin-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#38bdf8" />
          <stop offset="1" stopColor="#bae6fd" />
        </linearGradient>
        <linearGradient id="checkin-desk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e2e8f0" />
          <stop offset="1" stopColor="#94a3b8" />
        </linearGradient>
      </defs>

      <rect width="1600" height="720" fill="url(#checkin-wall)" />
      <DeparturesBoard />
      <Window />

      <g>
        <line x1="800" y1="0" x2="800" y2="40" stroke="#475569" strokeWidth="4" />
        <rect x="690" y="40" width="220" height="64" rx="8" fill="#1e3a8a" />
        <text x="800" y="82" textAnchor="middle" fill="#f8fafc" fontSize="26" fontWeight="700" letterSpacing="3" fontFamily={SANS_FONT}>
          CHECK-IN 12
        </text>
      </g>

      <Agent talking={talking} mood={mood} />

      <rect x="560" y="512" width="520" height="20" fill="#cbd5e1" />
      <rect x="560" y="532" width="520" height="188" fill="url(#checkin-desk)" />
      <rect x="560" y="600" width="520" height="14" fill="#1e3a8a" />
      <g>
        <rect x="940" y="420" width="120" height="86" rx="6" fill="#1f2937" />
        <rect x="990" y="506" width="20" height="10" fill="#374151" />
      </g>

      <rect x="0" y="630" width="1600" height="90" fill="#0b1220" opacity="0.6" />
      <Scale bagged={state.bags === "1"} />
      <g>
        <line x1="1180" y1="560" x2="1180" y2="720" stroke="#94a3b8" strokeWidth="6" />
        <line x1="1480" y1="560" x2="1480" y2="720" stroke="#94a3b8" strokeWidth="6" />
        <path d="M1180 580 h300" stroke="#1e3a8a" strokeWidth="10" />
      </g>

      {served && <BoardingPass state={state} />}
    </svg>
  );
}
