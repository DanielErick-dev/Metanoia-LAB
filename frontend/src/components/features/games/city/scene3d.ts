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
  RUNWAY,
  Rect,
  SIDEWALK,
  TREES,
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

type FacadeStyle = "brick" | "office" | "classic" | "modern";

interface Palette {
  wall: string;
  trim: string;
  style: FacadeStyle;
}

const PALETTES: Palette[] = [
  { wall: "#9a4a36", trim: "#e7d8c3", style: "brick" },
  { wall: "#d9c7a7", trim: "#7c5a3c", style: "classic" },
  { wall: "#5b6b7d", trim: "#cbd5e1", style: "office" },
  { wall: "#e8e1d4", trim: "#3f4b5a", style: "modern" },
  { wall: "#7a3b2e", trim: "#f1e4cc", style: "brick" },
  { wall: "#c7d2d8", trim: "#334155", style: "office" },
  { wall: "#efd9b4", trim: "#8a5a2b", style: "classic" },
  { wall: "#3f4b5a", trim: "#94a3b8", style: "modern" },
];

const facadeCache = new Map<string, THREE.CanvasTexture>();

function facadeTexture(palette: Palette, lit: number): THREE.CanvasTexture {
  const key = `${palette.wall}-${palette.style}-${lit}`;
  const cached = facadeCache.get(key);
  if (cached) return cached;
  const random = seeded(lit * 31 + palette.wall.length * 7);
  const texture = canvasTexture(256, 256, (ctx) => {
    ctx.fillStyle = palette.wall;
    ctx.fillRect(0, 0, 256, 256);
    if (palette.style === "brick") {
      ctx.strokeStyle = "rgba(0,0,0,0.12)";
      ctx.lineWidth = 1;
      for (let y = 0; y < 256; y += 8) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(256, y);
        ctx.stroke();
        for (let x = (y / 8) % 2 ? 0 : 8; x < 256; x += 16) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + 8);
          ctx.stroke();
        }
      }
    }
    const glass = (x: number, y: number, w: number, h: number) => {
      const on = random() < 0.18;
      const gradient = ctx.createLinearGradient(x, y, x + w, y + h);
      if (on) {
        gradient.addColorStop(0, "#fde68a");
        gradient.addColorStop(1, "#f59e0b");
      } else {
        gradient.addColorStop(0, "#a5c8e4");
        gradient.addColorStop(0.45, "#4b6a88");
        gradient.addColorStop(1, "#24364a");
      }
      ctx.fillStyle = gradient;
      ctx.fillRect(x, y, w, h);
      if (!on && random() < 0.5) {
        ctx.fillStyle = "rgba(240,235,225,0.75)";
        ctx.fillRect(x, y, w, h * (0.2 + random() * 0.4));
      }
    };
    if (palette.style === "office") {
      for (let floor = 0; floor < 2; floor++) {
        const y = floor * 128;
        ctx.fillStyle = palette.trim;
        ctx.fillRect(0, y + 104, 256, 24);
        for (let col = 0; col < 4; col++) glass(col * 64 + 3, y + 8, 58, 94);
      }
    } else if (palette.style === "modern") {
      for (let col = 0; col < 4; col++) {
        ctx.fillStyle = "rgba(0,0,0,0.25)";
        ctx.fillRect(col * 64 + 18, 0, 30, 256);
        for (let floor = 0; floor < 2; floor++) glass(col * 64 + 20, floor * 128 + 4, 26, 120);
      }
    } else {
      for (let floor = 0; floor < 2; floor++) {
        for (let col = 0; col < 2; col++) {
          const x = col * 128 + 30;
          const y = floor * 128 + 22;
          ctx.fillStyle = palette.trim;
          ctx.fillRect(x - 6, y - 6, 80, 96);
          glass(x, y, 68, 82);
          ctx.fillStyle = palette.trim;
          ctx.fillRect(x + 31, y, 6, 82);
          ctx.fillRect(x - 10, y + 84, 88, 10);
          if (palette.style === "classic") ctx.fillRect(x - 10, y - 16, 88, 8);
        }
      }
    }
  });
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  facadeCache.set(key, texture);
  return texture;
}

let shopTexture: THREE.CanvasTexture | null = null;
function storefront(): THREE.CanvasTexture {
  if (!shopTexture) {
    shopTexture = canvasTexture(256, 128, (ctx) => {
      ctx.fillStyle = "#1f2328";
      ctx.fillRect(0, 0, 256, 128);
      for (let col = 0; col < 2; col++) {
        const gradient = ctx.createLinearGradient(col * 128, 20, col * 128 + 120, 120);
        gradient.addColorStop(0, "#c9dceb");
        gradient.addColorStop(0.5, "#6f8aa3");
        gradient.addColorStop(1, "#3b4d60");
        ctx.fillStyle = gradient;
        ctx.fillRect(col * 128 + 8, 22, 112, 96);
        ctx.fillStyle = "rgba(255,244,214,0.35)";
        ctx.fillRect(col * 128 + 8, 70, 112, 48);
      }
      ctx.fillStyle = "#3a3f46";
      ctx.fillRect(0, 0, 256, 16);
    });
    shopTexture.wrapS = THREE.RepeatWrapping;
  }
  return shopTexture;
}

function stripes(color: string): THREE.CanvasTexture {
  return canvasTexture(128, 32, (ctx) => {
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 ? "#f8fafc" : color;
      ctx.fillRect(i * 16, 0, 16, 32);
    }
  });
}

const GROUND_FLOOR = 4;

function building(rect: Rect, height: number, palette: Palette, random: () => number, shops: boolean): THREE.Group {
  const group = new THREE.Group();
  const w = rect.w * S;
  const d = rect.h * S;
  group.position.set((rect.x + rect.w / 2) * S, 0, (rect.y + rect.h / 2) * S);
  const upper = height - GROUND_FLOOR;
  const lit = Math.floor(random() * 4);
  const face = (span: number) => {
    const texture = facadeTexture(palette, lit).clone();
    texture.needsUpdate = true;
    texture.repeat.set(Math.max(1, Math.round(span / 7)), Math.max(1, Math.round(upper / 7)));
    return new THREE.MeshLambertMaterial({ map: texture });
  };
  const roof = flat("#545b63");
  const body = box(w, upper, d, [face(d), face(d), roof, roof, face(w), face(w)]);
  body.position.y = GROUND_FLOOR + upper / 2;
  group.add(body);

  const groundSide = (span: number) => {
    if (!shops) return flat(palette.trim);
    const texture = storefront().clone();
    texture.needsUpdate = true;
    texture.repeat.set(Math.max(1, Math.round(span / 6)), 1);
    return new THREE.MeshLambertMaterial({ map: texture });
  };
  const ground = box(w + 0.3, GROUND_FLOOR, d + 0.3, [groundSide(d), groundSide(d), roof, roof, groundSide(w), groundSide(w)]);
  ground.position.y = GROUND_FLOOR / 2;
  group.add(ground);

  const band = box(w + 0.5, 0.45, d + 0.5, palette.trim);
  band.position.y = GROUND_FLOOR + 0.1;
  group.add(band);
  const cornice = box(w + 0.6, 0.6, d + 0.6, palette.trim);
  cornice.position.y = height + 0.3;
  group.add(cornice);

  const units = Math.floor(random() * 3) + 1;
  for (let i = 0; i < units; i++) {
    const unit = box(1.6 + random(), 1.1, 1.4, "#9ca3af");
    unit.position.set((random() - 0.5) * (w - 4), height + 1.15, (random() - 0.5) * (d - 4));
    group.add(unit);
  }
  if (random() < 0.4) {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 2.4, 12), flat("#78716c"));
    tank.position.set((random() - 0.5) * (w - 5), height + 1.8, (random() - 0.5) * (d - 5));
    group.add(tank);
  }
  return group;
}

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

