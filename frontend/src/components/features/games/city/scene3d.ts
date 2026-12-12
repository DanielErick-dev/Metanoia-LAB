import * as THREE from "three";
import type { DialogueMood } from "@/lib/types/dialogue";
import { box, canvasTexture, flat, seeded, signTexture } from "./props";
import { SignalLamps, decorateOutskirts, decorateStreets, kenneyBlock } from "./street";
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

function plane(rect: Rect, color: string, height: number): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(rect.w * S, rect.h * S), flat(color));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set((rect.x + rect.w / 2) * S, height, (rect.y + rect.h / 2) * S);
  return mesh;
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

const PLACE_HEIGHT: Record<string, number> = { cafe: 11, pharmacy: 11, supermarket: 9, airport: 14, office: 19 };

const PLACE_PALETTE: Record<string, Palette> = {
  cafe: { wall: "#8a4b32", trim: "#f1e4cc", style: "brick" },
  pharmacy: { wall: "#e8e1d4", trim: "#2f6f62", style: "classic" },
  supermarket: { wall: "#d9c7a7", trim: "#5b4636", style: "modern" },
  airport: { wall: "#c7d2d8", trim: "#334155", style: "office" },
  office: { wall: "#3f4b5c", trim: "#fb923c", style: "office" },
};

export interface CityMeshes {
  doors: Map<string, THREE.Mesh>;
  beacon: THREE.Mesh;
  trees: THREE.Group[];
  signals: SignalLamps[];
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
    const fallback = building(rect, 12 + local() * 22, palette, local, local() < 0.7);
    scene.add(fallback);
    kenneyBlock(scene, rect, fallback, index * 131 + 7);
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
    door.position.set(0, 1.3, forward + 0.06);
    facade.add(door);
    doors.set(place.id, door);
    const frame = box(2.2, 0.15, 0.15, palette.trim);
    frame.position.set(0, 2.65, forward + 0.05);
    facade.add(frame);
    const handle = box(0.06, 0.4, 0.06, "#e5e7eb");
    handle.position.set(0.6, 1.2, forward + 0.1);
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
    sign.position.set(0, 3.55 + 0.05, forward + 0.1);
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

  const signals = decorateStreets(scene);
  decorateOutskirts(scene);

  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.6, 0.6, 60, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: "#c084fc", transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }),
  );
  beacon.visible = false;
  scene.add(beacon);

  return { doors, beacon, trees, signals };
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

export function attachFace(person: Person, skin: string): FaceRig {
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
