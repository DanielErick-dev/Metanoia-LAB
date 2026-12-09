import * as THREE from "three";
import type { DialogueMood } from "@/lib/types/dialogue";
import { CHECKIN_FLIGHTS } from "@/lib/dialogues/airport-checkin";
import {
  AIRPORT_ZONE,
  BLOCKS,
  CITY_W,
  FILLERS,
  HIGHWAY,
  PARK,
  PARKING,
  PLACES,
  POND,
  Place,
  ROADS_X,
  ROADS_Y,
  ROAD_HALF,
  RUNWAY,
  Rect,
  SIDEWALK,
  WORLD_H,
  WORLD_W,
} from "./world";

export const S = 0.1;
export const EYE_HEIGHT = 1.65;

export function toWorld(x: number, y: number, height = 0): THREE.Vector3 {
  return new THREE.Vector3(x * S, height, y * S);
}

function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const materials = new Map<string, THREE.MeshLambertMaterial>();
function flat(color: string): THREE.MeshLambertMaterial {
  let material = materials.get(color);
  if (!material) {
    material = new THREE.MeshLambertMaterial({ color });
    materials.set(color, material);
  }
  return material;
}

function canvasTexture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function signTexture(text: string, background: string, foreground: string, width = 512, height = 128): THREE.CanvasTexture {
  return canvasTexture(width, height, (ctx) => {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = foreground;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    let size = height * 0.6;
    ctx.font = `bold ${size}px system-ui, sans-serif`;
    while (ctx.measureText(text).width > width * 0.9 && size > 10) {
      size -= 2;
      ctx.font = `bold ${size}px system-ui, sans-serif`;
    }
    ctx.fillText(text, width / 2, height / 2 + 2);
  });
}

function boardTexture(title: string, rows: string[], background: string, foreground: string): THREE.CanvasTexture {
  return canvasTexture(512, 320, (ctx) => {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, 512, 320);
    ctx.fillStyle = foreground;
    ctx.font = "bold 40px system-ui, sans-serif";
    ctx.fillText(title, 28, 58);
    ctx.font = "28px system-ui, sans-serif";
    rows.forEach((row, index) => ctx.fillText(row, 28, 112 + index * 46));
  });
}

let windowTexture: THREE.CanvasTexture | null = null;
function windows(): THREE.CanvasTexture {
  if (!windowTexture) {
    windowTexture = canvasTexture(128, 128, (ctx) => {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = "#5b6b7d";
      for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) ctx.fillRect(8 + col * 30, 10 + row * 30, 20, 18);
    });
    windowTexture.wrapS = THREE.RepeatWrapping;
    windowTexture.wrapT = THREE.RepeatWrapping;
  }
  return windowTexture;
}

function plane(rect: Rect, color: string, height: number): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(rect.w * S, rect.h * S), flat(color));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set((rect.x + rect.w / 2) * S, height, (rect.y + rect.h / 2) * S);
  return mesh;
}

function box(w: number, h: number, d: number, color: string | THREE.Material | THREE.Material[]): THREE.Mesh {
  const material = typeof color === "string" ? flat(color) : color;
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
}

function building(rect: Rect, height: number, color: string): THREE.Mesh {
  const w = rect.w * S;
  const d = rect.h * S;
  const side = (span: number) => {
    const texture = windows().clone();
    texture.needsUpdate = true;
    texture.repeat.set(Math.max(1, Math.round(span / 6)), Math.max(1, Math.round(height / 6)));
    return new THREE.MeshLambertMaterial({ color, map: texture });
  };
  const roof = flat("#4b5563");
  const mesh = box(w, height, d, [side(d), side(d), roof, roof, side(w), side(w)]);
  mesh.position.set((rect.x + rect.w / 2) * S, height / 2, (rect.y + rect.h / 2) * S);
  return mesh;
}

const FILLER_COLORS = ["#c9b79c", "#a8a29e", "#b45309", "#94a3b8", "#d6d3d1", "#9ca3af", "#e7d8c3", "#7c8a99"];

function tree(x: number, z: number, random: () => number): THREE.Group {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 2.2, 6), flat("#6b4423"));
  trunk.position.y = 1.1;
  const top = new THREE.Mesh(new THREE.SphereGeometry(1.4 + random() * 0.6, 8, 6), flat(random() < 0.5 ? "#3f8f46" : "#2f7a3b"));
  top.position.y = 3;
  group.add(trunk, top);
  group.position.set(x, 0, z);
  return group;
}

