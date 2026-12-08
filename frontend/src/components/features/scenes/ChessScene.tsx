"use client";

import { CSSProperties } from "react";
import shared from "./Scene.module.css";
import styles from "./ChessScene.module.css";
import { SceneProps, SceneSpot as Spot } from "./SceneSpot";
import { SANS_FAMILY as SANS, SERIF_FAMILY as SERIF } from "@/lib/fonts";

type Kind = "K" | "Q" | "R" | "B" | "N" | "P";
type Side = "w" | "b";

const FOCAL = 520;
const EYE = 5;
const DISTANCE = 6;
const CENTER_X = 600;
const HORIZON = 40;
const FILES = "abcdefgh";

export const CHESS_PHRASES = [
  "Good luck, have fun!",
  "Do you want to play a game?",
  "Your turn.",
  "Nice move!",
  "Sorry, I misclicked.",
  "I'll offer a draw.",
  "Well played!",
  "Good game!",
  "Rematch?",
];

function project(u: number, v: number): [number, number] {
  const z = DISTANCE + v;
  return [CENTER_X + (FOCAL * (u - 4)) / z, HORIZON + (FOCAL * EYE) / z];
}

function coords(square: string): [number, number] {
  return [FILES.indexOf(square.charAt(0)), Number(square.charAt(1)) - 1];
}

function centerOf(square: string): [number, number] {
  const [f, r] = coords(square);
  return project(f + 0.5, r + 0.5);
}

function scaleOf(square: string): number {
  return 8 / (DISTANCE + coords(square)[1] + 0.5);
}

function points(list: [number, number][]): string {
  return list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
}

function squarePolygon(f: number, r: number): string {
  return points([project(f, r), project(f + 1, r), project(f + 1, r + 1), project(f, r + 1)]);
}

function profile(right: [number, number][]): string {
  const left = [...right].reverse().map(([x, y]): [number, number] => [-x, y]);
  return `M${[...right, ...left].map(([x, y]) => `${x} ${y}`).join(" L")} Z`;
}

const SHAPES: Record<Kind, { body: string; height: number }> = {
  P: {
    body: profile([[0, 0], [20, 0], [20, -6], [15, -9], [11, -12], [8, -27], [13, -30], [13, -33], [7, -35], [0, -35]]),
    height: 56,
  },
  R: {
    body: profile([[0, 0], [22, 0], [22, -6], [17, -9], [14, -13], [13, -42], [18, -46], [18, -60], [12.5, -60], [12.5, -54], [5, -54], [5, -60], [0, -60]]),
    height: 60,
  },
  B: {
    body: profile([[0, 0], [21, 0], [21, -6], [16, -9], [12, -12], [9, -32], [15, -35], [15, -38], [9, -40], [12, -48], [11, -57], [6, -65], [0, -68]]),
    height: 76,
  },
  N: {
    body: "M-21 0 H21 V-6 L16 -9 L13 -13 Q19 -34 15 -50 Q13 -62 6 -70 L2 -78 L-3 -69 Q-14 -64 -21 -50 L-23 -42 Q-21 -37 -15 -38 L-6 -43 Q-9 -28 -13 -13 L-16 -9 L-21 -6 Z",
    height: 78,
  },
  Q: {
    body: profile([[0, 0], [23, 0], [23, -6], [18, -10], [13, -14], [9, -50], [16, -54], [16, -57], [10, -59], [18, -77], [11, -70], [7, -81], [3, -71], [0, -83]]),
    height: 88,
  },
  K: {
    body: profile([[0, 0], [23, 0], [23, -6], [18, -10], [13, -14], [10, -54], [17, -58], [17, -61], [10, -63], [15, -76], [6, -80], [0, -80]]),
    height: 100,
  },
};