const PLACE_HEIGHT: Record<string, number> = { cafe: 11, pharmacy: 11, supermarket: 9, airport: 14 };

const PLACE_PALETTE: Record<string, Palette> = {
  cafe: { wall: "#8a4b32", trim: "#f1e4cc", style: "brick" },
  pharmacy: { wall: "#e8e1d4", trim: "#2f6f62", style: "classic" },
  supermarket: { wall: "#d9c7a7", trim: "#5b4636", style: "modern" },
  airport: { wall: "#c7d2d8", trim: "#334155", style: "office" },
};

export interface CityMeshes {
  doors: Map<string, THREE.Mesh>;
  beacon: THREE.Mesh;
  trees: THREE.Group[];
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
  const trees = TREES.map((spot) => {
    const group = tree(spot.x * S, spot.y * S, random);
    scene.add(group);
    return group;
  });

  FILLERS.forEach((rect, index) => {
    const local = seeded(index * 97 + 11);
    const palette = PALETTES[index % PALETTES.length]!;
    scene.add(building(rect, 12 + local() * 22, palette, local, local() < 0.7));
  });

  const doors = new Map<string, THREE.Mesh>();
  for (const place of PLACES) {
    const height = PLACE_HEIGHT[place.id] ?? 8;
    const palette = PLACE_PALETTE[place.id] ?? PALETTES[1]!;
    scene.add(building(place.building, height, palette, seeded(place.id.length * 13), false));
    const front = placeFront(place);
    const facade = new THREE.Group();
    facade.position.copy(front.center);
    facade.position.y = 0;
    facade.rotation.y = front.rotation;
    const forward = 0.17;

    const glassFront = new THREE.Mesh(new THREE.PlaneGeometry(10, 2.6), new THREE.MeshLambertMaterial({ map: storefront() }));
    glassFront.position.set(0, 1.6, forward);
    facade.add(glassFront);
    for (const x of [-5.1, 5.1]) {
      const pillar = box(0.3, GROUND_FLOOR, 0.3, palette.trim);
      pillar.position.set(x, GROUND_FLOOR / 2, forward + 0.05);
      facade.add(pillar);
    }

    const door = new THREE.Mesh(
      new THREE.PlaneGeometry(1.8, 2.6),
      new THREE.MeshLambertMaterial({ color: "#2b3138", emissive: new THREE.Color(place.color), emissiveIntensity: 0.25 }),
    );
    door.position.set(0, 1.3, forward + 0.02);
    facade.add(door);
    doors.set(place.id, door);
    const frame = box(2.2, 0.15, 0.15, palette.trim);
    frame.position.set(0, 2.65, forward + 0.05);
    facade.add(frame);
    const handle = box(0.06, 0.4, 0.06, "#e5e7eb");
    handle.position.set(0.6, 1.2, forward + 0.06);
    facade.add(handle);

    const awning = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.12, 1.5), [
      flat(place.color),
      flat(place.color),
      new THREE.MeshLambertMaterial({ map: stripes(place.color) }),
      flat(place.color),
      new THREE.MeshLambertMaterial({ map: stripes(place.color) }),
      flat(place.color),
    ]);
    awning.position.set(0, 3.05, forward + 0.75);
    awning.rotation.x = 0.18;
    facade.add(awning);

    const sign = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.2), new THREE.MeshBasicMaterial({ map: signTexture(place.sign, "#1c1917", place.color, 512, 96) }));
    sign.position.set(0, 3.55 + 0.05, forward + 0.08);
    facade.add(sign);
    const signBack = box(6.7, 1.4, 0.1, palette.trim);
    signBack.position.set(0, 3.6, forward + 0.02);
    facade.add(signBack);

    for (const x of [-3.6, 3.6]) {
      const planter = box(0.9, 0.6, 0.6, "#57534e");
      planter.position.set(x, 0.36, forward + 0.6);
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), flat("#3f8f46"));
      bush.position.set(x, 0.95, forward + 0.6);
      facade.add(planter, bush);
    }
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

  return { doors, beacon, trees };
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

