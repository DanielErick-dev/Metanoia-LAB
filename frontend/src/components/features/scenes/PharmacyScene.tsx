"use client";

import shared from "./Scene.module.css";
import styles from "./PharmacyScene.module.css";
import { SceneProps, SceneSpot as Spot } from "./SceneSpot";

const SANS = "var(--font-dm-sans), sans-serif";
const TILES = Array.from({ length: 18 }, (_, i) => i * 100);
const SPARKLES = [
  [334, 334],
  [372, 326],
  [408, 340],
];

function Person({
  x,
  top,
  bottom,
  color,
  skin = "#d8a27a",
  width = 22,
  children,
}: {
  x: number;
  top: number;
  bottom: number;
  color: string;
  skin?: string;
  width?: number;
  children?: React.ReactNode;
}) {
  const r = Math.round(width * 0.75);
  return (
    <g>
      <path
        d={`M${x - width} ${bottom} v-${bottom - top - width * 2} q0 -${width} ${width} -${width} q${width} 0 ${width} ${width} v${bottom - top - width * 2} z`}
        fill={color}
      />
      <circle cx={x} cy={top + 4} r={r} fill={skin} />
      {children}
    </g>
  );
}

function Bottle({ x, y, width, height, color, cap }: { x: number; y: number; width: number; height: number; color: string; cap: string }) {
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} rx={width / 4} fill={color} />
      <rect x={x + width * 0.25} y={y - 10} width={width * 0.5} height={12} rx="2" fill={cap} />
      <rect x={x + 3} y={y + height * 0.35} width={width - 6} height={height * 0.3} rx="2" fill="#f8fafc" opacity="0.85" />
    </g>
  );
}

