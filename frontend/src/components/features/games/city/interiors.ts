import * as THREE from "three";
import { CHECKIN_FLIGHTS } from "@/lib/dialogues/airport-checkin";
import { fitModel, loadModel } from "./models";
import {
  Batch,
  box,
  canvasTexture,
  chair,
  clock,
  entranceDoor,
  flat,
  glow,
  hangingSign,
  plant,
  poster,
  posterTexture,
  seeded,
  shelfUnit,
  signBoard,
  signTexture,
  stockRow,
} from "./props";
import { FaceRig, Person, attachFace, makePerson } from "./scene3d";
import type { Place } from "./world";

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

interface Room {
  scene: THREE.Scene;
  batch: Batch;
  solids: RoomSolid[];
  halfW: number;
  halfD: number;
  height: number;
  counterZ: number;
}

function solid(room: Room, x: number, z: number, w: number, d: number) {
  room.solids.push({ x: x - w / 2, z: z - d / 2, w, d });
}

function prop(parent: THREE.Object3D, path: string, size: { height?: number; length?: number }, x: number, z: number, ry = 0, y = 0) {
  const holder = new THREE.Group();
  holder.position.set(x, y, z);
  parent.add(holder);
  loadModel(`/models/kenney/${path}.glb`)
    .then((model) => holder.add(fitModel(model, size, ry)))
    .catch(() => {});
}

interface FloorStyle {
  a: string;
  b: string;
  grout: string;
  size: number;
}

function tiles(width: number, depth: number, tile: FloorStyle): THREE.CanvasTexture {
  const texture = canvasTexture(256, 256, (ctx) => {
    const random = seeded(width * 13 + depth);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        ctx.fillStyle = (row + col) % 2 ? tile.b : tile.a;
        ctx.fillRect(col * 64, row * 64, 64, 64);
        for (let speck = 0; speck < 14; speck++) {
          ctx.fillStyle = `rgba(0,0,0,${0.03 + random() * 0.05})`;
          ctx.fillRect(col * 64 + random() * 62, row * 64 + random() * 62, 2, 2);
        }
      }
    }
    ctx.strokeStyle = tile.grout;
    ctx.lineWidth = 3;
    for (let i = 0; i <= 256; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }
  });
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(width / (tile.size * 4), depth / (tile.size * 4));
  return texture;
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

function ceilingGrid(width: number, depth: number, color: string): THREE.CanvasTexture {
  const texture = canvasTexture(128, 128, (ctx) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = "rgba(0,0,0,0.18)";
    ctx.lineWidth = 3;
    ctx.strokeRect(0, 0, 128, 128);
    ctx.fillStyle = "rgba(0,0,0,0.04)";
    for (let i = 0; i < 60; i++) ctx.fillRect((i * 37) % 128, (i * 53) % 128, 2, 2);
  });
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(width / 1.2, depth / 1.2);
  return texture;
}