export function drawBubble(ctx: CanvasRenderingContext2D, mood: DialogueMood, talking: boolean, frame: number) {
  ctx.clearRect(0, 0, 128, 128);
  if (mood === "neutral" && !talking) return;
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.beginPath();
  ctx.roundRect(14, 14, 100, 76, 26);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(52, 88);
  ctx.lineTo(64, 110);
  ctx.lineTo(76, 88);
  ctx.fill();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (mood === "neutral") {
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i === frame % 3 ? "#1c1917" : "#a8a29e";
      ctx.beginPath();
      ctx.arc(42 + i * 22, 52, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  const symbol: Record<DialogueMood, [string, string]> = {
    neutral: ["", "#1c1917"],
    happy: ["♥", "#e11d48"],
    confused: ["?", "#d97706"],
    thinking: ["…", "#57534e"],
    surprised: ["!", "#2563eb"],
  };
  const [text, color] = symbol[mood];
  ctx.fillStyle = color;
  ctx.font = "bold 58px system-ui, sans-serif";
  ctx.fillText(text, 64, 54);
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
  wall: string;
  npc: { shirt: string; skin: string; hair: string };
  board: { title: string; rows: string[] };
}

const STYLES: Record<string, InteriorStyle> = {
  cafe: {
    wall: "#efe3d0",
    npc: { shirt: "#047857", skin: "#f1c7a8", hair: "#3b2314" },
    board: { title: "MENU", rows: ["Latte · Cappuccino", "Americano · Mocha", "Blueberry muffin", "Whole · Oat · Almond"] },
  },
  pharmacy: {
    wall: "#f0fdfa",
    npc: { shirt: "#f8fafc", skin: "#c68863", hair: "#1c1917" },
    board: { title: "PHARMACY", rows: ["Pain relief", "Cold & Flu", "Allergy", "Prescriptions"] },
  },
  supermarket: {
    wall: "#fefce8",
    npc: { shirt: "#dc2626", skin: "#e0b088", hair: "#78350f" },
    board: { title: "CHECKOUT", rows: ["Aisle 1 · Produce", "Aisle 3 · Bakery", "Aisle 5 · Peanut butter", "Rewards members save"] },
  },
  airport: {
    wall: "#e2e8f0",
    npc: { shirt: "#1e3a8a", skin: "#8d5a3b", hair: "#1c1917" },
    board: {
      title: "DEPARTURES",
      rows: Object.values(CHECKIN_FLIGHTS).map((flight) => `${flight.flight}  ${flight.city}  ${flight.departs}`),
    },
  },
};

const FLOOR_TILES: Record<string, { a: string; b: string; size: number }> = {
  pharmacy: { a: "#eef2f3", b: "#dde5e8", size: 0.6 },
  supermarket: { a: "#f5f5f2", b: "#dedcd5", size: 0.5 },
  airport: { a: "#d3d9de", b: "#c4ccd3", size: 1.2 },
};

const COUNTER_COLOR: Record<string, string> = { pharmacy: "#f8fafc", supermarket: "#e5e7eb", airport: "#e2e8f0" };

function tiles(width: number, depth: number, tile: { a: string; b: string; size: number }): THREE.CanvasTexture {
  const texture = canvasTexture(128, 128, (ctx) => {
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 2; col++) {
        ctx.fillStyle = (row + col) % 2 ? tile.b : tile.a;
        ctx.fillRect(col * 64, row * 64, 64, 64);
      }
    }
    ctx.strokeStyle = "rgba(0,0,0,0.08)";
    ctx.lineWidth = 2;
    for (let i = 0; i <= 128; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 128);
      ctx.moveTo(0, i);
      ctx.lineTo(128, i);
      ctx.stroke();
    }
  });
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(width / (tile.size * 2), depth / (tile.size * 2));
  return texture;
}

function ceilingPanels(scene: THREE.Scene, halfW: number, halfD: number, height: number, columns: number[], rows: number[]) {
  const panel = new THREE.PlaneGeometry(1.2, 0.5);
  const light = new THREE.MeshBasicMaterial({ color: "#fdfdf8" });
  for (const x of columns) {
    for (const z of rows) {
      if (Math.abs(x) > halfW || Math.abs(z) > halfD) continue;
      const mesh = new THREE.Mesh(panel, light);
      mesh.rotation.x = Math.PI / 2;
      mesh.position.set(x, height - 0.01, z);
      scene.add(mesh);
    }
  }
}

function hangingSign(scene: THREE.Scene, text: string, background: string, foreground: string, x: number, y: number, z: number, width: number, rotation = 0) {
  const group = new THREE.Group();
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(width, width / 4),
    new THREE.MeshBasicMaterial({ map: signTexture(text, background, foreground, 512, 128), side: THREE.DoubleSide }),
  );
  group.add(sign);
  for (const side of [-1, 1]) {
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.6, 4), flat("#52525b"));
    wire.position.set(side * width * 0.4, width / 8 + 0.3, 0);
    group.add(wire);
  }
  group.position.set(x, y, z);
  group.rotation.y = rotation;
  scene.add(group);
}

const PRODUCT_COLORS = ["#ef4444", "#3b82f6", "#22c55e", "#eab308", "#a855f7", "#f97316", "#ec4899", "#14b8a6", "#f8fafc", "#78350f"];

function productShelf(width: number, height: number, depth: number, levels: number, seed: number, doubleSided: boolean, small = false): THREE.Group {
  const random = seeded(seed);
  const group = new THREE.Group();
  const back = box(width, height, 0.05, "#d4d4d8");
  back.position.y = height / 2;
  group.add(back);
  for (const side of [-1, 1]) {
    const post = box(0.05, height, depth, "#a1a1aa");
    post.position.set(side * (width / 2), height / 2, 0);
    group.add(post);
  }
  const faces = doubleSided ? [-1, 1] : [1];
  for (let level = 0; level < levels; level++) {
    const y = 0.12 + level * ((height - 0.2) / levels);
    const board = box(width, 0.04, depth, "#f4f4f5");
    board.position.y = y;
    group.add(board);
    const strip = box(width, 0.06, 0.01, "#facc15");
    for (const face of faces) {
      const tag = strip.clone();
      tag.position.set(0, y - 0.02, face * (depth / 2 + 0.005));
      group.add(tag);
      let x = -width / 2 + 0.08;
      while (x < width / 2 - 0.12) {
        const w = small ? 0.08 + random() * 0.08 : 0.14 + random() * 0.2;
        const h = small ? 0.1 + random() * 0.12 : 0.18 + random() * 0.22;
        const color = PRODUCT_COLORS[Math.floor(random() * PRODUCT_COLORS.length)]!;
        const round = random() < 0.3;
        const item = round ? new THREE.Mesh(new THREE.CylinderGeometry(w / 2, w / 2, h, 10), flat(color)) : box(w, h, depth * 0.38, color);
        item.position.set(x + w / 2, y + 0.02 + h / 2, face * depth * 0.24);
        group.add(item);
        x += w + 0.03;
      }
    }
  }
  const topCap = box(width, 0.05, depth, "#a1a1aa");
  topCap.position.y = height;
  group.add(topCap);
  return group;
}

