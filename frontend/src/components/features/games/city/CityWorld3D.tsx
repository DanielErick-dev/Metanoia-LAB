"use client";

import { PointerEvent as ReactPointerEvent, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import * as THREE from "three";
import { MapPin, X } from "lucide-react";
import { SANS, SERIF } from "@/lib/fonts";
import type { DialogueMood } from "@/lib/types/dialogue";
import { GameShell } from "../GameShell";
import { SituationGame } from "../SituationGame";
import { EmbeddedStage, StageBridge } from "../EmbeddedStage";
import { LANES, PLACES, Place, Point, START, WALK_LOOPS, WORLD_H, WORLD_W, doorstep, lanePoint, move, nearestPlace, pointOnLoop } from "./world";
import { buildStaticLayer } from "./draw";
import {
  EYE_HEIGHT,
  Interior,
  Person,
  S,
  animatePerson,
  buildCity,
  buildInterior,
  drawFace,
  makeCar,
  makePerson,
  roomBlocked,
} from "./scene3d";

const WALK_SPEED = 45;
const RUN_SPEED = 85;
const ROOM_WALK = 2.6;
const ROOM_RUN = 4.2;
const CAR_SPEED = 32;
const LOOK_SPEED = 0.0024;
const TURN_SPEED = 2.2;
const SHIRTS = ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#a855f7", "#ec4899", "#e5e7eb", "#14b8a6", "#f97316"];
const SKINS = ["#f1c7a8", "#e0b088", "#c68863", "#8d5a3b", "#5c3a24"];
const HAIRS = ["#1c1917", "#3b2314", "#78350f", "#d6b370", "#57534e"];
const CAR_COLORS = ["#dc2626", "#2563eb", "#e5e7eb", "#16a34a", "#eab308", "#111827", "#7c3aed", "#ea580c"];
const MOVE_KEYS = new Set(["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "ShiftLeft", "ShiftRight"]);
const SIDE_YAW: Record<Place["side"], number> = { south: Math.PI / 2, north: -Math.PI / 2, east: 0, west: Math.PI };

interface Walker {
  loop: number;
  distance: number;
  speed: number;
  direction: 1 | -1;
  step: number;
  person: Person;
}

interface Car {
  lane: number;
  position: number;
  speed: number;
  mesh: THREE.Group;
}

type Prompt = { kind: "enter"; place: Place } | { kind: "talk"; place: Place } | { kind: "exit"; place: Place } | null;

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)]!;
}

const subscribeNothing = () => () => {};
const coarsePointer = () => window.matchMedia("(pointer: coarse)").matches;

function distanceText(from: Point, to: Point): string {
  const feet = Math.hypot(to.x - from.x, to.y - from.y) * S * 3.28;
  return feet > 1000 ? `${(feet / 5280).toFixed(2)} mi` : `${Math.round(feet / 10) * 10} ft`;
}

function promptLabel(prompt: NonNullable<Prompt>): { verb: string; target: string } {
  if (prompt.kind === "enter") return { verb: "Entrar", target: prompt.place.name };
  if (prompt.kind === "talk") return { verb: "Falar com", target: PERSON_TITLE[prompt.place.id] ?? "atendente" };
  return { verb: "Sair para", target: "a rua" };
}

const PERSON_TITLE: Record<string, string> = {
  cafe: "a barista",
  pharmacy: "o farmacêutico",
  supermarket: "a caixa",
  airport: "a atendente",
};

