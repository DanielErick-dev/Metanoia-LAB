import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const materials = new Map<string, THREE.MeshLambertMaterial>();
export function flat(color: string): THREE.MeshLambertMaterial {
  let material = materials.get(color);
  if (!material) {
    material = new THREE.MeshLambertMaterial({ color });
    materials.set(color, material);
  }
  return material;
}

const glows = new Map<string, THREE.MeshBasicMaterial>();
export function glow(color: string): THREE.MeshBasicMaterial {
  let material = glows.get(color);
  if (!material) {
    material = new THREE.MeshBasicMaterial({ color });
    glows.set(color, material);
  }
  return material;
}

export function canvasTexture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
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

export function box(w: number, h: number, d: number, color: string | THREE.Material | THREE.Material[]): THREE.Mesh {
  const material = typeof color === "string" ? flat(color) : color;
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
}

export function signBoard(text: string, background: string, foreground: string, width: number, height: number): THREE.Group {
  const group = new THREE.Group();
  const material = new THREE.MeshBasicMaterial({ map: signTexture(text, background, foreground, 512, Math.round((512 * height) / width)) });
  const geometry = new THREE.PlaneGeometry(width, height);
  const front = new THREE.Mesh(geometry, material);
  front.position.z = 0.011;
  const back = new THREE.Mesh(geometry, material);
  back.rotation.y = Math.PI;
  back.position.z = -0.011;
  const edge = box(width + 0.04, height + 0.04, 0.02, "#e5e7eb");
  group.add(edge, front, back);
  return group;
}

export function hangingSign(parent: THREE.Object3D, text: string, background: string, foreground: string, x: number, y: number, z: number, width: number, rotation = 0, drop = 0.6) {
  const group = signBoard(text, background, foreground, width, width / 4);
  for (const side of [-1, 1]) {
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, drop, 4), flat("#52525b"));
    wire.position.set(side * width * 0.4, width / 8 + drop / 2, 0);
    group.add(wire);
  }
  group.position.set(x, y, z);
  group.rotation.y = rotation;
  parent.add(group);
}

type Paint = string | THREE.Material;

function paint(material: Paint): THREE.Material {
  return typeof material === "string" ? flat(material) : material;
}

export class Batch {
  private parts = new Map<THREE.Material, THREE.BufferGeometry[]>();
  private frame = new THREE.Matrix4();
  private local = new THREE.Matrix4();
  private euler = new THREE.Euler();
  private quaternion = new THREE.Quaternion();
  private position = new THREE.Vector3();
  private unit = new THREE.Vector3(1, 1, 1);

  add(geometry: THREE.BufferGeometry, material: Paint, x: number, y: number, z: number, ry = 0, rx = 0, rz = 0): this {
    this.euler.set(rx, ry, rz);
    this.quaternion.setFromEuler(this.euler);
    this.position.set(x, y, z);
    this.local.compose(this.position, this.quaternion, this.unit).premultiply(this.frame);
    const shaped = geometry.index ? geometry.toNonIndexed() : geometry;
    if (shaped !== geometry) geometry.dispose();
    shaped.applyMatrix4(this.local);
    const key = paint(material);
    const list = this.parts.get(key);
    if (list) list.push(shaped);
    else this.parts.set(key, [shaped]);
    return this;
  }

  box(w: number, h: number, d: number, material: Paint, x: number, y: number, z: number, ry = 0, rx = 0, rz = 0): this {
    return this.add(new THREE.BoxGeometry(w, h, d), material, x, y, z, ry, rx, rz);
  }

  cylinder(top: number, bottom: number, h: number, material: Paint, x: number, y: number, z: number, segments = 12, rx = 0, rz = 0): this {
    return this.add(new THREE.CylinderGeometry(top, bottom, h, segments), material, x, y, z, 0, rx, rz);
  }

  sphere(radius: number, material: Paint, x: number, y: number, z: number, squash = 1, segments = 10): this {
    return this.add(new THREE.SphereGeometry(radius, segments, Math.max(6, Math.round(segments * 0.7))).scale(1, squash, 1), material, x, y, z);
  }

  plane(w: number, h: number, material: Paint, x: number, y: number, z: number, ry = 0, rx = 0): this {
    return this.add(new THREE.PlaneGeometry(w, h), material, x, y, z, ry, rx);
  }