function decoratePharmacy(scene: THREE.Scene, solids: RoomSolid[], halfW: number, halfD: number, height: number, counterZ: number) {
  scene.background = new THREE.Color("#f0fdfa");
  const band = new THREE.MeshLambertMaterial({ color: "#0f766e", side: THREE.DoubleSide });
  for (const [x, z, span, rotation] of [
    [0, -halfD + 0.02, halfW * 2, 0],
    [0, halfD - 0.02, halfW * 2, Math.PI],
    [-halfW + 0.02, 0, halfD * 2, Math.PI / 2],
    [halfW - 0.02, 0, halfD * 2, -Math.PI / 2],
  ] as const) {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(span, 0.25), band);
    stripe.position.set(x, 0.12, z);
    stripe.rotation.y = rotation;
    scene.add(stripe);
  }

  for (const x of [-3.6, 0, 3.6]) {
    const shelf = productShelf(3.4, 2.4, 0.35, 5, 40 + x, false, true);
    shelf.position.set(x, 0, -halfD + 0.2);
    scene.add(shelf);
  }
  const cross = new THREE.Group();
  const glow = new THREE.MeshBasicMaterial({ color: "#22c55e" });
  cross.add(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.22, 0.06), glow), new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.7, 0.06), glow));
  cross.position.set(-4.6, 2.95, -halfD + 0.3);
  scene.add(cross);
  const title = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.5), new THREE.MeshBasicMaterial({ map: signTexture("PHARMACY", "#0f766e", "#ffffff", 512, 92) }));
  title.position.set(0, 2.95, -halfD + 0.25);
  scene.add(title);

  const front = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 0.25), new THREE.MeshLambertMaterial({ color: "#0f766e" }));
  front.position.set(0, 0.85, counterZ + 0.46);
  scene.add(front);
  const register = box(0.4, 0.25, 0.35, "#334155");
  register.position.set(-1.6, 1.26, counterZ);
  register.rotation.x = -0.2;
  scene.add(register);
  for (let i = 0; i < 5; i++) {
    const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.16, 8), flat(["#f97316", "#f8fafc", "#3b82f6", "#ef4444", "#22c55e"][i]!));
    bottle.position.set(1.2 + i * 0.16, 1.21, counterZ + 0.2);
    scene.add(bottle);
  }
  const sanitizer = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.22, 10), flat("#bae6fd"));
  sanitizer.position.set(2.6, 1.24, counterZ + 0.25);
  scene.add(sanitizer);
  hangingSign(scene, "Rx PICK-UP", "#ffffff", "#0f766e", 1.6, 2.6, counterZ + 0.3, 1.6);

  const categories = ["PAIN RELIEF", "COLD & FLU", "ALLERGY", "VITAMINS"];
  [-1, 1].forEach((side, index) => {
    const x = side * (halfW - 0.3);
    const shelf = productShelf(4.2, 2, 0.45, 4, 70 + index, false, true);
    shelf.position.set(x, 0, 1.4);
    shelf.rotation.y = -side * (Math.PI / 2);
    scene.add(shelf);
    solids.push({ x: x - 0.35, z: 1.4 - 2.15, w: 0.7, d: 4.3 });
    hangingSign(scene, categories[index]!, "#0f766e", "#ffffff", x - side * 0.6, 2.7, 1.4, 1.8, -side * (Math.PI / 2));
  });
  [-1, 1].forEach((side, index) => {
    const x = side * 2.8;
    const gondola = productShelf(2.2, 1.35, 0.6, 3, 90 + index, true, true);
    gondola.position.set(x, 0, 2.1);
    gondola.rotation.y = Math.PI / 2;
    scene.add(gondola);
    solids.push({ x: x - 0.4, z: 2.1 - 1.15, w: 0.8, d: 2.3 });
    hangingSign(scene, categories[index + 2]!, "#ffffff", "#0f766e", x, 2.5, 2.1, 1.5, Math.PI / 2);
  });

  const chair = new THREE.Group();
  const seat = box(0.6, 0.1, 0.6, "#1e3a8a");
  seat.position.y = 0.45;
  const back = box(0.6, 0.6, 0.1, "#1e3a8a");
  back.position.set(0, 0.8, -0.25);
  const monitor = box(0.4, 0.3, 0.25, "#e5e7eb");
  monitor.position.set(0.45, 0.85, 0);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.16), new THREE.MeshBasicMaterial({ color: "#86efac" }));
  screen.position.set(0.45, 0.88, 0.13);
  chair.add(seat, back, monitor, screen);
  chair.position.set(halfW - 1.3, 0, halfD - 0.9);
  chair.rotation.y = Math.PI;
  scene.add(chair);
  solids.push({ x: halfW - 1.9, z: halfD - 1.4, w: 1.4, d: 1.4 });
  hangingSign(scene, "BLOOD PRESSURE", "#1e3a8a", "#ffffff", halfW - 1.3, 2.4, halfD - 0.05, 1.6, Math.PI);

  ceilingPanels(scene, halfW, halfD, height, [-3, 0, 3], [-3, 0, 3]);
}

function freezerTexture(): THREE.CanvasTexture {
  return canvasTexture(256, 256, (ctx) => {
    ctx.fillStyle = "#e0f2fe";
    ctx.fillRect(0, 0, 256, 256);
    const random = seeded(11);
    for (let row = 0; row < 5; row++) {
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(0, row * 50 + 44, 256, 4);
      for (let x = 6; x < 250; x += 22) {
        ctx.fillStyle = PRODUCT_COLORS[Math.floor(random() * PRODUCT_COLORS.length)]!;
        ctx.fillRect(x, row * 50 + 14, 16, 30);
      }
    }
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 122, 250);
    ctx.strokeRect(131, 3, 122, 250);
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    ctx.fillRect(10, 10, 30, 236);
    ctx.fillRect(138, 10, 30, 236);
  });
}