function placeFront(place: Place): { center: THREE.Vector3; rotation: number } {
  const b = place.building;
  if (place.side === "south") return { center: toWorld(place.door.x, b.y + b.h + 0.6), rotation: 0 };
  if (place.side === "north") return { center: toWorld(place.door.x, b.y - 0.6), rotation: Math.PI };
  if (place.side === "west") return { center: toWorld(b.x - 0.6, place.door.y), rotation: -Math.PI / 2 };
  return { center: toWorld(b.x + b.w + 0.6, place.door.y), rotation: Math.PI / 2 };
}

const PLACE_HEIGHT: Record<string, number> = { cafe: 7, pharmacy: 7, supermarket: 8, airport: 14 };

export interface CityMeshes {
  doors: Map<string, THREE.Mesh>;
  beacon: THREE.Mesh;
}

export function buildCity(scene: THREE.Scene): CityMeshes {
  const ground = plane({ x: -2000, y: -2000, w: WORLD_W + 4000, h: WORLD_H + 4000 }, "#6f8f5a", -0.02);
  scene.add(ground);
  scene.add(plane({ x: 0, y: 0, w: CITY_W, h: WORLD_H }, "#3a3d42", 0));
  scene.add(plane({ x: HIGHWAY.x, y: HIGHWAY.y, w: HIGHWAY.w, h: HIGHWAY.h }, "#3a3d42", 0));
  scene.add(plane(AIRPORT_ZONE, "#7d8a72", -0.01));
  scene.add(plane({ x: AIRPORT_ZONE.x + 60, y: 560, w: 380, h: 480 }, "#55595f", 0.005));
  scene.add(plane(RUNWAY, "#2b2d31", 0.01));

  const dash = new THREE.PlaneGeometry(0.5, 4);
  const dashMaterial = flat("#f5f5f4");
  const runwayDashes = new THREE.InstancedMesh(dash, dashMaterial, 40);
  const matrix = new THREE.Matrix4();
  for (let i = 0; i < 40; i++) {
    matrix.makeRotationX(-Math.PI / 2);
    matrix.setPosition((RUNWAY.x + RUNWAY.w / 2) * S, 0.02, (RUNWAY.y + 20 + i * 36) * S);
    runwayDashes.setMatrixAt(i, matrix);
  }
  scene.add(runwayDashes);

  const lineMaterial = flat("#facc15");
  for (const y of ROADS_Y) {
    const to = y === 800 ? HIGHWAY.x + HIGHWAY.w : CITY_W;
    scene.add(plane({ x: 0, y: y - 1, w: to, h: 2 }, "#facc15", 0.012));
  }
  for (const x of ROADS_X) scene.add(plane({ x: x - 1, y: 0, w: 2, h: WORLD_H }, "#facc15", 0.012));
  void lineMaterial;

  for (const block of BLOCKS) {
    scene.add(plane(block, "#a8a29e", 0.06));
    if (block === PARK) {
      scene.add(plane({ x: block.x + SIDEWALK, y: block.y + SIDEWALK, w: block.w - SIDEWALK * 2, h: block.h - SIDEWALK * 2 }, "#5f9a4e", 0.08));
    }
  }
  const pond = new THREE.Mesh(new THREE.CircleGeometry(1, 32), flat("#3b82c4"));
  pond.rotation.x = -Math.PI / 2;
  pond.scale.set(POND.rx * S, POND.ry * S, 1);
  pond.position.set(POND.cx * S, 0.1, POND.cy * S);
  scene.add(pond);
  scene.add(plane(PARKING, "#55595f", 0.08));

  const random = seeded(7);
  for (let i = 0; i < 26; i++) {
    const x = PARK.x + SIDEWALK + 30 + random() * (PARK.w - SIDEWALK * 2 - 60);
    const y = PARK.y + SIDEWALK + 30 + random() * (PARK.h - SIDEWALK * 2 - 60);
    if (Math.hypot((x - POND.cx) / (POND.rx + 40), (y - POND.cy) / (POND.ry + 40)) < 1) continue;
    scene.add(tree(x * S, y * S, random));
  }
  for (const x of ROADS_X) {
    for (let y = 120; y < WORLD_H; y += 260) {
      scene.add(tree((x - ROAD_HALF - 10) * S, y * S, random));
    }
  }

  FILLERS.forEach((rect, index) => {
    const local = seeded(index * 97 + 11);
    scene.add(building(rect, 10 + local() * 24, FILLER_COLORS[index % FILLER_COLORS.length]!));
  });

  const doors = new Map<string, THREE.Mesh>();
  for (const place of PLACES) {
    const height = PLACE_HEIGHT[place.id] ?? 8;
    scene.add(building(place.building, height, place.id === "airport" ? "#93c5fd" : "#e7e5e4"));
    const front = placeFront(place);
    const facade = new THREE.Group();
    facade.position.copy(front.center);
    facade.rotation.y = front.rotation;

    const door = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 2.8),
      new THREE.MeshLambertMaterial({ color: "#1f2937", emissive: new THREE.Color(place.color), emissiveIntensity: 0.25 }),
    );
    door.position.y = 1.4;
    facade.add(door);
    doors.set(place.id, door);

    const frame = box(3, 0.25, 0.3, place.color);
    frame.position.y = 2.9;
    facade.add(frame);

    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 2.2),
      new THREE.MeshBasicMaterial({ map: signTexture(place.sign, place.color, "#0c0a09") }),
    );
    sign.position.set(0, Math.min(height - 1.4, 5.2), 0.05);
    facade.add(sign);

    const awning = box(6, 0.2, 1.6, place.color);
    awning.position.set(0, 3.4, 0.8);
    facade.add(awning);
    scene.add(facade);
  }

  const plane3d = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 22, 12), flat("#f8fafc"));
  body.rotation.z = Math.PI / 2;
  const wings = box(4, 0.3, 24, "#cbd5e1");
  const tail = box(2.5, 4, 0.3, "#2563eb");
  tail.position.set(-10, 2.5, 0);
  plane3d.add(body, wings, tail);
  plane3d.position.set((RUNWAY.x - 90) * S, 2.2, 1150 * S);
  plane3d.rotation.y = Math.PI / 2;
  scene.add(plane3d);

  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.6, 0.6, 60, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: "#c084fc", transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }),
  );
  beacon.visible = false;
  scene.add(beacon);

  return { doors, beacon };
}