  at(x: number, y: number, z: number, ry: number, draw: () => void): this {
    const saved = this.frame.clone();
    this.euler.set(0, ry, 0);
    this.quaternion.setFromEuler(this.euler);
    this.position.set(x, y, z);
    this.frame = saved.clone().multiply(new THREE.Matrix4().compose(this.position, this.quaternion, this.unit));
    draw();
    this.frame = saved;
    return this;
  }

  build(): THREE.Group {
    const group = new THREE.Group();
    for (const [material, list] of this.parts) {
      const merged = mergeGeometries(list);
      list.forEach((geometry) => geometry.dispose());
      if (merged) group.add(new THREE.Mesh(merged, material));
    }
    this.parts.clear();
    return group;
  }
}

const labels = new Map<string, THREE.MeshLambertMaterial>();
function label(key: string, width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void): THREE.MeshLambertMaterial {
  let material = labels.get(key);
  if (!material) {
    material = new THREE.MeshLambertMaterial({ map: canvasTexture(width, height, draw) });
    labels.set(key, material);
  }
  return material;
}

const MED = [
  ["#2563eb", "IBU"],
  ["#dc2626", "FLU"],
  ["#16a34a", "ALLER"],
  ["#f97316", "VIT C"],
  ["#7c3aed", "SLEEP"],
  ["#0891b2", "COUGH"],
  ["#db2777", "D3"],
  ["#ca8a04", "ACID"],
  ["#0f766e", "ZINC"],
  ["#1e3a8a", "PAIN"],
] as const;

function medBox(index: number): THREE.MeshLambertMaterial {
  const [color, name] = MED[index % MED.length]!;
  return label(`med-${index % MED.length}`, 128, 128, (ctx) => {
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 128, 46);
    ctx.beginPath();
    ctx.moveTo(0, 46);
    ctx.quadraticCurveTo(64, 70, 128, 46);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 30px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(name, 64, 34);
    ctx.fillStyle = "#334155";
    ctx.font = "16px system-ui, sans-serif";
    ctx.fillText("200 mg", 64, 92);
    ctx.fillStyle = color;
    ctx.fillRect(18, 104, 92, 8);
  });
}

const CEREAL = [
  ["#dc2626", "#fde047", "CRUNCH"],
  ["#facc15", "#7c2d12", "OATS"],
  ["#2563eb", "#ffffff", "FLAKES"],
  ["#16a34a", "#fef9c3", "BRAN"],
  ["#7c3aed", "#fde68a", "LOOPS"],
  ["#ea580c", "#ffffff", "HONEY"],
] as const;

function cerealBox(index: number): THREE.MeshLambertMaterial {
  const [background, text, name] = CEREAL[index % CEREAL.length]!;
  return label(`cereal-${index % CEREAL.length}`, 128, 160, (ctx) => {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, 128, 160);
    ctx.fillStyle = text;
    ctx.font = "bold 26px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(name, 64, 36);
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.ellipse(64, 110, 42, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d97706";
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.arc(36 + (i % 5) * 14, 100 + Math.floor(i / 5) * 10, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

const CANS = ["#dc2626", "#16a34a", "#2563eb", "#f59e0b", "#7c3aed", "#0f766e", "#be123c"];

function canLabel(index: number): THREE.MeshLambertMaterial {
  const color = CANS[index % CANS.length]!;
  return label(`can-${index % CANS.length}`, 128, 64, (ctx) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 128, 64);
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 22, 128, 20);
    ctx.fillStyle = color;
    ctx.font = "bold 16px system-ui, sans-serif";
    ctx.fillText("SOUP", 10, 38);
    ctx.fillText("SOUP", 74, 38);
    ctx.fillStyle = "#a1a1aa";
    ctx.fillRect(0, 0, 128, 4);
    ctx.fillRect(0, 60, 128, 4);
  });
}

function bottleLabel(color: string): THREE.MeshLambertMaterial {
  return label(`bottle-${color}`, 64, 64, (ctx) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 22, 64, 22);
    ctx.fillStyle = color;
    ctx.fillRect(8, 30, 48, 4);
  });
}

const BOTTLES = ["#dc2626", "#16a34a", "#f97316", "#0ea5e9", "#facc15", "#a21caf"];