function decorateSupermarket(scene: THREE.Scene, solids: RoomSolid[], halfW: number, halfD: number, height: number, counterZ: number) {
  scene.background = new THREE.Color("#fefce8");
  const band = new THREE.MeshLambertMaterial({ color: "#dc2626", side: THREE.DoubleSide });
  for (const [x, z, span, rotation] of [
    [-halfW + 0.02, 0, halfD * 2, Math.PI / 2],
    [halfW - 0.02, 0, halfD * 2, -Math.PI / 2],
    [0, halfD - 0.02, halfW * 2, Math.PI],
  ] as const) {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(span, 0.4), band);
    stripe.position.set(x, 2.9, z);
    stripe.rotation.y = rotation;
    scene.add(stripe);
  }

  const freezers = new THREE.Mesh(new THREE.PlaneGeometry(halfW * 2 - 1, 2.3), new THREE.MeshBasicMaterial({ map: freezerTexture() }));
  (freezers.material.map as THREE.Texture).wrapS = THREE.RepeatWrapping;
  (freezers.material.map as THREE.Texture).repeat.set(8, 1);
  freezers.position.set(0, 1.25, -halfD + 0.05);
  scene.add(freezers);
  hangingSign(scene, "FROZEN · DAIRY", "#1d4ed8", "#ffffff", -4.5, 2.9, -halfD + 0.4, 2.4);

  const belt = box(2.4, 0.06, 0.6, "#111827");
  belt.position.set(-1.8, 1.14, counterZ + 0.1);
  scene.add(belt);
  const screen = box(0.45, 0.3, 0.05, "#111827");
  screen.position.set(0.6, 1.5, counterZ - 0.2);
  const display = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.25), new THREE.MeshBasicMaterial({ color: "#38bdf8" }));
  display.position.set(0.6, 1.5, counterZ - 0.17);
  const stand = box(0.05, 0.3, 0.05, "#3f3f46");
  stand.position.set(0.6, 1.25, counterZ - 0.2);
  const reader = box(0.12, 0.18, 0.08, "#27272a");
  reader.position.set(1.1, 1.22, counterZ + 0.35);
  scene.add(screen, display, stand, reader);
  for (let i = 0; i < 3; i++) {
    const bag = box(0.35, 0.4, 0.2, "#fef3c7");
    bag.position.set(2.2 + i * 0.4, 1.33, counterZ);
    scene.add(bag);
  }
  const lane = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 8), flat("#a1a1aa"));
  lane.position.set(3.4, 1.1 + 1.1, counterZ);
  const laneLight = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.1), new THREE.MeshBasicMaterial({ map: signTexture("1", "#16a34a", "#ffffff", 128, 128) }));
  laneLight.position.set(3.4, 3.1, counterZ);
  scene.add(lane, laneLight);
  const candy = productShelf(1, 1.3, 0.3, 4, 5, false, true);
  candy.position.set(-3.9, 0, counterZ + 0.85);
  scene.add(candy);
  solids.push({ x: -4.45, z: counterZ + 0.6, w: 1.1, d: 0.5 });
  hangingSign(scene, "CHECKOUT", "#dc2626", "#ffffff", 0, 2.75, counterZ + 0.2, 2.2);

  const aisles = ["1  PRODUCE", "2  SNACKS", "3  BAKERY", "5  PEANUT BUTTER"];
  [-5.5, -2.6, 2.6, 5.5].forEach((x, index) => {
    const gondola = productShelf(3.2, 1.8, 0.9, 4, 200 + index, true);
    gondola.position.set(x, 0, 3.6);
    gondola.rotation.y = Math.PI / 2;
    scene.add(gondola);
    solids.push({ x: x - 0.55, z: 1.95, w: 1.1, d: 3.3 });
    hangingSign(scene, aisles[index]!, "#ffffff", "#dc2626", x, 2.75, 3.6, 1.8, Math.PI / 2);
  });

  const crate = new THREE.BoxGeometry(1, 0.35, 0.8);
  const fruit = new THREE.SphereGeometry(0.08, 8, 6);
  const fruits = ["#dc2626", "#65a30d", "#f97316", "#facc15", "#7c3aed", "#16a34a"];
  for (let i = 0; i < 6; i++) {
    const z = -1.6 + i * 1.05;
    if (z > halfD - 1.2) break;
    const holder = new THREE.Mesh(crate, flat("#a16207"));
    holder.position.set(-halfW + 0.55, 0.85, z);
    holder.rotation.z = -0.25;
    scene.add(holder);
    const legs = box(0.9, 0.7, 0.75, "#78350f");
    legs.position.set(-halfW + 0.55, 0.35, z);
    scene.add(legs);
    const color = flat(fruits[i % fruits.length]!);
    for (let j = 0; j < 12; j++) {
      const piece = new THREE.Mesh(fruit, color);
      piece.position.set(-halfW + 0.3 + (j % 4) * 0.17, 1.08 - (j % 4) * 0.04, z - 0.25 + Math.floor(j / 4) * 0.25);
      scene.add(piece);
    }
  }
  solids.push({ x: -halfW, z: -2.1, w: 1.1, d: 6.4 });
  hangingSign(scene, "FRESH PRODUCE", "#16a34a", "#ffffff", -halfW + 0.9, 2.6, 1, 2.2, Math.PI / 2);

  for (let level = 0; level < 3; level++) {
    const shelf = box(0.7, 0.05, 5, "#92400e");
    shelf.position.set(halfW - 0.4, 0.6 + level * 0.55, 0.9);
    scene.add(shelf);
    for (let i = 0; i < 9; i++) {
      const loaf = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.2, 4, 8), flat(i % 3 ? "#d97706" : "#b45309"));
      loaf.rotation.z = Math.PI / 2;
      loaf.position.set(halfW - 0.4, 0.72 + level * 0.55, -1.3 + i * 0.55);
      scene.add(loaf);
    }
  }
  const bakeryBack = box(0.1, 1.9, 5, "#78350f");
  bakeryBack.position.set(halfW - 0.05, 0.95, 0.9);
  scene.add(bakeryBack);
  solids.push({ x: halfW - 0.8, z: -1.6, w: 0.8, d: 5 });
  hangingSign(scene, "BAKERY", "#92400e", "#ffffff", halfW - 0.9, 2.6, 0.9, 2, -Math.PI / 2);

  const basket = new THREE.MeshLambertMaterial({ color: "#9ca3af", wireframe: true });
  for (let i = 0; i < 3; i++) {
    const cart = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.85, 3, 3, 4), basket);
    body.position.y = 0.75;
    const handle = box(0.6, 0.04, 0.04, "#dc2626");
    handle.position.set(0, 1.05, 0.45);
    cart.add(body, handle);
    for (const [x, z] of [
      [-0.22, -0.35],
      [0.22, -0.35],
      [-0.22, 0.35],
      [0.22, 0.35],
    ] as const) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 8), flat("#18181b"));
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, 0.06, z);
      const pole = box(0.03, 0.5, 0.03, "#9ca3af");
      pole.position.set(x, 0.3, z);
      cart.add(wheel, pole);
    }
    cart.position.set(halfW - 1.4, 0, halfD - 2 + i * 0.35);
    scene.add(cart);
  }
  solids.push({ x: halfW - 1.8, z: halfD - 2.5, w: 0.8, d: 1.6 });

  ceilingPanels(scene, halfW, halfD, height, [-6, -3, 0, 3, 6], [-4, -1, 2, 5]);
}

function departuresTexture(rows: string[]): THREE.CanvasTexture {
  return canvasTexture(768, 320, (ctx) => {
    ctx.fillStyle = "#0b0f19";
    ctx.fillRect(0, 0, 768, 320);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, 0, 768, 60);
    ctx.fillStyle = "#fbbf24";
    ctx.font = "bold 36px ui-monospace, monospace";
    ctx.fillText("✈ DEPARTURES", 24, 44);
    ctx.font = "20px ui-monospace, monospace";
    ctx.fillStyle = "#94a3b8";
    ctx.fillText("FLIGHT   DESTINATION        TIME    STATUS", 24, 92);
    ctx.font = "26px ui-monospace, monospace";
    rows.slice(0, 5).forEach((row, index) => {
      const [flight = "", city = "", time = ""] = row.split(/\s{2,}/);
      const y = 134 + index * 40;
      ctx.fillStyle = index % 2 ? "#111827" : "#0f172a";
      ctx.fillRect(14, y - 28, 740, 38);
      ctx.fillStyle = "#fde68a";
      ctx.fillText(flight.padEnd(9) + city.padEnd(19).slice(0, 19) + time.padEnd(8), 24, y);
      ctx.fillStyle = index === 0 ? "#4ade80" : "#fde68a";
      ctx.fillText(index === 0 ? "BOARDING" : "ON TIME", 600, y);
    });
  });
}