function runner(room: Room, color: string, x: number, z: number, w: number, d: number) {
  const material = new THREE.MeshLambertMaterial({ color, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, 0.004, z);
  room.scene.add(mesh);
}

function wainscot(room: Room, color: string, trim: string, height: number) {
  const { batch, halfW, halfD } = room;
  const t = 0.03;
  batch.box(halfW * 2, height, t, color, 0, height / 2, -halfD + t / 2);
  batch.box(t, height, halfD * 2, color, -halfW + t / 2, height / 2, 0);
  batch.box(t, height, halfD * 2, color, halfW - t / 2, height / 2, 0);
  const side = halfW - 1.3;
  batch.box(side, height, t, color, -(1.3 + side / 2), height / 2, halfD - t / 2);
  batch.box(side, height, t, color, 1.3 + side / 2, height / 2, halfD - t / 2);
  batch.box(halfW * 2, 0.06, 0.06, trim, 0, height, -halfD + 0.03);
  batch.box(0.06, 0.06, halfD * 2, trim, -halfW + 0.03, height, 0);
  batch.box(0.06, 0.06, halfD * 2, trim, halfW - 0.03, height, 0);
  batch.box(side, 0.06, 0.06, trim, -(1.3 + side / 2), height, halfD - 0.03);
  batch.box(side, 0.06, 0.06, trim, 1.3 + side / 2, height, halfD - 0.03);
}

function lightPanels(room: Room, columns: number[], rows: number[]) {
  for (const x of columns) {
    for (const z of rows) {
      if (Math.abs(x) > room.halfW - 0.6 || Math.abs(z) > room.halfD - 0.3) continue;
      room.batch.box(1.2, 0.04, 0.6, "#e5e7eb", x, room.height - 0.02, z);
      room.batch.box(1.1, 0.01, 0.5, glow("#fffdf4"), x, room.height - 0.045, z);
    }
  }
}

function drawerTexture(): THREE.CanvasTexture {
  return canvasTexture(512, 256, (ctx) => {
    ctx.fillStyle = "#e7e2d6";
    ctx.fillRect(0, 0, 512, 256);
    const random = seeded(19);
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 10; col++) {
        const x = col * 51 + 3;
        const y = row * 42 + 3;
        ctx.fillStyle = "#f5f1e8";
        ctx.fillRect(x, y, 46, 37);
        ctx.strokeStyle = "rgba(0,0,0,0.25)";
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, 46, 37);
        ctx.fillStyle = ["#0f766e", "#1e3a8a", "#b91c1c", "#a16207"][Math.floor(random() * 4)]!;
        ctx.fillRect(x + 10, y + 7, 26, 8);
        ctx.fillStyle = "#a16207";
        ctx.beginPath();
        ctx.arc(x + 23, y + 26, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
}

function decoratePharmacy(room: Room) {
  const { scene, batch, halfW, halfD, counterZ } = room;
  scene.background = new THREE.Color("#f0fdfa");
  wainscot(room, "#cdeae4", "#0f766e", 1.1);
  runner(room, "#9fd4c9", 0, (counterZ + 0.5 + halfD) / 2, 2.2, halfD - counterZ - 0.5);

  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.3, 0.5), [
    flat("#d6d0c2"),
    flat("#d6d0c2"),
    flat("#d6d0c2"),
    flat("#d6d0c2"),
    new THREE.MeshLambertMaterial({ map: drawerTexture() }),
    flat("#d6d0c2"),
  ]);
  cabinet.position.set(-3.2, 1.15, -halfD + 0.26);
  scene.add(cabinet);
  batch.box(4.7, 0.08, 0.6, "#0f766e", -3.2, 2.34, -halfD + 0.3);

  batch.at(3.2, 0, -halfD + 0.26, 0, () =>
    shelfUnit(batch, { width: 4.4, height: 2.3, depth: 0.48, levels: 6, stock: "pharmacy", seed: 31, frame: "#e5e7eb", tag: "#14b8a6" }),
  );
  for (let i = 0; i < 6; i++) {
    batch.box(0.28, 0.34, 0.16, "#f8fafc", -1.9 + (i % 3) * 0.32, 1.32 + Math.floor(i / 3) * 0.45, -halfD + 1.1);
    batch.box(0.28, 0.06, 0.161, "#0f766e", -1.9 + (i % 3) * 0.32, 1.4 + Math.floor(i / 3) * 0.45, -halfD + 1.1);
  }
  batch.box(1.1, 0.04, 0.3, "#a1a1aa", -1.58, 1.14, -halfD + 1.1);
  batch.box(1.1, 0.04, 0.3, "#a1a1aa", -1.58, 1.6, -halfD + 1.1);
  batch.box(0.04, 1.6, 0.04, "#71717a", -2.1, 0.8, -halfD + 1.1);
  batch.box(0.04, 1.6, 0.04, "#71717a", -1.05, 0.8, -halfD + 1.1);

  const title = signBoard("PHARMACY", "#0f766e", "#ffffff", 3.2, 0.55);
  title.position.set(0, 2.9, -halfD + 0.05);
  scene.add(title);
  batch.box(0.7, 0.22, 0.08, glow("#22c55e"), -2.2, 2.9, -halfD + 0.06);
  batch.box(0.22, 0.7, 0.08, glow("#22c55e"), -2.2, 2.9, -halfD + 0.06);
  batch.box(0.7, 0.22, 0.08, glow("#22c55e"), 2.2, 2.9, -halfD + 0.06);
  batch.box(0.22, 0.7, 0.08, glow("#22c55e"), 2.2, 2.9, -halfD + 0.06);

  batch.box(6.4, 0.32, 0.03, "#0f766e", 0, 0.55, counterZ + 0.47);
  batch.box(6.4, 0.06, 0.03, "#5eead4", 0, 0.75, counterZ + 0.47);
  const acrylic = new THREE.MeshLambertMaterial({ color: "#e0f2fe", transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
  for (const x of [-2, 2]) {
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(2, 0.75), acrylic);
    screen.position.set(x, 1.52, counterZ + 0.1);
    scene.add(screen);
    batch.box(2, 0.03, 0.03, "#94a3b8", x, 1.9, counterZ + 0.1);
    for (const end of [-1, 1]) batch.box(0.03, 0.78, 0.03, "#94a3b8", x + end, 1.52, counterZ + 0.1);
  }
  prop(scene, "furniture/computerScreen", { height: 0.42 }, -1.9, counterZ - 0.15, 0, 1.13);
  prop(scene, "furniture/computerKeyboard", { length: 0.45 }, -1.9, counterZ - 0.3, 0, 1.13);
  batch.box(0.1, 0.16, 0.06, "#27272a", 0.8, 1.21, counterZ + 0.3, 0, -0.35);
  batch.box(0.07, 0.04, 0.005, glow("#4ade80"), 0.8, 1.25, counterZ + 0.335, 0, -0.35);
  for (let i = 0; i < 4; i++) {
    batch.box(0.22, 0.28, 0.12, "#f8fafc", 2.2 + i * 0.26, 1.27, counterZ - 0.05);
    batch.box(0.22, 0.05, 0.121, "#0d9488", 2.2 + i * 0.26, 1.33, counterZ - 0.05);
  }
  batch.box(0.36, 0.12, 0.2, "#f1f5f9", -0.9, 1.19, counterZ + 0.3);
  for (let i = 0; i < 8; i++) batch.cylinder(0.012, 0.012, 0.07, ["#f472b6", "#60a5fa", "#fbbf24", "#a3e635"][i % 4]!, -1.03 + (i % 4) * 0.08, 1.28, counterZ + 0.25 + Math.floor(i / 4) * 0.1, 6);
  batch.cylinder(0.05, 0.05, 0.22, "#bae6fd", 1.3, 1.24, counterZ + 0.3, 10);
  batch.cylinder(0.015, 0.015, 0.06, "#f8fafc", 1.3, 1.38, counterZ + 0.3, 6);
  hangingSign(scene, "PICK-UP", "#ffffff", "#0f766e", -2, 2.55, counterZ + 0.1, 1.3);
  hangingSign(scene, "DROP-OFF", "#0f766e", "#ffffff", 2, 2.55, counterZ + 0.1, 1.3);

  batch.at(-halfW + 0.26, 0, 1.2, Math.PI / 2, () =>
    shelfUnit(batch, { width: 4.4, height: 2.1, depth: 0.48, levels: 5, stock: "pharmacy", seed: 41, frame: "#e5e7eb", tag: "#14b8a6" }),
  );
  solid(room, -halfW + 0.3, 1.2, 0.6, 4.5);
  const cold = signBoard("COLD & FLU", "#0f766e", "#ffffff", 2.4, 0.5);
  cold.position.set(-halfW + 0.04, 2.55, 1.2);
  cold.rotation.y = Math.PI / 2;
  scene.add(cold);

  batch.at(halfW - 0.26, 0, -0.4, -Math.PI / 2, () =>
    shelfUnit(batch, { width: 2.8, height: 2.1, depth: 0.48, levels: 5, stock: "beauty", seed: 43, frame: "#fdf2f8", tag: "#f472b6", board: "#fff1f2" }),
  );
  solid(room, halfW - 0.3, -0.4, 0.6, 2.9);
  const beauty = signBoard("BEAUTY & SKIN CARE", "#be185d", "#ffffff", 2.4, 0.45);
  beauty.position.set(halfW - 0.04, 2.55, -0.4);
  beauty.rotation.y = -Math.PI / 2;
  scene.add(beauty);

  const aisles: [number, string, string][] = [
    [-2.9, "PAIN RELIEF", "#1e3a8a"],
    [2.9, "VITAMINS", "#c2410c"],
  ];
  aisles.forEach(([x, name, color], index) => {
    batch.at(x, 0, 1.6, Math.PI / 2, () =>
      shelfUnit(batch, { width: 2.8, height: 1.45, depth: 0.7, levels: 4, double: true, stock: "pharmacy", seed: 50 + index, frame: "#e5e7eb", tag: "#14b8a6", header: color }),
    );
    solid(room, x, 1.6, 0.85, 2.9);
    hangingSign(scene, name, color, "#ffffff", x, 2.45, 1.6, 1.7, Math.PI / 2, 0.5);
    batch.at(x, 0, 1.6 + 1.62, 0, () => {
      batch.box(0.75, 0.9, 0.35, "#f8fafc", 0, 0.45, 0);
      for (let level = 0; level < 2; level++) stockRow(batch, seeded(70 + index + level), "pharmacy", -0.32, 0.32, 0.9 + level * 0.001, 0.05 - level * 0.12, 0.22);
    });
    solid(room, x, 3.22, 0.8, 0.4);
  });

  batch.at(halfW - 1, 0, 3.1, -Math.PI / 2, () => {
    batch.box(1.2, 0.75, 0.6, "#e5e7eb", 0, 0.375, 0);
    batch.box(0.55, 0.08, 0.55, "#1e3a8a", -0.2, 0.5, 0.7);
    batch.box(0.55, 0.6, 0.08, "#1e3a8a", -0.2, 0.8, 0.98);
    for (const lx of [-0.42, 0.02]) for (const lz of [0.47, 0.93]) batch.box(0.04, 0.5, 0.04, "#3f3f46", lx, 0.25, lz);
    batch.box(0.45, 0.35, 0.3, "#f8fafc", 0.25, 0.92, -0.05);
    batch.box(0.3, 0.18, 0.01, glow("#86efac"), 0.25, 0.96, 0.11);
    batch.cylinder(0.09, 0.09, 0.2, "#1e3a8a", -0.25, 0.85, 0.05, 12, Math.PI / 2);
  });
  solid(room, halfW - 1.2, 3.1, 2, 1.4);
  const pressure = signBoard("FREE BLOOD PRESSURE CHECK", "#1e3a8a", "#ffffff", 2.2, 0.32);
  pressure.position.set(halfW - 0.04, 1.75, 3.1);
  pressure.rotation.y = -Math.PI / 2;
  scene.add(pressure);

  prop(scene, "furniture/benchCushionLow", { length: 1.6 }, -4, halfD - 0.45);
  solid(room, -4, halfD - 0.45, 1.7, 0.7);
  prop(scene, "furniture/pottedPlant", { height: 1.3 }, -5.5, halfD - 0.5);
  prop(scene, "furniture/pottedPlant", { height: 1.3 }, 5.5, halfD - 0.5);
  solid(room, -5.5, halfD - 0.5, 0.7, 0.7);
  solid(room, 5.5, halfD - 0.5, 0.7, 0.7);
  for (let i = 0; i < 4; i++) {
    batch.at(2.3, i * 0.12, halfD - 0.6, 0, () => {
      batch.box(0.45, 0.025, 0.32, "#dc2626", 0, 0.012, 0);
      batch.box(0.45, 0.2, 0.02, "#dc2626", 0, 0.1, 0.15);
      batch.box(0.45, 0.2, 0.02, "#dc2626", 0, 0.1, -0.15);
      batch.box(0.02, 0.2, 0.3, "#dc2626", 0.22, 0.1, 0);
      batch.box(0.02, 0.2, 0.3, "#dc2626", -0.22, 0.1, 0);
    });
  }
  solid(room, 2.3, halfD - 0.6, 0.6, 0.5);
  const flu = signBoard("FLU SHOTS TODAY", "#0f766e", "#ffffff", 0.9, 1.3);
  flu.position.set(-1.9, 0.95, 3.9);
  scene.add(flu);
  batch.box(0.6, 0.04, 0.3, "#334155", -1.9, 0.02, 3.9);
  solid(room, -1.9, 3.9, 1, 0.4);

  poster(scene, posterTexture("STAY HEALTHY", "Vitamins 2 for 1", "#0f766e", "#5eead4"), 0.9, 1.2, -3.6, 1.9, halfD - 0.04, Math.PI);
  poster(scene, posterTexture("FLU SEASON", "Ask the pharmacist", "#1e3a8a", "#60a5fa"), 0.9, 1.2, 3.6, 1.9, halfD - 0.04, Math.PI);
  clock(scene, -halfW + 0.05, 2.6, -1.4, Math.PI / 2);
  lightPanels(room, [-3.6, 0, 3.6], [-3.6, -0.8, 1.6, 3.8]);
}

function freezerRow(room: Room, from: number, to: number, z: number) {
  const { batch } = room;
  const unit = 1.25;
  const count = Math.floor((to - from) / unit);
  const glass = new THREE.MeshLambertMaterial({ color: "#dbeafe", transparent: true, opacity: 0.18, depthWrite: false });
  for (let i = 0; i < count; i++) {
    const x = from + unit / 2 + i * unit;
    batch.at(x, 0, z, 0, () => {
      batch.box(unit, 0.3, 0.8, "#e5e7eb", 0, 0.15, 0);
      batch.box(unit, 0.25, 0.8, "#e5e7eb", 0, 2.37, 0);
      batch.box(unit - 0.1, 0.06, 0.02, glow("#e0f2fe"), 0, 2.2, 0.38);
      batch.box(unit, 2.5, 0.04, glow("#dbeafe"), 0, 1.25, -0.38);
      batch.box(0.06, 2.5, 0.8, "#cbd5e1", -unit / 2 + 0.03, 1.25, 0);
      const random = seeded(500 + i);
      for (let level = 0; level < 4; level++) {
        const y = 0.32 + level * 0.46;
        batch.box(unit - 0.1, 0.02, 0.65, "#94a3b8", 0, y, -0.02);
        stockRow(batch, random, i % 3 === 0 ? "grocery" : "drinks", -unit / 2 + 0.08, unit / 2 - 0.08, y + 0.01, 0.1, 0.42);
      }
      batch.box(0.03, 0.9, 0.04, "#cbd5e1", unit / 2 - 0.12, 1.3, 0.43);
    });
    const door = new THREE.Mesh(new THREE.PlaneGeometry(unit - 0.08, 1.9), glass);
    door.position.set(x, 1.27, z + 0.41);
    room.scene.add(door);
  }
}

function fruitBin(room: Room, x: number, z: number, fruit: string, size: number) {
  const { batch, scene } = room;
  batch.at(x, 0, z, 0, () => {
    batch.box(0.95, 0.7, 0.75, "#78350f", 0, 0.35, 0);
    batch.box(1, 0.06, 0.8, "#a16207", 0, 0.72, 0);
    batch.box(1, 0.25, 0.05, "#a16207", 0, 0.82, 0.38, 0, 0.2);
    batch.box(1, 0.25, 0.05, "#a16207", 0, 0.82, -0.38, 0, -0.2);
  });
  const random = seeded(Math.round(x * 31 + z * 17));
  const holder = new THREE.Group();
  holder.position.set(x, 0.76, z);
  scene.add(holder);
  loadModel(`/models/kenney/food/${fruit}.glb`)
    .then((model) => {
      for (let i = 0; i < 14; i++) {
        const piece = fitModel(model, { length: size }, random() * Math.PI * 2);
        piece.position.set(-0.38 + (i % 5) * 0.19 + random() * 0.04, (i >= 10 ? 0.08 : 0) + random() * 0.03, -0.25 + (Math.floor(i / 5) % 3) * 0.25);
        holder.add(piece);
      }
    })
    .catch(() => {});
}

function cart(batch: Batch, x: number, z: number, ry: number) {
  batch.at(x, 0, z, ry, () => {
    const wire = "#a1a1aa";
    batch.box(0.55, 0.03, 0.85, wire, 0, 0.55, 0);
    for (const sx of [-0.27, 0.27]) {
      batch.box(0.02, 0.4, 0.85, wire, sx, 0.75, 0);
      for (let i = 0; i < 5; i++) batch.box(0.015, 0.4, 0.015, wire, sx, 0.75, -0.4 + i * 0.2);
    }
    batch.box(0.55, 0.4, 0.02, wire, 0, 0.75, -0.42);
    batch.box(0.55, 0.4, 0.02, wire, 0, 0.75, 0.42);
    batch.box(0.6, 0.04, 0.04, "#dc2626", 0, 1.05, 0.5);
    for (const sx of [-0.25, 0.25]) batch.box(0.03, 0.5, 0.03, "#71717a", sx, 0.3, 0.4);
    for (const [wx, wz] of [
      [-0.22, -0.35],
      [0.22, -0.35],
      [-0.22, 0.35],
      [0.22, 0.35],
    ] as const) {
      batch.cylinder(0.06, 0.06, 0.04, "#18181b", wx, 0.06, wz, 10, 0, Math.PI / 2);
      batch.box(0.025, 0.5, 0.025, "#71717a", wx, 0.3, wz);
    }
  });
}

function canPyramid(batch: Batch, x: number, z: number, color: number) {
  batch.box(1.2, 0.3, 0.6, "#dc2626", x, 0.15, z);
  const random = seeded(color);
  for (let level = 0; level < 5; level++) {
    const count = 9 - level * 2;
    for (let i = 0; i < count; i++) {
      for (let row = 0; row < 2; row++) {
        stockRow(batch, random, "grocery", x - (count * 0.09) / 2 + i * 0.09, x - (count * 0.09) / 2 + i * 0.09 + 0.1, 0.3 + level * 0.125, z - 0.1 + row * 0.18, 0.12);
      }
    }
  }
}

function decorateSupermarket(room: Room) {
  const { scene, batch, halfW, halfD, counterZ } = room;
  scene.background = new THREE.Color("#fefce8");
  wainscot(room, "#fde68a", "#b91c1c", 0.9);
  const band = flat("#dc2626");
  batch.box(halfW * 2, 0.4, 0.03, band, 0, 3, -halfD + 0.02);
  batch.box(0.03, 0.4, halfD * 2, band, -halfW + 0.02, 3, 0);
  batch.box(0.03, 0.4, halfD * 2, band, halfW - 0.02, 3, 0);

  freezerRow(room, -halfW + 0.2, halfW - 0.2, -halfD + 0.45);
  hangingSign(scene, "FROZEN FOODS", "#1d4ed8", "#ffffff", -5, 2.75, -halfD + 1.3, 2.4);
  hangingSign(scene, "DAIRY · DRINKS", "#0ea5e9", "#ffffff", 5, 2.75, -halfD + 1.3, 2.4);

  const lanes: [number, string, boolean][] = [
    [0, "1", true],
    [-5.6, "2", false],
    [5.6, "3", false],
  ];
  for (const [x, number, open] of lanes) {
    if (x !== 0) {
      batch.box(3.2, 1.05, 0.8, "#e5e7eb", x, 0.525, counterZ);
      batch.box(3.3, 0.06, 0.9, "#f5f5f4", x, 1.08, counterZ);
    }
    batch.box(2.2, 0.04, 0.55, "#111827", x - 0.6, 1.13, counterZ + 0.12);
    batch.box(0.45, 0.3, 0.05, "#111827", x + 0.8, 1.5, counterZ - 0.2);
    batch.box(0.4, 0.25, 0.01, glow(open ? "#38bdf8" : "#334155"), x + 0.8, 1.5, counterZ - 0.17);
    batch.box(0.05, 0.3, 0.05, "#3f3f46", x + 0.8, 1.25, counterZ - 0.2);
    batch.cylinder(0.035, 0.035, 2, "#a1a1aa", x + 1.5, 2.1, counterZ, 8);
    const light = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.1), new THREE.MeshBasicMaterial({ map: signTexture(number, open ? "#16a34a" : "#7f1d1d", "#ffffff", 128, 128) }));
    light.position.set(x + 1.5, 3.1, counterZ);
    scene.add(light);
    batch.at(x - 1.9, 0, counterZ + 0.75, 0, () =>
      shelfUnit(batch, { width: 0.9, height: 1.35, depth: 0.3, levels: 4, stock: "beauty", seed: 600 + Math.round(x), frame: "#dc2626", tag: "#facc15" }),
    );
    solid(room, x - 1.9, counterZ + 0.75, 1, 0.4);
  }
  batch.box(0.12, 0.18, 0.08, "#27272a", 1.1, 1.22, counterZ + 0.35);
  for (let i = 0; i < 3; i++) batch.box(0.35, 0.4, 0.2, "#fef3c7", 1.9 + i * 0.4, 1.32, counterZ);
  hangingSign(scene, "CHECKOUT", "#dc2626", "#ffffff", 0, 2.75, counterZ + 0.25, 2.2);
  for (const x of [0.15, -5.45, 5.75]) prop(scene, "market/cash-register", { length: 0.55 }, x, counterZ - 0.05, 0, 1.13);
  prop(scene, "market/display-fruit", { length: 1.4 }, -6.5, 0.3, Math.PI / 2);
  solid(room, -6.5, 0.3, 1.2, 1.5);
  prop(scene, "market/display-bread", { length: 1.4 }, 7, -2.6, -Math.PI / 2);
  solid(room, 7, -2.6, 1.2, 1.5);
  prop(scene, "market/bottle-return", { height: 1.8 }, 3.4, halfD - 0.45);
  solid(room, 3.4, halfD - 0.45, 0.9, 0.8);
  for (let i = 0; i < 2; i++) prop(scene, "market/shopping-cart", { height: 1.05 }, halfW - 2.5, halfD - 2.2 + i * 0.4);
  solid(room, halfW - 2.5, halfD - 2, 0.8, 1.4);
  for (let i = 0; i < 3; i++) prop(scene, "market/shopping-basket", { length: 0.45 }, -halfW + 1.6, halfD - 0.6, 0, 0.62 + i * 0.12);

  const aisles = ["1  BREAKFAST", "2  SNACKS", "3  CANNED GOODS", "5  PEANUT BUTTER"];
  const headers = ["#dc2626", "#16a34a", "#2563eb", "#ca8a04"];
  [-5.5, -2.6, 2.6, 5.5].forEach((x, index) => {
    batch.at(x, 0, 3.6, Math.PI / 2, () =>
      shelfUnit(batch, { width: 3.2, height: 1.8, depth: 0.9, levels: 4, double: true, stock: "grocery", seed: 200 + index, frame: "#9ca3af", tag: "#facc15", header: headers[index] }),
    );
    solid(room, x, 3.6, 1.1, 3.3);
    hangingSign(scene, aisles[index]!, "#ffffff", headers[index]!, x, 2.75, 3.6, 1.8, Math.PI / 2);
    canPyramid(batch, x, 1.5, 900 + index);
    solid(room, x, 1.5, 1.3, 0.7);
  });

  ["apple", "orange", "banana", "lemon", "tomato", "pear"].forEach((fruit, index) => {
    fruitBin(room, -halfW + 0.55, -1.6 + index * 1.05, fruit, fruit === "banana" ? 0.22 : 0.12);
  });
  solid(room, -halfW + 0.55, 1, 1.1, 6.4);
  fruitBin(room, -6.4, -2.2, "watermelon", 0.3);
  fruitBin(room, -6.4, -1.1, "pineapple", 0.2);
  solid(room, -6.4, -1.65, 1.1, 2.1);
  hangingSign(scene, "FRESH PRODUCE", "#16a34a", "#ffffff", -halfW + 0.9, 2.6, 1, 2.2, Math.PI / 2);

  const breads = ["loaf", "loaf-round", "loaf-baguette", "croissant", "bread", "donut-sprinkles"];
  for (let level = 0; level < 3; level++) {
    batch.box(0.7, 0.05, 5, "#92400e", halfW - 0.4, 0.6 + level * 0.55, 0.9);
    const holder = new THREE.Group();
    holder.position.set(halfW - 0.4, 0.63 + level * 0.55, 0.9);
    scene.add(holder);
    const name = breads[level * 2 + (level % 2)]!;
    const other = breads[level * 2 + 1 - (level % 2)]!;
    for (const [model, offset] of [
      [name, 0],
      [other, 1],
    ] as const) {
      loadModel(`/models/kenney/food/${model}.glb`)
        .then((source) => {
          for (let i = 0; i < 5; i++) {
            const piece = fitModel(source, { length: 0.28 }, Math.PI / 2);
            piece.position.set((i % 2) * 0.15 - 0.08, 0, -2.3 + (i * 2 + offset) * 0.48);
            holder.add(piece);
          }
        })
        .catch(() => {});
    }
  }
  batch.box(0.1, 1.9, 5, "#78350f", halfW - 0.05, 0.95, 0.9);
  for (const z of [-1.6, 3.4]) batch.box(0.7, 1.9, 0.05, "#78350f", halfW - 0.4, 0.95, z);
  solid(room, halfW - 0.4, 0.9, 0.8, 5);
  hangingSign(scene, "BAKERY", "#92400e", "#ffffff", halfW - 0.9, 2.6, 0.9, 2, -Math.PI / 2);

  for (let i = 0; i < 3; i++) cart(batch, halfW - 1.4, halfD - 2 + i * 0.35, 0);
  solid(room, halfW - 1.4, halfD - 1.6, 0.8, 1.6);
  for (let i = 0; i < 5; i++) {
    batch.at(-halfW + 1.6, i * 0.12, halfD - 0.6, 0, () => {
      batch.box(0.45, 0.025, 0.32, "#16a34a", 0, 0.012, 0);
      for (const s of [-1, 1]) {
        batch.box(0.45, 0.2, 0.02, "#16a34a", 0, 0.1, s * 0.15);
        batch.box(0.02, 0.2, 0.3, "#16a34a", s * 0.22, 0.1, 0);
      }
    });
  }
  solid(room, -halfW + 1.6, halfD - 0.6, 0.6, 0.5);
  poster(scene, posterTexture("WEEKLY DEALS", "Save up to 30%", "#dc2626", "#facc15"), 1, 1.3, -4.2, 1.9, halfD - 0.04, Math.PI);
  poster(scene, posterTexture("FRESH DAILY", "Local farms", "#16a34a", "#bef264"), 1, 1.3, 4.2, 1.9, halfD - 0.04, Math.PI);
  runner(room, "#7f1d1d", 0, halfD - 1, 2.4, 1.6);
  lightPanels(room, [-6, -3, 0, 3, 6], [-4, -1, 2, 5]);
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

function decorateAirport(room: Room, rows: string[]) {
  const { scene, batch, halfW, halfD, counterZ } = room;
  scene.background = new THREE.Color("#e2e8f0");
  batch.box(7.4, 3.2, 0.2, "#1d4ed8", 0, 1.6, -halfD + 0.12);
  const brand = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.8), new THREE.MeshBasicMaterial({ map: signTexture("✈ METANOIA AIR", "#1d4ed8", "#ffffff", 640, 116) }));
  brand.position.set(0, 2.6, -halfD + 0.23);
  scene.add(brand);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.5), new THREE.MeshBasicMaterial({ map: departuresTexture(rows) }));
  board.position.set(0, 4.55, -halfD + 0.06);
  scene.add(board);
  batch.box(6.2, 2.7, 0.05, "#111827", 0, 4.55, -halfD + 0.025);

  batch.box(6.4, 0.3, 0.03, "#1d4ed8", 0, 0.9, counterZ + 0.47);
  for (const x of [-2, 0.9, 2.4]) {
    batch.box(0.5, 0.35, 0.05, "#111827", x, 1.45, counterZ - 0.15, 0, -0.15);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.3), new THREE.MeshBasicMaterial({ map: signTexture("CHECK-IN", "#0c4a6e", "#e0f2fe", 256, 160) }));
    screen.position.set(x, 1.45, counterZ - 0.12);
    screen.rotation.x = -0.15;
    scene.add(screen);
  }
  batch.box(1.4, 0.3, 1, "#475569", 3.9, 0.15, counterZ + 1.1);
  batch.box(1.3, 0.04, 0.9, "#111827", 3.9, 0.32, counterZ + 1.1);
  const scale = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.15), new THREE.MeshBasicMaterial({ map: signTexture("21.4 kg", "#022c22", "#4ade80", 256, 96) }));
  scale.position.set(3.2, 1.2, counterZ + 0.48);
  scene.add(scale);
  batch.box(0.7, 0.9, 0.35, "#be123c", 3.9, 0.8, counterZ + 1.1);
  batch.box(0.25, 0.04, 0.04, "#18181b", 3.9, 1.27, counterZ + 1.1);
  solid(room, 3.9, counterZ + 1.1, 1.5, 1.1);

  runner(room, "#1e3a8a", 0, 1.3, 2.6, 3.4);
  for (const x of [-1.4, 1.4]) {
    for (const z of [0.2, 1.4, 2.6]) {
      batch.cylinder(0.04, 0.04, 1, "#cbd5e1", x, 0.5, z, 8);
      batch.cylinder(0.16, 0.16, 0.03, "#94a3b8", x, 0.015, z, 12);
    }
    for (const z of [0.8, 2]) batch.box(0.02, 0.08, 1.2, "#1d4ed8", x, 0.92, z);
    solid(room, x, 1.4, 0.16, 2.6);
  }

  for (const side of [-1, 1]) {
    const x = side * 4.3;
    for (let i = 0; i < 4; i++) {
      const z = 0.6 + i * 0.75;
      batch.box(0.6, 0.08, 0.55, "#334155", x, 0.45, z);
      batch.box(0.08, 0.55, 0.55, "#334155", x + side * 0.28, 0.75, z);
      batch.box(0.06, 0.25, 0.06, "#94a3b8", x - side * 0.25, 0.6, z + 0.3);
    }
    batch.box(0.1, 0.4, 3, "#94a3b8", x, 0.2, 1.7);
    solid(room, x, 1.7, 0.8, 3);
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(halfD * 2 - 1, 3.2), new THREE.MeshBasicMaterial({ map: skyTexture() }));
    sky.position.set(side * (halfW - 0.02), 2.6, 0);
    sky.rotation.y = -side * (Math.PI / 2);
    scene.add(sky);
    for (let i = 0; i < 5; i++) batch.box(0.06, 3.2, 0.08, "#475569", side * (halfW - 0.05), 2.6, -halfD + 0.5 + i * ((halfD * 2 - 1) / 4));

    batch.at(side * 2.4, 0, -1.4, 0, () => {
      batch.box(0.5, 1.2, 0.4, "#e2e8f0", 0, 0.6, 0);
      batch.box(0.55, 0.45, 0.1, "#1d4ed8", 0, 1.35, 0.05, 0, -0.3);
      batch.box(0.42, 0.3, 0.01, glow("#bae6fd"), 0, 1.36, 0.11, 0, -0.3);
      batch.box(0.2, 0.02, 0.1, "#18181b", 0.12, 1.05, 0.21);
    });
    const kiosk = signBoard("SELF CHECK-IN", "#1d4ed8", "#ffffff", 0.7, 0.18);
    kiosk.position.set(side * 2.4, 1.75, -1.4);
    scene.add(kiosk);
    solid(room, side * 2.4, -1.4, 0.6, 0.5);

    prop(scene, "furniture/pottedPlant", { height: 1.6 }, side * 5.4, halfD - 0.5);
    solid(room, side * 5.4, halfD - 0.5, 0.7, 0.7);
    prop(scene, "furniture/trashcan", { height: 0.7 }, side * 2.6, halfD - 0.4);
    solid(room, side * 2.6, halfD - 0.4, 0.45, 0.45);
    poster(scene, posterTexture(side < 0 ? "VISIT NEW YORK" : "FLY METANOIA", side < 0 ? "Daily flights" : "Miles that matter", side < 0 ? "#0c4a6e" : "#7c2d12", side < 0 ? "#38bdf8" : "#fb923c"), 1.1, 1.5, side * 3.9, 2.1, halfD - 0.04, Math.PI, "#e2e8f0");
  }

  batch.at(-2.5, 0, 3.6, 0.4, () => {
    batch.box(0.6, 0.05, 0.9, "#71717a", 0, 0.25, 0);
    batch.box(0.6, 0.9, 0.04, "#71717a", 0, 0.7, -0.45, 0, 0.2);
    batch.box(0.62, 0.05, 0.05, "#1d4ed8", 0, 1.15, -0.55);
    for (const wx of [-0.25, 0.25]) for (const wz of [-0.35, 0.35]) batch.cylinder(0.07, 0.07, 0.04, "#18181b", wx, 0.07, wz, 10, 0, Math.PI / 2);
    batch.box(0.5, 0.6, 0.3, "#0f766e", 0, 0.57, -0.1);
    batch.box(0.4, 0.35, 0.25, "#7c3aed", 0, 1.05, -0.1);
  });
  solid(room, -2.5, 3.6, 0.9, 1.1);
  batch.box(0.45, 0.65, 0.28, "#f59e0b", 2.4, 0.33, 3.3);
  batch.box(0.2, 0.3, 0.03, "#18181b", 2.4, 0.8, 3.2);
  solid(room, 2.4, 3.3, 0.6, 0.4);

  for (const x of [-3.4, 3.4]) {
    batch.cylinder(0.3, 0.3, 6, "#cbd5e1", x, 3, 4.2, 16);
    solid(room, x, 4.2, 0.7, 0.7);
  }
  hangingSign(scene, "GATES A1–A12  →", "#facc15", "#0c0a09", 0, 4.4, 2.6, 2.6, Math.PI);
  clock(scene, 0, 3.6, -halfD + 0.25, 0, 0.35);
  lightPanels(room, [-3, 0, 3], [-3, 0, 3]);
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