const jars = new Map<string, THREE.MeshLambertMaterial>();
function jar(color: string): THREE.MeshLambertMaterial {
  let material = jars.get(color);
  if (!material) {
    material = new THREE.MeshLambertMaterial({ color, transparent: true, opacity: 0.85 });
    jars.set(color, material);
  }
  return material;
}

export function pillBottle(batch: Batch, x: number, y: number, z: number, scale = 1) {
  batch.cylinder(0.035 * scale, 0.035 * scale, 0.1 * scale, bottleLabel("#b45309"), x, y + 0.05 * scale, z, 10);
  batch.cylinder(0.038 * scale, 0.038 * scale, 0.03 * scale, "#f8fafc", x, y + 0.115 * scale, z, 10);
}

export type Stock = "pharmacy" | "grocery" | "drinks" | "beauty";

const BEAUTY = ["#fbcfe8", "#f9a8d4", "#e9d5ff", "#fef3c7", "#fecaca", "#f5f5f4", "#bae6fd"];

export function stockRow(batch: Batch, random: () => number, stock: Stock, x0: number, x1: number, y: number, z: number, room: number) {
  let x = x0;
  while (x < x1 - 0.06) {
    const pick = random();
    const facings = 2 + Math.floor(random() * 4);
    const variant = Math.floor(random() * 20);
    for (let n = 0; n < facings && x < x1 - 0.06; n++) {
      if (stock === "pharmacy") {
        if (pick < 0.7) {
          const w = 0.09 + (variant % 3) * 0.02;
          const h = Math.min(room - 0.03, 0.13 + (variant % 4) * 0.025);
          batch.box(w, h, 0.07, medBox(variant), x + w / 2, y + h / 2, z);
          x += w + 0.012;
        } else {
          pillBottle(batch, x + 0.04, y, z, room > 0.2 ? 1.25 : 1);
          x += 0.1;
        }
      } else if (stock === "beauty") {
        const color = BEAUTY[variant % BEAUTY.length]!;
        if (pick < 0.5) {
          batch.cylinder(0.03, 0.03, 0.14, color, x + 0.03, y + 0.07, z, 8);
          batch.cylinder(0.012, 0.012, 0.04, "#18181b", x + 0.03, y + 0.16, z, 6);
          x += 0.075;
        } else {
          batch.box(0.07, 0.11, 0.05, color, x + 0.035, y + 0.055, z);
          x += 0.085;
        }
      } else if (stock === "drinks") {
        const color = BOTTLES[variant % BOTTLES.length]!;
        batch.cylinder(0.045, 0.045, 0.22, bottleLabel(color), x + 0.045, y + 0.11, z, 10);
        batch.cylinder(0.018, 0.04, 0.06, bottleLabel(color), x + 0.045, y + 0.25, z, 8);
        batch.cylinder(0.02, 0.02, 0.02, "#f8fafc", x + 0.045, y + 0.29, z, 8);
        x += 0.1;
      } else if (pick < 0.4) {
        const h = Math.min(room - 0.03, 0.3);
        batch.box(0.2, h, 0.07, cerealBox(variant), x + 0.1, y + h / 2, z);
        x += 0.215;
      } else if (pick < 0.75) {
        const stack = room > 0.3 ? 2 : 1;
        for (let level = 0; level < stack; level++) batch.cylinder(0.04, 0.04, 0.12, canLabel(variant), x + 0.04, y + 0.06 + level * 0.122, z, 10);
        x += 0.09;
      } else {
        const color = BOTTLES[variant % BOTTLES.length]!;
        batch.cylinder(0.05, 0.05, 0.12, jar(color), x + 0.05, y + 0.06, z, 10);
        batch.cylinder(0.052, 0.052, 0.03, "#fef3c7", x + 0.05, y + 0.135, z, 10);
        x += 0.115;
      }
    }
    x += 0.02;
  }
}

export interface ShelfOptions {
  width: number;
  height: number;
  depth: number;
  levels: number;
  double?: boolean;
  frame?: string;
  board?: string;
  tag?: string;
  header?: string;
  stock: Stock;
  seed: number;
}