function skyTexture(): THREE.CanvasTexture {
  return canvasTexture(512, 256, (ctx) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, 256);
    gradient.addColorStop(0, "#7dd3fc");
    gradient.addColorStop(0.65, "#e0f2fe");
    gradient.addColorStop(0.66, "#64748b");
    gradient.addColorStop(1, "#475569");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 200, 512, 4);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(250, 150, 90, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(230, 150);
    ctx.lineTo(290, 110);
    ctx.lineTo(300, 150);
    ctx.fill();
    ctx.fillRect(160, 128, 10, 22);
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.beginPath();
    ctx.ellipse(90, 60, 60, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(400, 40, 70, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  });
}

function decorateAirport(scene: THREE.Scene, solids: RoomSolid[], halfW: number, halfD: number, height: number, counterZ: number, rows: string[]) {
  scene.background = new THREE.Color("#e2e8f0");
  const backdrop = box(7.4, 3.2, 0.2, "#1d4ed8");
  backdrop.position.set(0, 1.6, -halfD + 0.12);
  scene.add(backdrop);
  const brand = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.8), new THREE.MeshBasicMaterial({ map: signTexture("✈ METANOIA AIR", "#1d4ed8", "#ffffff", 640, 116) }));
  brand.position.set(0, 2.6, -halfD + 0.23);
  scene.add(brand);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.5), new THREE.MeshBasicMaterial({ map: departuresTexture(rows) }));
  board.position.set(0, 4.55, -halfD + 0.05);
  scene.add(board);

  const front = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 0.3), new THREE.MeshLambertMaterial({ color: "#1d4ed8" }));
  front.position.set(0, 0.9, counterZ + 0.46);
  scene.add(front);
  for (const x of [-2, 0.9, 2.4]) {
    const monitor = box(0.5, 0.35, 0.05, "#111827");
    monitor.position.set(x, 1.45, counterZ - 0.15);
    monitor.rotation.x = -0.15;
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.3), new THREE.MeshBasicMaterial({ map: signTexture("CHECK-IN", "#0c4a6e", "#e0f2fe", 256, 160) }));
    glow.position.set(x, 1.45, counterZ - 0.12);
    glow.rotation.x = -0.15;
    scene.add(monitor, glow);
  }

  const beltBase = box(1.4, 0.3, 1, "#475569");
  beltBase.position.set(3.9, 0.15, counterZ + 1.1);
  const beltTop = box(1.3, 0.04, 0.9, "#111827");
  beltTop.position.set(3.9, 0.32, counterZ + 1.1);
  const scaleScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.15), new THREE.MeshBasicMaterial({ map: signTexture("21.4 kg", "#022c22", "#4ade80", 256, 96) }));
  scaleScreen.position.set(3.2, 1.2, counterZ + 0.47);
  const suitcase = box(0.7, 0.9, 0.35, "#be123c");
  suitcase.position.set(3.9, 0.8, counterZ + 1.1);
  const suitHandle = box(0.25, 0.04, 0.04, "#18181b");
  suitHandle.position.set(3.9, 1.27, counterZ + 1.1);
  scene.add(beltBase, beltTop, scaleScreen, suitcase, suitHandle);
  solids.push({ x: 3.15, z: counterZ + 0.55, w: 1.5, d: 1.1 });

  const posts: [number, number][] = [];
  for (const x of [-1.4, 1.4]) for (const z of [0.2, 1.4, 2.6]) posts.push([x, z]);
  for (const [x, z] of posts) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 8), flat("#cbd5e1"));
    post.position.set(x, 0.5, z);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.03, 12), flat("#94a3b8"));
    foot.position.set(x, 0.015, z);
    scene.add(post, foot);
  }
  for (const x of [-1.4, 1.4]) {
    for (const z of [0.8, 2]) {
      const strap = box(0.02, 0.08, 1.2, "#1d4ed8");
      strap.position.set(x, 0.92, z);
      scene.add(strap);
    }
    solids.push({ x: x - 0.08, z: 0.1, w: 0.16, d: 2.6 });
  }

  for (const side of [-1, 1]) {
    const x = side * 4.3;
    for (let i = 0; i < 4; i++) {
      const z = 0.6 + i * 0.75;
      const seat = box(0.6, 0.08, 0.55, "#334155");
      seat.position.set(x, 0.45, z);
      const back = box(0.08, 0.55, 0.55, "#334155");
      back.position.set(x + side * 0.28, 0.75, z);
      scene.add(seat, back);
    }
    const rail = box(0.1, 0.4, 3, "#94a3b8");
    rail.position.set(x, 0.2, 1.7);
    scene.add(rail);
    solids.push({ x: x - 0.4, z: 0.2, w: 0.8, d: 3 });
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(halfD * 2 - 1, 3.2), new THREE.MeshBasicMaterial({ map: skyTexture() }));
    sky.position.set(side * (halfW - 0.02), 2.6, 0);
    sky.rotation.y = -side * (Math.PI / 2);
    scene.add(sky);
    for (let i = 0; i < 5; i++) {
      const mullion = box(0.06, 3.2, 0.08, "#475569");
      mullion.position.set(side * (halfW - 0.05), 2.6, -halfD + 0.5 + i * ((halfD * 2 - 1) / 4));
      scene.add(mullion);
    }
  }
  hangingSign(scene, "GATES A1–A12  →", "#facc15", "#0c0a09", 0, 4.4, 2.6, 2.6, Math.PI);

  for (const [x, z, color] of [
    [-2.2, 3.4, "#0f766e"],
    [2.4, 3.3, "#7c3aed"],
  ] as const) {
    const bag = box(0.45, 0.65, 0.28, color);
    bag.position.set(x, 0.38, z);
    const pull = box(0.2, 0.3, 0.03, "#18181b");
    pull.position.set(x, 0.85, z - 0.1);
    scene.add(bag, pull);
    solids.push({ x: x - 0.3, z: z - 0.2, w: 0.6, d: 0.4 });
  }

  ceilingPanels(scene, halfW, halfD, height, [-3, 0, 3], [-3, 0, 3]);
}

function planks(width: number, depth: number): THREE.CanvasTexture {
  const texture = canvasTexture(256, 256, (ctx) => {
    const random = seeded(3);
    const tones = ["#8a5a3b", "#7a4e33", "#956543", "#6f4630", "#83553a"];
    for (let row = 0; row < 8; row++) {
      let x = -random() * 120;
      while (x < 256) {
        const length = 90 + random() * 90;
        ctx.fillStyle = tones[Math.floor(random() * tones.length)]!;
        ctx.fillRect(x, row * 32, length, 32);
        ctx.fillStyle = "rgba(0,0,0,0.25)";
        ctx.fillRect(x, row * 32, 2, 32);
        x += length;
      }
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.fillRect(0, row * 32, 256, 2);
    }
  });
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(width / 3, depth / 3);
  return texture;
}