function artTexture(seed: number): THREE.CanvasTexture {
  return canvasTexture(128, 160, (ctx) => {
    const random = seeded(seed);
    const palette = ["#f59e0b", "#0f766e", "#be123c", "#1e3a8a", "#fef3c7", "#7c2d12"];
    ctx.fillStyle = palette[seed % palette.length]!;
    ctx.fillRect(0, 0, 128, 160);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = palette[Math.floor(random() * palette.length)]!;
      ctx.beginPath();
      ctx.arc(random() * 128, random() * 160, 20 + random() * 40, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function decorateCafe(room: Room, board: { title: string; rows: string[] }) {
  const { scene, batch, halfW, halfD, height, counterZ } = room;
  scene.background = new THREE.Color("#2b1f18");
  const brickWall = new THREE.Mesh(new THREE.PlaneGeometry(halfW * 2, height), new THREE.MeshLambertMaterial({ map: bricks() }));
  (brickWall.material.map as THREE.Texture).repeat.set(halfW / 2, height / 2);
  brickWall.position.set(0, height / 2, -halfD + 0.02);
  scene.add(brickWall);
  const slatMaterial = new THREE.MeshLambertMaterial({ map: slats() });
  batch.box(0.03, 1.1, halfD * 2, slatMaterial, -halfW + 0.02, 0.55, 0);
  batch.box(0.03, 1.1, halfD * 2, slatMaterial, halfW - 0.02, 0.55, 0);
  batch.box(halfW - 1.3, 1.1, 0.03, slatMaterial, -(1.3 + (halfW - 1.3) / 2), 0.55, halfD - 0.02);
  batch.box(halfW - 1.3, 1.1, 0.03, slatMaterial, 1.3 + (halfW - 1.3) / 2, 0.55, halfD - 0.02);

  const menu = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.1), new THREE.MeshBasicMaterial({ map: chalkboard(board.title, board.rows) }));
  menu.position.set(-2.6, 2.15, -halfD + 0.05);
  scene.add(menu);

  for (let level = 0; level < 2; level++) {
    batch.box(2.6, 0.06, 0.3, "#5a3720", 2.7, 1.7 + level * 0.6, -halfD + 0.17);
    for (let i = 0; i < 6; i++) {
      if (level === 0) batch.cylinder(0.08, 0.07, 0.16, ["#f8fafc", "#1f2937", "#b45309"][i % 3]!, 1.65 + i * 0.42, 1.81, -halfD + 0.17, 10);
      else {
        batch.box(0.22, 0.32, 0.12, ["#7c2d12", "#365314", "#1e3a8a"][i % 3]!, 1.65 + i * 0.42, 2.49, -halfD + 0.17);
        batch.box(0.12, 0.08, 0.121, "#fef3c7", 1.65 + i * 0.42, 2.49, -halfD + 0.17);
      }
    }
  }
  const neon = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.5), new THREE.MeshBasicMaterial({ map: signTexture("COFFEE", "#2b1f18", "#fbbf24", 384, 80) }));
  neon.position.set(2.7, 3.0, -halfD + 0.05);
  scene.add(neon);

  batch.at(-1.9, 1.13, counterZ - 0.1, 0, () => {
    batch.box(0.9, 0.5, 0.5, "#b91c1c", 0, 0.25, 0);
    batch.box(0.95, 0.06, 0.55, "#d4d4d8", 0, 0.53, 0);
    for (const x of [-0.2, 0.2]) {
      batch.cylinder(0.06, 0.06, 0.08, "#a1a1aa", x, 0.12, 0.28, 10);
      batch.box(0.04, 0.03, 0.22, "#18181b", x, 0.07, 0.4);
    }
    for (let i = 0; i < 4; i++) batch.cylinder(0.05, 0.04, 0.08, "#fafaf9", -0.3 + i * 0.2, 0.6, 0, 10);
  });
  batch.box(0.22, 0.35, 0.25, "#27272a", -1.1, 1.31, counterZ - 0.15);
  batch.cylinder(0.11, 0.06, 0.22, new THREE.MeshLambertMaterial({ color: "#78350f", transparent: true, opacity: 0.8 }), -1.1, 1.59, counterZ - 0.15, 10);
  prop(scene, "furniture/kitchenBlender", { height: 0.4 }, -2.85, counterZ - 0.15, 0, 1.13);

  batch.box(1.4, 0.06, 0.7, "#d6d3d1", 1.6, 1.13, counterZ);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.5, 0.7), new THREE.MeshLambertMaterial({ color: "#dbeafe", transparent: true, opacity: 0.2, depthWrite: false }));
  glass.position.set(1.6, 1.41, counterZ);
  scene.add(glass);
  ["croissant", "donut-chocolate", "muffin", "donut-sprinkles", "cupcake", "cookie"].forEach((name, index) => {
    prop(scene, `food/${name}`, { length: 0.16 }, 1.1 + (index % 3) * 0.5, counterZ + (index < 3 ? -0.15 : 0.15), index, 1.17);
  });
  prop(scene, "food/cake-birthday", { length: 0.35 }, 2.75, counterZ + 0.05, 0, 1.13);
  batch.box(0.4, 0.25, 0.35, "#3f3f46", 0.3, 1.26, counterZ + 0.1, 0, -0.2);
  batch.cylinder(0.08, 0.08, 0.2, new THREE.MeshLambertMaterial({ color: "#e0f2fe", transparent: true, opacity: 0.5 }), 0.75, 1.23, counterZ + 0.3, 12);

  for (const x of [-2.4, 0, 2.4]) {
    batch.cylinder(0.01, 0.01, 0.8, "#18181b", x, height - 0.4, counterZ + 0.2, 4);
    batch.add(new THREE.ConeGeometry(0.25, 0.25, 16, 1, true), new THREE.MeshLambertMaterial({ color: "#1c1917", side: THREE.DoubleSide }), x, height - 0.88, counterZ + 0.2);
    batch.sphere(0.08, glow("#fde68a"), x, height - 0.98, counterZ + 0.2);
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
  for (const z of [-1.2, 3.6]) {
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const x = -halfW + 0.2 + t * (halfW * 2 - 0.4);
      const sag = Math.sin(t * Math.PI) * 0.35;
      batch.sphere(0.035, glow(i % 2 ? "#fde68a" : "#fdba74"), x, height - 0.15 - sag, z, 1, 6);
    }
    batch.box(halfW * 2 - 0.4, 0.008, 0.008, "#18181b", 0, height - 0.25, z);
  }

  const tables: [number, number][] = [
    [-3.9, 0.4],
    [3.9, 0.4],
    [-3.9, 3],
    [3.9, 3],
  ];
  tables.forEach(([x, z], index) => {
    batch.cylinder(0.5, 0.5, 0.05, "#e7e5e4", x, 0.75, z, 20);
    batch.cylinder(0.04, 0.04, 0.75, "#18181b", x, 0.375, z, 8);
    batch.cylinder(0.25, 0.25, 0.03, "#18181b", x, 0.015, z, 12);
    for (const side of [-1, 1]) chair(batch, x + side * 0.75, z, -side * (Math.PI / 2), "#7c4a2a");
    prop(scene, "food/cup-saucer", { length: 0.16 }, x + 0.15, z - 0.12, index, 0.775);
    prop(scene, "food/" + ["croissant", "muffin", "donut", "cookie"][index]!, { length: 0.14 }, x - 0.15, z + 0.1, index, 0.775);
    solid(room, x, z, 2.1, 1.1);
  });

  for (const [x, z] of [
    [-halfW + 0.5, halfD - 0.5],
    [halfW - 0.5, halfD - 0.5],
    [-halfW + 0.5, counterZ + 1],
    [halfW - 0.5, counterZ + 1],
  ] as const) {
    plant(batch, x, z, 1.1, "#e7e5e4");
    solid(room, x, z, 0.6, 0.6);
  }

  for (const z of [-0.8, 2.2]) {
    for (const [x, rotation] of [
      [-halfW + 0.03, Math.PI / 2],
      [halfW - 0.03, -Math.PI / 2],
    ] as const) {
      batch.box(1.75, 1.35, 0.03, "#3b2a20", x, 1.9, z, rotation);
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshBasicMaterial({ color: "#cfe8f7" }));
      pane.position.set(x + (x < 0 ? 0.02 : -0.02), 1.9, z);
      pane.rotation.y = rotation;
      scene.add(pane);
      batch.box(0.06, 1.2, 0.04, "#3b2a20", x + (x < 0 ? 0.03 : -0.03), 1.9, z, rotation);
    }
  }
  for (const [x, rotation] of [
    [-halfW + 0.04, Math.PI / 2],
    [halfW - 0.04, -Math.PI / 2],
  ] as const) {
    poster(scene, artTexture(x < 0 ? 3 : 8), 0.6, 0.8, x, 2, 0.7, rotation, "#1c1917");
  }

  prop(scene, "furniture/bookcaseOpen", { height: 1.9 }, -3, halfD - 0.3);
  prop(scene, "furniture/books", { length: 0.3 }, -3.2, halfD - 0.3, 0, 1.25);
  solid(room, -3, halfD - 0.3, 1.2, 0.6);
  prop(scene, "furniture/coatRackStanding", { height: 1.8 }, 2, halfD - 0.4);
  solid(room, 2, halfD - 0.4, 0.5, 0.5);
  batch.at(3.5, 0, halfD - 0.35, 0, () => {
    batch.box(1.3, 0.9, 0.5, "#5a3720", 0, 0.45, 0);
    batch.box(1.35, 0.04, 0.55, "#e7e5e4", 0, 0.92, 0);
    for (let i = 0; i < 3; i++) batch.cylinder(0.05, 0.05, 0.16, ["#f8fafc", "#a16207", "#f5f5f4"][i]!, -0.4 + i * 0.25, 1.02, 0, 10);
    batch.box(0.25, 0.12, 0.15, "#f8fafc", 0.4, 1, 0);
  });
  solid(room, 3.5, halfD - 0.35, 1.4, 0.6);
  const station = signBoard("MILK · SUGAR · LIDS", "#2b1f18", "#fde68a", 1.2, 0.2);
  station.position.set(3.5, 1.5, halfD - 0.08);
  station.rotation.y = Math.PI;
  scene.add(station);
  prop(scene, "furniture/ceilingFan", { length: 1.4 }, -3.6, 1.2, 0, height - 0.5);
  prop(scene, "furniture/ceilingFan", { length: 1.4 }, 3.6, 1.2, 0, height - 0.5);
  clock(scene, -2, 2.7, halfD - 0.06, Math.PI, 0.22);

  const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 3.2), new THREE.MeshLambertMaterial({ color: "#7f1d1d", polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.004, 1.6);
  scene.add(rug);
}

