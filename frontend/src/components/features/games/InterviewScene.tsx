"use client";

import { DialogueMood, DialogueSceneProps } from "@/lib/types/dialogue";
import { INTERVIEW_COMPANY, interviewRole } from "@/lib/dialogues/interview";
import styles from "./CafeScene.module.css";
import { CharacterFace } from "./CharacterFace";

const SANS_FONT = "var(--font-dm-sans), sans-serif";
const MONO_FONT = "var(--font-geist-mono), monospace";

function Interviewer({ talking, mood }: { talking: boolean; mood: DialogueMood }) {
  return (
    <g className={styles.barista}>
      <path d="M690 520 q0 -120 110 -130 q110 10 110 130 z" fill="#334155" />
      <path d="M760 392 q40 40 80 0 l-8 -4 q-32 26 -64 0 z" fill="#1e293b" />
      <path d="M786 420 v40 M814 420 v40" stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" />
      <path d="M690 520 q-8 -60 18 -100" stroke="#334155" strokeWidth="34" strokeLinecap="round" fill="none" />
      <path d="M910 520 q8 -60 -18 -100" stroke="#334155" strokeWidth="34" strokeLinecap="round" fill="none" />
      <rect x="784" y="352" width="32" height="34" rx="8" fill="#d6a17c" />
      <circle cx="800" cy="300" r="62" fill="#d6a17c" />
      <path d="M740 296 q-6 -76 60 -78 q66 2 60 78 q-4 -30 -22 -42 q-38 14 -80 0 q-14 14 -18 42 z" fill="#3f2a1d" />
      <path d="M752 330 q48 56 96 0 q-4 40 -48 44 q-44 -4 -48 -44 z" fill="#3f2a1d" opacity="0.85" />
      <circle cx="738" cy="308" r="10" fill="#c48f6c" />
      <circle cx="862" cy="308" r="10" fill="#c48f6c" />
      <CharacterFace talking={talking} mood={mood} brow="#2b1b12" />
    </g>
  );
}

function Window() {
  const towers = [
    [60, 210, 70],
    [140, 150, 60],
    [210, 240, 80],
    [300, 180, 56],
    [366, 260, 70],
  ];
  return (
    <g>
      <rect x="40" y="60" width="460" height="400" rx="6" fill="#7dd3fc" />
      <rect x="40" y="300" width="460" height="160" fill="#bae6fd" opacity="0.5" />
      {towers.map(([x, y, w]) => (
        <g key={x}>
          <rect x={x} y={y} width={w} height={460 - y!} fill="#64748b" />
          {Array.from({ length: Math.floor((460 - y!) / 34) }, (_, row) => (
            <rect key={row} x={x! + 10} y={y! + 14 + row * 34} width={w! - 20} height="12" fill="#e0f2fe" opacity="0.55" />
          ))}
        </g>
      ))}
      <rect x="40" y="60" width="460" height="400" rx="6" fill="none" stroke="#e2e8f0" strokeWidth="14" />
      <path d="M270 60 v400 M40 260 h460" stroke="#e2e8f0" strokeWidth="8" />
    </g>
  );
}

function Whiteboard() {
  return (
    <g fontFamily={MONO_FONT}>
      <rect x="1080" y="70" width="460" height="300" rx="8" fill="#f8fafc" stroke="#94a3b8" strokeWidth="8" />
      <rect x="1120" y="110" width="110" height="50" rx="8" fill="none" stroke="#2563eb" strokeWidth="4" />
      <text x="1175" y="142" textAnchor="middle" fontSize="18" fill="#2563eb">client</text>
      <rect x="1260" y="110" width="110" height="50" rx="8" fill="none" stroke="#16a34a" strokeWidth="4" />
      <text x="1315" y="142" textAnchor="middle" fontSize="18" fill="#16a34a">API</text>
      <rect x="1400" y="110" width="110" height="50" rx="8" fill="none" stroke="#9333ea" strokeWidth="4" />
      <text x="1455" y="142" textAnchor="middle" fontSize="18" fill="#9333ea">DB</text>
      <path d="M1230 135 h30 M1370 135 h30" stroke="#475569" strokeWidth="3" />
      <text x="1120" y="210" fontSize="17" fill="#334155">GET /users/42</text>
      <text x="1120" y="240" fontSize="17" fill="#334155">→ 200 OK</text>
      <text x="1120" y="290" fontSize="17" fill="#dc2626">TODO: tests!</text>
      <rect x="1330" y="200" width="150" height="110" fill="#fde68a" transform="rotate(4 1405 255)" />
      <text x="1405" y="250" textAnchor="middle" fontSize="16" fill="#78350f" transform="rotate(4 1405 255)">ship it</text>
      <text x="1405" y="274" textAnchor="middle" fontSize="16" fill="#78350f" transform="rotate(4 1405 255)">friday</text>
    </g>
  );
}

function Notes({ state }: { state: DialogueSceneProps["state"] }) {
  return (
    <g className={styles.served} fontFamily={SANS_FONT}>
      <rect x="560" y="430" width="200" height="90" rx="6" fill="#fefce8" transform="rotate(-4 660 475)" />
      <text x="660" y="462" textAnchor="middle" fontSize="15" fontWeight="700" fill="#1c1917" transform="rotate(-4 660 475)">
        {interviewRole(state)}
      </text>
      <text x="660" y="488" textAnchor="middle" fontSize="13" fill="#57534e" transform="rotate(-4 660 475)">
        Next step: technical interview
      </text>
    </g>
  );
}

export function InterviewScene({ talking, mood, served, state }: DialogueSceneProps) {
  return (
    <svg
      viewBox="0 0 1600 720"
      className="block w-full h-full"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="Sala de reunião de uma empresa de software, com o entrevistador atrás da mesa, uma janela para a cidade e um quadro branco"
    >
      <defs>
        <linearGradient id="interview-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1e293b" />
          <stop offset="1" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="interview-desk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a87b54" />
          <stop offset="1" stopColor="#6b4a30" />
        </linearGradient>
      </defs>
      <rect width="1600" height="720" fill="url(#interview-wall)" />
      <Window />
      <Whiteboard />
      <g fontFamily={SANS_FONT}>
        <rect x="620" y="40" width="360" height="70" rx="12" fill="#f97316" />
        <circle cx="668" cy="75" r="18" fill="none" stroke="#fff7ed" strokeWidth="6" />
        <text x="820" y="88" textAnchor="middle" fill="#fff7ed" fontSize="32" fontWeight="700" letterSpacing="5">
          {INTERVIEW_COMPANY.toUpperCase()}
        </text>
      </g>
      <Interviewer talking={talking} mood={mood} />
      <rect x="0" y="512" width="1600" height="20" fill="#c4976b" />
      <rect x="0" y="532" width="1600" height="188" fill="url(#interview-desk)" />
      <g>
        <path d="M880 512 l20 -84 h170 l-20 84 z" fill="#cbd5e1" />
        <path d="M896 500 l15 -62 h146 l-15 62 z" fill="#0f172a" />
        <circle cx="976" cy="470" r="8" fill="#f97316" />
        <rect x="860" y="508" width="230" height="8" rx="3" fill="#94a3b8" />
        <rect x="1180" y="470" width="44" height="42" rx="6" fill="#f8fafc" />
        <path d="M1224 482 q18 0 18 12 q0 12 -18 12" stroke="#f8fafc" strokeWidth="6" fill="none" />
        <rect x="1186" y="478" width="32" height="8" fill="#f97316" />
      </g>
      {served && <Notes state={state} />}
    </svg>
  );
}