function slats(): THREE.CanvasTexture {
  return canvasTexture(256, 64, (ctx) => {
    ctx.fillStyle = "#6b4226";
    ctx.fillRect(0, 0, 256, 64);
    for (let x = 0; x < 256; x += 16) {
      ctx.fillStyle = x % 32 ? "#5a3720" : "#744a2c";
      ctx.fillRect(x, 0, 14, 64);
    }
    ctx.fillStyle = "#2e1d12";
    ctx.fillRect(0, 56, 256, 8);
  });
}

function bricks(): THREE.CanvasTexture {
  const texture = canvasTexture(256, 256, (ctx) => {
    const random = seeded(5);
    ctx.fillStyle = "#d8cbb8";
    ctx.fillRect(0, 0, 256, 256);
    for (let row = 0; row < 16; row++) {
      for (let col = -1; col < 9; col++) {
        const x = col * 32 + (row % 2 ? 16 : 0);
        const shade = 0.85 + random() * 0.3;
        ctx.fillStyle = `rgb(${Math.round(150 * shade)}, ${Math.round(78 * shade)}, ${Math.round(56 * shade)})`;
        ctx.fillRect(x + 1, row * 16 + 1, 30, 14);
      }
    }
  });
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

function chalkboard(title: string, rows: string[]): THREE.CanvasTexture {
  const prices = ["$4.50", "$4.25", "$3.75", "$4.75", "$3.25", "+$0.75"];
  return canvasTexture(512, 360, (ctx) => {
    ctx.fillStyle = "#6b4226";
    ctx.fillRect(0, 0, 512, 360);
    ctx.fillStyle = "#1f2a24";
    ctx.fillRect(14, 14, 484, 332);
    ctx.fillStyle = "#fef3c7";
    ctx.textAlign = "center";
    ctx.font = "bold 44px Georgia, serif";
    ctx.fillText(title, 256, 66);
    ctx.fillStyle = "rgba(254,243,199,0.5)";
    ctx.fillRect(176, 82, 160, 2);
    ctx.font = "26px Georgia, serif";
    const items = rows.flatMap((row) => row.split(" · "));
    items.slice(0, 6).forEach((item, index) => {
      const y = 128 + index * 36;
      ctx.textAlign = "left";
      ctx.fillStyle = "#fef3c7";
      ctx.fillText(item, 46, y);
      ctx.textAlign = "right";
      ctx.fillStyle = "#fcd34d";
      ctx.fillText(prices[index] ?? "", 466, y);
    });
    ctx.textAlign = "center";
    ctx.font = "italic 20px Georgia, serif";
    ctx.fillStyle = "rgba(254,243,199,0.7)";
    ctx.fillText("Milk: whole · oat · almond", 256, 340 - 8);
  });
}

function decorateCafe(
  scene: THREE.Scene,
  solids: RoomSolid[],
  halfW: number,
  halfD: number,
  height: number,
  counterZ: number,
  board: { title: string; rows: string[] },
) {
  scene.background = new THREE.Color("#2b1f18");
  const brickWall = new THREE.Mesh(new THREE.PlaneGeometry(halfW * 2, height), new THREE.MeshLambertMaterial({ map: bricks() }));
  (brickWall.material.map as THREE.Texture).repeat.set(halfW / 2, height / 2);
  brickWall.position.set(0, height / 2, -halfD + 0.01);
  scene.add(brickWall);
  for (const [x, rotation] of [
    [-halfW + 0.01, Math.PI / 2],
    [halfW - 0.01, -Math.PI / 2],
  ] as const) {
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(halfD * 2, 1.1), new THREE.MeshLambertMaterial({ map: slats() }));
    panel.position.set(x, 0.55, 0);
    panel.rotation.y = rotation;
    scene.add(panel);
  }
  const frontPanel = new THREE.Mesh(new THREE.PlaneGeometry(halfW * 2, 1.1), new THREE.MeshLambertMaterial({ map: slats() }));
  frontPanel.position.set(0, 0.55, halfD - 0.01);
  frontPanel.rotation.y = Math.PI;
  scene.add(frontPanel);

  const menu = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.1), new THREE.MeshBasicMaterial({ map: chalkboard(board.title, board.rows) }));
  menu.position.set(-2.6, 2.15, -halfD + 0.04);
  scene.add(menu);

  for (let level = 0; level < 2; level++) {
    const shelf = box(2.6, 0.06, 0.3, "#5a3720");
    shelf.position.set(2.7, 1.7 + level * 0.6, -halfD + 0.16);
    scene.add(shelf);
    for (let i = 0; i < 6; i++) {
      const item =
        level === 0
          ? new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.16, 10), flat(["#f8fafc", "#1f2937", "#b45309"][i % 3]!))
          : box(0.22, 0.32, 0.12, ["#7c2d12", "#365314", "#1e3a8a"][i % 3]!);
      item.position.set(1.65 + i * 0.42, 1.73 + level * 0.6 + (level === 0 ? 0.08 : 0.16), -halfD + 0.16);
      scene.add(item);
    }
  }
  const neon = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.5), new THREE.MeshBasicMaterial({ map: signTexture("COFFEE", "#2b1f18", "#fbbf24", 384, 80), transparent: true }));
  neon.position.set(2.7, 2.95, -halfD + 0.04);
  scene.add(neon);

  const machine = new THREE.Group();
  const body = box(0.9, 0.5, 0.5, "#b91c1c");
  body.position.y = 0.25;
  const topPlate = box(0.95, 0.06, 0.55, "#d4d4d8");
  topPlate.position.y = 0.53;
  machine.add(body, topPlate);
  for (const x of [-0.2, 0.2]) {
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 10), flat("#a1a1aa"));
    head.position.set(x, 0.12, 0.28);
    const handle = box(0.04, 0.03, 0.22, "#18181b");
    handle.position.set(x, 0.07, 0.4);
    machine.add(head, handle);
  }
  for (let i = 0; i < 4; i++) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.08, 10), flat("#fafaf9"));
    cup.position.set(-0.3 + i * 0.2, 0.6, 0);
    machine.add(cup);
  }
  machine.position.set(-1.9, 1.13, counterZ - 0.1);
  scene.add(machine);
  const grinder = new THREE.Group();
  const grinderBody = box(0.22, 0.35, 0.25, "#27272a");
  grinderBody.position.y = 0.18;
  const hopper = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.06, 0.22, 10), new THREE.MeshLambertMaterial({ color: "#78350f", transparent: true, opacity: 0.8 }));
  hopper.position.y = 0.46;
  grinder.add(grinderBody, hopper);
  grinder.position.set(-1.1, 1.13, counterZ - 0.15);
  scene.add(grinder);

  const vitrine = new THREE.Group();
  const base = box(1.4, 0.06, 0.7, "#d6d3d1");
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.5, 0.7), new THREE.MeshLambertMaterial({ color: "#dbeafe", transparent: true, opacity: 0.25 }));
  glass.position.y = 0.28;
  vitrine.add(base, glass);
  const pastries = ["#c2843f", "#7c3aed", "#d97706", "#92400e", "#e7c08c", "#be123c"];
  pastries.forEach((color, index) => {
    const pastry = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), flat(color));
    pastry.scale.y = 0.6;
    pastry.position.set(-0.5 + (index % 3) * 0.5, 0.1, index < 3 ? -0.15 : 0.15);
    vitrine.add(pastry);
  });
  vitrine.position.set(1.6, 1.13, counterZ);
  scene.add(vitrine);
  const register = box(0.4, 0.25, 0.35, "#3f3f46");
  register.position.set(0.3, 1.26, counterZ + 0.1);
  register.rotation.x = -0.2;
  scene.add(register);
  const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.2, 12), new THREE.MeshLambertMaterial({ color: "#e0f2fe", transparent: true, opacity: 0.5 }));
  jar.position.set(0.75, 1.23, counterZ + 0.3);
  scene.add(jar);

  for (const x of [-2.4, 0, 2.4]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.8, 4), flat("#18181b"));
    cord.position.set(x, height - 0.4, counterZ + 0.2);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.25, 16, 1, true), new THREE.MeshLambertMaterial({ color: "#1c1917", side: THREE.DoubleSide }));
    shade.position.set(x, height - 0.88, counterZ + 0.2);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshBasicMaterial({ color: "#fde68a" }));
    bulb.position.set(x, height - 0.98, counterZ + 0.2);
    scene.add(cord, shade, bulb);
  }
  for (const [x, z] of [
    [0, counterZ + 0.4],
    [-3.6, 1.6],
    [3.6, 1.6],
  ] as const) {
    const light = new THREE.PointLight("#ffd9a0", 6, 7, 1.6);
    light.position.set(x, height - 1, z);
    scene.add(light);
  }

  const tables: [number, number][] = [
    [-3.9, 0.4],
    [3.9, 0.4],
    [-3.9, 3],
    [3.9, 3],
  ];
  for (const [x, z] of tables) {
    const table = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 20), flat("#e7e5e4"));
    table.position.set(x, 0.75, z);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.75, 8), flat("#18181b"));
    leg.position.set(x, 0.375, z);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.03, 12), flat("#18181b"));
    foot.position.set(x, 0.015, z);
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.1, 10), flat("#fafaf9"));
    mug.position.set(x + 0.15, 0.82, z - 0.1);
    scene.add(table, leg, foot, mug);
    for (const side of [-1, 1]) {
      const chair = new THREE.Group();
      const seat = box(0.42, 0.05, 0.42, "#7c4a2a");
      seat.position.y = 0.46;
      const back = box(0.42, 0.45, 0.05, "#7c4a2a");
      back.position.set(0, 0.7, -0.2);
      chair.add(seat, back);
      for (const [lx, lz] of [
        [-0.18, -0.18],
        [0.18, -0.18],
        [-0.18, 0.18],
        [0.18, 0.18],
      ] as const) {
        const chairLeg = box(0.04, 0.46, 0.04, "#18181b");
        chairLeg.position.set(lx, 0.23, lz);
        chair.add(chairLeg);
      }
      chair.position.set(x + side * 0.75, 0, z);
      chair.rotation.y = side * (Math.PI / 2);
      scene.add(chair);
    }
    solids.push({ x: x - 1.05, z: z - 0.55, w: 2.1, d: 1.1 });
  }

  for (const [x, z] of [
    [-halfW + 0.5, halfD - 0.5],
    [halfW - 0.5, halfD - 0.5],
    [-halfW + 0.5, counterZ + 1],
    [halfW - 0.5, counterZ + 1],
  ] as const) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.2, 0.45, 12), flat("#e7e5e4"));
    pot.position.set(x, 0.225, z);
    const leaves = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 0), flat("#3f7d3a"));
    leaves.position.set(x, 0.85, z);
    leaves.scale.y = 1.3;
    scene.add(pot, leaves);
    solids.push({ x: x - 0.3, z: z - 0.3, w: 0.6, d: 0.6 });
  }

  for (const z of [-0.8, 2.2]) {
    for (const [x, rotation] of [
      [-halfW + 0.02, Math.PI / 2],
      [halfW - 0.02, -Math.PI / 2],
    ] as const) {
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshBasicMaterial({ color: "#cfe8f7" }));
      pane.position.set(x, 1.9, z);
      pane.rotation.y = rotation;
      const frame = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.35), flat("#3b2a20"));
      frame.position.set(x + (x < 0 ? -0.005 : 0.005), 1.9, z);
      frame.rotation.y = rotation;
      scene.add(frame, pane);
    }
  }

  const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.2), flat("#7f1d1d"));
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.005, 1.6);
  scene.add(rug);
}