function PieceShape({ kind, side }: { kind: Kind; side: Side }) {
  const fill = side === "w" ? "url(#chess-ivory)" : "url(#chess-ebony)";
  const stroke = side === "w" ? "#8a7f75" : "#050404";
  const detail = side === "w" ? "#a8a29e" : "#57534e";
  return (
    <g strokeLinejoin="round">
      <ellipse cx="7" cy="2" rx="27" ry="8" fill="#000" opacity="0.35" />
      <path d={SHAPES[kind].body} fill={fill} stroke={stroke} strokeWidth="1.2" />
      <ellipse cx="0" cy="-6" rx={kind === "P" ? 20 : 22} ry="3.5" fill="none" stroke={detail} strokeWidth="1.2" opacity="0.7" />
      {kind === "P" && <circle cx="0" cy="-45" r="11" fill={fill} stroke={stroke} strokeWidth="1.2" />}
      {kind === "B" && (
        <>
          <circle cx="0" cy="-72" r="4.5" fill={fill} stroke={stroke} strokeWidth="1.2" />
          <path d="M2 -60 L8 -49" stroke={detail} strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {kind === "Q" &&
        [[-18, -78], [-7, -82], [0, -86], [7, -82], [18, -78]].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="3.4" fill={fill} stroke={stroke} strokeWidth="1" />
        ))}
      {kind === "K" && (
        <path d="M-3 -80 V-88 H-9 V-94 H-3 V-100 H3 V-94 H9 V-88 H3 V-80 Z" fill={fill} stroke={stroke} strokeWidth="1.2" />
      )}
      {kind === "N" && (
        <>
          <circle cx="-5" cy="-58" r="2.3" fill={detail} />
          <path d="M4 -66 Q12 -50 9 -30" fill="none" stroke={detail} strokeWidth="1.6" />
        </>
      )}
    </g>
  );
}

interface PieceDef {
  kind: Kind;
  side: Side;
  at: string;
  term?: string;
  to?: string;
  className?: string;
}

const PIECES: PieceDef[] = [
  { kind: "R", side: "w", at: "a1" },
  { kind: "Q", side: "w", at: "d1", term: "queen", className: styles.whiteQueen },
  { kind: "K", side: "w", at: "e1", to: "g1", className: styles.castleKing },
  { kind: "N", side: "w", at: "g1", term: "knight", to: "f3", className: styles.knightMove },
  { kind: "R", side: "w", at: "h1", term: "rook", to: "f1", className: styles.castleRook },
  { kind: "P", side: "w", at: "g2" },
  { kind: "P", side: "w", at: "h2", term: "pawn" },
  { kind: "N", side: "b", at: "c2" },
  { kind: "P", side: "w", at: "b3" },
  { kind: "N", side: "w", at: "c3" },
  { kind: "B", side: "w", at: "c4", term: "bishop", to: "f7", className: styles.bishopCapture },
  { kind: "B", side: "b", at: "b4" },
  { kind: "P", side: "w", at: "e5", to: "d6", className: styles.passantPawn },
  { kind: "P", side: "b", at: "d5", className: styles.passantVictim },
  { kind: "R", side: "b", at: "h5" },
  { kind: "P", side: "w", at: "a7", to: "a8", className: styles.promotePawn },
  { kind: "P", side: "b", at: "f7", className: styles.capturedPawn },
  { kind: "P", side: "b", at: "g7" },
  { kind: "P", side: "b", at: "h7" },
  { kind: "Q", side: "w", at: "a8", className: styles.ghostQueen },
  { kind: "Q", side: "b", at: "d8", className: styles.blackQueen },
  { kind: "K", side: "b", at: "e8", term: "king", className: styles.blackKing },
];