export function shelfUnit(batch: Batch, options: ShelfOptions) {
  const { width, height, depth, levels, stock } = options;
  const random = seeded(options.seed);
  const frame = options.frame ?? "#9ca3af";
  const board = options.board ?? "#f4f4f5";
  const tag = options.tag ?? "#facc15";
  batch.box(width, height, 0.04, options.double ? frame : "#e4e4e7", 0, height / 2, options.double ? 0 : -depth / 2 + 0.02);
  for (const side of [-1, 1]) batch.box(0.05, height, depth, frame, side * (width / 2 - 0.025), height / 2, 0);
  batch.box(width, 0.12, depth, frame, 0, 0.06, 0);
  const faces = options.double ? [-1, 1] : [1];
  const gap = (height - 0.2) / levels;
  for (let level = 0; level < levels; level++) {
    const y = 0.12 + level * gap;
    batch.box(width - 0.1, 0.03, depth, board, 0, y + 0.015, 0);
    for (const face of faces) {
      batch.box(width - 0.1, 0.05, 0.012, tag, 0, y, face * (depth / 2 + 0.006));
      for (let t = 0; t < 4; t++) batch.box(0.06, 0.035, 0.004, "#ffffff", -width / 2 + 0.2 + t * (width / 4), y, face * (depth / 2 + 0.014));
      batch.at(0, 0, face * (options.double ? depth / 4 : 0.02), face === 1 ? 0 : Math.PI, () => {
        stockRow(batch, random, stock, -width / 2 + 0.08, width / 2 - 0.08, y + 0.03, 0, gap - 0.04);
      });
    }
  }
  batch.box(width, 0.04, depth, frame, 0, height, 0);
  if (options.header) {
    for (const face of faces) batch.box(width, 0.2, 0.03, options.header, 0, height + 0.12, face * (depth / 2 - 0.02));
  }
}

export function plant(batch: Batch, x: number, z: number, size = 1, pot = "#e7e5e4") {
  batch.cylinder(0.22 * size, 0.17 * size, 0.42 * size, pot, x, 0.21 * size, z, 12);
  batch.cylinder(0.2 * size, 0.2 * size, 0.02, "#3f2a1d", x, 0.42 * size, z, 12);
  const random = seeded(Math.round(x * 100 + z * 7));
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2 + random();
    const lean = 0.35 + random() * 0.3;
    const length = (0.5 + random() * 0.35) * size;
    batch.add(
      new THREE.SphereGeometry(0.13 * size, 6, 4).scale(0.6, 1, 2.2),
      random() < 0.5 ? "#3f7d3a" : "#4d9147",
      x + Math.cos(angle) * length * 0.45,
      0.42 * size + length * 0.55,
      z + Math.sin(angle) * length * 0.45,
      -angle + Math.PI / 2,
      -lean,
    );
  }
}

export function chair(batch: Batch, x: number, z: number, ry: number, color: string, legs = "#18181b") {
  batch.at(x, 0, z, ry, () => {
    batch.box(0.44, 0.05, 0.44, color, 0, 0.46, 0);
    batch.box(0.44, 0.45, 0.05, color, 0, 0.71, -0.2);
    for (const [lx, lz] of [
      [-0.19, -0.19],
      [0.19, -0.19],
      [-0.19, 0.19],
      [0.19, 0.19],
    ] as const)
      batch.box(0.035, 0.46, 0.035, legs, lx, 0.23, lz);
  });
}

export function clock(parent: THREE.Object3D, x: number, y: number, z: number, ry: number, radius = 0.25) {
  const texture = canvasTexture(128, 128, (ctx) => {
    ctx.fillStyle = "#fafafa";
    ctx.beginPath();
    ctx.arc(64, 64, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#18181b";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.fillRect(64 + Math.cos(a) * 50 - 3, 64 + Math.sin(a) * 50 - 3, 6, 6);
    }
    ctx.strokeStyle = "#18181b";
    ctx.lineCap = "round";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(64, 64);
    ctx.lineTo(64, 30);
    ctx.moveTo(64, 64);
    ctx.lineTo(90, 72);
    ctx.stroke();
  });
  const group = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius + 0.03, radius + 0.03, 0.05, 24), flat("#27272a"));
  rim.rotation.x = Math.PI / 2;
  const face = new THREE.Mesh(new THREE.CircleGeometry(radius, 24), new THREE.MeshBasicMaterial({ map: texture }));
  face.position.z = 0.03;
  group.add(rim, face);
  group.position.set(x, y, z);
  group.rotation.y = ry;
  parent.add(group);
}