function skylineTexture(): THREE.CanvasTexture {
  return canvasTexture(1024, 256, (ctx) => {
    const sky = ctx.createLinearGradient(0, 0, 0, 256);
    sky.addColorStop(0, "#7cc4f0");
    sky.addColorStop(1, "#dff1fb");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1024, 256);
    const random = seeded(23);
    let x = 0;
    while (x < 1024) {
      const w = 50 + random() * 90;
      const h = 70 + random() * 150;
      const tone = 120 + Math.floor(random() * 60);
      ctx.fillStyle = `rgb(${tone - 20},${tone},${tone + 20})`;
      ctx.fillRect(x, 256 - h, w - 6, h);
      ctx.fillStyle = "rgba(224,242,254,0.55)";
      for (let wy = 256 - h + 10; wy < 246; wy += 16) for (let wx = x + 6; wx < x + w - 14; wx += 14) if (random() < 0.8) ctx.fillRect(wx, wy, 7, 8);
      x += w;
    }
  });
}

function whiteboardTexture(): THREE.CanvasTexture {
  return canvasTexture(512, 280, (ctx) => {
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, 512, 280);
    ctx.lineWidth = 4;
    ctx.font = "22px monospace";
    ctx.textAlign = "center";
    const boxes: [string, string, number][] = [
      ["client", "#2563eb", 30],
      ["API", "#16a34a", 190],
      ["DB", "#9333ea", 350],
    ];
    for (const [label, color, bx] of boxes) {
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.strokeRect(bx, 30, 130, 56);
      ctx.fillText(label, bx + 65, 66);
    }
    ctx.strokeStyle = "#475569";
    ctx.beginPath();
    ctx.moveTo(160, 58);
    ctx.lineTo(190, 58);
    ctx.moveTo(320, 58);
    ctx.lineTo(350, 58);
    ctx.stroke();
    ctx.textAlign = "left";
    ctx.fillStyle = "#334155";
    ctx.fillText("GET /users/42  ->  200 OK", 30, 140);
    ctx.fillText("POST /users    ->  201", 30, 174);
    ctx.fillStyle = "#dc2626";
    ctx.fillText("TODO: write tests!", 30, 230);
    ctx.fillStyle = "#fde68a";
    ctx.fillRect(360, 150, 120, 100);
    ctx.fillStyle = "#78350f";
    ctx.textAlign = "center";
    ctx.font = "20px sans-serif";
    ctx.fillText("ship it", 420, 192);
    ctx.fillText("friday", 420, 220);
  });
}