export function buildInterior(place: Place): Interior {
  const style = STYLES[place.id] ?? STYLES.cafe!;
  const halfW = place.id === "supermarket" ? 9 : 6;
  const halfD = place.id === "supermarket" ? 7 : 5;
  const height = place.id === "airport" ? 6 : 3.4;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(style.wall);
  scene.add(place.id === "cafe" ? new THREE.HemisphereLight("#fff1dc", "#5a4030", 1.5) : new THREE.HemisphereLight("#ffffff", "#8a8a8a", 2.2));
  const sun = new THREE.DirectionalLight("#ffffff", 1.2);
  sun.position.set(3, 8, 6);
  scene.add(sun);

  const cafe = place.id === "cafe";
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(halfW * 2, halfD * 2),
    new THREE.MeshLambertMaterial({ map: cafe ? planks(halfW * 2, halfD * 2) : tiles(halfW * 2, halfD * 2, FLOOR_TILES[place.id] ?? FLOOR_TILES.pharmacy!) }),
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const ceiling = floor.clone();
  ceiling.material = flat(cafe ? "#3b2a20" : "#fafaf9");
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
  const counter = box(6.4, 1.05, 0.9, cafe ? new THREE.MeshLambertMaterial({ map: slats() }) : (COUNTER_COLOR[place.id] ?? "#9ca3af"));
  counter.position.set(0, 0.525, counterZ);
  scene.add(counter);
  const top = box(6.6, 0.08, 1.05, cafe ? "#e9e4dc" : "#f5f5f4");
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


  if (cafe) decorateCafe(scene, solids, halfW, halfD, height, counterZ, style.board);
  if (place.id === "pharmacy") decoratePharmacy(scene, solids, halfW, halfD, height, counterZ);
  if (place.id === "supermarket") decorateSupermarket(scene, solids, halfW, halfD, height, counterZ);
  if (place.id === "airport") decorateAirport(scene, solids, halfW, halfD, height, counterZ, style.board.rows);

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
