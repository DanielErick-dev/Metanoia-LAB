"use client";

import shared from "./Scene.module.css";
import styles from "./AirportScene.module.css";
import { SceneProps, SceneSpot as Spot } from "./SceneSpot";

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
const SANS = "var(--font-dm-sans), sans-serif";
const SKIN = ["#d8a27a", "#8d5a3b", "#f1c7a3", "#b9805a"];
const FLOOR_LINES = Array.from({ length: 23 }, (_, i) => i * 100);
const CEILING_LIGHTS = Array.from({ length: 11 }, (_, i) => 60 + i * 200);

function Person({
  x,
  top,
  bottom,
  color,
  skin = SKIN[0],
  width = 22,
  className,
  children,
}: {
  x: number;
  top: number;
  bottom: number;
  color: string;
  skin?: string;
  width?: number;
  className?: string;
  children?: React.ReactNode;
}) {
  const r = Math.round(width * 0.75);
  return (
    <g className={className}>
      <path
        d={`M${x - width} ${bottom} v-${bottom - top - width * 2} q0 -${width} ${width} -${width} q${width} 0 ${width} ${width} v${bottom - top - width * 2} z`}
        fill={color}
      />
      <circle cx={x} cy={top + 4} r={r} fill={skin} />
      {children}
    </g>
  );
}

function MiniPlane({ x, y, scale = 1, className }: { x: number; y: number; scale?: number; className?: string }) {
  return (
    <g className={className}>
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        <path d="M-40 0 q0 -7 10 -7 h52 q14 0 20 7 q-6 7 -20 7 h-52 q-10 0 -10 -7 z" fill="#f8fafc" />
        <path d="M-36 -6 l-8 -16 h8 l14 16 z" fill="#38bdf8" />
        <path d="M-4 2 l-14 18 h8 l22 -18 z" fill="#cbd5e1" />
        <path d="M-4 -3 l-10 -12 h6 l16 12 z" fill="#cbd5e1" />
      </g>
    </g>
  );
}

function BoardRow({ y, flight, city, time, status, statusColor, statusClass }: {
  y: number;
  flight: string;
  city: string;
  time: string;
  status: string;
  statusColor: string;
  statusClass?: string;
}) {
  return (
    <g className={styles.row}>
      <rect x="756" y={y} width="288" height="30" rx="3" fill="#111827" />
      <g fontFamily={MONO} fontSize="14" fill="#fde68a">
        <text x="766" y={y + 20}>{flight}</text>
        <text x="830" y={y + 20}>{city}</text>
        <text x="926" y={y + 20}>{time}</text>
      </g>
      <text className={statusClass} x="982" y={y + 20} fontFamily={MONO} fontSize="11" fontWeight="700" fill={statusColor}>
        {status}
      </text>
    </g>
  );
}

