"use client";

import { PointerEvent as ReactPointerEvent, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { MapPin, X } from "lucide-react";
import { SANS, SERIF } from "@/lib/fonts";
import { GameShell } from "../GameShell";
import { SituationGame } from "../SituationGame";
import { AccentButton } from "../AccentButton";
import {
  LANES,
  PLACES,
  Place,
  Point,
  START,
  WALK_LOOPS,
  WORLD_H,
  WORLD_W,
  doorstep,
  lanePoint,
  move,
  nearestPlace,
  pointOnLoop,
} from "./world";
import { buildStaticLayer, drawCarShape, drawDoorGlow, drawPerson, drawWaypointArrow } from "./draw";

const WALK_SPEED = 170;
const RUN_SPEED = 290;
const CAR_SPEED = 120;
const SHIRTS = ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#a855f7", "#ec4899", "#e5e7eb", "#14b8a6", "#f97316"];
const SKINS = ["#f1c7a8", "#e0b088", "#c68863", "#8d5a3b", "#5c3a24"];
const HAIRS = ["#1c1917", "#3b2314", "#78350f", "#d6b370", "#57534e"];
const CAR_COLORS = ["#dc2626", "#2563eb", "#e5e7eb", "#16a34a", "#eab308", "#111827", "#7c3aed", "#ea580c"];
const MOVE_KEYS: Record<string, Point> = {
  ArrowUp: { x: 0, y: -1 },
  KeyW: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  KeyS: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  KeyA: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  KeyD: { x: 1, y: 0 },
};

interface Pedestrian {
  loop: number;
  distance: number;
  speed: number;
  direction: 1 | -1;
  step: number;
  shirt: string;
  skin: string;
  hair: string;
}

interface Car {
  lane: number;
  position: number;
  speed: number;
  color: string;
}

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)]!;
}

function createPedestrians(): Pedestrian[] {
  return WALK_LOOPS.flatMap((loop, index) =>
    Array.from({ length: 2 }, () => ({
      loop: index,
      distance: Math.random() * loop.perimeter,
      speed: 26 + Math.random() * 26,
      direction: (Math.random() < 0.5 ? 1 : -1) as 1 | -1,
      step: Math.random() * 10,
      shirt: pick(SHIRTS),
      skin: pick(SKINS),
      hair: pick(HAIRS),
    })),
  );
}

function createCars(): Car[] {
  return LANES.flatMap((lane, index) => {
    const length = lane.to - lane.from;
    const count = lane.axis === "x" && lane.fixed > 760 && lane.fixed < 840 ? 2 : 1;
    return Array.from({ length: count }, (_, i) => ({
      lane: index,
      position: lane.from + ((i + Math.random() * 0.6) / count) * length,
      speed: CAR_SPEED,
      color: pick(CAR_COLORS),
    }));
  });
}

const subscribeNothing = () => () => {};
const coarsePointer = () => window.matchMedia("(pointer: coarse)").matches;

function distanceText(from: Point, to: Point): string {
  const feet = Math.hypot(to.x - from.x, to.y - from.y) * 0.9;
  return feet > 1000 ? `${(feet / 5280).toFixed(2)} mi` : `${Math.round(feet / 10) * 10} ft`;
}