function Piece({ piece }: { piece: PieceDef }) {
  const [x, y] = centerOf(piece.at);
  const k = scaleOf(piece.at);
  let style: CSSProperties | undefined;
  if (piece.to) {
    const [tx, ty] = centerOf(piece.to);
    style = { "--dx": `${((tx - x) / k).toFixed(1)}px`, "--dy": `${((ty - y) / k).toFixed(1)}px` } as CSSProperties;
  }
  const body = (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(3)})`}>
      {piece.term === "king" && <ellipse className={styles.halo} cx="0" cy="0" rx="40" ry="13" />}
      <g className={piece.className} style={style}>
        <PieceShape kind={piece.kind} side={piece.side} />
      </g>
    </g>
  );
  if (!piece.term) return body;
  return (
    <Spot term={piece.term} labelX={x} labelY={y - SHAPES[piece.kind].height * k - 12}>
      {body}
    </Spot>
  );
}

function Arrow({ from, to, className, color }: { from: string; to: string; className?: string; color: string }) {
  const [x1, y1] = centerOf(from);
  const [x2, y2] = centerOf(to);
  const back = 0.14;
  const ex = x2 - (x2 - x1) * back;
  const ey = y2 - (y2 - y1) * back;
  return (
    <line
      className={`${styles.arrow} ${className}`}
      x1={x1}
      y1={y1}
      x2={ex}
      y2={ey}
      stroke={color}
      strokeWidth="7"
      strokeLinecap="round"
      markerEnd={`url(#chess-head-${color === "#22c55e" ? "green" : "red"})`}
    />
  );
}

function squares(list: string[], className: string) {
  return list.map((square) => {
    const [f, r] = coords(square);
    return <polygon key={square} className={className} points={squarePolygon(f, r)} />;
  });
}

const FRAME = 0.35;
const frameCorners: [number, number][] = [project(-FRAME, -FRAME), project(8 + FRAME, -FRAME), project(8 + FRAME, 8 + FRAME), project(-FRAME, 8 + FRAME)];
const frontLeft = project(-FRAME, -FRAME);
const frontRight = project(8 + FRAME, -FRAME);
const EDGE = 26;
const sortedPieces = [...PIECES].sort((a, b) => coords(b.at)[1] - coords(a.at)[1]);