export function CityWorld3D({ accent, onExit }: { accent: string; onExit: () => void }) {
  const container = useRef<HTMLDivElement | null>(null);
  const minimap = useRef<HTMLCanvasElement | null>(null);
  const [ready, setReady] = useState(false);
  const attachContainer = useCallback((node: HTMLDivElement | null) => {
    container.current = node;
    setReady(node !== null);
  }, []);
  const player = useRef({ x: START.x, y: START.y, yaw: -Math.PI / 2, pitch: 0, step: 0 });
  const room = useRef({ inside: null as Place | null, x: 0, z: 0 });
  const keys = useRef(new Set<string>());
  const stick = useRef<Point>({ x: 0, y: 0 });
  const busy = useRef(false);
  const character = useRef<{ mood: DialogueMood; talking: boolean }>({ mood: "neutral", talking: false });
  const waypointRef = useRef<Place | null>(null);
  const promptRef = useRef<Prompt>(null);
  const actRef = useRef<() => void>(() => {});
  const [prompt, setPrompt] = useState<Prompt>(null);
  const [inside, setInside] = useState<Place | null>(null);
  const [playing, setPlaying] = useState<Place | null>(null);
  const [waypoint, setWaypoint] = useState<Place | null>(null);
  const [listOpen, setListOpen] = useState(false);
  const [locked, setLocked] = useState(false);
  const [stickView, setStickView] = useState<{ base: Point; knob: Point } | null>(null);
  const [distance, setDistance] = useState("");
  const touch = useSyncExternalStore(subscribeNothing, coarsePointer, () => false);
  const lookDrag = useRef<{ id: number; x: number; y: number } | null>(null);

  const bridge = useMemo<StageBridge>(
    () => ({
      onCharacter: (mood, talking) => {
        character.current = { mood, talking };
      },
    }),
    [],
  );

  const releaseInput = useCallback(() => {
    keys.current.clear();
    stick.current = { x: 0, y: 0 };
    setStickView(null);
    if (document.pointerLockElement) document.exitPointerLock();
  }, []);

  const act = useCallback(() => {
    const current = promptRef.current;
    if (!current || busy.current) return;
    setListOpen(false);
    if (current.kind === "enter") {
      const place = current.place;
      room.current = { inside: place, x: 0, z: 0 };
      setInside(place);
      if (waypointRef.current?.id === place.id) {
        waypointRef.current = null;
        setWaypoint(null);
      }
      return;
    }
    if (current.kind === "exit") {
      const place = current.place;
      const spot = doorstep(place, 30);
      player.current = { ...player.current, x: spot.x, y: spot.y, yaw: SIDE_YAW[place.side], pitch: 0 };
      room.current = { inside: null, x: 0, z: 0 };
      setInside(null);
      return;
    }
    busy.current = true;
    character.current = { mood: "neutral", talking: false };
    releaseInput();
    setPlaying(current.place);
  }, [releaseInput]);

  useEffect(() => {
    actRef.current = act;
  }, [act]);

  const leaveConversation = useCallback(() => {
    setPlaying(null);
    busy.current = false;
    character.current = { mood: "neutral", talking: false };
  }, []);

  function chooseWaypoint(place: Place) {
    const next = waypointRef.current?.id === place.id ? null : place;
    waypointRef.current = next;
    setWaypoint(next);
    setListOpen(false);
  }

  useEffect(() => {
    function down(event: KeyboardEvent) {
      if (event.code === "Escape" && busy.current) {
        leaveConversation();
        return;
      }
      if (busy.current) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (MOVE_KEYS.has(event.code)) {
        keys.current.add(event.code);
        event.preventDefault();
      }
      if (event.code === "KeyE" || event.code === "Enter" || event.code === "Space") {
        if (promptRef.current) {
          event.preventDefault();
          actRef.current();
        }
      }
    }
    function up(event: KeyboardEvent) {
      keys.current.delete(event.code);
    }
    function blur() {
      keys.current.clear();
    }
    function lockChange() {
      setLocked(document.pointerLockElement === container.current?.querySelector("canvas"));
    }
    function mouse(event: MouseEvent) {
      if (!document.pointerLockElement || busy.current) return;
      const me = player.current;
      me.yaw += event.movementX * LOOK_SPEED;
      me.pitch = Math.max(-1.2, Math.min(1.2, me.pitch - event.movementY * LOOK_SPEED));
    }
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    window.addEventListener("mousemove", mouse);
    document.addEventListener("pointerlockchange", lockChange);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      window.removeEventListener("mousemove", mouse);
      document.removeEventListener("pointerlockchange", lockChange);
      if (document.pointerLockElement) document.exitPointerLock();
    };
  }, [leaveConversation]);

  useEffect(() => {
    const box = container.current;
    if (!ready || !box) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const canvas = renderer.domElement;
    canvas.className = "block w-full h-full";
    canvas.setAttribute("aria-label", "Cidade em 3D, em primeira pessoa. Ande com WASD e olhe com o mouse.");
    box.prepend(canvas);
    canvas.addEventListener("click", () => {
      if (busy.current || coarsePointer()) return;
      const request = canvas.requestPointerLock() as unknown as Promise<void> | undefined;
      request?.catch?.(() => {});
    });

    const camera = new THREE.PerspectiveCamera(72, 1, 0.1, 600);
    const city = new THREE.Scene();
    city.background = new THREE.Color("#9fc8ec");
    city.fog = new THREE.Fog("#9fc8ec", 90, 330);
    city.add(new THREE.HemisphereLight("#dbeafe", "#4d5d3a", 1.6));
    const sun = new THREE.DirectionalLight("#fff7e6", 1.8);
    sun.position.set(80, 140, 40);
    city.add(sun);
    const meshes = buildCity(city);

    const walkers: Walker[] = WALK_LOOPS.flatMap((loop, index) =>
      Array.from({ length: 2 }, () => {
        const person = makePerson(pick(SHIRTS), pick(SKINS), pick(HAIRS));
        city.add(person.group);
        return {
          loop: index,
          distance: Math.random() * loop.perimeter,
          speed: 9 + Math.random() * 7,
          direction: (Math.random() < 0.5 ? 1 : -1) as 1 | -1,
          step: Math.random() * 10,
          person,
        };
      }),
    );

    const cars: Car[] = LANES.flatMap((lane, index) => {
      const length = lane.to - lane.from;
      return Array.from({ length: 1 }, () => {
        const mesh = makeCar(pick(CAR_COLORS));
        city.add(mesh);
        return { lane: index, position: lane.from + Math.random() * length, speed: CAR_SPEED, mesh };
      });
    });

    const interiors = new Map<string, Interior>();
    function interiorFor(place: Place): Interior {
      let built = interiors.get(place.id);
      if (!built) {
        built = buildInterior(place);
        interiors.set(place.id, built);
      }
      return built;
    }

    const layer = buildStaticLayer();
    let width = 0;
    let height = 0;
    function resize() {
      width = box!.clientWidth;
      height = box!.clientHeight;
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(1, height);
      camera.updateProjectionMatrix();
    }
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(box);

    let frame = 0;
    let last = performance.now();
    let time = 0;
    let lastDistance = "";
    let lastPrompt = "";
    let entered: string | null = null;
    let faceKey = "";
    let mouthTimer = 0;
    let mouthOpen = false;
    const target = new THREE.Vector3();

    function input(): { forward: number; strafe: number; running: boolean } {
      let forward = 0;
      let strafe = 0;
      const k = keys.current;
      if (k.has("KeyW") || k.has("ArrowUp")) forward += 1;
      if (k.has("KeyS") || k.has("ArrowDown")) forward -= 1;
      if (k.has("KeyD")) strafe += 1;
      if (k.has("KeyA")) strafe -= 1;
      forward -= stick.current.y;
      strafe += stick.current.x;
      const running = k.has("ShiftLeft") || k.has("ShiftRight") || Math.hypot(stick.current.x, stick.current.y) > 0.92;
      return { forward, strafe, running };
    }

    function setPromptFrom(next: Prompt) {
      const key = next ? `${next.kind}:${next.place.id}` : "";
      if (key === lastPrompt) return;
      lastPrompt = key;
      promptRef.current = next;
      setPrompt(next);
    }

    function updateStreet(dt: number) {
      const me = player.current;
      const k = keys.current;
      if (!busy.current) {
        if (k.has("ArrowLeft")) me.yaw -= TURN_SPEED * dt;
        if (k.has("ArrowRight")) me.yaw += TURN_SPEED * dt;
        const { forward, strafe, running } = input();
        const length = Math.hypot(forward, strafe);
        if (length > 0.15) {
          const speed = (running ? RUN_SPEED : WALK_SPEED) * Math.min(1, length);
          const cos = Math.cos(me.yaw);
          const sin = Math.sin(me.yaw);
          const dx = ((cos * forward - sin * strafe) / length) * speed * dt;
          const dy = ((sin * forward + cos * strafe) / length) * speed * dt;
          const next = move(me, dx, dy);
          me.x = next.x;
          me.y = next.y;
          me.step += dt * (running ? 13 : 9);
        }
      }

      for (const walker of walkers) {
        const loop = WALK_LOOPS[walker.loop]!;
        const here = pointOnLoop(loop, walker.distance);
        if (Math.hypot(here.point.x - me.x, here.point.y - me.y) > 18) {
          walker.distance += walker.speed * walker.direction * dt;
          walker.step += dt * walker.speed * 0.6;
        }
        const spot = pointOnLoop(loop, walker.distance);
        walker.person.group.position.set(spot.point.x * S, 0.06, spot.point.y * S);
        const heading = spot.heading + (walker.direction === -1 ? Math.PI : 0);
        walker.person.group.rotation.y = Math.PI / 2 - heading;
        animatePerson(walker.person, walker.step, 1);
      }

      for (const car of cars) {
        const lane = LANES[car.lane]!;
        let goal = CAR_SPEED;
        const along = (lane.axis === "x" ? me.x : me.y) - car.position;
        const across = Math.abs((lane.axis === "x" ? me.y : me.x) - lane.fixed);
        if (across < 24 && along * lane.direction > 0 && along * lane.direction < 90) goal = 0;
        for (const other of cars) {
          if (other === car || other.lane !== car.lane) continue;
          const gap = (other.position - car.position) * lane.direction;
          if (gap > 0 && gap < 70) goal = 0;
        }
        car.speed += (goal - car.speed) * Math.min(1, dt * (goal === 0 ? 6 : 1));
        car.position += car.speed * lane.direction * dt;
        if (lane.direction === 1 && car.position > lane.to + 40) car.position = lane.from - 40;
        if (lane.direction === -1 && car.position < lane.from - 40) car.position = lane.to + 40;
        const spot = lanePoint(lane, car.position);
        car.mesh.position.set(spot.x * S, 0, spot.y * S);
        car.mesh.rotation.y = lane.axis === "x" ? (lane.direction === 1 ? 0 : Math.PI) : lane.direction === 1 ? -Math.PI / 2 : Math.PI / 2;
      }

      const place = nearestPlace(me);
      setPromptFrom(place ? { kind: "enter", place } : null);
      for (const [id, door] of meshes.doors) {
        const material = door.material as THREE.MeshLambertMaterial;
        material.emissiveIntensity = id === place?.id ? 0.6 + Math.sin(time * 5) * 0.25 : 0.25;
      }

      const goalPlace = waypointRef.current;
      meshes.beacon.visible = goalPlace !== null;
      if (goalPlace) {
        const spot = doorstep(goalPlace);
        meshes.beacon.position.set(spot.x * S, 30, spot.y * S);
      }
      const text = goalPlace ? distanceText(me, doorstep(goalPlace)) : "";
      if (text !== lastDistance) {
        lastDistance = text;
        setDistance(text);
      }

      const bob = Math.sin(me.step) * 0.04;
      camera.position.set(me.x * S, EYE_HEIGHT + bob, me.y * S);
      target.set(
        camera.position.x + Math.cos(me.yaw) * Math.cos(me.pitch),
        camera.position.y + Math.sin(me.pitch),
        camera.position.z + Math.sin(me.yaw) * Math.cos(me.pitch),
      );
      camera.lookAt(target);
    }

    function updateRoom(dt: number, place: Place) {
      const interior = interiorFor(place);
      const me = player.current;
      const spot = room.current;
      if (entered !== place.id) {
        entered = place.id;
        spot.x = interior.start.x;
        spot.z = interior.start.y;
        me.yaw = -Math.PI / 2;
        me.pitch = 0;
      }
      const k = keys.current;
      if (!busy.current) {
        if (k.has("ArrowLeft")) me.yaw -= TURN_SPEED * dt;
        if (k.has("ArrowRight")) me.yaw += TURN_SPEED * dt;
        const { forward, strafe, running } = input();
        const length = Math.hypot(forward, strafe);
        if (length > 0.15) {
          const speed = (running ? ROOM_RUN : ROOM_WALK) * Math.min(1, length);
          const cos = Math.cos(me.yaw);
          const sin = Math.sin(me.yaw);
          const dx = ((cos * forward - sin * strafe) / length) * speed * dt;
          const dz = ((sin * forward + cos * strafe) / length) * speed * dt;
          if (!roomBlocked(interior, spot.x + dx, spot.z)) spot.x += dx;
          if (!roomBlocked(interior, spot.x, spot.z + dz)) spot.z += dz;
          me.step += dt * (running ? 11 : 8);
        }
        const nearTalk = Math.hypot(spot.x - interior.talkSpot.x, spot.z - interior.talkSpot.y) < 2.2;
        const nearDoor = Math.hypot(spot.x - interior.doorSpot.x, spot.z - interior.doorSpot.y) < 1.3;
        setPromptFrom(nearTalk ? { kind: "talk", place } : nearDoor ? { kind: "exit", place } : null);
      } else {
        setPromptFrom(null);
        const dx = interior.npcHead.x - spot.x;
        const dz = interior.npcHead.z - spot.z;
        const wantYaw = Math.atan2(dz, dx);
        const wantPitch = Math.atan2(interior.npcHead.y - EYE_HEIGHT, Math.hypot(dx, dz));
        let diff = wantYaw - me.yaw;
        diff = Math.atan2(Math.sin(diff), Math.cos(diff));
        me.yaw += diff * Math.min(1, dt * 4);
        me.pitch += (wantPitch - me.pitch) * Math.min(1, dt * 4);
      }

      const { mood, talking } = character.current;
      mouthTimer += dt;
      if (talking && mouthTimer > 0.11) {
        mouthTimer = 0;
        mouthOpen = !mouthOpen;
      }
      if (!talking) mouthOpen = false;
      const key = `${place.id}:${mood}:${mouthOpen}`;
      if (key !== faceKey) {
        faceKey = key;
        drawFace(interior.face.canvas.getContext("2d")!, mood, mouthOpen, interior.face.skin);
        interior.face.texture.needsUpdate = true;
      }
      interior.npc.head.position.y = 1.8 + Math.sin(time * 2) * 0.01;
      interior.npc.group.rotation.y = Math.sin(time * 0.7) * 0.08;

      const bob = Math.sin(me.step) * 0.03;
      camera.position.set(spot.x, EYE_HEIGHT + bob, spot.z);
      target.set(
        spot.x + Math.cos(me.yaw) * Math.cos(me.pitch),
        camera.position.y + Math.sin(me.pitch),
        spot.z + Math.sin(me.yaw) * Math.cos(me.pitch),
      );
      camera.lookAt(target);
      return interior.scene;
    }

    function drawMinimap() {
      const element = minimap.current;
      if (!element) return;
      const ctx = element.getContext("2d");
      if (!ctx) return;
      const w = element.width;
      const h = element.height;
      const scale = w / WORLD_W;
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = 0.9;
      ctx.drawImage(layer, 0, 0, w, h);
      ctx.globalAlpha = 1;
      for (const place of PLACES) {
        const spot = doorstep(place);
        ctx.fillStyle = place.color;
        ctx.beginPath();
        ctx.arc(spot.x * scale, spot.y * scale, waypointRef.current?.id === place.id ? 7 : 5, 0, Math.PI * 2);
        ctx.fill();
      }
      const me = room.current.inside ? doorstep(room.current.inside) : player.current;
      ctx.save();
      ctx.translate(me.x * scale, me.y * scale);
      ctx.rotate(room.current.inside ? SIDE_YAW[room.current.inside.side] + Math.PI : player.current.yaw);
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#0c0a09";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(9, 0);
      ctx.lineTo(-6, -6);
      ctx.lineTo(-3, 0);
      ctx.lineTo(-6, 6);
      ctx.closePath();
      ctx.stroke();
      ctx.fill();
      ctx.restore();
    }

    function tick(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;
      const place = room.current.inside;
      let scene: THREE.Scene = city;
      if (place) scene = updateRoom(dt, place);
      else {
        entered = null;
        updateStreet(dt);
      }
      renderer.render(scene, camera);
      drawMinimap();
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer.dispose();
      canvas.remove();
    };
  }, [ready]);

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

  function lookStart(event: ReactPointerEvent<HTMLDivElement>) {
    if (busy.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    lookDrag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }

  function lookMove(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = lookDrag.current;
    if (!drag || drag.id !== event.pointerId) return;
    const me = player.current;
    me.yaw += (event.clientX - drag.x) * 0.006;
    me.pitch = Math.max(-1.2, Math.min(1.2, me.pitch - (event.clientY - drag.y) * 0.006));
    lookDrag.current = { id: drag.id, x: event.clientX, y: event.clientY };
  }

  function lookEnd() {
    lookDrag.current = null;
  }

  const status = playing
    ? playing.name
    : inside
      ? inside.name
      : prompt?.kind === "enter"
        ? prompt.place.name
        : waypoint
          ? `${waypoint.name} · ${distance}`
          : "Explore the city";

  return (
    <GameShell title="Cidade · Metanoia" status={status} background="#9fc8ec" accent={accent} onExit={onExit} blockEscape={playing !== null || locked}>
      <div ref={attachContainer} className="absolute inset-0 overflow-hidden touch-none select-none">
        {!playing && (
          <>
            <span className="pointer-events-none absolute left-1/2 top-1/2 w-1.5 h-1.5 -ml-[3px] -mt-[3px] rounded-full bg-white/80 shadow" />

            {!touch && !locked && (
              <p className="pointer-events-none absolute top-3 left-4 text-xs text-white bg-black/50 rounded-full px-3 py-1.5" style={SANS}>
                Clique na tela para olhar com o mouse · WASD anda · Shift corre · E interage · Esc solta o mouse
              </p>
            )}

            <canvas
              ref={minimap}
              width={220}
              height={Math.round((220 * WORLD_H) / WORLD_W)}
              className="pointer-events-none absolute rounded-xl border border-white/30 bg-black/60"
              style={touch ? { top: 12, left: 12, width: 132 } : { bottom: 14, left: 14, width: 200 }}
              aria-hidden="true"
            />

            {!inside && (
              <div className="absolute top-3 right-3 flex flex-col items-end gap-2" style={SANS}>
                <button
                  type="button"
                  onClick={() => setListOpen(!listOpen)}
                  aria-expanded={listOpen}
                  className="flex items-center gap-2 rounded-full bg-black/60 border border-stone-600 px-4 py-2 text-sm text-stone-100 hover:border-stone-400 cursor-pointer"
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
            )}

            {prompt && (
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10" style={SANS}>
                <button
                  type="button"
                  onClick={act}
                  className="flex items-center gap-3 rounded-full bg-stone-950/90 border px-5 py-3 text-stone-100 shadow-2xl cursor-pointer hover:bg-stone-900"
                  style={{ borderColor: prompt.place.color }}
                >
                  {!touch && (
                    <kbd className="rounded-md px-2 py-0.5 text-xs font-bold" style={{ backgroundColor: prompt.place.color, color: "#0c0a09" }}>
                      E
                    </kbd>
                  )}
                  <span>
                    {promptLabel(prompt).verb} <strong style={SERIF}>{promptLabel(prompt).target}</strong>
                  </span>
                </button>
              </div>
            )}

            {touch && (
              <>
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
                        className="absolute w-28 h-28 -ml-14 -mt-14 rounded-full border-2 border-white/40 bg-white/10"
                        style={{ left: stickView.base.x, top: stickView.base.y }}
                      />
                      <span className="absolute w-12 h-12 -ml-6 -mt-6 rounded-full bg-white/70" style={{ left: stickView.knob.x, top: stickView.knob.y }} />
                    </>
                  ) : (
                    <span className="absolute left-6 bottom-6 text-xs text-white/80" style={SANS}>
                      Arraste aqui para andar
                    </span>
                  )}
                </div>
                <div
                  className="absolute right-0 bottom-0 w-1/2 h-[70%]"
                  onPointerDown={lookStart}
                  onPointerMove={lookMove}
                  onPointerUp={lookEnd}
                  onPointerCancel={lookEnd}
                >
                  <span className="absolute right-6 bottom-6 text-xs text-white/80" style={SANS}>
                    Arraste aqui para olhar
                  </span>
                </div>
              </>
            )}
          </>
        )}

        {playing && (
          <EmbeddedStage.Provider value={bridge}>
            <SituationGame kind={playing.kind} title={playing.title} accent={playing.color} onExit={leaveConversation} />
          </EmbeddedStage.Provider>
        )}
      </div>
    </GameShell>
  );
}