function CityWorld({ accent, onExit }: { accent: string; onExit: () => void }) {
  const container = useRef<HTMLDivElement | null>(null);
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const [ready, setReady] = useState(false);
  const attachCanvas = useCallback((node: HTMLCanvasElement | null) => {
    canvas.current = node;
    setReady(node !== null);
  }, []);
  const player = useRef({ x: START.x, y: START.y, heading: 0, step: 0 });
  const keys = useRef(new Set<string>());
  const stick = useRef<Point>({ x: 0, y: 0 });
  const busy = useRef(false);
  const waypointRef = useRef<Place | null>(null);
  const nearRef = useRef<Place | null>(null);
  const [near, setNear] = useState<Place | null>(null);
  const [playing, setPlaying] = useState<Place | null>(null);
  const [waypoint, setWaypoint] = useState<Place | null>(null);
  const [listOpen, setListOpen] = useState(false);
  const [stickView, setStickView] = useState<{ base: Point; knob: Point } | null>(null);
  const [distance, setDistance] = useState("");
  const touch = useSyncExternalStore(subscribeNothing, coarsePointer, () => false);

  const enter = useCallback((place: Place | null) => {
    if (!place || busy.current) return;
    busy.current = true;
    keys.current.clear();
    stick.current = { x: 0, y: 0 };
    setStickView(null);
    setListOpen(false);
    setPlaying(place);
    if (waypointRef.current?.id === place.id) {
      waypointRef.current = null;
      setWaypoint(null);
    }
  }, []);

  function leave() {
    const place = playing;
    setPlaying(null);
    busy.current = false;
    if (place) {
      const spot = doorstep(place, 28);
      player.current = { ...player.current, x: spot.x, y: spot.y };
    }
  }

  function chooseWaypoint(place: Place) {
    const next = waypointRef.current?.id === place.id ? null : place;
    waypointRef.current = next;
    setWaypoint(next);
    setListOpen(false);
  }

  useEffect(() => {
    function down(event: KeyboardEvent) {
      if (busy.current) return;
      if (MOVE_KEYS[event.code] || event.code === "ShiftLeft" || event.code === "ShiftRight") {
        keys.current.add(event.code);
        event.preventDefault();
      }
      if (event.code === "KeyE" || event.code === "Enter" || event.code === "Space") {
        if (nearRef.current) {
          event.preventDefault();
          enter(nearRef.current);
        }
      }
    }
    function up(event: KeyboardEvent) {
      keys.current.delete(event.code);
    }
    function blur() {
      keys.current.clear();
    }
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, [enter]);

  useEffect(() => {
    const element = canvas.current;
    const box = container.current;
    if (!ready || !element || !box) return;
    const ctx = element.getContext("2d");
    if (!ctx) return;
    const layer = buildStaticLayer();
    const pedestrians = createPedestrians();
    const cars = createCars();
    let width = 0;
    let height = 0;
    let ratio = 1;
    let frame = 0;
    let last = performance.now();
    let time = 0;
    let lastDistance = "";

    function resize() {
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = box!.clientWidth;
      height = box!.clientHeight;
      element!.width = Math.max(1, Math.round(width * ratio));
      element!.height = Math.max(1, Math.round(height * ratio));
      element!.style.width = `${width}px`;
      element!.style.height = `${height}px`;
    }
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(box);

    function update(dt: number) {
      const me = player.current;
      let vx = 0;
      let vy = 0;
      for (const code of keys.current) {
        const dir = MOVE_KEYS[code];
        if (dir) {
          vx += dir.x;
          vy += dir.y;
        }
      }
      vx += stick.current.x;
      vy += stick.current.y;
      const length = Math.hypot(vx, vy);
      if (length > 0.15 && !busy.current) {
        const running = keys.current.has("ShiftLeft") || keys.current.has("ShiftRight") || Math.hypot(stick.current.x, stick.current.y) > 0.92;
        const speed = (running ? RUN_SPEED : WALK_SPEED) * Math.min(1, length);
        const next = move(me, (vx / length) * speed * dt, (vy / length) * speed * dt);
        me.x = next.x;
        me.y = next.y;
        me.heading = Math.atan2(vy, vx);
        me.step += dt * (running ? 16 : 11);
      }

      for (const person of pedestrians) {
        const loop = WALK_LOOPS[person.loop]!;
        const here = pointOnLoop(loop, person.distance).point;
        if (Math.hypot(here.x - me.x, here.y - me.y) < 24) continue;
        person.distance += person.speed * person.direction * dt;
        person.step += dt * person.speed * 0.22;
      }

      for (const car of cars) {
        const lane = LANES[car.lane]!;
        let target = CAR_SPEED;
        const along = (lane.axis === "x" ? me.x : me.y) - car.position;
        const across = Math.abs((lane.axis === "x" ? me.y : me.x) - lane.fixed);
        if (across < 26 && along * lane.direction > 0 && along * lane.direction < 85) target = 0;
        for (const other of cars) {
          if (other === car || other.lane !== car.lane) continue;
          const gap = (other.position - car.position) * lane.direction;
          if (gap > 0 && gap < 64) target = 0;
        }
        car.speed += (target - car.speed) * Math.min(1, dt * (target === 0 ? 8 : 1.5));
        car.position += car.speed * lane.direction * dt;
        if (lane.direction === 1 && car.position > lane.to + 40) car.position = lane.from - 40;
        if (lane.direction === -1 && car.position < lane.from - 40) car.position = lane.to + 40;
      }

      const place = nearestPlace(me);
      if (place?.id !== nearRef.current?.id) {
        nearRef.current = place;
        setNear(place);
      }
      const target = waypointRef.current;
      const text = target ? distanceText(me, doorstep(target)) : "";
      if (text !== lastDistance) {
        lastDistance = text;
        setDistance(text);
      }
    }

    function render() {
      const me = player.current;
      const zoom = Math.max(0.55, Math.min(1.3, width / 950));
      const viewW = width / zoom;
      const viewH = height / zoom;
      const camX = viewW >= WORLD_W ? (WORLD_W - viewW) / 2 : Math.max(0, Math.min(WORLD_W - viewW, me.x - viewW / 2));
      const camY = viewH >= WORLD_H ? (WORLD_H - viewH) / 2 : Math.max(0, Math.min(WORLD_H - viewH, me.y - viewH / 2));

      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx!.fillStyle = "#14171c";
      ctx!.fillRect(0, 0, width, height);
      ctx!.setTransform(ratio * zoom, 0, 0, ratio * zoom, -camX * ratio * zoom, -camY * ratio * zoom);
      ctx!.drawImage(layer, 0, 0);

      for (const place of PLACES) drawDoorGlow(ctx!, place, time, nearRef.current?.id === place.id);
      for (const car of cars) {
        const lane = LANES[car.lane]!;
        const angle = lane.axis === "x" ? (lane.direction === 1 ? 0 : Math.PI) : lane.direction === 1 ? Math.PI / 2 : -Math.PI / 2;
        drawCarShape(ctx!, lanePoint(lane, car.position), angle, car.color);
      }
      for (const person of pedestrians) {
        const spot = pointOnLoop(WALK_LOOPS[person.loop]!, person.distance);
        drawPerson(ctx!, spot.point, spot.heading + (person.direction === -1 ? Math.PI : 0), person.step, person.shirt, person.skin, person.hair);
      }
      if (waypointRef.current) {
        const goal = doorstep(waypointRef.current);
        if (Math.hypot(goal.x - me.x, goal.y - me.y) > 70) drawWaypointArrow(ctx!, me, goal, "#c084fc");
      }
      drawPerson(ctx!, me, me.heading, me.step, accent, "#e0b088", "#1c1917", 1.3);

      const mapW = touch ? 132 : 200;
      const mapH = (mapW * WORLD_H) / WORLD_W;
      const mapX = 14;
      const mapY = touch ? 14 : height - mapH - 14;
      const scale = mapW / WORLD_W;
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx!.save();
      ctx!.beginPath();
      ctx!.roundRect(mapX, mapY, mapW, mapH, 10);
      ctx!.fillStyle = "#0b0d10";
      ctx!.fill();
      ctx!.clip();
      ctx!.globalAlpha = 0.85;
      ctx!.drawImage(layer, mapX, mapY, mapW, mapH);
      ctx!.globalAlpha = 1;
      ctx!.strokeStyle = "rgba(255,255,255,0.5)";
      ctx!.lineWidth = 1;
      ctx!.strokeRect(mapX + camX * scale, mapY + camY * scale, viewW * scale, viewH * scale);
      for (const place of PLACES) {
        const spot = doorstep(place);
        const isGoal = waypointRef.current?.id === place.id;
        ctx!.fillStyle = place.color;
        ctx!.beginPath();
        ctx!.arc(mapX + spot.x * scale, mapY + spot.y * scale, isGoal ? 6 : 4, 0, Math.PI * 2);
        ctx!.fill();
        if (isGoal) {
          ctx!.strokeStyle = "#c084fc";
          ctx!.lineWidth = 2;
          ctx!.stroke();
        }
      }
      ctx!.translate(mapX + me.x * scale, mapY + me.y * scale);
      ctx!.rotate(me.heading);
      ctx!.fillStyle = "#ffffff";
      ctx!.beginPath();
      ctx!.moveTo(6, 0);
      ctx!.lineTo(-4, -4);
      ctx!.lineTo(-2, 0);
      ctx!.lineTo(-4, 4);
      ctx!.closePath();
      ctx!.fill();
      ctx!.restore();
      ctx!.strokeStyle = "rgba(255,255,255,0.25)";
      ctx!.lineWidth = 1.5;
      ctx!.beginPath();
      ctx!.roundRect(mapX, mapY, mapW, mapH, 10);
      ctx!.stroke();
    }

    function tick(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;
      update(dt);
      render();
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [accent, touch, ready]);

  function stickStart(event: ReactPointerEvent<HTMLDivElement>) {
    if (busy.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const rect = event.currentTarget.getBoundingClientRect();
    const base = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    setStickView({ base, knob: base });
  }

  function stickMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!stickView) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - rect.left - stickView.base.x;
    const dy = event.clientY - rect.top - stickView.base.y;
    const radius = 48;
    const length = Math.hypot(dx, dy);
    const clamped = length > radius ? { x: (dx / length) * radius, y: (dy / length) * radius } : { x: dx, y: dy };
    stick.current = { x: clamped.x / radius, y: clamped.y / radius };
    setStickView({ base: stickView.base, knob: { x: stickView.base.x + clamped.x, y: stickView.base.y + clamped.y } });
  }

  function stickEnd() {
    stick.current = { x: 0, y: 0 };
    setStickView(null);
  }

  return (
    <GameShell
      title="Cidade · Metanoia"
      status={near ? near.name : waypoint ? `${waypoint.name} · ${distance}` : "Explore the city"}
      background="#14171c"
      accent={accent}
      onExit={onExit}
    >
      <div ref={container} className="absolute inset-0 overflow-hidden touch-none select-none">
        <canvas ref={attachCanvas} className="block" aria-label="Mapa da cidade visto de cima. Ande com WASD ou setas e entre nos lugares." role="img" />

        {!touch && (
          <p className="absolute top-3 left-4 text-xs text-stone-400 bg-black/40 rounded-full px-3 py-1.5" style={SANS}>
            WASD ou setas para andar · Shift corre · E entra
          </p>
        )}

        <div className="absolute top-3 right-3 flex flex-col items-end gap-2" style={SANS}>
          <button
            type="button"
            onClick={() => setListOpen(!listOpen)}
            aria-expanded={listOpen}
            className="flex items-center gap-2 rounded-full bg-black/60 border border-stone-700 px-4 py-2 text-sm text-stone-200 hover:border-stone-500 cursor-pointer"
          >
            <MapPin size={15} style={{ color: "#c084fc" }} />
            {waypoint ? `${waypoint.name} · ${distance}` : "Destinations"}
          </button>
          {listOpen && (
            <ul className="w-64 rounded-2xl bg-stone-950/95 border border-stone-700 p-2 shadow-2xl">
              {PLACES.map((place) => (
                <li key={place.id}>
                  <button
                    type="button"
                    onClick={() => chooseWaypoint(place)}
                    className="w-full flex items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-white/5 cursor-pointer"
                  >
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: place.color }} />
                    <span className="text-sm text-stone-200">{place.name}</span>
                    {waypoint?.id === place.id ? (
                      <X size={14} className="ml-auto text-stone-400" />
                    ) : (
                      <span className="ml-auto text-xs text-stone-500">{place.title}</span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {near && !playing && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2" style={SANS}>
            <button
              type="button"
              onClick={() => enter(near)}
              className="flex items-center gap-3 rounded-full bg-stone-950/90 border px-5 py-3 text-stone-100 shadow-2xl cursor-pointer hover:bg-stone-900"
              style={{ borderColor: near.color }}
            >
              {!touch && (
                <kbd className="rounded-md px-2 py-0.5 text-xs font-bold" style={{ backgroundColor: near.color, color: "#0c0a09" }}>
                  E
                </kbd>
              )}
              <span>
                Entrar: <strong style={SERIF}>{near.name}</strong>
              </span>
            </button>
          </div>
        )}

        {touch && !playing && (
          <div
            className="absolute left-0 bottom-0 w-1/2 h-1/2"
            onPointerDown={stickStart}
            onPointerMove={stickMove}
            onPointerUp={stickEnd}
            onPointerCancel={stickEnd}
          >
            {stickView ? (
              <>
                <span
                  className="absolute w-28 h-28 -ml-14 -mt-14 rounded-full border-2 border-white/30 bg-white/10"
                  style={{ left: stickView.base.x, top: stickView.base.y }}
                />
                <span
                  className="absolute w-12 h-12 -ml-6 -mt-6 rounded-full bg-white/70"
                  style={{ left: stickView.knob.x, top: stickView.knob.y }}
                />
              </>
            ) : (
              <span className="absolute left-6 bottom-6 text-xs text-white/50" style={SANS}>
                Arraste aqui para andar
              </span>
            )}
          </div>
        )}
      </div>

      {playing && <SituationGame kind={playing.kind} title={playing.title} accent={playing.color} onExit={leave} />}
    </GameShell>
  );
}

function CityPreview({ onStart, accent }: { onStart: () => void; accent: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const ctx = element.getContext("2d");
    if (!ctx) return;
    element.width = WORLD_W / 2;
    element.height = WORLD_H / 2;
    ctx.drawImage(buildStaticLayer(), 0, 0, WORLD_W / 2, WORLD_H / 2);
    for (const place of PLACES) {
      const spot = doorstep(place);
      ctx.fillStyle = place.color;
      ctx.beginPath();
      ctx.arc(spot.x / 2, spot.y / 2, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#0b0d10";
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }, []);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-stone-800 aspect-[3/2] bg-[#14171c]">
      <canvas ref={canvas} className="block w-full h-full opacity-70" aria-hidden="true" />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/45 px-6 text-center" style={SANS}>
        <p className="max-w-md text-stone-200">
          Ande pela cidade, entre nos lugares e resolva cada situação falando em inglês: com respostas prontas ou em conversa livre com a IA.
        </p>
        <ul className="flex flex-wrap justify-center gap-2">
          {PLACES.map((place) => (
            <li key={place.id} className="flex items-center gap-1.5 rounded-full bg-black/50 px-3 py-1 text-xs text-stone-300">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: place.color }} />
              {place.name}
            </li>
          ))}
        </ul>
        <AccentButton accent={accent} onClick={onStart} className="px-8 py-3 text-base">
          Entrar na cidade
        </AccentButton>
      </div>
    </div>
  );
}

export function CityGame({ accent }: { accent: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <CityPreview accent={accent} onStart={() => setOpen(true)} />
      {open && <CityWorld accent={accent} onExit={() => setOpen(false)} />}
    </>
  );
}