export function PharmacyScene({ action }: SceneProps) {
  return (
    <svg
      className={`${shared.canvas} ${styles.scene}`}
      data-action={action ?? undefined}
      viewBox="0 0 1700 620"
      role="group"
      aria-label="Farmácia ilustrada: clique em uma pessoa ou objeto para ver a palavra em inglês"
    >
      <defs>
        <linearGradient id="pharmacy-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#163230" />
          <stop offset="1" stopColor="#0f2321" />
        </linearGradient>
        <linearGradient id="pharmacy-counter" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e2e8f0" />
          <stop offset="1" stopColor="#a7b4c2" />
        </linearGradient>
        <linearGradient id="pharmacy-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5eead4" stopOpacity="0.35" />
          <stop offset="1" stopColor="#134e4a" stopOpacity="0.5" />
        </linearGradient>
      </defs>

      <rect width="1700" height="620" fill="url(#pharmacy-wall)" />
      <rect y="470" width="1700" height="150" fill="#1b2a29" />
      <g stroke="#2c3f3d" strokeWidth="2">
        {TILES.map((x) => (
          <line key={x} x1={x} y1="470" x2={x - 50} y2="620" />
        ))}
        <line x1="0" y1="530" x2="1700" y2="530" />
      </g>

      <Spot term="pharmacy" labelX={130} labelY={150}>
        <g className={styles.cross}>
          <rect x="100" y="34" width="60" height="22" rx="4" fill="#22c55e" />
          <rect x="119" y="15" width="22" height="60" rx="4" fill="#22c55e" />
        </g>
        <text x="130" y="104" textAnchor="middle" fill="#a7f3d0" fontSize="20" fontWeight="700" letterSpacing="3" fontFamily={SANS}>
          PHARMACY
        </text>
        <rect x="40" y="160" width="180" height="310" rx="4" fill="#0b1f1e" stroke="#64748b" strokeWidth="6" />
        <rect x="50" y="170" width="76" height="292" fill="url(#pharmacy-glass)" />
        <rect x="134" y="170" width="76" height="292" fill="url(#pharmacy-glass)" />
        <path d="M60 300 l40 -60 M144 330 l40 -60" stroke="#ccfbf1" strokeWidth="3" opacity="0.35" />
        <rect x="116" y="300" width="6" height="40" rx="3" fill="#cbd5e1" />
        <rect x="138" y="300" width="6" height="40" rx="3" fill="#cbd5e1" />
        <text x="130" y="210" textAnchor="middle" fill="#ccfbf1" fontSize="13" fontFamily={SANS} opacity="0.8">
          OPEN 24h
        </text>
      </Spot>

      <Spot term="allergy" labelX={262} labelY={318}>
        <g stroke="#4d7c0f" strokeWidth="3">
          <path d="M262 420 q-6 -40 -18 -66" fill="none" />
          <path d="M262 420 q2 -46 10 -76" fill="none" />
          <path d="M262 420 q10 -30 26 -50" fill="none" />
        </g>
        <circle cx="244" cy="352" r="10" fill="#facc15" />
        <circle cx="272" cy="342" r="10" fill="#f472b6" />
        <circle cx="288" cy="368" r="9" fill="#fb923c" />
        <circle cx="244" cy="352" r="3" fill="#a16207" />
        <circle cx="272" cy="342" r="3" fill="#a16207" />
        <circle cx="288" cy="368" r="3" fill="#a16207" />
        <path d="M240 420 h44 l-6 50 h-32 z" fill="#b45309" />
        <g className={styles.pollen} fill="#fde047">
          <circle cx="250" cy="340" r="2.5" />
          <circle cx="276" cy="330" r="2" />
          <circle cx="292" cy="356" r="2.5" />
          <circle cx="262" cy="336" r="2" />
        </g>
      </Spot>

      <Spot term="basket" labelX={120} labelY={572}>
        <path d="M66 506 h108 l-10 44 h-88 z" fill="#b91c1c" />
        <path d="M70 492 h100 l-8 30 h-84 z" fill="#dc2626" />
        <path d="M80 492 q40 -40 80 0" fill="none" stroke="#7f1d1d" strokeWidth="5" />
        <g stroke="#7f1d1d" strokeWidth="2">
          <line x1="96" y1="498" x2="94" y2="520" />
          <line x1="120" y1="498" x2="120" y2="520" />
          <line x1="144" y1="498" x2="146" y2="520" />
        </g>
      </Spot>

      <Spot term="aisle" labelX={540} labelY={100}>
        <path d="M470 0 v30 M610 0 v30" stroke="#64748b" strokeWidth="3" />
        <rect x="430" y="30" width="220" height="50" rx="6" fill="#0f766e" stroke="#5eead4" strokeWidth="2" />
        <text x="540" y="56" textAnchor="middle" fill="#f8fafc" fontSize="20" fontWeight="700" letterSpacing="2" fontFamily={SANS}>
          AISLE 3
        </text>
        <text x="540" y="73" textAnchor="middle" fill="#99f6e4" fontSize="12" fontFamily={SANS}>
          Personal care
        </text>
      </Spot>

      <Spot term="shelf" labelX={540} labelY={496}>
        <rect x="310" y="120" width="460" height="350" fill="#1f2f2e" />
        <rect x="310" y="120" width="10" height="350" fill="#94a3b8" />
        <rect x="760" y="120" width="10" height="350" fill="#94a3b8" />
        {[210, 310, 410].map((y) => (
          <rect key={y} x="310" y={y} width="460" height="8" fill="#94a3b8" />
        ))}
        <rect x="310" y="462" width="460" height="8" fill="#64748b" />
      </Spot>

      <Spot term="toothpaste" labelX={364} labelY={142}>
        {[326, 352, 378].map((x) => (
          <g key={x}>
            <rect x={x} y="152" width="24" height="58" rx="2" fill="#2563eb" />
            <rect x={x} y="172" width="24" height="10" fill="#f8fafc" />
            <rect x={x} y="186" width="24" height="4" fill="#dc2626" />
          </g>
        ))}
      </Spot>

      <Spot term="toothbrush" labelX={448} labelY={128}>
        <rect x="434" y="152" width="8" height="38" rx="3" fill="#22d3ee" transform="rotate(-10 438 190)" />
        <rect x="446" y="146" width="8" height="44" rx="3" fill="#f472b6" />
        <rect x="458" y="152" width="8" height="38" rx="3" fill="#a3e635" transform="rotate(10 462 190)" />
        <path d="M424 176 h48 l-5 34 h-38 z" fill="#e2e8f0" />
      </Spot>

      <Spot term="shampoo" labelX={530} labelY={128}>
        <path d="M498 210 v-46 q0 -12 14 -12 q14 0 14 12 v46 z" fill="#db2777" />
        <rect x="506" y="140" width="12" height="12" rx="2" fill="#f8fafc" />
        <path d="M534 210 v-50 q0 -12 14 -12 q14 0 14 12 v50 z" fill="#a855f7" />
        <rect x="542" y="136" width="12" height="12" rx="2" fill="#f8fafc" />
        <rect x="502" y="178" width="20" height="14" rx="2" fill="#fdf2f8" opacity="0.85" />
        <rect x="538" y="176" width="20" height="14" rx="2" fill="#faf5ff" opacity="0.85" />
      </Spot>

      <Spot term="soap" labelX={642} labelY={176}>
        <rect x="590" y="192" width="44" height="18" rx="8" fill="#fbcfe8" />
        <rect x="640" y="192" width="44" height="18" rx="8" fill="#bbf7d0" />
        <rect x="614" y="176" width="44" height="18" rx="8" fill="#fef3c7" />
        <rect x="700" y="160" width="50" height="50" rx="4" fill="#fde68a" />
        <text x="725" y="190" textAnchor="middle" fill="#92400e" fontSize="11" fontWeight="700" fontFamily={SANS}>
          SOAP
        </text>
      </Spot>

      <Spot term="sunscreen" labelX={366} labelY={238}>
        <Bottle x={326} y={256} width={30} height={54} color="#f97316" cap="#fde047" />
        <Bottle x={366} y={262} width={30} height={48} color="#facc15" cap="#f97316" />
        <circle cx="341" cy="281" r="5" fill="#f97316" />
        <circle cx="381" cy="284" r="5" fill="#f97316" />
      </Spot>

      <Spot term="vitamin" labelX={474} labelY={238}>
        {[428, 474].map((x) => (
          <g key={x}>
            <rect x={x} y="262" width="40" height="48" rx="6" fill="#f8fafc" />
            <rect x={x - 2} y="252" width="44" height="12" rx="3" fill="#f97316" />
            <text x={x + 20} y="292" textAnchor="middle" fill="#ea580c" fontSize="11" fontWeight="800" fontFamily={SANS}>
              VIT C
            </text>
          </g>
        ))}
      </Spot>

      <Spot term="cotton" labelX={582} labelY={238}>
        <rect x="540" y="254" width="84" height="56" rx="14" fill="#e0f2fe" opacity="0.55" stroke="#bae6fd" strokeWidth="2" />
        <g fill="#f8fafc">
          <circle cx="558" cy="292" r="11" />
          <circle cx="580" cy="296" r="11" />
          <circle cx="604" cy="291" r="11" />
          <circle cx="569" cy="274" r="10" />
          <circle cx="593" cy="273" r="10" />
        </g>
      </Spot>

      <Spot term="mask" labelX={698} labelY={238}>
        <rect x="640" y="250" width="116" height="60" rx="4" fill="#bfdbfe" />
        <path d="M670 268 q28 -8 56 0 v18 q-28 12 -56 0 z" fill="#f8fafc" stroke="#60a5fa" strokeWidth="2" />
        <path d="M670 272 l-12 -4 M670 284 l-12 4 M726 272 l12 -4 M726 284 l12 4" stroke="#60a5fa" strokeWidth="2" />
      </Spot>

      <Spot term="bandage" labelX={370} labelY={330}>
        <circle cx="344" cy="386" r="22" fill="#f8fafc" />
        <circle cx="344" cy="386" r="8" fill="#cbd5e1" />
        <rect x="372" y="364" width="44" height="46" rx="3" fill="#fecaca" />
        <rect x="380" y="380" width="28" height="12" rx="6" fill="#fde68a" />
        <g className={styles.sparkle} fill="#fef08a">
          {SPARKLES.map(([x, y]) => (
            <path key={x} d={`M${x} ${y} l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3 z`} />
          ))}
        </g>
      </Spot>

      <Spot term="thermometer" labelX={456} labelY={322}>
        <rect x="440" y="396" width="32" height="14" rx="3" fill="#475569" />
        <rect x="448" y="336" width="16" height="64" rx="8" fill="#f8fafc" />
        <circle cx="456" cy="398" r="10" fill="#ef4444" />
        <rect className={styles.mercury} x="453" y="350" width="6" height="46" rx="3" fill="#ef4444" />
        <g stroke="#94a3b8" strokeWidth="1.5">
          <line x1="464" y1="350" x2="468" y2="350" />
          <line x1="464" y1="362" x2="468" y2="362" />
          <line x1="464" y1="374" x2="468" y2="374" />
        </g>
      </Spot>

      <Spot term="drop" labelX={530} labelY={334}>
        <rect x="506" y="372" width="22" height="38" rx="5" fill="#0ea5e9" />
        <path d="M512 372 l5 -18 l5 18 z" fill="#f8fafc" />
        <rect x="536" y="378" width="22" height="32" rx="5" fill="#38bdf8" />
        <path d="M542 378 l5 -16 l5 16 z" fill="#f8fafc" />
        <g className={styles.dropFall} fill="#7dd3fc">
          <path d="M517 346 q-4 6 0 9 q4 -3 0 -9 z" />
        </g>
      </Spot>

      <Spot term="ointment" labelX={622} labelY={336}>
        <rect x="586" y="384" width="34" height="26" rx="4" fill="#fbbf24" />
        <rect x="584" y="376" width="38" height="10" rx="3" fill="#b45309" />
        <rect x="626" y="388" width="34" height="22" rx="4" fill="#a3e635" />
        <rect x="624" y="380" width="38" height="10" rx="3" fill="#4d7c0f" />
      </Spot>

      <Spot term="syringe" labelX={718} labelY={360}>
        <rect x="676" y="386" width="80" height="22" rx="4" fill="#e0f2fe" opacity="0.6" />
        <rect x="690" y="392" width="44" height="10" rx="2" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" />
        <rect x="734" y="395" width="16" height="4" fill="#94a3b8" />
        <rect x="682" y="390" width="8" height="14" fill="#64748b" />
        <path d="M750 397 h4" stroke="#cbd5e1" strokeWidth="1.5" />
      </Spot>

      <rect x="800" y="120" width="460" height="130" fill="#1f3533" />
      <rect x="800" y="180" width="460" height="6" fill="#94a3b8" />
      <rect x="800" y="244" width="460" height="8" fill="#94a3b8" />
      <g opacity="0.55">
        {[820, 860, 900, 1150, 1190, 1225].map((x) => (
          <rect key={x} x={x} y="200" width="30" height="44" rx="2" fill="#475569" />
        ))}
      </g>

      <Spot term="medicine" labelX={860} labelY={112}>
        <rect x="814" y="134" width="40" height="46" rx="2" fill="#f8fafc" />
        <rect x="814" y="146" width="40" height="8" fill="#22c55e" />
        <rect x="858" y="140" width="46" height="40" rx="2" fill="#e0f2fe" />
        <text x="881" y="166" textAnchor="middle" fill="#0369a1" fontSize="12" fontWeight="800" fontFamily={SANS}>
          Rx
        </text>
      </Spot>

      <Spot term="pill" labelX={950} labelY={112}>
        <rect x="922" y="140" width="34" height="40" rx="5" fill="#f97316" opacity="0.9" />
        <rect x="920" y="130" width="38" height="12" rx="3" fill="#f8fafc" />
        <rect x="960" y="150" width="36" height="30" rx="3" fill="#cbd5e1" />
        <g fill="#f8fafc">
          {[968, 978, 988].map((x) => (
            <g key={x}>
              <circle cx={x} cy="159" r="3" />
              <circle cx={x} cy="171" r="3" />
            </g>
          ))}
        </g>
      </Spot>

      <Spot term="capsule" labelX={1064} labelY={112}>
        <rect x="1040" y="136" width="48" height="44" rx="6" fill="#e0f2fe" opacity="0.5" stroke="#bae6fd" strokeWidth="2" />
        <rect x="1038" y="128" width="52" height="10" rx="3" fill="#0f766e" />
        {[
          [1050, 160],
          [1066, 166],
          [1078, 154],
          [1056, 172],
        ].map(([x, y]) => (
          <g key={`${x}-${y}`} transform={`rotate(25 ${x} ${y})`}>
            <rect x={(x ?? 0) - 8} y={(y ?? 0) - 4} width="8" height="8" rx="4" fill="#dc2626" />
            <rect x={x} y={(y ?? 0) - 4} width="8" height="8" rx="4" fill="#fde68a" />
          </g>
        ))}
      </Spot>

      <Spot term="syrup" labelX={1134} labelY={112}>
        <g className={styles.syrupBottle}>
          <rect x="1110" y="140" width="34" height="40" rx="6" fill="#7c2d12" />
          <rect x="1118" y="126" width="18" height="16" rx="2" fill="#f8fafc" />
          <rect x="1114" y="154" width="26" height="14" rx="2" fill="#fef3c7" />
        </g>
        <path d="M1150 166 h18 l-3 14 h-12 z" fill="#e0f2fe" opacity="0.8" />
      </Spot>

      <Spot term="cream" labelX={1218} labelY={112}>
        <g className={styles.creamTube}>
          <path d="M1184 176 l40 -26 l10 14 l-40 26 z" fill="#f8fafc" />
          <path d="M1224 150 l10 14 l8 -6 l-10 -14 z" fill="#0ea5e9" />
          <rect x="1188" y="166" width="20" height="6" fill="#0ea5e9" transform="rotate(-33 1198 169)" />
        </g>
        <ellipse className={styles.dab} cx="1250" cy="174" rx="8" ry="5" fill="#f8fafc" />
      </Spot>

      <Spot term="pharmacist" labelX={1030} labelY={264}>
        <Person x={1030} top={286} bottom={392} color="#f8fafc" width={22}>
          <path d="M1016 318 l14 16 l14 -16 z" fill="#0f766e" />
          <path d="M1012 278 q18 -18 36 0" fill="#3f2a1d" />
          <rect x="1040" y="340" width="10" height="12" rx="2" fill="#0ea5e9" />
          <path d="M1012 330 q-6 20 6 30" fill="none" stroke="#475569" strokeWidth="3" />
        </Person>
      </Spot>

      <Spot term="counter" labelX={1180} labelY={448}>
        <rect x="792" y="382" width="476" height="12" rx="3" fill="#e2e8f0" />
        <rect x="800" y="394" width="460" height="76" fill="url(#pharmacy-counter)" />
        <rect x="800" y="420" width="460" height="6" fill="#0f766e" />
        <g transform="translate(1180 410)">
          <rect x="-8" y="-3" width="16" height="6" fill="#22c55e" />
          <rect x="-3" y="-8" width="6" height="16" fill="#22c55e" />
        </g>
      </Spot>

      <Spot term="prescription" labelX={984} labelY={360}>
        <path d="M956 386 l8 -18 h44 l-8 18 z" fill="#f8fafc" />
        <text x="968" y="380" fill="#0369a1" fontSize="9" fontWeight="800" fontFamily={SANS}>
          Rx
        </text>
        <g stroke="#64748b" strokeWidth="1.5">
          <line className={styles.writeLine} x1="980" y1="374" x2="998" y2="374" />
          <line className={styles.writeLine} x1="976" y1="380" x2="994" y2="380" />
        </g>
        <path className={styles.pen} d="M1010 360 l-12 18 l3 2 l12 -18 z" fill="#1e3a8a" />
      </Spot>

      <Spot term="flu" labelX={880} labelY={282}>
        <g className={styles.fluBody}>
          <Person x={880} top={306} bottom={590} color="#b45309" skin="#f1c7a3" width={24}>
            <rect x="852" y="470" width="20" height="120" fill="#1e293b" />
            <rect x="888" y="470" width="20" height="120" fill="#1e293b" />
            <rect x="858" y="330" width="44" height="12" rx="5" fill="#dc2626" />
            <rect x="890" y="338" width="10" height="34" rx="4" fill="#dc2626" />
            <circle cx="893" cy="312" r="3.5" fill="#ef4444" />
            <path d="M862 296 q18 -16 36 0" fill="#57534e" />
          </Person>
        </g>
        <g className={styles.heat} fill="none" stroke="#f87171" strokeWidth="2.5" strokeLinecap="round">
          <path d="M868 284 q4 -6 0 -12 q-4 -6 0 -12" />
          <path d="M880 280 q4 -6 0 -12 q-4 -6 0 -12" />
          <path d="M892 284 q4 -6 0 -12 q-4 -6 0 -12" />
        </g>
        <g className={styles.puff} fill="#e2e8f0">
          <circle cx="912" cy="318" r="5" />
          <circle cx="924" cy="312" r="7" />
          <circle cx="938" cy="318" r="5" />
        </g>
        <g className={styles.burst}>
          <path d="M904 314 l40 -14 M904 318 l46 0 M904 322 l40 14" stroke="#e0f2fe" strokeWidth="3" strokeLinecap="round" />
          <text x="954" y="306" fill="#fde68a" fontSize="20" fontWeight="800" fontFamily={SANS}>
            ACHOO!
          </text>
        </g>
      </Spot>

      <rect x="1290" y="400" width="200" height="10" rx="3" fill="#94a3b8" />
      <rect x="1296" y="410" width="188" height="60" fill="#334155" />

      <Spot term="cashier" labelX={1400} labelY={280}>
        <Person x={1400} top={302} bottom={402} color="#0f766e" skin="#8d5a3b" width={20}>
          <path d="M1384 294 q16 -16 32 0" fill="#111827" />
          <rect x="1404" y="334" width="14" height="8" rx="2" fill="#f8fafc" />
        </Person>
      </Spot>

      <Spot term="receipt" labelX={1330} labelY={300}>
        <rect className={styles.receiptPaper} x="1316" y="318" width="28" height="34" fill="#f8fafc" />
        <path d="M1320 330 h20 M1320 336 h14 M1320 342 h18" stroke="#94a3b8" strokeWidth="1.5" className={styles.receiptPaper} />
        <rect x="1302" y="350" width="56" height="50" rx="5" fill="#1e293b" />
        <rect x="1310" y="358" width="40" height="16" rx="2" fill="#0f172a" />
        <text x="1330" y="370" textAnchor="middle" fill="#4ade80" fontSize="9" fontFamily="ui-monospace, monospace">
          $12.90
        </text>
        <rect x="1440" y="366" width="26" height="34" rx="4" fill="#0f172a" />
        <rect x="1444" y="372" width="18" height="10" rx="2" fill="#334155" />
        <circle className={styles.led} cx="1453" cy="392" r="3" fill="#4ade80" />
      </Spot>

      <Spot term="headache" labelX={1530} labelY={280}>
        <Person x={1530} top={306} bottom={590} color="#4338ca" skin="#d8a27a" width={24}>
          <rect x="1502" y="470" width="20" height="120" fill="#1e293b" />
          <rect x="1538" y="470" width="20" height="120" fill="#1e293b" />
          <path d="M1512 296 q18 -16 36 0" fill="#1c1917" />
          <rect x="1546" y="300" width="10" height="44" rx="5" fill="#4338ca" transform="rotate(-20 1551 344)" />
          <rect x="1494" y="356" width="10" height="40" rx="5" fill="#4338ca" transform="rotate(30 1499 356)" />
          <path d="M1478 390 h18 l-2 24 h-14 z" fill="#bae6fd" opacity="0.8" />
        </Person>
        <g className={styles.zap} fill="none" stroke="#f87171" strokeWidth="3" strokeLinecap="round">
          <path d="M1500 300 l-8 -6 l6 -4 l-8 -6" />
          <path d="M1562 300 l8 -6 l-6 -4 l8 -6" />
          <path d="M1530 276 l-4 -8 l6 -2 l-4 -8" />
        </g>
        <circle className={styles.pillMove} cx="1488" cy="386" r="4" fill="#f8fafc" />
      </Spot>

      <Spot term="scale" labelX={1646} labelY={274}>
        <rect x="1600" y="560" width="92" height="20" rx="5" fill="#64748b" />
        <rect className={styles.platform} x="1606" y="552" width="80" height="10" rx="4" fill="#cbd5e1" />
        <rect x="1640" y="338" width="14" height="216" fill="#94a3b8" />
        <rect x="1610" y="290" width="74" height="50" rx="8" fill="#e2e8f0" />
        <rect x="1618" y="300" width="58" height="22" rx="3" fill="#0f172a" />
        <text className={styles.scaleDisplay} x="1647" y="316" textAnchor="middle" fill="#4ade80" fontSize="12" fontWeight="700" fontFamily="ui-monospace, monospace">
          72.5kg
        </text>
      </Spot>
    </svg>
  );
}