function officeDesk(room: Room) {
  const { batch, counterZ } = room;
  const wood = "#8b5e3c";
  batch.box(3, 0.05, 1.2, "#b07a4f", 0, 0.76, counterZ);
  for (const side of [-1, 1]) batch.box(0.06, 0.74, 1.1, wood, side * 1.42, 0.37, counterZ);
  batch.box(2.8, 0.5, 0.04, wood, 0, 0.45, counterZ + 0.5);
  batch.box(2.8, 0.04, 0.05, "#fb923c", 0, 0.7, counterZ + 0.53);
  room.solids.push({ x: -1.5, z: counterZ - 0.6, w: 3, d: 1.2 });
}

function decorateOffice(room: Room) {
  const { scene, batch, halfW, halfD, counterZ, height } = room;
  lightPanels(room, [-3, 0, 3], [-2.5, 0.5, 3]);

  const logo = signBoard("BRIGHTLOOP", "#fb923c", "#ffffff", 3.2, 0.6);
  logo.position.set(0, 2.45, -halfD + 0.05);
  scene.add(logo);
  poster(scene, whiteboardTexture(), 2.4, 1.3, 3.5, 1.55, -halfD + 0.05, 0, "#94a3b8");
  batch.box(2.4, 0.05, 0.12, "#94a3b8", 3.5, 0.86, -halfD + 0.1);
  for (let i = 0; i < 3; i++) batch.box(0.12, 0.025, 0.025, ["#2563eb", "#16a34a", "#dc2626"][i]!, 3 + i * 0.2, 0.9, -halfD + 0.12);
  prop(scene, "furniture/bookcaseClosedWide", { height: 1.9 }, -3.6, -halfD + 0.3);
  prop(scene, "furniture/books", { length: 0.35 }, -3.8, -halfD + 0.3, 0, 1.92);
  prop(scene, "furniture/bookcaseOpen", { height: 1.9 }, -5.1, -halfD + 0.3);
  for (const x of [-2.2, 2.2]) {
    plant(batch, x, counterZ - 0.35, 1.3, "#f5f5f4");
    solid(room, x, counterZ - 0.35, 0.6, 0.6);
  }

  officeDesk(room);
  prop(scene, "furniture/computerScreen", { height: 0.42 }, -0.55, counterZ - 0.2, 0, 0.785);
  prop(scene, "furniture/computerKeyboard", { length: 0.45 }, -0.55, counterZ - 0.38, 0, 0.785);
  prop(scene, "furniture/chairDesk", { height: 1.05 }, 1.05, counterZ - 1.1, Math.PI * 0.8);
  batch.box(0.3, 0.012, 0.22, "#fefce8", 0.6, 0.79, counterZ + 0.15, 0.2);
  batch.box(0.15, 0.01, 0.01, "#1e3a8a", 0.62, 0.8, counterZ + 0.12, 0.6);
  batch.cylinder(0.045, 0.04, 0.1, "#f8fafc", 1.0, 0.835, counterZ - 0.1, 12);
  batch.cylinder(0.046, 0.046, 0.02, "#fb923c", 1.0, 0.86, counterZ - 0.1, 12);
  for (const x of [-0.7, 0.7]) {
    chair(batch, x, counterZ + 1.0, Math.PI, "#334155");
    solid(room, x, counterZ + 1.0, 0.5, 0.5);
  }

  poster(scene, skylineTexture(), 6.4, 1.7, -halfW + 0.03, 1.65, 0.6, Math.PI / 2, "#1f2937");
  for (let i = 0; i <= 4; i++) batch.box(0.06, 1.7, 0.06, "#1f2937", -halfW + 0.07, 1.65, 0.6 - 3.2 + i * 1.6);
  batch.box(0.25, 0.06, 6.5, "#e5e7eb", -halfW + 0.12, 0.78, 0.6);

  runner(room, "#475569", halfW - 1.6, 1.4, 2.6, 3);
  prop(scene, "furniture/loungeSofa", { length: 2 }, halfW - 0.55, 1.4, Math.PI / 2);
  solid(room, halfW - 0.55, 1.4, 1, 2.1);
  prop(scene, "furniture/tableCoffee", { length: 1 }, halfW - 1.8, 1.4, Math.PI / 2);
  solid(room, halfW - 1.8, 1.4, 0.6, 1);
  for (let i = 0; i < 2; i++) batch.box(0.22, 0.03, 0.3, ["#fb923c", "#38bdf8"][i]!, halfW - 1.85, 0.42 + i * 0.03, 1.2 + i * 0.3, i * 0.4);
  poster(scene, posterTexture("SHIP IT", "every friday", "#1e293b", "#fb923c"), 0.7, 0.93, halfW - 0.03, 1.9, 0.4, -Math.PI / 2);
  poster(scene, posterTexture("LEARN", "every day", "#1e293b", "#38bdf8"), 0.7, 0.93, halfW - 0.03, 1.9, 2.4, -Math.PI / 2);
  prop(scene, "furniture/sideTable", { height: 0.75 }, halfW - 0.4, 3.9);
  prop(scene, "furniture/kitchenCoffeeMachine", { height: 0.4 }, halfW - 0.4, 3.9, -Math.PI / 2, 0.75);
  solid(room, halfW - 0.4, 3.9, 0.6, 0.6);
  plant(batch, halfW - 0.45, -1.2, 1.2, "#f5f5f4");
  solid(room, halfW - 0.45, -1.2, 0.5, 0.5);

  prop(scene, "furniture/coatRackStanding", { height: 1.8 }, -2.4, halfD - 0.4);
  solid(room, -2.4, halfD - 0.4, 0.5, 0.5);
  prop(scene, "furniture/pottedPlant", { height: 1.3 }, -halfW + 0.5, halfD - 0.5);
  solid(room, -halfW + 0.5, halfD - 0.5, 0.6, 0.6);
  clock(scene, 2.4, height - 0.7, halfD - 0.06, Math.PI, 0.22);
}