export interface Person {
  group: THREE.Group;
  legs: [THREE.Object3D, THREE.Object3D];
  arms: [THREE.Object3D, THREE.Object3D];
  head: THREE.Mesh;
}

function limb(width: number, length: number, color: string): THREE.Group {
  const pivot = new THREE.Group();
  const mesh = box(width, length, width, color);
  mesh.position.y = -length / 2;
  pivot.add(mesh);
  return pivot;
}

export function makePerson(shirt: string, skin: string, hair: string, pants = "#334155"): Person {
  const group = new THREE.Group();
  const legs: [THREE.Group, THREE.Group] = [limb(0.2, 0.85, pants), limb(0.2, 0.85, pants)];
  legs[0].position.set(-0.13, 0.88, 0);
  legs[1].position.set(0.13, 0.88, 0);
  const torso = box(0.55, 0.7, 0.3, shirt);
  torso.position.y = 1.23;
  const arms: [THREE.Group, THREE.Group] = [limb(0.15, 0.65, shirt), limb(0.15, 0.65, shirt)];
  arms[0].position.set(-0.36, 1.55, 0);
  arms[1].position.set(0.36, 1.55, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), flat(skin));
  head.position.y = 1.8;
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.215, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2.1), flat(hair));
  hairCap.position.y = 1.83;
  hairCap.rotation.x = -0.25;
  group.add(...legs, torso, ...arms, head, hairCap);
  return { group, legs, arms, head };
}

export function animatePerson(person: Person, step: number, amount: number) {
  const swing = Math.sin(step) * 0.6 * amount;
  person.legs[0].rotation.x = swing;
  person.legs[1].rotation.x = -swing;
  person.arms[0].rotation.x = -swing * 0.8;
  person.arms[1].rotation.x = swing * 0.8;
}