export function AirportScene({ action }: SceneProps) {
  return (
    <svg
      className={`${shared.canvas} ${styles.scene}`}
      data-action={action ?? undefined}
      viewBox="0 0 2200 620"
      role="group"
      aria-label="Aeroporto ilustrado: clique em uma pessoa ou objeto para ver a palavra em inglês"
    >
      <defs>
        <linearGradient id="airport-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1e293b" />
          <stop offset="1" stopColor="#152033" />
        </linearGradient>
        <linearGradient id="airport-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#273244" />
          <stop offset="1" stopColor="#161d29" />
        </linearGradient>
        <linearGradient id="airport-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1e3a8a" />
          <stop offset="0.65" stopColor="#7c3aed" />
          <stop offset="1" stopColor="#f97316" />
        </linearGradient>
        <linearGradient id="airport-desk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cbd5e1" />
          <stop offset="1" stopColor="#94a3b8" />
        </linearGradient>
        <clipPath id="airport-window">
          <rect x="1448" y="158" width="404" height="234" />
        </clipPath>
      </defs>

      <rect width="2200" height="620" fill="url(#airport-wall)" />
      <rect y="440" width="2200" height="180" fill="url(#airport-floor)" />
      <g stroke="#334155" strokeWidth="2" opacity="0.5">
        {FLOOR_LINES.map((x) => (
          <line key={x} x1={x} y1="440" x2={x - 60} y2="620" />
        ))}
      </g>
      <rect y="0" width="2200" height="14" fill="#0f172a" />
      <g fill="#e0f2fe" opacity="0.55">
        {CEILING_LIGHTS.map((x) => (
          <rect key={x} x={x} y="14" width="90" height="5" rx="2" />
        ))}
      </g>

      <Spot term="terminal" labelX={220} labelY={112}>
        <path d="M90 14 v22 M350 14 v22" stroke="#64748b" strokeWidth="3" />
        <rect x="50" y="36" width="340" height="54" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
        <text x="76" y="70" fill="#f8fafc" fontSize="24" fontWeight="700" fontFamily={SANS}>
          TERMINAL 2
        </text>
        <text x="262" y="70" fill="#fbbf24" fontSize="16" fontFamily={SANS}>
          Check-in →
        </text>
      </Spot>

      <rect x="40" y="150" width="380" height="160" rx="6" fill="#0b3a5b" />
      <rect x="40" y="276" width="380" height="10" fill="#38bdf8" opacity="0.6" />
      <text x="230" y="214" textAnchor="middle" fill="#bae6fd" fontSize="30" fontWeight="700" fontStyle="italic" fontFamily={SANS}>
        SkyRoute
      </text>
      <text x="230" y="244" textAnchor="middle" fill="#7dd3fc" fontSize="13" letterSpacing="3" fontFamily={SANS}>
        BAG DROP · CHECK-IN
      </text>

      <Spot term="attendant" labelX={200} labelY={252}>
        <Person x={200} top={278} bottom={380} color="#1d4ed8" width={20}>
          <path d="M188 304 l12 10 l12 -10 z" fill="#dc2626" />
          <path d="M184 270 q16 -14 32 0" fill="#3f2a1d" />
        </Person>
      </Spot>

      <Spot term="counter" labelX={140} labelY={476}>
        <rect x="52" y="352" width="296" height="12" rx="3" fill="#e2e8f0" />
        <rect x="60" y="364" width="280" height="86" fill="url(#airport-desk)" />
        <rect x="60" y="400" width="280" height="6" fill="#0b3a5b" />
        <rect x="86" y="316" width="70" height="38" rx="3" fill="#0f172a" />
        <text className={styles.screenText} x="121" y="340" textAnchor="middle" fill="#4ade80" fontSize="11" fontWeight="700" fontFamily={MONO}>
          CHECK-IN
        </text>
        <rect x="117" y="354" width="8" height="2" fill="#475569" />
      </Spot>

      <Spot term="scale" labelX={388} labelY={476}>
        <rect x="340" y="422" width="100" height="28" fill="#475569" />
        <rect x="336" y="410" width="108" height="14" rx="3" fill="#94a3b8" />
        <rect x="438" y="322" width="8" height="90" fill="#64748b" />
        <rect x="420" y="296" width="54" height="28" rx="4" fill="#0f172a" stroke="#475569" strokeWidth="2" />
        <text className={styles.display} x="447" y="315" textAnchor="middle" fill="#4ade80" fontSize="12" fontWeight="700" fontFamily={MONO}>
          23.0kg
        </text>
      </Spot>

      <g className={styles.clothes} style={{ pointerEvents: "none" }}>
        <rect x="362" y="300" width="22" height="14" rx="3" fill="#facc15" />
        <rect x="386" y="290" width="20" height="12" rx="3" fill="#f472b6" />
      </g>

      <g className={styles.suitcase}>
        <Spot term="suitcase" labelX={370} labelY={286}>
          <path d="M372 330 v-12 h28 v12" fill="none" stroke="#1f2937" strokeWidth="5" />
          <rect x="350" y="328" width="72" height="82" rx="9" fill="#b91c1c" />
          <rect x="362" y="328" width="6" height="82" fill="#7f1d1d" />
          <rect x="404" y="328" width="6" height="82" fill="#7f1d1d" />
        </Spot>
        <Spot term="tag" labelX={452} labelY={360}>
          <g className={styles.tagSwing}>
            <path d="M398 322 q14 4 16 22" fill="none" stroke="#1f2937" strokeWidth="2" />
            <rect x="404" y="342" width="22" height="30" rx="4" fill="#fde68a" stroke="#a16207" strokeWidth="1.5" />
            <circle cx="415" cy="348" r="2.5" fill="#a16207" />
            <path d="M409 358 h12 M409 364 h9" stroke="#a16207" strokeWidth="1.5" />
          </g>
        </Spot>
      </g>

      <Spot term="passenger" labelX={540} labelY={268}>
        <Person x={540} top={296} bottom={560} color="#059669" skin={SKIN[1]} width={24}>
          <rect x="512" y="470" width="20" height="90" fill="#1e293b" />
          <rect x="548" y="470" width="20" height="90" fill="#1e293b" />
          <path d="M522 286 q18 -16 36 0" fill="#111827" />
          <rect x="560" y="330" width="16" height="44" rx="6" fill="#0f766e" />
        </Person>
      </Spot>

      <Spot term="ticket" labelX={486} labelY={440}>
        <rect x="508" y="380" width="10" height="34" rx="5" fill="#047857" transform="rotate(30 513 380)" />
        <g transform="rotate(-14 486 402)">
          <rect x="466" y="392" width="40" height="22" rx="3" fill="#f8fafc" />
          <rect x="494" y="392" width="12" height="22" fill="#38bdf8" />
          <path d="M471 399 h18 M471 405 h12" stroke="#64748b" strokeWidth="2" />
        </g>
      </Spot>

      <g className={styles.cartRoll}>
        <Spot term="cart" labelX={640} labelY={590}>
          <path d="M690 420 v118 h-112" fill="none" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
          <path d="M680 420 h20" stroke="#cbd5e1" strokeWidth="8" strokeLinecap="round" />
          <rect x="576" y="526" width="114" height="10" rx="3" fill="#64748b" />
          <circle cx="596" cy="552" r="11" fill="#0f172a" stroke="#64748b" strokeWidth="4" />
          <circle cx="672" cy="552" r="11" fill="#0f172a" stroke="#64748b" strokeWidth="4" />
        </Spot>
        <Spot term="luggage" labelX={626} labelY={414}>
          <rect x="584" y="472" width="86" height="54" rx="7" fill="#7c3aed" />
          <rect x="584" y="496" width="86" height="5" fill="#5b21b6" />
          <rect x="596" y="432" width="60" height="40" rx="7" fill="#0ea5e9" />
          <path d="M614 432 v-8 h24 v8" fill="none" stroke="#0369a1" strokeWidth="4" />
        </Spot>
      </g>

      <Spot term="departure" labelX={900} labelY={30}>
        <path d="M790 14 v26 M1010 14 v26" stroke="#64748b" strokeWidth="3" />
        <rect x="740" y="40" width="320" height="226" rx="8" fill="#0b1220" stroke="#334155" strokeWidth="4" />
        <text x="760" y="76" fill="#fbbf24" fontSize="22" fontWeight="700" letterSpacing="2" fontFamily={SANS}>
          ✈ DEPARTURES
        </text>
        <g fill="#64748b" fontSize="10" fontFamily={MONO} letterSpacing="1">
          <text x="766" y="98">FLIGHT</text>
          <text x="830" y="98">TO</text>
          <text x="926" y="98">TIME</text>
          <text x="982" y="98">STATUS</text>
        </g>
        <BoardRow y={226} flight="SR 730" city="PARIS" time="16:10" status="BOARDING" statusColor="#38bdf8" />
      </Spot>

      <Spot term="flight" labelX={700} labelY={132}>
        <BoardRow y={108} flight="SR 204" city="LISBON" time="14:20" status="ON TIME" statusColor="#4ade80" />
      </Spot>

      <Spot term="delay" labelX={700} labelY={172}>
        <BoardRow y={148} flight="SR 318" city="NEW YORK" time="15:05" status="DELAYED" statusColor="#f87171" statusClass={styles.delayText} />
      </Spot>

      <Spot term="cancel" labelX={700} labelY={210}>
        <BoardRow y={187} flight="SR 512" city="MADRID" time="15:40" status="CANCELED" statusColor="#ef4444" />
        <rect className={styles.cancelLine} x="760" y="200" width="280" height="4" rx="2" fill="#ef4444" />
      </Spot>

      <Spot term="clock" labelX={1130} labelY={214}>
        <circle cx="1130" cy="150" r="40" fill="#f8fafc" stroke="#334155" strokeWidth="6" />
        <g stroke="#94a3b8" strokeWidth="3">
          <line x1="1130" y1="116" x2="1130" y2="124" />
          <line x1="1130" y1="176" x2="1130" y2="184" />
          <line x1="1096" y1="150" x2="1104" y2="150" />
          <line x1="1156" y1="150" x2="1164" y2="150" />
        </g>
        <rect className={styles.hourHand} x="1127" y="130" width="6" height="22" rx="3" fill="#0f172a" />
        <rect className={styles.minuteHand} x="1128.5" y="120" width="3" height="32" rx="1.5" fill="#dc2626" />
        <circle cx="1130" cy="150" r="4" fill="#0f172a" />
      </Spot>

      <Spot term="line" labelX={800} labelY={384}>
        {[760, 806, 852].map((x, i) => (
          <Person key={x} x={x} top={418} bottom={540} color={["#a16207", "#be185d", "#4d7c0f"][i] ?? "#a16207"} skin={SKIN[i + 1]} width={16} />
        ))}
        <g stroke="#94a3b8" strokeWidth="5">
          <line x1="736" y1="486" x2="736" y2="548" />
          <line x1="830" y1="486" x2="830" y2="548" />
          <line x1="876" y1="486" x2="876" y2="548" />
        </g>
        <path d="M736 492 q47 18 94 0 q23 12 46 0" fill="none" stroke="#dc2626" strokeWidth="4" />
        <ellipse cx="736" cy="550" rx="12" ry="4" fill="#475569" />
        <ellipse cx="830" cy="550" rx="12" ry="4" fill="#475569" />
        <ellipse cx="876" cy="550" rx="12" ry="4" fill="#475569" />
      </Spot>

      <Spot term="security" labelX={934} labelY={282}>
        <rect x="892" y="300" width="14" height="236" rx="4" fill="#94a3b8" />
        <rect x="962" y="300" width="14" height="236" rx="4" fill="#94a3b8" />
        <rect x="888" y="292" width="92" height="18" rx="4" fill="#cbd5e1" />
        <circle className={styles.archLight} cx="934" cy="301" r="5" fill="#4ade80" />
        <g stroke="#64748b" strokeWidth="2" opacity="0.7">
          <line x1="899" y1="330" x2="899" y2="520" strokeDasharray="6 8" />
          <line x1="969" y1="330" x2="969" y2="520" strokeDasharray="6 8" />
        </g>
      </Spot>

      <Spot term="scanner" labelX={1090} labelY={326}>
        <rect x="992" y="446" width="196" height="14" rx="3" fill="#334155" />
        <g fill="#64748b">
          <rect x="1004" y="460" width="8" height="70" />
          <rect x="1168" y="460" width="8" height="70" />
        </g>
        <rect x="1040" y="370" width="104" height="78" rx="9" fill="#cbd5e1" />
        <rect x="1052" y="394" width="80" height="52" rx="3" fill="#0f172a" />
        <g stroke="#475569" strokeWidth="3">
          <line x1="1058" y1="396" x2="1058" y2="444" />
          <line x1="1068" y1="396" x2="1068" y2="444" />
          <line x1="1078" y1="396" x2="1078" y2="444" />
        </g>
        <rect className={styles.beam} x="1056" y="396" width="6" height="48" fill="#22d3ee" />
        <rect x="1062" y="338" width="62" height="30" rx="3" fill="#0f172a" stroke="#475569" strokeWidth="2" />
        <path d="M1078 360 v-10 h30 v10 z M1086 350 v-4 h14 v4" fill="none" stroke="#22d3ee" strokeWidth="2" />
      </Spot>

      <Spot term="tray" labelX={1016} labelY={420}>
        <g className={styles.trayMove}>
          <path d="M994 434 h48 l-5 12 h-38 z" fill="#475569" />
          <rect x="1002" y="426" width="18" height="10" rx="3" fill="#78350f" />
          <rect x="1022" y="428" width="14" height="8" rx="3" fill="#1e293b" />
        </g>
      </Spot>

      <Spot term="customs" labelX={1310} labelY={108}>
        <path d="M1240 14 v18 M1380 14 v18" stroke="#64748b" strokeWidth="3" />
        <rect x="1200" y="32" width="220" height="56" rx="6" fill="#065f46" stroke="#34d399" strokeWidth="2" />
        <text x="1310" y="60" textAnchor="middle" fill="#f8fafc" fontSize="22" fontWeight="700" letterSpacing="3" fontFamily={SANS}>
          CUSTOMS
        </text>
        <text x="1310" y="79" textAnchor="middle" fill="#a7f3d0" fontSize="12" fontFamily={SANS}>
          Nothing to declare
        </text>
      </Spot>

      <rect x="1200" y="220" width="210" height="184" rx="6" fill="#1e3a5f" />
      <text x="1305" y="246" textAnchor="middle" fill="#e2e8f0" fontSize="12" fontWeight="700" letterSpacing="2" fontFamily={SANS}>
        PASSPORT CONTROL
      </text>

      <Spot term="officer" labelX={1300} labelY={266}>
        <Person x={1300} top={296} bottom={400} color="#1e293b" skin={SKIN[2]} width={20}>
          <path d="M1284 288 h32 l-4 -12 h-24 z" fill="#0f172a" />
          <rect x="1282" y="286" width="36" height="4" fill="#fbbf24" />
          <rect x="1304" y="330" width="10" height="7" fill="#fbbf24" />
        </Person>
      </Spot>

      <rect x="1206" y="396" width="204" height="10" rx="3" fill="#cbd5e1" />
      <rect x="1212" y="406" width="192" height="64" fill="#64748b" />

      <Spot term="passport" labelX={1240} labelY={354}>
        <g transform="rotate(-8 1244 382)">
          <rect x="1222" y="366" width="44" height="30" rx="3" fill="#1e3a8a" />
          <circle cx="1244" cy="379" r="7" fill="none" stroke="#fbbf24" strokeWidth="2" />
          <text x="1244" y="393" textAnchor="middle" fill="#fbbf24" fontSize="5" fontFamily={SANS}>
            PASSPORT
          </text>
          <circle className={styles.stampMark} cx="1257" cy="372" r="6" fill="none" stroke="#ef4444" strokeWidth="2" />
        </g>
      </Spot>

      <Spot term="stamp" labelX={1352} labelY={334}>
        <g className={styles.stamp}>
          <circle cx="1352" cy="356" r="9" fill="#78350f" />
          <rect x="1348" y="362" width="8" height="20" fill="#92400e" />
          <rect x="1336" y="380" width="32" height="14" rx="2" fill="#7f1d1d" />
        </g>
      </Spot>

      <Spot term="gate" labelX={1520} labelY={142}>
        <path d="M1480 14 v26 M1560 14 v26" stroke="#64748b" strokeWidth="3" />
        <rect x="1450" y="40" width="140" height="56" rx="6" fill="#fbbf24" />
        <text x="1520" y="78" textAnchor="middle" fill="#111827" fontSize="26" fontWeight="800" fontFamily={SANS}>
          GATE 12
        </text>
        <rect x="1460" y="100" width="120" height="22" rx="3" fill="#0f172a" />
        <text className={styles.boardingText} x="1520" y="116" textAnchor="middle" fill="#4ade80" fontSize="12" fontWeight="700" letterSpacing="2" fontFamily={MONO}>
          BOARDING
        </text>
      </Spot>

      <Spot term="window" labelX={1800} labelY={176}>
        <rect x="1440" y="150" width="420" height="250" rx="4" fill="#0f172a" />
        <rect x="1448" y="158" width="404" height="234" fill="url(#airport-sky)" />
        <g fill="#f8fafc" opacity="0.6">
          <circle cx="1600" cy="190" r="1.5" />
          <circle cx="1690" cy="176" r="1.2" />
          <circle cx="1780" cy="205" r="1.5" />
          <circle cx="1500" cy="200" r="1.2" />
        </g>
      </Spot>

      <Spot term="tower" labelX={1500} labelY={204}>
        <rect x="1490" y="240" width="20" height="112" fill="#475569" />
        <path d="M1472 244 l8 -26 h40 l8 26 z" fill="#334155" />
        <rect x="1482" y="224" width="36" height="12" fill="#38bdf8" opacity="0.8" />
        <circle className={styles.beacon} cx="1500" cy="212" r="4" fill="#ef4444" />
      </Spot>

      <Spot term="runway" labelX={1560} labelY={380}>
        <path d="M1448 344 h404 v48 h-404 z" fill="#374151" />
        <path d="M1448 368 h404" stroke="#f8fafc" strokeWidth="3" strokeDasharray="18 16" />
        <g fill="#fde68a">
          {[1460, 1520, 1580, 1640, 1700, 1760, 1820].map((x) => (
            <circle key={x} cx={x} cy="346" r="2.5" />
          ))}
        </g>
      </Spot>

      <Spot term="plane" labelX={1720} labelY={236}>
        <path d="M1620 296 l-20 -52 h22 l34 46 z" fill="#38bdf8" />
        <path d="M1606 300 q0 -26 30 -26 h180 q30 0 40 26 q-10 22 -40 22 h-180 q-30 0 -30 -22 z" fill="#f8fafc" />
        <path d="M1830 284 q18 2 24 14 h-20 z" fill="#0f172a" />
        <g fill="#38bdf8">
          {[1660, 1680, 1700, 1720, 1740, 1760, 1780, 1800].map((x) => (
            <circle key={x} cx={x} cy="292" r="3.5" />
          ))}
        </g>
        <path d="M1700 306 l-30 30 h22 l46 -30 z" fill="#cbd5e1" />
        <ellipse cx="1716" cy="326" rx="16" ry="7" fill="#94a3b8" />
        <rect x="1606" y="304" width="250" height="4" fill="#38bdf8" />
      </Spot>

      <g clipPath="url(#airport-window)" style={{ pointerEvents: "none" }}>
        <MiniPlane className={styles.takeoff} x={1490} y={362} scale={0.8} />
        <MiniPlane className={styles.landing} x={1900} y={200} scale={0.7} />
        <MiniPlane className={styles.flyby} x={1400} y={200} scale={0.6} />
      </g>

      <rect x="1440" y="150" width="420" height="250" rx="4" fill="none" stroke="#0f172a" strokeWidth="10" style={{ pointerEvents: "none" }} />
      <g fill="#0f172a" style={{ pointerEvents: "none" }}>
        <rect x="1576" y="150" width="8" height="250" />
        <rect x="1716" y="150" width="8" height="250" />
      </g>

      <Spot term="seat" labelX={1600} labelY={584}>
        {[1470, 1530, 1590, 1650, 1710].map((x) => (
          <g key={x}>
            <rect x={x} y="462" width="50" height="46" rx="8" fill="#0369a1" />
            <rect x={x - 2} y="504" width="54" height="16" rx="5" fill="#075985" />
            <rect x={x + 22} y="520" width="6" height="34" fill="#475569" />
          </g>
        ))}
        <Person className={styles.waiting} x={1555} top={432} bottom={512} color="#c2410c" skin={SKIN[3]} width={16} />
        <Person className={styles.waiting} x={1675} top={436} bottom={512} color="#4338ca" skin={SKIN[0]} width={16} />
      </Spot>

      <g className={styles.boarders} style={{ pointerEvents: "none" }}>
        <Person x={1780} top={438} bottom={556} color="#9333ea" skin={SKIN[2]} width={14} />
        <Person x={1822} top={432} bottom={556} color="#0d9488" skin={SKIN[1]} width={14} />
      </g>

      <Spot term="pilot" labelX={1930} labelY={270}>
        <Person x={1930} top={300} bottom={560} color="#111827" skin={SKIN[1]} width={24}>
          <rect x="1904" y="470" width="20" height="90" fill="#0f172a" />
          <rect x="1936" y="470" width="20" height="90" fill="#0f172a" />
          <path d="M1910 290 h40 l-6 -14 h-28 z" fill="#f8fafc" />
          <rect x="1908" y="288" width="44" height="5" fill="#0f172a" />
          <rect x="1922" y="280" width="16" height="4" fill="#fbbf24" />
          <path d="M1908 360 h10 M1908 366 h10" stroke="#fbbf24" strokeWidth="2.5" />
          <path d="M1918 334 l12 10 l12 -10" fill="none" stroke="#f8fafc" strokeWidth="3" />
        </Person>
        <rect x="1960" y="468" width="40" height="82" rx="6" fill="#334155" />
        <path d="M1972 468 v-30 h16 v30" fill="none" stroke="#64748b" strokeWidth="4" />
        <circle cx="1968" cy="554" r="5" fill="#0f172a" />
        <circle cx="1992" cy="554" r="5" fill="#0f172a" />
      </Spot>

      <Spot term="arrival" labelX={2100} labelY={224}>
        <path d="M2040 14 v26 M2160 14 v26" stroke="#64748b" strokeWidth="3" />
        <rect x="2010" y="40" width="180" height="160" rx="8" fill="#0b1220" stroke="#334155" strokeWidth="4" />
        <text x="2100" y="72" textAnchor="middle" fill="#38bdf8" fontSize="20" fontWeight="700" letterSpacing="2" fontFamily={SANS}>
          ARRIVALS
        </text>
        {[
          ["LIS", "13:55", "LANDED", "#4ade80"],
          ["GRU", "14:30", "ON TIME", "#fde68a"],
          ["LHR", "14:45", "EXPECTED", "#fde68a"],
        ].map(([city, time, status, color], i) => (
          <g key={city} className={styles.arrRow}>
            <rect x="2022" y={90 + i * 34} width="156" height="26" rx="3" fill="#111827" />
            <text x="2030" y={108 + i * 34} fill="#fde68a" fontSize="12" fontFamily={MONO}>
              {city} {time}
            </text>
            <text x="2172" y={108 + i * 34} textAnchor="end" fill={color} fontSize="10" fontWeight="700" fontFamily={MONO}>
              {status}
            </text>
          </g>
        ))}
      </Spot>

      <text x="2100" y="300" textAnchor="middle" fill="#94a3b8" fontSize="14" letterSpacing="2" fontFamily={SANS} style={{ pointerEvents: "none" }}>
        BAGGAGE CLAIM ↓
      </text>

      <Spot term="carousel" labelX={2100} labelY={592}>
        <ellipse cx="2100" cy="500" rx="94" ry="38" fill="#334155" stroke="#64748b" strokeWidth="6" />
        <ellipse cx="2100" cy="494" rx="64" ry="18" fill="#0f172a" />
        <text x="2100" y="499" textAnchor="middle" fill="#fbbf24" fontSize="14" fontWeight="700" fontFamily={SANS}>
          4
        </text>
        <g className={styles.bags}>
          <rect x="2030" y="508" width="34" height="22" rx="5" fill="#dc2626" />
          <rect x="2084" y="512" width="30" height="22" rx="5" fill="#16a34a" />
          <rect x="2132" y="508" width="34" height="22" rx="5" fill="#f59e0b" />
        </g>
      </Spot>
    </svg>
  );
}