export function poster(parent: THREE.Object3D, texture: THREE.Texture, w: number, h: number, x: number, y: number, z: number, ry: number, frame = "#27272a") {
  const group = new THREE.Group();
  group.add(box(w + 0.08, h + 0.08, 0.04, frame));
  const art = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texture }));
  art.position.z = 0.025;
  group.add(art);
  group.position.set(x, y, z);
  group.rotation.y = ry;
  parent.add(group);
}

export function posterTexture(title: string, subtitle: string, background: string, accent: string): THREE.CanvasTexture {
  return canvasTexture(256, 340, (ctx) => {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, 256, 340);
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(128, 150, 80, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    ctx.beginPath();
    ctx.arc(100, 120, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    let size = 40;
    ctx.font = `bold ${size}px system-ui, sans-serif`;
    while (ctx.measureText(title).width > 230 && size > 14) {
      size -= 2;
      ctx.font = `bold ${size}px system-ui, sans-serif`;
    }
    ctx.fillText(title, 128, 280);
    ctx.font = "20px system-ui, sans-serif";
    ctx.fillText(subtitle, 128, 312);
  });
}

export function outsideTexture(): THREE.CanvasTexture {
  return canvasTexture(256, 256, (ctx) => {
    const sky = ctx.createLinearGradient(0, 0, 0, 160);
    sky.addColorStop(0, "#bfe3fb");
    sky.addColorStop(1, "#eef7fd");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(0, 70, 70, 90);
    ctx.fillStyle = "#a8a29e";
    ctx.fillRect(180, 50, 76, 110);
    ctx.fillStyle = "#cbd5e1";
    for (let y = 80; y < 150; y += 18) for (let x = 8; x < 64; x += 18) ctx.fillRect(x, y, 10, 10);
    for (let y = 62; y < 150; y += 18) for (let x = 188; x < 250; x += 18) ctx.fillRect(x, y, 10, 10);
    ctx.fillStyle = "#a3a3a3";
    ctx.fillRect(0, 160, 256, 30);
    ctx.fillStyle = "#3f3f46";
    ctx.fillRect(0, 190, 256, 66);
    ctx.fillStyle = "#facc15";
    ctx.fillRect(0, 222, 256, 4);
  });
}

export function entranceDoor(accent: string): THREE.Group {
  const group = new THREE.Group();
  const outside = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.6), new THREE.MeshBasicMaterial({ map: outsideTexture() }));
  outside.position.set(0, 1.3, -0.02);
  outside.rotation.y = Math.PI;
  group.add(outside);
  const batch = new Batch();
  const metal = "#3f3f46";
  batch.box(0.12, 2.75, 0.16, metal, -1.2, 1.375, -0.08);
  batch.box(0.12, 2.75, 0.16, metal, 1.2, 1.375, -0.08);
  batch.box(2.52, 0.14, 0.16, metal, 0, 2.68, -0.08);
  batch.box(0.06, 2.6, 0.08, metal, 0, 1.3, -0.1);
  for (const side of [-1, 1]) {
    batch.box(1.08, 0.06, 0.06, metal, side * 0.57, 0.04, -0.1);
    batch.box(0.7, 0.05, 0.05, "#d4d4d8", side * 0.55, 1.05, -0.2);
    for (const end of [-0.33, 0.33]) batch.box(0.04, 0.04, 0.1, "#d4d4d8", side * 0.55 + end, 1.05, -0.15);
  }
  batch.box(2.2, 0.01, 1.2, "#27272a", 0, 0.005, -0.75);
  group.add(batch.build());
  const glass = new THREE.MeshLambertMaterial({ color: "#d6ecf5", transparent: true, opacity: 0.35, emissive: new THREE.Color(accent), emissiveIntensity: 0.15, depthWrite: false });
  for (const side of [-1, 1]) {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 2.55), glass);
    pane.position.set(side * 0.57, 1.3, -0.1);
    pane.rotation.y = Math.PI;
    group.add(pane);
  }
  const exit = signBoard("EXIT", "#15803d", "#ffffff", 0.9, 0.3);
  exit.position.set(0, 3, -0.15);
  exit.rotation.y = Math.PI;
  group.add(exit);
  return group;
}
