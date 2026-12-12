"use client";

import { PointerEvent as ReactPointerEvent, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import * as THREE from "three";
import { MapPin, Maximize, Minimize, X } from "lucide-react";
import { SANS, SERIF } from "@/lib/fonts";
import type { DialogueMood } from "@/lib/types/dialogue";
import { GameShell } from "../GameShell";
import { SituationGame } from "../SituationGame";
import { EmbeddedStage, StageBridge } from "../EmbeddedStage";
import { naturalVoiceLevel } from "@/lib/natural-voice";
import { liveVoiceLevel } from "@/lib/live-session";
import { LANES, PLACES, Place, Point, START, WORLD_H, WORLD_W, blocked, doorstep, lanePoint, move, nearestPlace } from "./world";
import { WALK_EDGES, WALK_NODES, WalkEdge, canCross, signal, stopAhead } from "./traffic";
import { buildStaticLayer } from "./draw";
import {
  Face,
  Gait,
  MODELS,
  Rig,
  addMouth,
  animateFace,
  fitModel,
  isSharedRig,
  loadClipLibrary,
  makeSharedRig,
  loadCharacter,
  loadModel,
  makeRig,
  replaceWith,
  setGait,
} from "./models";
import { EYE_HEIGHT, Person, S, animatePerson, buildCity, drawBubble, drawFace, makeCar, makePerson } from "./scene3d";
import { Interior, buildInterior, roomBlocked } from "./interiors";
import { CAR_MODELS } from "./street";

const WALK_SPEED = 24;
const RUN_SPEED = 62;
const ROOM_WALK = 2.6;
const ROOM_RUN = 4.2;
const CAR_SPEED = 32;
const LOOK_SPEED = 0.0024;
const TURN_SPEED = 2.2;
const SHIRTS = ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#a855f7", "#ec4899", "#e5e7eb", "#14b8a6", "#f97316"];
const SKINS = ["#f1c7a8", "#e0b088", "#c68863", "#8d5a3b", "#5c3a24"];
const HAIRS = ["#1c1917", "#3b2314", "#78350f", "#d6b370", "#57534e"];
const CAR_COLORS = ["#dc2626", "#2563eb", "#e5e7eb", "#16a34a", "#eab308", "#111827", "#7c3aed", "#ea580c"];
const MOVE_KEYS = new Set(["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "ShiftLeft", "ShiftRight", "ControlLeft"]);
const DOUBLE_TAP_MS = 300;
const WALKER_COUNT = 40;
const CAMERA_BACK = 2.3;
const CAMERA_UP = 2.05;
const SHOULDER = 0.5;
const CAR_HALF_LENGTH = 22;
const CAR_HALF_WIDTH = 10;
const PLAYER_SIZE = 9;
const JUMP_SPEED = 4.6;
const PERSON_RADIUS = 3;
const SIDE_MIN = 2;
const SIDE_MAX = 7.5;
const GRAVITY = 13;
const SIDE_YAW: Record<Place["side"], number> = {
  south: Math.PI / 2,
  north: -Math.PI / 2,
  east: 0,
  west: Math.PI,
};

interface Walker {
  edge: number;
  forward: boolean;
  along: number;
  waiting: number;
  speed: number;
  pace: number;
  step: number;
  side: number;
  sideGoal: number;
  pause: number;
  pauseGait: Gait;
  decide: number;
  waved: number;
  x: number;
  y: number;
  placed: boolean;
  person: Person;
  rig?: Rig;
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

function promptLabel(prompt: NonNullable<Prompt>): {
  verb: string;
  target: string;
} {
  if (prompt.kind === "enter") return { verb: "Entrar", target: prompt.place.name };
  if (prompt.kind === "talk")
    return {
      verb: "Falar com",
      target: PERSON_TITLE[prompt.place.id] ?? "atendente",
    };
  return { verb: "Sair para", target: "a rua" };
}

const PERSON_TITLE: Record<string, string> = {
  cafe: "a barista",
  pharmacy: "a farmacêutica",
  supermarket: "a caixa",
  airport: "a atendente",
  office: "o entrevistador",
};

export function CityWorld3D({ accent, onExit }: { accent: string; onExit: () => void }) {
  const container = useRef<HTMLDivElement | null>(null);
  const minimap = useRef<HTMLCanvasElement | null>(null);
  const [ready, setReady] = useState(false);
  const attachContainer = useCallback((node: HTMLDivElement | null) => {
    container.current = node;
    setReady(node !== null);
  }, []);
  const player = useRef({
    x: START.x,
    y: START.y,
    yaw: -Math.PI / 2,
    pitch: 0,
    step: 0,
  });
  const room = useRef({ inside: null as Place | null, x: 0, z: 0 });
  const keys = useRef(new Set<string>());
  const stick = useRef<Point>({ x: 0, y: 0 });
  const busy = useRef(false);
  const character = useRef<{ mood: DialogueMood; talking: boolean }>({
    mood: "neutral",
    talking: false,
  });
  const waypointRef = useRef<Place | null>(null);
  const promptRef = useRef<Prompt>(null);
  const actRef = useRef<() => void>(() => {});
  const [prompt, setPrompt] = useState<Prompt>(null);
  const [inside, setInside] = useState<Place | null>(null);
  const [playing, setPlaying] = useState<Place | null>(null);
  const [waypoint, setWaypoint] = useState<Place | null>(null);
  const [listOpen, setListOpen] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const confirmRef = useRef(false);
  const windowed = useRef(false);
  const [fullscreen, setFullscreen] = useState(true);
  const [locked, setLocked] = useState(false);
  const [stickView, setStickView] = useState<{
    base: Point;
    knob: Point;
  } | null>(null);
  const [distance, setDistance] = useState("");
  const touch = useSyncExternalStore(subscribeNothing, coarsePointer, () => false);
  const lookDrag = useRef<{ id: number; x: number; y: number } | null>(null);
  const sprint = useRef({ active: false, lastW: 0 });
  const jumpRequest = useRef(false);
  const exitRef = useRef(onExit);
  useEffect(() => {
    exitRef.current = onExit;
  }, [onExit]);
  const thirdPerson = useRef(true);
  const [view, setView] = useState<"third" | "first">("third");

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
      player.current = {
        ...player.current,
        x: spot.x,
        y: spot.y,
        yaw: SIDE_YAW[place.side],
        pitch: 0,
      };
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

  const openConfirm = useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    confirmRef.current = true;
    releaseInput();
    setListOpen(false);
    setConfirmExit(true);
  }, [releaseInput]);

  const closeConfirm = useCallback(() => {
    busy.current = false;
    confirmRef.current = false;
    setConfirmExit(false);
    const root = document.documentElement;
    if (!windowed.current && !document.fullscreenElement && root.requestFullscreen) root.requestFullscreen({ navigationUI: "hide" }).catch(() => {});
  }, []);

  const toggleFullscreen = useCallback(() => {
    const root = document.documentElement;
    if (document.fullscreenElement) {
      windowed.current = true;
      document.exitFullscreen().catch(() => {});
    } else {
      windowed.current = false;
      root.requestFullscreen?.({ navigationUI: "hide" }).catch(() => {});
    }
    busy.current = false;
    confirmRef.current = false;
    setConfirmExit(false);
  }, []);

  function travel(place: Place) {
    const spot = doorstep(place, 30);
    player.current = {
      ...player.current,
      x: spot.x,
      y: spot.y,
      yaw: SIDE_YAW[place.side] + Math.PI,
      pitch: 0,
    };
    if (waypointRef.current?.id === place.id) {
      waypointRef.current = null;
      setWaypoint(null);
    }
    setListOpen(false);
  }

  function chooseWaypoint(place: Place) {
    const next = waypointRef.current?.id === place.id ? null : place;
    waypointRef.current = next;
    setWaypoint(next);
    setListOpen(false);
  }

  useEffect(() => {
    function down(event: KeyboardEvent) {
      if (confirmRef.current) {
        if (event.code === "Escape") {
          event.preventDefault();
          closeConfirm();
        } else if (event.code === "Enter") {
          event.preventDefault();
          exitRef.current();
        } else if (event.code === "KeyF") {
          event.preventDefault();
          toggleFullscreen();
        }
        return;
      }
      if (event.code === "Escape") {
        event.preventDefault();
        if (busy.current) leaveConversation();
        else openConfirm();
        return;
      }
      if (event.code === "KeyM" && !busy.current && !event.repeat) {
        const target = event.target as HTMLElement | null;
        if (!target || (target.tagName !== "INPUT" && target.tagName !== "TEXTAREA")) {
          if (document.pointerLockElement) document.exitPointerLock();
          setListOpen((open) => !open);
          return;
        }
      }
      if (busy.current) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (event.code === "KeyF" && !event.repeat) {
        event.preventDefault();
        toggleFullscreen();
        return;
      }
      if (event.code === "Space") {
        event.preventDefault();
        if (!event.repeat) jumpRequest.current = true;
        return;
      }
      if (event.code === "KeyV" && !event.repeat) {
        thirdPerson.current = !thirdPerson.current;
        setView(thirdPerson.current ? "third" : "first");
      }
      if (MOVE_KEYS.has(event.code)) {
        if ((event.code === "KeyW" || event.code === "ArrowUp") && !event.repeat) {
          const now = performance.now();
          if (now - sprint.current.lastW < DOUBLE_TAP_MS) sprint.current.active = true;
          sprint.current.lastW = now;
        }
        keys.current.add(event.code);
        event.preventDefault();
        const canvas = container.current?.querySelector("canvas");
        if (canvas && !document.pointerLockElement && !coarsePointer()) {
          const request = canvas.requestPointerLock() as unknown as Promise<void> | undefined;
          request?.catch?.(() => {});
        }
      }
      if (event.code === "KeyE" || event.code === "Enter") {
        if (promptRef.current) {
          event.preventDefault();
          actRef.current();
        }
      }
    }
    function up(event: KeyboardEvent) {
      keys.current.delete(event.code);
      if (event.code === "KeyW" || event.code === "ArrowUp") sprint.current.active = false;
    }
    function blur() {
      keys.current.clear();
      sprint.current.active = false;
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
  }, [leaveConversation, openConfirm, closeConfirm, toggleFullscreen]);

  useEffect(() => {
    const root = document.documentElement;
    const keyboard = (
      navigator as Navigator & {
        keyboard?: {
          lock?: (keys: string[]) => Promise<void>;
          unlock?: () => void;
        };
      }
    ).keyboard;
    let entered = false;
    function change() {
      setFullscreen(Boolean(document.fullscreenElement));
      if (document.fullscreenElement) {
        entered = true;
        keyboard?.lock?.(["Escape"]).catch(() => {});
        return;
      }
      if (!entered) return;
      entered = false;
      if (windowed.current) return;
      if (confirmRef.current) return;
      if (busy.current) leaveConversation();
      else openConfirm();
    }
    document.addEventListener("fullscreenchange", change);
    if (!document.fullscreenElement && root.requestFullscreen) root.requestFullscreen({ navigationUI: "hide" }).catch(() => {});
    return () => {
      document.removeEventListener("fullscreenchange", change);
      keyboard?.unlock?.();
      entered = false;
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, [leaveConversation, openConfirm]);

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
    city.fog = new THREE.Fog("#9fc8ec", 70, 250);
    city.add(new THREE.HemisphereLight("#dbeafe", "#4d5d3a", 1.6));
    const sun = new THREE.DirectionalLight("#fff7e6", 1.8);
    sun.position.set(80, 140, 40);
    city.add(sun);
    const meshes = buildCity(city);

    const sidewalks = WALK_EDGES.flatMap((edge, index) => (edge.crossing ? [] : [index]));
    const walkers: Walker[] = Array.from({ length: WALKER_COUNT }, (_, index) => {
        const person = makePerson(pick(SHIRTS), pick(SKINS), pick(HAIRS));
        city.add(person.group);
        const edge = sidewalks[(index * 7) % sidewalks.length]!;
        return {
          edge,
          forward: Math.random() < 0.5,
          along: Math.random() * WALK_EDGES[edge]!.length,
          waiting: 0,
          speed: 0,
          pace: 8 + Math.random() * 8,
          step: Math.random() * 10,
          side: SIDE_MIN + Math.random() * (SIDE_MAX - SIDE_MIN),
          sideGoal: SIDE_MIN + Math.random() * (SIDE_MAX - SIDE_MIN),
          pause: 0,
          pauseGait: "idle" as Gait,
          decide: 2 + Math.random() * 10,
          waved: 0,
          x: 0,
          y: 0,
          placed: false,
          person,
        };
    });

    const cars: Car[] = LANES.flatMap((lane, index) => {
      const length = lane.to - lane.from;
      return Array.from({ length: 1 }, () => {
        const mesh = makeCar(pick(CAR_COLORS));
        city.add(mesh);
        return {
          lane: index,
          position: lane.from + Math.random() * length,
          speed: CAR_SPEED,
          mesh,
        };
      });
    });

    let disposed = false;
    const rigFor = async (url: string, height: number): Promise<Rig> => {
      if (!isSharedRig(url)) return makeRig(await loadCharacter(url), height);
      const [gltf, clips] = await Promise.all([loadCharacter(url), loadClipLibrary()]);
      return makeSharedRig(gltf, clips, height);
    };
    meshes.trees.forEach((group, index) => {
      loadModel(MODELS.parkTrees[index % MODELS.parkTrees.length]!)
        .then((model) => {
          if (!disposed) replaceWith(group, fitModel(model, { height: 5.5 + (index % 4) * 0.8 }, index * 1.7));
        })
        .catch(() => {});
    });
    cars.forEach((car, index) => {
      loadModel(CAR_MODELS[index % CAR_MODELS.length]!)
        .then((model) => {
          if (!disposed) replaceWith(car.mesh, fitModel(model, { length: 4.6 }, Math.PI / 2));
        })
        .catch(() => {});
    });

    rigFor(MODELS.player, 1.78)
      .then((rig) => {
        if (disposed) return;
        avatarRig = rig;
        rig.actions.walk.timeScale = WALK_SPEED / rig.pace;
        rig.actions.run.timeScale = RUN_SPEED / rig.runPace;
        replaceWith(avatar.group, rig.holder);
      })
      .catch(() => {});
    walkers.forEach((walker, index) => {
      rigFor(MODELS.people[index % MODELS.people.length]!, 1.62 + Math.random() * 0.2)
        .then((rig) => {
          if (disposed) return;
          rig.mixer.setTime(Math.random() * 2);
          walker.rig = rig;
          replaceWith(walker.person.group, rig.holder);
        })
        .catch(() => {});
    });

    const interiors = new Map<string, Interior>();
    const staff = new Map<
      string,
      {
        rig: Rig;
        face: Face | null;
        canvas: HTMLCanvasElement;
        texture: THREE.CanvasTexture;
        sprite: THREE.Sprite;
      }
    >();
    function interiorFor(place: Place): Interior {
      let built = interiors.get(place.id);
      if (!built) {
        const room = buildInterior(place);
        built = room;
        interiors.set(place.id, room);
        const url = MODELS.staff[place.id];
        if (url)
          rigFor(url, 1.72)
            .then((rig) => {
              if (disposed) return;
              const face = addMouth(rig);
              replaceWith(room.npc.group, rig.holder);
              const canvas = document.createElement("canvas");
              canvas.width = 128;
              canvas.height = 128;
              const texture = new THREE.CanvasTexture(canvas);
              texture.colorSpace = THREE.SRGBColorSpace;
              const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthTest: false }));
              sprite.scale.set(0.55, 0.55, 1);
              sprite.position.y = 2.25;
              room.npc.group.add(sprite);
              staff.set(place.id, { rig, face, canvas, texture, sprite });
              faceKey = "";
            })
            .catch(() => {});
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
    let mouthLevel = 0;
    const target = new THREE.Vector3();
    const avatar = makePerson(accent, "#e0b088", "#1c1917", "#1e293b");
    let stride = 0;
    let sprinting = false;
    let avatarRig: Rig | null = null;
    let cameraDistance = CAMERA_BACK;
    let cameraScene: THREE.Scene | null = null;
    let avatarScene: THREE.Scene | null = null;
    let moveHeading: number | null = null;
    let facing = player.current.yaw;
    let jumpY = 0;
    let jumpV = 0;
    let stuck = 0;

    function hitsCar(x: number, y: number): boolean {
      return cars.some((car) => {
        const lane = LANES[car.lane]!;
        const spot = lanePoint(lane, car.position);
        const along = lane.axis === "x" ? Math.abs(x - spot.x) : Math.abs(y - spot.y);
        const across = lane.axis === "x" ? Math.abs(y - spot.y) : Math.abs(x - spot.x);
        return along < CAR_HALF_LENGTH + PLAYER_SIZE && across < CAR_HALF_WIDTH + PLAYER_SIZE;
      });
    }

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
      const running =
        (sprint.current.active && forward > 0) ||
        k.has("ShiftLeft") ||
        k.has("ShiftRight") ||
        k.has("ControlLeft") ||
        Math.hypot(stick.current.x, stick.current.y) > 0.92;
      return { forward, strafe, running };
    }

    function setPromptFrom(next: Prompt) {
      const key = next ? `${next.kind}:${next.place.id}` : "";
      if (key === lastPrompt) return;
      lastPrompt = key;
      promptRef.current = next;
      setPrompt(next);
    }

    function hitsPeople(x: number, y: number): boolean {
      return walkers.some((walker) => walker.placed && Math.hypot(walker.x - x, walker.y - y) < PERSON_RADIUS * 2);
    }

    function endpoints(walker: Walker): { from: Point; to: Point; edge: WalkEdge } {
      const edge = WALK_EDGES[walker.edge]!;
      const a = WALK_NODES[edge.a]!;
      const b = WALK_NODES[edge.b]!;
      return walker.forward ? { from: a, to: b, edge } : { from: b, to: a, edge };
    }

    function chooseNext(walker: Walker) {
      const { edge } = endpoints(walker);
      const node = walker.forward ? edge.b : edge.a;
      const options = WALK_NODES[node]!.edges.filter((id) => id !== walker.edge);
      const weights = options.map((id) => (WALK_EDGES[id]!.crossing ? 0.7 : 1));
      let next = walker.edge;
      if (options.length > 0 && Math.random() > 0.04) {
        let roll = Math.random() * weights.reduce((sum, value) => sum + value, 0);
        next = options[options.length - 1]!;
        for (let i = 0; i < options.length; i++) {
          roll -= weights[i]!;
          if (roll <= 0) {
            next = options[i]!;
            break;
          }
        }
      }
      walker.edge = next;
      walker.forward = WALK_EDGES[next]!.a === node;
      walker.along = 0;
      walker.waiting = 0;
    }

    function updateWalkers(dt: number, me: Point) {
      const middle = (SIDE_MIN + SIDE_MAX) / 2;
      for (const walker of walkers) {
        let { from, to, edge } = endpoints(walker);
        let ux = (to.x - from.x) / edge.length;
        let uy = (to.y - from.y) / edge.length;
        walker.decide -= dt;
        walker.waved -= dt;
        if (walker.pause > 0) walker.pause -= dt;
        else if (walker.decide <= 0 && !edge.crossing) {
          walker.decide = 6 + Math.random() * 14;
          const roll = Math.random();
          if (roll < 0.2) {
            walker.pause = 2 + Math.random() * 4;
            walker.pauseGait = Math.random() < 0.5 ? "interact" : "idle";
          } else if (roll < 0.28) {
            walker.forward = !walker.forward;
            walker.along = edge.length - walker.along;
            ({ from, to, edge } = endpoints(walker));
            ux = -ux;
            uy = -uy;
          } else {
            walker.sideGoal = SIDE_MIN + Math.random() * (SIDE_MAX - SIDE_MIN);
            walker.pace = 8 + Math.random() * 8;
          }
        }
        let goal = walker.pause > 0 ? 0 : walker.pace;
        let dodge: number | null = null;
        const rightX = -uy;
        const rightY = ux;
        const keepRight = edge.inward ? (rightX * edge.inward.x + rightY * edge.inward.y > 0 ? SIDE_MAX : SIDE_MIN) : SIDE_MAX;
        const keepLeft = keepRight === SIDE_MAX ? SIDE_MIN : SIDE_MAX;
        for (const other of walkers) {
          if (other === walker || !other.placed) continue;
          const rx = other.x - walker.x;
          const ry = other.y - walker.y;
          if (Math.abs(rx) > 28 || Math.abs(ry) > 28) continue;
          const ahead = rx * ux + ry * uy;
          const lateral = rx * rightX + ry * rightY;
          if (ahead <= 0 || ahead > 26 || Math.abs(lateral) > PERSON_RADIUS * 2.6) continue;
          const theirs = endpoints(other);
          const otherUx = (theirs.to.x - theirs.from.x) / theirs.edge.length;
          const otherUy = (theirs.to.y - theirs.from.y) / theirs.edge.length;
          const facing = otherUx * ux + otherUy * uy;
          if (facing < -0.3) dodge = keepRight;
          else if (other.speed < 1.5) dodge = lateral > 0 ? keepLeft : keepRight;
          else if (ahead < 14) goal = Math.min(goal, other.speed * 0.9);
        }
        const mx = me.x - walker.x;
        const my = me.y - walker.y;
        const meDistance = Math.hypot(mx, my);
        if (walker.placed && meDistance < 30) {
          const ahead = mx * ux + my * uy;
          const lateral = mx * rightX + my * rightY;
          if (ahead > 0) {
            dodge = lateral > 0 ? keepLeft : keepRight;
            if (meDistance < PERSON_RADIUS * 2 + PLAYER_SIZE * 0.6 && Math.abs(lateral) < PERSON_RADIUS * 2) goal = 0;
          }
          if (meDistance < 22 && walker.waved <= 0 && walker.pause <= 0 && !edge.crossing && Math.random() < dt * 0.2) {
            walker.pause = 2.2;
            walker.pauseGait = "wave";
            walker.waved = 40;
          }
        }
        if (walker.along >= edge.length - 0.01) {
          walker.along = edge.length;
          const node = walker.forward ? edge.b : edge.a;
          const next = WALK_NODES[node]!.edges;
          if (walker.waiting === 0) chooseNext(walker);
          const upcoming = WALK_EDGES[walker.edge]!;
          if (!canCross(upcoming, time)) {
            walker.forward = upcoming.a !== node ? false : true;
            walker.along = 0;
            walker.waiting += dt;
            goal = 0;
            if (walker.waiting > 18 && next.length > 1) chooseNext(walker);
          } else walker.waiting = 0;
          ({ from, to, edge } = endpoints(walker));
          ux = (to.x - from.x) / edge.length;
          uy = (to.y - from.y) / edge.length;
        }
        if (walker.waiting > 0) goal = canCross(edge, time) ? walker.pace : 0;
        if (walker.waiting > 0 && goal > 0) walker.waiting = 0;
        const sideTarget = dodge ?? walker.sideGoal;
        walker.side += (sideTarget - walker.side) * Math.min(1, dt * 2.5);
        walker.speed += (goal - walker.speed) * Math.min(1, dt * 4);
        if (edge.crossing && walker.along > 0 && walker.speed < walker.pace * 0.8) walker.speed = walker.pace;
        walker.along = Math.min(edge.length, walker.along + walker.speed * dt);
        walker.step += dt * walker.speed * 0.6;
        const moving = walker.speed > 1.5;
        if (walker.rig) {
          setGait(walker.rig, moving ? "walk" : walker.pause > 0 ? walker.pauseGait : "idle");
          walker.rig.actions.walk.timeScale = Math.max(0.4, walker.speed / walker.rig.pace);
          walker.rig.mixer.update(dt);
        }
        let x = from.x + ux * walker.along;
        let y = from.y + uy * walker.along;
        if (edge.inward) {
          x += edge.inward.x * walker.side;
          y += edge.inward.y * walker.side;
        } else {
          x += rightX * (walker.side - middle) * 0.8;
          y += rightY * (walker.side - middle) * 0.8;
        }
        const group = walker.person.group;
        if (!walker.placed) {
          walker.placed = true;
          walker.x = x;
          walker.y = y;
        } else {
          const blend = Math.min(1, dt * 8);
          walker.x += (x - walker.x) * blend;
          walker.y += (y - walker.y) * blend;
        }
        group.position.set(walker.x * S, 0.06, walker.y * S);
        let heading = Math.atan2(uy, ux);
        if (walker.pause > 0 && walker.pauseGait === "wave") heading = Math.atan2(me.y - walker.y, me.x - walker.x);
        else if (walker.pause > 0 && walker.pauseGait === "interact" && edge.inward) heading = Math.atan2(edge.inward.y, edge.inward.x);
        const want = Math.PI / 2 - heading;
        const turn = Math.atan2(Math.sin(want - group.rotation.y), Math.cos(want - group.rotation.y));
        group.rotation.y += turn * Math.min(1, dt * 6);
        animatePerson(walker.person, walker.step, moving ? 1 : 0);
      }
      for (let i = 0; i < walkers.length; i++) {
        const a = walkers[i]!;
        for (let j = i + 1; j < walkers.length; j++) {
          const b = walkers[j]!;
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          if (Math.abs(dx) > PERSON_RADIUS * 2 || Math.abs(dy) > PERSON_RADIUS * 2) continue;
          const d = Math.hypot(dx, dy);
          if (d >= PERSON_RADIUS * 2 || d === 0) continue;
          const push = ((PERSON_RADIUS * 2 - d) / d) * 0.5;
          a.x += dx * push;
          a.y += dy * push;
          b.x -= dx * push;
          b.y -= dy * push;
        }
      }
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
          moveHeading = Math.atan2(dy, dx);
          const next = move(me, dx, dy);
          const hits = (x: number, y: number) => hitsCar(x, y) || (stuck < 0.4 && hitsPeople(x, y));
          const beforeX = me.x;
          const beforeY = me.y;
          const wasInside = hits(me.x, me.y);
          if (wasInside || !hits(next.x, next.y)) {
            me.x = next.x;
            me.y = next.y;
          } else if (!hits(next.x, me.y)) me.x = next.x;
          else if (!hits(me.x, next.y)) me.y = next.y;
          stuck = Math.hypot(me.x - beforeX, me.y - beforeY) < speed * dt * 0.2 ? stuck + dt : 0;
          me.step += dt * (running ? 13 : 9);
          sprinting = running;
          stride = Math.min(1, stride + dt * 6);
        } else {
          moveHeading = null;
          stride = Math.max(0, stride - dt * 6);
        }
      } else moveHeading = null;

      updateWalkers(dt, me);

      for (const car of cars) {
        const lane = LANES[car.lane]!;
        let goal = CAR_SPEED;
        const along = (lane.axis === "x" ? me.x : me.y) - car.position;
        const across = Math.abs((lane.axis === "x" ? me.y : me.x) - lane.fixed);
        if (across < 24 && along * lane.direction > 0 && along * lane.direction < 90) goal = 0;
        const stop = stopAhead(car.lane, car.position, time);
        if (stop !== null) goal = Math.min(goal, Math.max(0, stop * 0.9));
        for (const walker of walkers) {
          if (!walker.placed) continue;
          const ahead = ((lane.axis === "x" ? walker.x : walker.y) - car.position) * lane.direction;
          const side = Math.abs((lane.axis === "x" ? walker.y : walker.x) - lane.fixed);
          if (side < 16 && ahead > 0 && ahead < CAR_HALF_LENGTH + 40) goal = 0;
        }
        for (const other of cars) {
          if (other === car || other.lane !== car.lane) continue;
          const gap = (other.position - car.position) * lane.direction;
          if (gap > 0 && gap < 110) goal = Math.min(goal, Math.max(0, (gap - 58) * 0.9));
        }
        car.speed += (goal - car.speed) * Math.min(1, dt * (goal < car.speed ? 5 : 1));
        if (stop !== null && stop < 0.5) car.speed = 0;
        car.position += car.speed * lane.direction * dt;
        if (lane.direction === 1 && car.position > lane.to + 40) car.position = lane.from - 40;
        if (lane.direction === -1 && car.position < lane.from - 40) car.position = lane.to + 40;
        const spot = lanePoint(lane, car.position);
        car.mesh.position.set(spot.x * S, 0, spot.y * S);
        car.mesh.rotation.y = lane.axis === "x" ? (lane.direction === 1 ? 0 : Math.PI) : lane.direction === 1 ? -Math.PI / 2 : Math.PI / 2;
      }

      for (const lamps of meshes.signals) {
        const light = signal(lamps.index, lamps.axis, time);
        if (lamps.shown === light) continue;
        lamps.shown = light;
        lamps.red.color.set(light === "red" ? "#ef4444" : "#3f3f46");
        lamps.yellow.color.set(light === "yellow" ? "#fbbf24" : "#3f3f46");
        lamps.green.color.set(light === "green" ? "#22c55e" : "#3f3f46");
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

      placeCamera(city, me.x * S, me.y * S, me.yaw, me.pitch, me.step, dt, (wx, wz) => blocked({ x: wx / S, y: wz / S }, 3));
    }

    function placeCamera(
      scene: THREE.Scene,
      x: number,
      z: number,
      yaw: number,
      pitch: number,
      step: number,
      dt: number,
      solid: (wx: number, wz: number) => boolean,
    ) {
      if (avatar.group.parent !== scene) scene.add(avatar.group);
      if (avatarScene !== scene) {
        avatarScene = scene;
        facing = yaw;
        jumpY = 0;
        jumpV = 0;
      }
      if (jumpRequest.current) {
        jumpRequest.current = false;
        if (jumpY === 0 && !busy.current) jumpV = JUMP_SPEED;
      }
      if (jumpY > 0 || jumpV > 0) {
        jumpV -= GRAVITY * dt;
        jumpY += jumpV * dt;
        if (jumpY <= 0) {
          jumpY = 0;
          jumpV = 0;
        }
      }
      if (moveHeading !== null) {
        const turn = Math.atan2(Math.sin(moveHeading - facing), Math.cos(moveHeading - facing));
        facing += turn * Math.min(1, dt * 12);
      }
      avatar.group.visible = thirdPerson.current;
      avatar.group.position.set(x, (scene === city ? 0.06 : 0) + jumpY, z);
      avatar.group.rotation.y = Math.PI / 2 - facing;
      animatePerson(avatar, step, stride);
      if (avatarRig) {
        setGait(avatarRig, stride > 0.3 ? (sprinting ? "run" : "walk") : "idle");
        avatarRig.mixer.update(dt);
      }
      const cos = Math.cos(yaw);
      const sin = Math.sin(yaw);
      if (!thirdPerson.current) {
        const bob = Math.sin(step) * 0.04 * stride;
        camera.position.set(x, EYE_HEIGHT + bob + jumpY, z);
        target.set(x + cos * Math.cos(pitch), camera.position.y + Math.sin(pitch), z + sin * Math.cos(pitch));
        camera.lookAt(target);
        return;
      }
      const rightX = -sin * SHOULDER;
      const rightZ = cos * SHOULDER;
      let allowed = 0.5;
      while (allowed < CAMERA_BACK && !solid(x - cos * (allowed + 0.1) + rightX, z - sin * (allowed + 0.1) + rightZ)) allowed += 0.1;
      if (cameraScene !== scene) {
        cameraScene = scene;
        cameraDistance = allowed;
      } else if (allowed < cameraDistance) cameraDistance += (allowed - cameraDistance) * Math.min(1, dt * 18);
      else cameraDistance += (allowed - cameraDistance) * Math.min(1, dt * 4);
      const back = cameraDistance * Math.cos(pitch * 0.6);
      camera.position.set(x - cos * back + rightX, Math.max(0.5, CAMERA_UP - Math.sin(pitch) * 1.3) + jumpY * 0.7, z - sin * back + rightZ);
      target.set(x + cos * 6 + rightX, 1.65 + Math.sin(pitch) * 6 + jumpY * 0.7, z + sin * 6 + rightZ);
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
          moveHeading = Math.atan2(dz, dx);
          if (!roomBlocked(interior, spot.x + dx, spot.z)) spot.x += dx;
          if (!roomBlocked(interior, spot.x, spot.z + dz)) spot.z += dz;
          me.step += dt * (running ? 11 : 8);
          sprinting = running;
          stride = Math.min(1, stride + dt * 6);
        } else {
          moveHeading = null;
          stride = Math.max(0, stride - dt * 6);
        }
        const nearTalk = Math.hypot(spot.x - interior.talkSpot.x, spot.z - interior.talkSpot.y) < 2.2;
        const nearDoor = Math.hypot(spot.x - interior.doorSpot.x, spot.z - interior.doorSpot.y) < 1.3;
        setPromptFrom(nearTalk ? { kind: "talk", place } : nearDoor ? { kind: "exit", place } : null);
      } else {
        setPromptFrom(null);
        moveHeading = me.yaw;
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
      const member = staff.get(place.id);
      if (member) {
        member.rig.mixer.update(dt);
        if (member.face) {
          const heard = Math.max(naturalVoiceLevel(), liveVoiceLevel());
          const level = !talking ? 0 : heard >= 0 ? heard : 0.25 + Math.abs(Math.sin(time * 11) * Math.sin(time * 4.3)) * 0.75;
          mouthLevel += (level - mouthLevel) * Math.min(1, dt * 18);
          animateFace(member.face, mouthLevel, time);
        }
        const frame = Math.floor(time * 3);
        const key = `${place.id}:${mood}:${talking}:${talking && mood === "neutral" ? frame : 0}`;
        if (key !== faceKey) {
          faceKey = key;
          drawBubble(member.canvas.getContext("2d")!, mood, talking, frame);
          member.texture.needsUpdate = true;
        }
      } else {
        const key = `${place.id}:${mood}:${mouthOpen}`;
        if (key !== faceKey) {
          faceKey = key;
          drawFace(interior.face.canvas.getContext("2d")!, mood, mouthOpen, interior.face.skin);
          interior.face.texture.needsUpdate = true;
        }
      }
      interior.npc.head.position.y = 1.8 + Math.sin(time * 2) * 0.01;
      interior.npc.group.rotation.y = Math.sin(time * 0.7) * 0.08;

      if (busy.current) stride = Math.max(0, stride - dt * 6);
      placeCamera(interior.scene, spot.x, spot.z, me.yaw, me.pitch, me.step, dt, (wx, wz) => roomBlocked(interior, wx, wz, 0.2));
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
      ctx.fillStyle = "#fde68a";
      for (const walker of walkers) {
        ctx.fillRect(walker.x * scale - 1, walker.y * scale - 1, 2, 2);
      }
      ctx.fillStyle = "#f87171";
      for (const car of cars) {
        const spot = lanePoint(LANES[car.lane]!, car.position);
        ctx.fillRect(spot.x * scale - 2, spot.y * scale - 2, 4, 4);
      }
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
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer.dispose();
      canvas.remove();
    };
  }, [ready, accent]);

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
    setStickView({
      base: stickView.base,
      knob: {
        x: stickView.base.x + clamped.x,
        y: stickView.base.y + clamped.y,
      },
    });
  }

  function stickEnd() {
    stick.current = { x: 0, y: 0 };
    setStickView(null);
  }

  function lookStart(event: ReactPointerEvent<HTMLDivElement>) {
    if (busy.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    lookDrag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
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
    <GameShell title="Cidade · Metanoia" status={status} background="#9fc8ec" accent={accent} onExit={onExit} blockEscape bare>
      <div ref={attachContainer} className="absolute inset-0 overflow-hidden touch-none select-none">
        {!playing && (
          <>
            {view === "first" && (
              <span className="pointer-events-none absolute left-1/2 top-1/2 w-1.5 h-1.5 -ml-[3px] -mt-[3px] rounded-full bg-white/80 shadow" />
            )}

            <div className="pointer-events-none absolute top-3 left-4 flex flex-col items-start gap-2" style={SANS}>
              <p className="flex items-center gap-2 rounded-full bg-black/55 px-3 py-1.5">
                <span className="text-emerald-400 text-lg leading-none">◈</span>
                <span className="text-xs font-semibold tracking-[0.2em] uppercase text-stone-100">Metanoia Lab</span>
                <span className="text-xs text-stone-300 border-l border-white/20 pl-2 ml-1">{status}</span>
                <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-amber-300">
                  Em desenvolvimento
                </span>
              </p>
              {!touch && (
                <p className="text-xs text-white/90 bg-black/45 rounded-full px-3 py-1.5">
                  {locked ? "Mouse gira" : "Clique na tela para girar com o mouse"} · W anda (dois toques e segura corre) · Espaço pula · E interage · V câmera
                  · M destinos · F tela cheia · Esc menu
                </p>
              )}
            </div>

            <canvas
              ref={minimap}
              width={220}
              height={Math.round((220 * WORLD_H) / WORLD_W)}
              className="pointer-events-none absolute rounded-xl border border-white/30 bg-black/60"
              style={touch ? { top: 56, left: 12, width: 132 } : { bottom: 14, left: 14, width: 200 }}
              aria-hidden="true"
            />

            <div className="absolute top-3 right-3 flex flex-col items-end gap-2" style={SANS}>
              <div className="flex items-center gap-2">
                {!inside && (
                  <button
                    type="button"
                    onClick={() => setListOpen(!listOpen)}
                    aria-expanded={listOpen}
                    className="flex items-center gap-2 rounded-full bg-black/60 border border-stone-600 px-4 py-2 text-sm text-stone-100 hover:border-stone-400 cursor-pointer"
                  >
                    <MapPin size={15} style={{ color: "#c084fc" }} />
                    {waypoint ? `${waypoint.name} · ${distance}` : "Destinations"}
                    {!touch && <kbd className="ml-1 rounded bg-white/15 px-1.5 text-[0.65rem]">M</kbd>}
                  </button>
                )}
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label={fullscreen ? "Sair da tela cheia" : "Entrar em tela cheia"}
                  title={fullscreen ? "Sair da tela cheia (F)" : "Tela cheia (F)"}
                  className="h-9 flex items-center gap-2 rounded-full bg-black/60 border border-stone-600 px-3 text-sm text-stone-100 hover:border-stone-400 cursor-pointer"
                >
                  {fullscreen ? <Minimize size={15} /> : <Maximize size={15} />}
                  {!fullscreen && <span>Tela cheia</span>}
                  {!touch && <kbd className="rounded bg-white/15 px-1.5 text-[0.65rem]">F</kbd>}
                </button>
                <button
                  type="button"
                  onClick={openConfirm}
                  aria-label="Sair da cidade"
                  className="w-9 h-9 rounded-full bg-black/60 border border-stone-600 text-stone-100 hover:border-stone-400 cursor-pointer"
                >
                  ✕
                </button>
              </div>
              {!inside && listOpen && (
                <ul className="w-64 rounded-2xl bg-stone-950/95 border border-stone-700 p-2 shadow-2xl">
                  {PLACES.map((place) => (
                    <li key={place.id} className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => travel(place)}
                        className="flex-1 flex items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-white/5 cursor-pointer"
                      >
                        <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: place.color }} />
                        <span className="flex flex-col">
                          <span className="text-sm text-stone-200">{place.name}</span>
                          <span className="text-xs text-stone-500">Ir agora · {place.title}</span>
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => chooseWaypoint(place)}
                        aria-label={waypoint?.id === place.id ? `Desmarcar ${place.name}` : `Marcar ${place.name} no mapa`}
                        title={waypoint?.id === place.id ? "Desmarcar" : "Marcar no mapa e ir andando"}
                        className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-white/10 cursor-pointer"
                      >
                        {waypoint?.id === place.id ? <X size={15} className="text-stone-300" /> : <MapPin size={15} style={{ color: "#c084fc" }} />}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {prompt && (
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10" style={SANS}>
                <button
                  type="button"
                  onClick={act}
                  className="flex items-center gap-3 rounded-full bg-stone-950/90 border px-5 py-3 text-stone-100 shadow-2xl cursor-pointer hover:bg-stone-900"
                  style={{ borderColor: prompt.place.color }}
                >
                  {!touch && (
                    <kbd
                      className="rounded-md px-2 py-0.5 text-xs font-bold"
                      style={{
                        backgroundColor: prompt.place.color,
                        color: "#0c0a09",
                      }}
                    >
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
                        style={{
                          left: stickView.base.x,
                          top: stickView.base.y,
                        }}
                      />
                      <span
                        className="absolute w-12 h-12 -ml-6 -mt-6 rounded-full bg-white/70"
                        style={{
                          left: stickView.knob.x,
                          top: stickView.knob.y,
                        }}
                      />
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
                <button
                  type="button"
                  onPointerDown={(event) => {
                    event.stopPropagation();
                    jumpRequest.current = true;
                  }}
                  aria-label="Pular"
                  className="absolute right-6 bottom-16 z-10 w-16 h-16 rounded-full border-2 border-white/50 bg-white/15 text-xs font-semibold text-white"
                  style={SANS}
                >
                  Pular
                </button>
              </>
            )}
          </>
        )}

        {playing && (
          <EmbeddedStage.Provider value={bridge}>
            <SituationGame kind={playing.kind} title={playing.title} accent={playing.color} onExit={leaveConversation} />
          </EmbeddedStage.Provider>
        )}

        {confirmExit && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4" style={SANS}>
            <div
              role="alertdialog"
              aria-labelledby="city-exit-title"
              className="w-full max-w-md rounded-3xl border border-stone-700 bg-stone-900/95 p-6 shadow-2xl text-center space-y-4"
            >
              <p className="text-emerald-400 text-2xl">◈</p>
              <h2 id="city-exit-title" className="text-xl font-semibold text-white" style={SERIF}>
                Jogo pausado
              </h2>
              <p className="text-sm text-stone-400">Continue de onde parou, saia só da tela cheia ou volte para a página do tópico.</p>
              <p className="text-xs text-amber-300/90">A cidade ainda está em desenvolvimento: novidades e correções chegam aos poucos.</p>
              <button
                type="button"
                onClick={toggleFullscreen}
                className="w-full py-2.5 rounded-full border border-stone-700 text-sm text-stone-300 hover:border-stone-500 hover:text-white cursor-pointer"
              >
                {fullscreen ? "Sair da tela cheia e continuar jogando" : "Voltar para a tela cheia"} <span className="text-xs text-stone-500">(F)</span>
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  autoFocus
                  onClick={closeConfirm}
                  className="py-3 rounded-full border border-stone-600 text-stone-200 hover:border-stone-400 cursor-pointer"
                >
                  Continuar <span className="text-xs text-stone-500">(Esc)</span>
                </button>
                <button
                  type="button"
                  onClick={() => exitRef.current()}
                  className="py-3 rounded-full font-semibold cursor-pointer"
                  style={{ backgroundColor: accent, color: "#0c0a09" }}
                >
                  Sair da cidade <span className="text-xs opacity-70">(Enter)</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </GameShell>
  );
}