interface InteriorStyle {
  wall: string;
  ceiling: string;
  floor: FloorStyle | null;
  npc: { shirt: string; skin: string; hair: string };
  board: { title: string; rows: string[] };
}

const STYLES: Record<string, InteriorStyle> = {
  cafe: {
    wall: "#efe3d0",
    ceiling: "#3b2a20",
    floor: null,
    npc: { shirt: "#047857", skin: "#f1c7a8", hair: "#3b2314" },
    board: { title: "MENU", rows: ["Latte · Cappuccino", "Americano · Mocha", "Blueberry muffin", "Whole · Oat · Almond"] },
  },
  pharmacy: {
    wall: "#f4fbf9",
    ceiling: "#f8fafc",
    floor: { a: "#d7e3df", b: "#c3d4cf", grout: "#9fb3ad", size: 0.6 },
    npc: { shirt: "#f8fafc", skin: "#c68863", hair: "#1c1917" },
    board: { title: "PHARMACY", rows: ["Pain relief", "Cold & Flu", "Allergy", "Prescriptions"] },
  },
  supermarket: {
    wall: "#fefce8",
    ceiling: "#f5f5f4",
    floor: { a: "#d6d0c4", b: "#b8ae9c", grout: "#8f8676", size: 0.5 },
    npc: { shirt: "#dc2626", skin: "#e0b088", hair: "#78350f" },
    board: { title: "CHECKOUT", rows: ["Aisle 1 · Produce", "Aisle 3 · Bakery", "Aisle 5 · Peanut butter", "Rewards members save"] },
  },
  airport: {
    wall: "#e2e8f0",
    ceiling: "#f1f5f9",
    floor: { a: "#9aa4ae", b: "#8a95a1", grout: "#6b7280", size: 1.2 },
    npc: { shirt: "#1e3a8a", skin: "#8d5a3b", hair: "#1c1917" },
    board: {
      title: "DEPARTURES",
      rows: Object.values(CHECKIN_FLIGHTS).map((flight) => `${flight.flight}  ${flight.city}  ${flight.departs}`),
    },
  },
  office: {
    wall: "#eef2f6",
    ceiling: "#f8fafc",
    floor: { a: "#4b5563", b: "#525c6b", grout: "#3f4753", size: 0.5 },
    npc: { shirt: "#334155", skin: "#d6a17c", hair: "#3f2a1d" },
    board: { title: "BRIGHTLOOP", rows: [] },
  },
};