export function makeCar(color: string): THREE.Group {
  const group = new THREE.Group();
  const body = box(4.2, 0.8, 1.9, color);
  body.position.y = 0.75;
  const cabin = box(2.3, 0.7, 1.7, "#cbd5e1");
  cabin.position.set(-0.2, 1.5, 0);
  const roof = box(2.1, 0.08, 1.72, color);
  roof.position.set(-0.2, 1.88, 0);
  group.add(body, cabin, roof);
  const wheel = new THREE.CylinderGeometry(0.38, 0.38, 0.3, 12);
  for (const [x, z] of [
    [1.35, 0.95],
    [1.35, -0.95],
    [-1.35, 0.95],
    [-1.35, -0.95],
  ] as const) {
    const mesh = new THREE.Mesh(wheel, flat("#111827"));
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(x, 0.38, z);
    group.add(mesh);
  }
  const light = box(0.05, 0.2, 1.5, "#fef9c3");
  light.position.set(2.11, 0.85, 0);
  group.add(light);
  return group;
}

export function drawFace(ctx: CanvasRenderingContext2D, mood: DialogueMood, mouthOpen: boolean, skin: string) {
  ctx.fillStyle = skin;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = "#1c1917";
  ctx.strokeStyle = "#1c1917";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  const eyeY = mood === "thinking" ? 100 : 112;
  if (mood === "happy") {
    for (const x of [86, 170]) {
      ctx.beginPath();
      ctx.arc(x, eyeY + 8, 18, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    }
  } else {
    const radius = mood === "surprised" ? 17 : 12;
    for (const x of [86, 170]) {
      ctx.beginPath();
      ctx.arc(x, eyeY, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.lineWidth = 7;
  if (mood === "confused") {
    ctx.beginPath();
    ctx.moveTo(64, 78);
    ctx.lineTo(106, 88);
    ctx.moveTo(150, 84);
    ctx.lineTo(192, 72);
    ctx.stroke();
  } else if (mood === "surprised") {
    ctx.beginPath();
    ctx.moveTo(66, 72);
    ctx.lineTo(106, 68);
    ctx.moveTo(150, 68);
    ctx.lineTo(190, 72);
    ctx.stroke();
  }
  ctx.fillStyle = "#7f1d1d";
  if (mouthOpen) {
    ctx.beginPath();
    ctx.ellipse(128, 180, 26, mood === "surprised" ? 24 : 16, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (mood === "surprised") {
    ctx.beginPath();
    ctx.ellipse(128, 180, 14, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.lineWidth = 8;
    ctx.strokeStyle = "#7f1d1d";
    ctx.beginPath();
    if (mood === "happy") ctx.arc(128, 160, 40, Math.PI * 0.2, Math.PI * 0.8);
    else if (mood === "confused") {
      ctx.moveTo(98, 186);
      ctx.quadraticCurveTo(128, 172, 158, 190);
    } else ctx.arc(128, 150, 36, Math.PI * 0.3, Math.PI * 0.7);
    ctx.stroke();
  }
  if (mood === "happy") {
    ctx.fillStyle = "rgba(244,114,182,0.35)";
    for (const x of [62, 194]) {
      ctx.beginPath();
      ctx.arc(x, 150, 16, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export interface FaceRig {
  canvas: HTMLCanvasElement;
  texture: THREE.CanvasTexture;
  skin: string;
}

function attachFace(person: Person, skin: string): FaceRig {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  drawFace(canvas.getContext("2d")!, "neutral", false, skin);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.17, 24), new THREE.MeshBasicMaterial({ map: texture }));
  face.position.set(0, 1.79, 0.19);
  person.group.add(face);
  return { canvas, texture, skin };
}

export interface RoomSolid {
  x: number;
  z: number;
  w: number;
  d: number;
}

export interface Interior {
  scene: THREE.Scene;
  solids: RoomSolid[];
  halfW: number;
  halfD: number;
  npc: Person;
  face: FaceRig;
  npcHead: THREE.Vector3;
  talkSpot: THREE.Vector2;
  doorSpot: THREE.Vector2;
  start: THREE.Vector2;
}

interface InteriorStyle {
  floor: string;
  wall: string;
  npc: { shirt: string; skin: string; hair: string };
  board: { title: string; rows: string[] };
  shelves: boolean;
}

const STYLES: Record<string, InteriorStyle> = {
  cafe: {
    floor: "#8b5e3c",
    wall: "#efe3d0",
    npc: { shirt: "#047857", skin: "#f1c7a8", hair: "#3b2314" },
    board: { title: "MENU", rows: ["Latte · Cappuccino", "Americano · Mocha", "Blueberry muffin", "Whole · Oat · Almond"] },
    shelves: false,
  },
  pharmacy: {
    floor: "#e5e7eb",
    wall: "#f0fdfa",
    npc: { shirt: "#f8fafc", skin: "#c68863", hair: "#1c1917" },
    board: { title: "PHARMACY", rows: ["Pain relief", "Cold & Flu", "Allergy", "Prescriptions"] },
    shelves: true,
  },
  supermarket: {
    floor: "#d6d3d1",
    wall: "#fefce8",
    npc: { shirt: "#dc2626", skin: "#e0b088", hair: "#78350f" },
    board: { title: "CHECKOUT", rows: ["Aisle 1 · Produce", "Aisle 3 · Bakery", "Aisle 5 · Peanut butter", "Rewards members save"] },
    shelves: true,
  },
  airport: {
    floor: "#cbd5e1",
    wall: "#e2e8f0",
    npc: { shirt: "#1e3a8a", skin: "#8d5a3b", hair: "#1c1917" },
    board: {
      title: "DEPARTURES",
      rows: Object.values(CHECKIN_FLIGHTS).map((flight) => `${flight.flight}  ${flight.city}  ${flight.departs}`),
    },
    shelves: false,
  },
};

export function buildInterior(place: Place): Interior {
  const style = STYLES[place.id] ?? STYLES.cafe!;
  const halfW = place.id === "supermarket" ? 9 : 6;
  const halfD = place.id === "supermarket" ? 7 : 5;
  const height = place.id === "airport" ? 6 : 3.4;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(style.wall);
  scene.add(new THREE.HemisphereLight("#ffffff", "#8a8a8a", 2.2));
  const sun = new THREE.DirectionalLight("#ffffff", 1.2);
  sun.position.set(3, 8, 6);
  scene.add(sun);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(halfW * 2, halfD * 2), flat(style.floor));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const ceiling = floor.clone();
  ceiling.material = flat("#fafaf9");
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = height;
  scene.add(ceiling);
  const wallMaterial = new THREE.MeshLambertMaterial({ color: style.wall, side: THREE.DoubleSide });
  const walls: [number, number, number, number, number][] = [
    [0, -halfD, halfW * 2, 0, 0],
    [0, halfD, halfW * 2, 0, Math.PI],
    [-halfW, 0, halfD * 2, Math.PI / 2, 0],
    [halfW, 0, halfD * 2, -Math.PI / 2, 0],
  ];
  for (const [x, z, span, rotationY, flip] of walls) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(span, height), wallMaterial);
    wall.position.set(x, height / 2, z);
    wall.rotation.y = rotationY + flip;
    scene.add(wall);
  }

  const door = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 2.6),
    new THREE.MeshLambertMaterial({ color: "#94a3b8", emissive: new THREE.Color(place.color), emissiveIntensity: 0.35 }),
  );
  door.position.set(0, 1.3, halfD - 0.02);
  door.rotation.y = Math.PI;
  scene.add(door);
  const exit = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.4), new THREE.MeshBasicMaterial({ map: signTexture("EXIT", "#15803d", "#ffffff", 256, 72) }));
  exit.position.set(0, 2.9, halfD - 0.03);
  exit.rotation.y = Math.PI;
  scene.add(exit);

  const solids: RoomSolid[] = [];
  const counterZ = -halfD + 2.3;
  const counter = box(6.4, 1.05, 0.9, place.id === "airport" ? "#475569" : place.id === "cafe" ? "#6b4423" : "#9ca3af");
  counter.position.set(0, 0.525, counterZ);
  scene.add(counter);
  const top = box(6.6, 0.08, 1.05, "#f5f5f4");
  top.position.set(0, 1.09, counterZ);
  scene.add(top);
  solids.push({ x: -3.3, z: counterZ - 0.55, w: 6.6, d: 1.1 });
  solids.push({ x: -halfW, z: -halfD, w: halfW * 2, d: counterZ - 0.55 + halfD });

  const npc = makePerson(style.npc.shirt, style.npc.skin, style.npc.hair, "#1f2937");
  npc.group.position.set(0, 0, counterZ - 1);
  scene.add(npc.group);
  npc.arms[0].rotation.x = -0.5;
  npc.arms[1].rotation.x = -0.5;
  const face = attachFace(npc, style.npc.skin);

  const board = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 2.6),
    new THREE.MeshBasicMaterial({ map: boardTexture(style.board.title, style.board.rows, "#1c1917", "#fef3c7") }),
  );
  board.position.set(0, Math.min(height - 1.5, 2.6), -halfD + 0.03);
  scene.add(board);

  if (place.id === "cafe") {
    const machine = box(0.8, 0.6, 0.5, "#a8a29e");
    machine.position.set(-2, 1.43, counterZ);
    scene.add(machine);
    for (let i = 0; i < 3; i++) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.14, 10), flat("#fafaf9"));
      cup.position.set(1.4 + i * 0.25, 1.2, counterZ + 0.2);
      scene.add(cup);
    }
    for (const x of [-3.5, 3.5]) {
      const table = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.06, 16), flat("#78350f"));
      table.position.set(x, 0.75, 2);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.75, 8), flat("#292524"));
      leg.position.set(x, 0.375, 2);
      scene.add(table, leg);
      solids.push({ x: x - 0.65, z: 1.35, w: 1.3, d: 1.3 });
    }
  }

  if (style.shelves) {
    const colors = ["#ef4444", "#3b82f6", "#22c55e", "#eab308", "#a855f7", "#f97316"];
    for (const side of [-1, 1]) {
      const x = side * (halfW - 0.5);
      const shelf = box(0.8, 2.2, halfD * 1.2, "#e7e5e4");
      shelf.position.set(x, 1.1, 1);
      scene.add(shelf);
      solids.push({ x: x - 0.45, z: 1 - halfD * 0.6, w: 0.9, d: halfD * 1.2 });
      for (let row = 0; row < 3; row++) {
        for (let i = 0; i < 6; i++) {
          const item = box(0.3, 0.35, 0.5, colors[(row * 6 + i) % colors.length]!);
          item.position.set(x - side * 0.45, 0.5 + row * 0.7, 1 - halfD * 0.5 + i * (halfD / 5));
          scene.add(item);
        }
      }
    }
  }

  if (place.id === "supermarket") {
    const belt = box(2.4, 0.06, 0.6, "#111827");
    belt.position.set(-1.8, 1.14, counterZ + 0.1);
    scene.add(belt);
    for (const x of [-5.5, -2.6, 2.6, 5.5]) {
      const aisle = box(1, 1.8, 3.2, "#f5f5f4");
      aisle.position.set(x, 0.9, 3.6);
      scene.add(aisle);
      solids.push({ x: x - 0.55, z: 1.95, w: 1.1, d: 3.3 });
    }
  }

  if (place.id === "airport") {
    const scale = box(1, 0.25, 1, "#64748b");
    scale.position.set(3.9, 0.125, counterZ + 1.1);
    const suitcase = box(0.7, 0.9, 0.35, "#be123c");
    suitcase.position.set(3.9, 0.7, counterZ + 1.1);
    scene.add(scale, suitcase);
    solids.push({ x: 3.35, z: counterZ + 0.55, w: 1.1, d: 1.1 });
    for (const x of [-4, 4]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 8), flat("#94a3b8"));
      post.position.set(x, 0.5, 1);
      scene.add(post);
    }
  }

  return {
    scene,
    solids,
    halfW,
    halfD,
    npc,
    face,
    npcHead: new THREE.Vector3(0, 1.75, counterZ - 1),
    talkSpot: new THREE.Vector2(0, counterZ + 1.4),
    doorSpot: new THREE.Vector2(0, halfD - 0.8),
    start: new THREE.Vector2(0, halfD - 2.4),
  };
}

export function roomBlocked(room: Interior, x: number, z: number, radius = 0.35): boolean {
  if (x < -room.halfW + radius || x > room.halfW - radius || z < -room.halfD + radius || z > room.halfD - radius) return true;
  return room.solids.some((solid) => x + radius > solid.x && x - radius < solid.x + solid.w && z + radius > solid.z && z - radius < solid.z + solid.d);
}