export function ChessScene({ action }: SceneProps) {
  const phrase = action && CHESS_PHRASES.includes(action) ? action : "GG";
  const [kingX, kingY] = centerOf("e8");
  const [queenX, queenY] = centerOf("d1");
  const [f7x, f7y] = centerOf("f7");
  const [f3x, f3y] = centerOf("f3");

  return (
    <svg
      className={`${shared.canvas} ${styles.scene}`}
      data-action={action ?? undefined}
      viewBox="0 0 1200 620"
      role="group"
      aria-label="Tabuleiro de xadrez em perspectiva: clique em algo para ver a palavra em inglês"
    >
      <defs>
        <linearGradient id="chess-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b0f0d" />
          <stop offset="1" stopColor="#16201b" />
        </linearGradient>
        <linearGradient id="chess-table" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a1d14" />
          <stop offset="1" stopColor="#120c08" />
        </linearGradient>
        <radialGradient id="chess-lamp" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fde9b8" stopOpacity="0.28" />
          <stop offset="1" stopColor="#fde9b8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="chess-ivory" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor="#ece6dc" />
          <stop offset="1" stopColor="#a59a8c" />
        </linearGradient>
        <linearGradient id="chess-ebony" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6b625b" />
          <stop offset="0.35" stopColor="#38312c" />
          <stop offset="1" stopColor="#0c0a09" />
        </linearGradient>
        <linearGradient id="chess-frame" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5a3a22" />
          <stop offset="1" stopColor="#3b2414" />
        </linearGradient>
        <linearGradient id="chess-edge" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a2e1a" />
          <stop offset="1" stopColor="#24160c" />
        </linearGradient>
        <linearGradient id="chess-gold" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#92400e" />
          <stop offset="0.5" stopColor="#fbbf24" />
          <stop offset="1" stopColor="#92400e" />
        </linearGradient>
        {[
          ["red", "#ef4444"],
          ["green", "#22c55e"],
        ].map(([name, color]) => (
          <marker key={name} id={`chess-head-${name}`} viewBox="0 0 10 10" refX="3" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto">
            <path d="M0 0 L10 5 L0 10 z" fill={color} />
          </marker>
        ))}
      </defs>

      <rect width="1200" height="620" fill="url(#chess-wall)" />
      <rect x="0" y="170" width="1200" height="450" fill="url(#chess-table)" />
      <ellipse cx="600" cy="360" rx="560" ry="250" fill="url(#chess-lamp)" />

      <Spot term="board" labelX={frontLeft[0] + 40} labelY={frontLeft[1] + EDGE + 22}>
        <polygon points={points([[frontLeft[0], frontLeft[1]], [frontRight[0], frontRight[1]], [frontRight[0], frontRight[1] + EDGE], [frontLeft[0], frontLeft[1] + EDGE]])} fill="url(#chess-edge)" />
        <polygon points={points(frameCorners)} fill="url(#chess-frame)" />
        {Array.from({ length: 64 }, (_, i) => {
          const f = i % 8;
          const r = Math.floor(i / 8);
          return <polygon key={i} points={squarePolygon(f, r)} fill={(f + r) % 2 === 0 ? "#8a5a36" : "#e9d3ab"} />;
        })}
        {Array.from({ length: 8 }, (_, f) => {
          const [x, y] = project(f + 0.5, -FRAME / 2);
          return (
            <text key={f} x={x} y={y + 5} textAnchor="middle" fontSize="13" fill="#e9d3ab" fontFamily={SANS} fontWeight="600">
              {FILES[f]}
            </text>
          );
        })}
        {Array.from({ length: 8 }, (_, r) => {
          const [x, y] = project(-FRAME / 2, r + 0.5);
          return (
            <text key={r} x={x} y={y + 4} textAnchor="middle" fontSize={Math.max(8, 13 * scaleOf(`a${r + 1}`) * 0.8)} fill="#e9d3ab" fontFamily={SANS} fontWeight="600">
              {r + 1}
            </text>
          );
        })}
      </Spot>

      <g style={{ pointerEvents: "none" }}>
        {squares(["d1", "d2", "d3", "d4", "d5", "d6", "d7", "d8"], `${styles.highlight} ${styles.fileHighlight}`)}
        {squares(["a8", "b8", "c8", "d8", "e8", "f8", "g8", "h8"], `${styles.highlight} ${styles.rankHighlight}`)}
        {squares(["a1", "b2", "c3", "d4", "e5", "f6", "g7", "h8"], `${styles.highlight} ${styles.diagonalHighlight}`)}
      </g>

      <Spot term="square" labelX={f3x} labelY={f3y + 5}>
        <polygon className={styles.square} points={squarePolygon(5, 2)} />
      </Spot>

      {sortedPieces.map((piece) => (
        <Piece key={`${piece.side}${piece.kind}${piece.at}`} piece={piece} />
      ))}

      <g style={{ pointerEvents: "none" }}>
        <Arrow from="d1" to="h5" className={styles.arrowAttack} color="#ef4444" />
        <Arrow from="c2" to="e1" className={styles.arrowFork} color="#ef4444" />
        <Arrow from="c2" to="a1" className={styles.arrowFork} color="#ef4444" />
        <Arrow from="b4" to="e1" className={styles.arrowPin} color="#ef4444" />
        <Arrow from="c4" to="b3" className={styles.arrowDefend} color="#22c55e" />

        <g fontFamily={SERIF} fontWeight="700" textAnchor="middle" stroke="#0b0f0d" strokeWidth="5" style={{ paintOrder: "stroke" }}>
          <text className={`${styles.mark} ${styles.markCheck}`} x={kingX + 38} y={kingY - 70} fontSize="34" fill="#f87171">+</text>
          <text className={`${styles.mark} ${styles.markMate}`} x={kingX + 38} y={kingY - 70} fontSize="30" fill="#f87171">#</text>
          <text className={`${styles.mark} ${styles.markBlunder}`} x={queenX + 46} y={queenY - 108} fontSize="34" fill="#f87171">??</text>
          <text className={`${styles.mark} ${styles.markMistake}`} x={queenX + 40} y={queenY - 108} fontSize="34" fill="#fbbf24">?</text>
          <text className={`${styles.mark} ${styles.markSacrifice}`} x={f7x + 30} y={f7y - 52} fontSize="30" fill="#4ade80">!!</text>
        </g>
      </g>

      <Spot term="white" labelX={600} labelY={598}>
        <rect x="548" y="534" width="104" height="34" rx="6" fill="#ece6dc" stroke="#8a7f75" strokeWidth="2" />
        <text x="600" y="557" textAnchor="middle" fontSize="15" fontWeight="700" letterSpacing="3" fill="#1c1917" fontFamily={SANS}>
          WHITE
        </text>
      </Spot>

      <Spot term="black" labelX={826} labelY={176}>
        <rect x="778" y="188" width="96" height="30" rx="6" fill="#1c1917" stroke="#57534e" strokeWidth="2" />
        <text x="826" y="208" textAnchor="middle" fontSize="14" fontWeight="700" letterSpacing="3" fill="#e7e5e4" fontFamily={SANS}>
          BLACK
        </text>
      </Spot>

      <Spot term="opening" labelX={150} labelY={62}>
        <path d="M70 160 L80 82 L150 90 L220 82 L230 160 L150 168 Z" fill="#3b2414" />
        <path className={styles.page} d="M80 154 L88 86 L150 94 V160 Z" fill="#f5efe2" />
        <path d="M150 94 L212 86 L220 154 L150 160 Z" fill="#ece3d0" />
        <g stroke="#a8a29e" strokeWidth="1.5">
          <line x1="98" y1="106" x2="140" y2="110" />
          <line x1="97" y1="118" x2="140" y2="122" />
          <line x1="96" y1="130" x2="140" y2="134" />
          <line x1="160" y1="110" x2="202" y2="106" />
          <line x1="160" y1="122" x2="203" y2="118" />
        </g>
        <text x="184" y="146" textAnchor="middle" fontSize="15" fill="#57534e" fontFamily={SERIF} fontStyle="italic">
          1. e4
        </text>
      </Spot>

      <Spot term="puzzle" labelX={150} labelY={210}>
        <rect x="74" y="222" width="152" height="128" rx="10" fill="#1f2a24" stroke="#3f4f45" strokeWidth="2" />
        <text x="150" y="244" textAnchor="middle" fontSize="12" fontWeight="700" letterSpacing="2" fill="#a7f3d0" fontFamily={SANS}>
          DAILY PUZZLE
        </text>
        {Array.from({ length: 16 }, (_, i) => (
          <rect key={i} x={114 + (i % 4) * 18} y={254 + Math.floor(i / 4) * 18} width="18" height="18" fill={(i % 4 + Math.floor(i / 4)) % 2 === 0 ? "#e9d3ab" : "#8a5a36"} />
        ))}
        <text className={styles.puzzleStar} x="208" y="340" textAnchor="middle" fontSize="20" fill="#fbbf24">
          ★
        </text>
      </Spot>

      <Spot term="clock" labelX={130} labelY={402}>
        <rect x="98" y="414" width="18" height="8" rx="2" fill="#a8a29e" />
        <rect x="146" y="414" width="18" height="8" rx="2" fill="#a8a29e" />
        <path d="M40 520 L52 424 H210 L222 520 Z" fill="#5a3a22" stroke="#2a1a0e" strokeWidth="2" />
        {[94, 168].map((cx, i) => (
          <g key={cx}>
            <circle cx={cx} cy="468" r="31" fill="#f5efe2" stroke="#2a1a0e" strokeWidth="3" />
            {Array.from({ length: 12 }, (_, t) => {
              const angle = (t * Math.PI) / 6;
              return <line key={t} x1={cx + Math.sin(angle) * 25} y1={468 - Math.cos(angle) * 25} x2={cx + Math.sin(angle) * 28} y2={468 - Math.cos(angle) * 28} stroke="#57534e" strokeWidth="2" />;
            })}
            <rect className={i === 0 ? styles.hand : undefined} x={cx - 1.5} y="444" width="3" height="24" rx="1.5" fill="#1c1917" />
            <rect x={cx - 1.5} y="452" width="3" height="16" rx="1.5" fill="#1c1917" transform={`rotate(${i === 0 ? 120 : 250} ${cx} 468)`} />
            <circle cx={cx} cy="468" r="3" fill="#b91c1c" />
          </g>
        ))}
        <path className={styles.flag} d="M120 446 l0 -14 l10 4 z" fill="#dc2626" />
      </Spot>

      <Spot term="rating" labelX={1046} labelY={58}>
        <rect x="960" y="70" width="172" height="112" rx="10" fill="#111827" stroke="#374151" strokeWidth="3" />
        <rect x="1036" y="182" width="20" height="14" fill="#374151" />
        <rect x="1012" y="196" width="68" height="6" rx="3" fill="#374151" />
        <text x="1046" y="98" textAnchor="middle" fontSize="12" fontWeight="700" letterSpacing="2" fill="#9ca3af" fontFamily={SANS}>
          RATING
        </text>
        <text x="1046" y="134" textAnchor="middle" fontSize="32" fontWeight="700" fill="#4ade80" fontFamily={SANS}>
          800
        </text>
        <g fontSize="20" fontWeight="700" textAnchor="middle" fontFamily={SANS}>
          <text className={styles.resultIdle} x="1046" y="164" fill="#6b7280" fontSize="12">
            rated game
          </text>
          <text className={`${styles.result} ${styles.resultWin}`} x="1046" y="166" fill="#fbbf24">
            1–0
          </text>
          <text className={`${styles.result} ${styles.resultLose}`} x="1046" y="166" fill="#f87171">
            0–1
          </text>
          <text className={`${styles.result} ${styles.resultDraw}`} x="1046" y="166" fill="#e5e7eb">
            ½–½
          </text>
        </g>
      </Spot>

      <Spot term="Good game!" labelX={1078} labelY={226}>
        <rect x="972" y="238" width="212" height="132" rx="12" fill="#18181b" stroke="#3f3f46" strokeWidth="2" />
        <text x="990" y="260" fontSize="11" fontWeight="700" letterSpacing="2" fill="#a1a1aa" fontFamily={SANS}>
          CHAT
        </text>
        <rect x="986" y="270" width="96" height="26" rx="13" fill="#3f3f46" />
        <text x="1034" y="288" textAnchor="middle" fontSize="13" fill="#e4e4e7" fontFamily={SANS}>
          glhf
        </text>
        <g key={phrase} className={styles.bubble}>
          <rect x="992" y="312" width="180" height="40" rx="14" fill="#16a34a" />
          <text x="1082" y="337" textAnchor="middle" fontSize={phrase.length > 20 ? 12 : 14} fontWeight="600" fill="#f0fdf4" fontFamily={SANS}>
            {phrase}
          </text>
        </g>
      </Spot>

      <Spot term="win" labelX={1060} labelY={404}>
        <g className={styles.trophy}>
          <path d="M1030 420 H1090 V444 Q1090 478 1060 482 Q1030 478 1030 444 Z" fill="url(#chess-gold)" />
          <path d="M1030 428 Q1008 430 1012 450 Q1016 464 1034 462 M1090 428 Q1112 430 1108 450 Q1104 464 1086 462" fill="none" stroke="#d97706" strokeWidth="5" />
          <rect x="1054" y="482" width="12" height="20" fill="#b45309" />
          <rect x="1036" y="500" width="48" height="14" rx="3" fill="url(#chess-gold)" />
          <rect x="1028" y="512" width="64" height="12" rx="3" fill="#3b2414" />
        </g>
        <g className={styles.sparkle} fill="#fde68a">
          <circle cx="1018" cy="414" r="3" />
          <circle cx="1104" cy="408" r="3" />
          <circle cx="1112" cy="480" r="2.5" />
          <circle cx="1008" cy="486" r="2.5" />
        </g>
      </Spot>
    </svg>
  );
}