const COUNTER_COLOR: Record<string, string> = { pharmacy: "#f8fafc", supermarket: "#e5e7eb", airport: "#e2e8f0" };

export function buildInterior(place: Place): Interior {
  const style = STYLES[place.id] ?? STYLES.cafe!;
  const cafe = place.id === "cafe";
  const halfW = place.id === "supermarket" ? 9 : 6;
  const halfD = place.id === "supermarket" ? 7 : 5;
  const office = place.id === "office";
  const height = place.id === "airport" ? 6 : office ? 3.2 : 3.4;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(style.wall);
  scene.add(cafe ? new THREE.HemisphereLight("#fff1dc", "#5a4030", 1.5) : new THREE.HemisphereLight("#ffffff", "#6b6b6b", 1.35));
  const sun = new THREE.DirectionalLight("#ffffff", 0.9);
  sun.position.set(3, 8, 6);
  scene.add(sun);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(halfW * 2, halfD * 2),
    new THREE.MeshLambertMaterial({ map: style.floor ? tiles(halfW * 2, halfD * 2, style.floor) : planks(halfW * 2, halfD * 2) }),
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(halfW * 2, halfD * 2),
    cafe ? flat(style.ceiling) : new THREE.MeshLambertMaterial({ map: ceilingGrid(halfW * 2, halfD * 2, style.ceiling) }),
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = height;
  scene.add(ceiling);
  const wallMaterial = new THREE.MeshLambertMaterial({ color: style.wall, side: THREE.DoubleSide });
  const walls: [number, number, number, number][] = [
    [0, -halfD, halfW * 2, 0],
    [0, halfD, halfW * 2, Math.PI],
    [-halfW, 0, halfD * 2, Math.PI / 2],
    [halfW, 0, halfD * 2, -Math.PI / 2],
  ];
  for (const [x, z, span, rotation] of walls) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(span, height), wallMaterial);
    wall.position.set(x, height / 2, z);
    wall.rotation.y = rotation;
    scene.add(wall);
  }

  const door = entranceDoor(place.color);
  door.position.z = halfD;
  scene.add(door);

  const batch = new Batch();
  const solids: RoomSolid[] = [];
  const counterZ = -halfD + 2.3;
  const room: Room = { scene, batch, solids, halfW, halfD, height, counterZ };
  if (!office) {
    const counter = box(6.4, 1.05, 0.9, cafe ? new THREE.MeshLambertMaterial({ map: slats() }) : (COUNTER_COLOR[place.id] ?? "#9ca3af"));
    counter.position.set(0, 0.525, counterZ);
    scene.add(counter);
    batch.box(6.6, 0.08, 1.05, cafe ? "#e9e4dc" : "#f5f5f4", 0, 1.09, counterZ);
    solids.push({ x: -3.3, z: counterZ - 0.55, w: 6.6, d: 1.1 });
  }
  solids.push({ x: -halfW, z: -halfD, w: halfW * 2, d: counterZ - 0.55 + halfD });

  const npc = makePerson(style.npc.shirt, style.npc.skin, style.npc.hair, "#1f2937");
  npc.group.position.set(0, 0, counterZ - 1);
  scene.add(npc.group);
  npc.arms[0].rotation.x = -0.5;
  npc.arms[1].rotation.x = -0.5;
  const face = attachFace(npc, style.npc.skin);

  if (cafe) decorateCafe(room, style.board);
  if (place.id === "pharmacy") decoratePharmacy(room);
  if (place.id === "supermarket") decorateSupermarket(room);
  if (place.id === "airport") decorateAirport(room, style.board.rows);
  if (office) decorateOffice(room);
  scene.add(batch.build());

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

