import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { INTERSECTIONS } from "./traffic";
import { fitModel, loadModel } from "./models";
import { Batch, glow, seeded, signBoard } from "./props";
import { PARK, PARKED_CARS, WORLD_H, WORLD_W, PLACES, POND, ROAD_HALF, ROADS_X, ROADS_Y, Rect, SIDEWALK, STREET_PROPS, TREES } from "./world";

const S = 0.1;

export const CAR_MODELS = ["sedan", "suv", "taxi", "van", "hatchback-sports", "delivery", "police", "sedan", "suv", "taxi"].map(
  (name) => `/models/kenney/cars/${name}.glb`,
);

const BUILDINGS = "abcdefghijklmn".split("").map((letter) => `/models/kenney/commercial/building-${letter}.glb`);
const TOWERS = "abcde".split("").map((letter) => `/models/kenney/commercial/building-skyscraper-${letter}.glb`);
const BUILDING_FRONT = Math.PI;

export function kenneyBlock(scene: THREE.Scene, rect: Rect, fallback: THREE.Object3D, seed: number) {
  const random = seeded(seed);
  const w = rect.w * S;
  const d = rect.h * S;
  const cols = Math.max(1, Math.round(w / 11));
  const rows = Math.max(1, Math.round(d / 11));
  const cw = w / cols;
  const cd = d / rows;
  const cells: { x: number; z: number; url: string; yaw: number }[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = rect.x * S + cw * (col + 0.5);
      const z = rect.y * S + cd * (row + 0.5);
      const fx = cols === 1 ? 0 : col === 0 ? -1 : col === cols - 1 ? 1 : 0;
      const fz = rows === 1 ? 1 : row === 0 ? -1 : row === rows - 1 ? 1 : 0;
      const dir = fz !== 0 && (fx === 0 || random() < 0.5) ? { x: 0, z: fz } : { x: fx || 1, z: 0 };
      const tower = random() < 0.22;
      const list = tower ? TOWERS : BUILDINGS;
      cells.push({ x, z, url: list[Math.floor(random() * list.length)]!, yaw: Math.atan2(dir.x, dir.z) + BUILDING_FRONT });
    }
  }
  Promise.all(cells.map((cell) => loadModel(cell.url)))
    .then((models) => {
      scene.add(merged(models.map((source, index) => ({ source, length: Math.min(cw, cd) * 0.96, yaw: cells[index]!.yaw, x: cells[index]!.x, z: cells[index]!.z }))));
      fallback.visible = false;
    })
    .catch(() => {});
}

interface Placed {
  source: THREE.Object3D;
  length?: number;
  height?: number;
  yaw: number;
  x: number;
  z: number;
}

const KEEP = new Set(["position", "normal", "uv"]);

function merged(parts: Placed[]): THREE.Group {
  const byMaterial = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const group = new THREE.Group();
  for (const part of parts) {
    const fitted = fitModel(part.source, part.length ? { length: part.length } : { height: part.height ?? 1 }, part.yaw);
    fitted.position.set(part.x, 0.06, part.z);
    fitted.updateMatrixWorld(true);
    fitted.traverse((node) => {
      const mesh = node as THREE.Mesh;
      if (!mesh.isMesh) return;
      if (Array.isArray(mesh.material)) {
        const copy = mesh.clone();
        copy.applyMatrix4(mesh.matrixWorld);
        group.add(copy);
        return;
      }
      const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
      for (const name of Object.keys(geometry.attributes)) if (!KEEP.has(name)) geometry.deleteAttribute(name);
      if (!geometry.getAttribute("normal")) geometry.computeVertexNormals();
      if (!geometry.getAttribute("uv")) geometry.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(geometry.getAttribute("position").count * 2), 2));
      geometry.morphAttributes = {};
      geometry.applyMatrix4(mesh.matrixWorld);
      const list = byMaterial.get(mesh.material) ?? [];
      list.push(geometry);
      byMaterial.set(mesh.material, list);
    });
  }
  for (const [material, list] of byMaterial) {
    const geometry = mergeGeometries(list, false);
    if (geometry) group.add(new THREE.Mesh(geometry, material));
    else list.forEach((part) => group.add(new THREE.Mesh(part, material)));
  }
  return group;
}

const NATURE_TREES = ["tree_oak", "tree_default", "tree_detailed", "tree_fat", "tree_pineRoundA", "tree_tall"].map((name) => `/models/kenney/nature/${name}.glb`);

export function decorateOutskirts(scene: THREE.Scene) {
  const batch = new Batch();
  const W = WORLD_W * S;
  const H = WORLD_H * S;
  const road = 8;
  const walk = 2.5;
  const reach = road + walk;
  const asphalt = "#3a3d42";
  batch.plane(W + reach * 2, road, asphalt, W / 2, 0.012, -road / 2, 0, -Math.PI / 2);
  batch.plane(W + reach * 2, road, asphalt, W / 2, 0.012, H + road / 2, 0, -Math.PI / 2);
  batch.plane(road, H, asphalt, -road / 2, 0.012, H / 2, 0, -Math.PI / 2);
  batch.plane(road, H, asphalt, W + road / 2, 0.012, H / 2, 0, -Math.PI / 2);
  batch.box(W + reach * 2, 0.14, walk, "#a8a29e", W / 2, 0.07, -road - walk / 2);
  batch.box(W + reach * 2, 0.14, walk, "#a8a29e", W / 2, 0.07, H + road + walk / 2);
  batch.box(walk, 0.14, H + road * 2, "#a8a29e", -road - walk / 2, 0.07, H / 2);
  batch.box(walk, 0.14, H + road * 2, "#a8a29e", W + road + walk / 2, 0.07, H / 2);
  for (let x = 2; x < W; x += 6) {
    batch.plane(3, 0.15, "#e7e5e4", x, 0.02, -road / 2, 0, -Math.PI / 2);
    batch.plane(3, 0.15, "#e7e5e4", x, 0.02, H + road / 2, 0, -Math.PI / 2);
  }
  for (let z = 2; z < H; z += 6) {
    batch.plane(0.15, 3, "#e7e5e4", -road / 2, 0.02, z, 0, -Math.PI / 2);
    batch.plane(0.15, 3, "#e7e5e4", W + road / 2, 0.02, z, 0, -Math.PI / 2);
  }
  const rail = (x: number, z: number, length: number, alongX: boolean) => {
    const w = alongX ? length : 0.08;
    const d = alongX ? 0.08 : length;
    batch.box(alongX ? length : 0.3, 0.45, alongX ? 0.3 : length, "#9ca3af", x, 0.225, z);
    batch.box(w, 0.06, d, "#52525b", x, 1.05, z);
    batch.box(w, 0.05, d, "#52525b", x, 0.75, z);
    const steps = Math.floor(length / 2.5);
    for (let i = 0; i <= steps; i++) {
      const t = -length / 2 + (i * length) / steps;
      batch.box(0.07, 0.65, 0.07, "#52525b", alongX ? x + t : x, 0.75, alongX ? z : z + t);
    }
  };
  rail(W / 2, -0.15, W, true);
  rail(W / 2, H + 0.15, W, true);
  rail(-0.15, H / 2, H, false);
  rail(W + 0.15, H / 2, H, false);
  scene.add(batch.build());

  const random = seeded(913);
  const cell = 15;
  const cells: { url: string; length?: number; height?: number; yaw: number; x: number; z: number }[] = [];
  const ring = (count: number, at: (i: number, row: number) => { x: number; z: number }, facing: { x: number; z: number }, nature: boolean) => {
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < count; i++) {
        const spot = at(i, row);
        if (nature) {
          cells.push({ url: NATURE_TREES[Math.floor(random() * NATURE_TREES.length)]!, height: 7 + random() * 6, yaw: random() * Math.PI * 2, x: spot.x + (random() - 0.5) * 6, z: spot.z + (random() - 0.5) * 6 });
          continue;
        }
        const tower = row > 0 && random() < 0.35 + row * 0.2;
        const list = tower ? TOWERS : BUILDINGS;
        cells.push({ url: list[Math.floor(random() * list.length)]!, length: cell * (0.86 + random() * 0.1), yaw: Math.atan2(facing.x, facing.z) + BUILDING_FRONT, x: spot.x, z: spot.z });
      }
    }
  };
  const start = reach + cell / 2 + 0.5;
  const across = Math.ceil((W + reach * 2 + cell * 6) / cell);
  const down = Math.ceil(H / cell) + 1;
  const cityEdge = 1700 * S;
  ring(across, (i, row) => ({ x: -reach - cell * 3 + cell * (i + 0.5), z: -start - row * cell }), { x: 0, z: 1 }, false);
  ring(across, (i, row) => ({ x: -reach - cell * 3 + cell * (i + 0.5), z: H + start + row * cell }), { x: 0, z: -1 }, false);
  ring(down, (i, row) => ({ x: -start - row * cell, z: cell * (i + 0.5) - cell / 2 }), { x: 1, z: 0 }, false);
  ring(down, (i, row) => ({ x: W + start + row * cell, z: cell * (i + 0.5) - cell / 2 }), { x: -1, z: 0 }, W > cityEdge);
  const urls = [...new Set(cells.map((item) => item.url))];
  Promise.all(urls.map((url) => loadModel(url)))
    .then((models) => {
      const byUrl = new Map(urls.map((url, index) => [url, models[index]!]));
      scene.add(merged(cells.map((item) => ({ ...item, source: byUrl.get(item.url)! }))));
    })
    .catch(() => {});
}

function lamp(batch: Batch, x: number, z: number, ry: number) {
  batch.at(x, 0, z, ry, () => {
    batch.cylinder(0.18, 0.22, 0.4, "#27272a", 0, 0.2, 0, 10);
    batch.cylinder(0.07, 0.1, 5.6, "#3f3f46", 0, 2.9, 0, 8);
    batch.box(0.08, 0.08, 1.5, "#3f3f46", 0, 5.65, 0.72);
    batch.box(0.32, 0.14, 0.6, "#27272a", 0, 5.6, 1.45);
    batch.box(0.26, 0.03, 0.5, glow("#fef3c7"), 0, 5.52, 1.45);
  });
}

export interface SignalLamps {
  index: number;
  axis: "x" | "y";
  red: THREE.MeshBasicMaterial;
  yellow: THREE.MeshBasicMaterial;
  green: THREE.MeshBasicMaterial;
  shown: string;
}

function signalLamps(index: number, axis: "x" | "y"): SignalLamps {
  const lamp = () => new THREE.MeshBasicMaterial({ color: "#3f3f46" });
  return { index, axis, red: lamp(), yellow: lamp(), green: lamp(), shown: "" };
}

function trafficLight(batch: Batch, x: number, z: number, ry: number, lamps: SignalLamps) {
  batch.at(x, 0, z, ry, () => {
    batch.cylinder(0.08, 0.1, 3.4, "#27272a", 0, 1.7, 0, 8);
    batch.box(0.36, 1, 0.3, "#18181b", 0, 3.2, 0.05);
    batch.box(0.4, 1.04, 0.04, "#facc15", 0, 3.2, -0.12);
    const lights: [number, THREE.Material][] = [
      [3.52, lamps.red],
      [3.2, lamps.yellow],
      [2.88, lamps.green],
    ];
    for (const [y, material] of lights) {
      batch.cylinder(0.1, 0.1, 0.04, material, 0, y, 0.21, 12, Math.PI / 2);
      batch.box(0.26, 0.04, 0.12, "#18181b", 0, y + 0.13, 0.25);
    }
    batch.box(0.25, 0.35, 0.18, "#18181b", 0.18, 1.3, 0.05);
    batch.box(0.16, 0.12, 0.01, glow("#f8fafc"), 0.18, 1.35, 0.145);
  });
}

function bench(batch: Batch, x: number, z: number, ry: number) {
  batch.at(x, 0, z, ry, () => {
    for (let i = 0; i < 3; i++) batch.box(1.6, 0.04, 0.12, "#92400e", 0, 0.46, -0.15 + i * 0.14);
    for (let i = 0; i < 2; i++) batch.box(1.6, 0.1, 0.03, "#92400e", 0, 0.65 + i * 0.16, -0.25, 0, -0.15);
    for (const side of [-0.7, 0.7]) {
      batch.box(0.06, 0.46, 0.45, "#27272a", side, 0.23, 0);
      batch.box(0.06, 0.5, 0.05, "#27272a", side, 0.7, -0.26, 0, -0.15);
    }
  });
}

function bin(batch: Batch, x: number, z: number) {
  batch.cylinder(0.26, 0.22, 0.85, "#166534", x, 0.425, z, 12);
  batch.cylinder(0.28, 0.28, 0.06, "#14532d", x, 0.88, z, 12);
  batch.cylinder(0.16, 0.16, 0.02, "#18181b", x, 0.915, z, 10);
}

function hydrant(batch: Batch, x: number, z: number) {
  batch.cylinder(0.14, 0.16, 0.6, "#dc2626", x, 0.3, z, 10);
  batch.sphere(0.14, "#dc2626", x, 0.62, z, 0.8);
  batch.cylinder(0.05, 0.05, 0.42, "#b91c1c", x, 0.42, z, 8, 0, Math.PI / 2);
  batch.cylinder(0.04, 0.04, 0.08, "#facc15", x, 0.75, z, 8);
}

function newsBox(batch: Batch, x: number, z: number, ry: number, color: string) {
  batch.at(x, 0, z, ry, () => {
    batch.box(0.5, 0.9, 0.45, color, 0, 0.55, 0);
    batch.box(0.4, 0.3, 0.01, "#e0f2fe", 0, 0.75, 0.23);
    for (const lx of [-0.2, 0.2]) batch.box(0.04, 0.1, 0.4, "#27272a", lx, 0.05, 0);
  });
}

function flowers(batch: Batch, x: number, z: number, random: () => number) {
  batch.cylinder(1.1, 1.2, 0.3, "#78716c", x, 0.15, z, 16);
  batch.cylinder(1, 1, 0.04, "#3f2a1d", x, 0.31, z, 16);
  const colors = ["#f43f5e", "#facc15", "#a855f7", "#fb923c", "#f8fafc"];
  for (let i = 0; i < 26; i++) {
    const angle = random() * Math.PI * 2;
    const r = Math.sqrt(random()) * 0.85;
    batch.sphere(0.1, i % 3 ? colors[Math.floor(random() * colors.length)]! : "#3f7d3a", x + Math.cos(angle) * r, 0.42 + random() * 0.08, z + Math.sin(angle) * r, 0.8, 6);
  }
}

function crosswalk(batch: Batch, material: THREE.Material, cx: number, cz: number, across: "x" | "z") {
  for (let i = -3.5; i <= 3.5; i += 1) {
    const x = across === "x" ? cx + i : cx;
    const z = across === "x" ? cz : cz + i;
    batch.plane(across === "x" ? 0.5 : 2.6, across === "x" ? 2.6 : 0.5, material, x, 0.02, z, 0, -Math.PI / 2);
  }
}

function model(parent: THREE.Object3D, url: string, size: { height?: number; length?: number }, x: number, z: number, ry = 0, y = 0.06) {
  const holder = new THREE.Group();
  holder.position.set(x, y, z);
  parent.add(holder);
  loadModel(url)
    .then((source) => holder.add(fitModel(source, size, ry)))
    .catch(() => {});
}

function insidePond(x: number, y: number, margin: number): boolean {
  return ((x - POND.cx) / (POND.rx + margin)) ** 2 + ((y - POND.cy) / (POND.ry + margin)) ** 2 < 1;
}

function decoratePark(scene: THREE.Scene) {
  const random = seeded(2024);
  const nature = (name: string) => `/models/kenney/nature/${name}.glb`;
  const grass = 0.08;
  for (let i = 0; i < 9; i++) {
    const angle = random() * Math.PI * 2;
    const r = 0.2 + random() * 0.6;
    const x = POND.cx + Math.cos(angle) * POND.rx * r;
    const y = POND.cy + Math.sin(angle) * POND.ry * r;
    model(scene, nature(i % 3 ? "lily_large" : "lily_small"), { length: i % 3 ? 1.1 : 0.7 }, x * S, y * S, random() * 6, 0.11);
  }
  model(scene, "/models/kenney/watercraft/boat-row-small.glb", { length: 3 }, (POND.cx + 35) * S, (POND.cy - 12) * S, 0.6, 0.05);
  model(scene, nature("canoe"), { length: 3.2 }, (POND.cx - POND.rx + 8) * S, (POND.cy + 18) * S, 1.9, 0.12);
  model(scene, "/models/kenney/watercraft/buoy.glb", { height: 0.9 }, (POND.cx - 30) * S, (POND.cy - 20) * S, 0, 0.05);
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2 + random() * 0.2;
    const x = POND.cx + Math.cos(angle) * (POND.rx + 6);
    const y = POND.cy + Math.sin(angle) * (POND.ry + 6);
    const large = i % 5 === 0;
    model(scene, nature(large ? "rock_largeA" : i % 2 ? "rock_smallA" : "rock_smallC"), { length: large ? 1.6 : 0.7 + random() * 0.4 }, x * S, y * S, random() * 6, grass);
  }

  const inner = { x: PARK.x + SIDEWALK + 12, y: PARK.y + SIDEWALK + 12, w: PARK.w - SIDEWALK * 2 - 24, h: PARK.h - SIDEWALK * 2 - 24 };
  const spots: { x: number; y: number }[] = [];
  const free = (x: number, y: number, gap: number) =>
    !insidePond(x, y, 34) &&
    !TREES.some((tree) => Math.hypot(tree.x - x, tree.y - y) < gap) &&
    !spots.some((spot) => Math.hypot(spot.x - x, spot.y - y) < 14) &&
    Math.abs(x - POND.cx) > 8;
  const scatter = (count: number, gap: number, place: (x: number, y: number, index: number) => void) => {
    let placed = 0;
    for (let tries = 0; tries < count * 12 && placed < count; tries++) {
      const x = inner.x + random() * inner.w;
      const y = inner.y + random() * inner.h;
      if (!free(x, y, gap)) continue;
      spots.push({ x, y });
      place(x * S, y * S, placed);
      placed++;
    }
  };
  const bushes = ["plant_bush", "plant_bushLarge", "plant_bushDetailed"];
  scatter(18, 22, (x, z, i) => model(scene, nature(bushes[i % 3]!), { length: 1.2 + random() * 0.8 }, x, z, random() * 6, grass));
  const flowers = ["flower_redA", "flower_yellowA", "flower_purpleA"];
  scatter(30, 16, (x, z, i) => {
    for (let k = 0; k < 3; k++) model(scene, nature(flowers[(i + k) % 3]!), { height: 0.35 + random() * 0.2 }, x + (k - 1) * 0.35, z + (random() - 0.5) * 0.5, random() * 6, grass);
  });
  scatter(26, 14, (x, z) => model(scene, nature("grass_large"), { length: 0.6 }, x, z, random() * 6, grass));
  scatter(4, 24, (x, z, i) => model(scene, nature(i % 2 ? "stump_round" : "log"), { length: i % 2 ? 0.7 : 1.8 }, x, z, random() * 6, grass));
  scatter(5, 20, (x, z) => model(scene, nature("mushroom_red"), { height: 0.3 }, x, z, random() * 6, grass));

  const top = PARK.y + SIDEWALK;
  const bottom = POND.cy - POND.ry - 30;
  for (let y = top + 8; y < bottom; y += 14) {
    if (TREES.some((tree) => Math.hypot(tree.x - POND.cx, tree.y - y) < 14)) continue;
    model(scene, nature("path_stone"), { length: 1.2 }, POND.cx * S, y * S, (y % 3) * 0.5, grass);
  }
  model(scene, nature("sign"), { height: 1.4 }, (POND.cx + 14) * S, (top + 10) * S, Math.PI, grass);
}

export function decorateStreets(scene: THREE.Scene): SignalLamps[] {
  const signals: SignalLamps[] = [];
  const batch = new Batch();
  const random = seeded(77);
  const crossing = new THREE.MeshLambertMaterial({ color: "#f5f5f4", polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });

  for (const item of STREET_PROPS) {
    const x = item.x * S;
    const z = item.y * S;
    if (item.kind === "lamp") lamp(batch, x, z, item.ry);
    else if (item.kind === "tree") {
      model(scene, `/models/kenney/suburban/${item.k % 3 ? "tree-large" : "tree-small"}.glb`, { height: item.k % 3 ? 6.5 : 4.5 }, x, z, item.k);
      batch.box(1.2, 0.08, 1.2, "#57534e", x, 0.065, z);
    } else if (item.kind === "bench") bench(batch, x, z, item.ry);
    else if (item.kind === "bin") bin(batch, x, z);
    else if (item.kind === "hydrant") hydrant(batch, x, z);
    else if (item.kind === "newsbox") newsBox(batch, x, z, item.ry, ["#1d4ed8", "#dc2626", "#ca8a04"][Math.floor(random() * 3)]!);
  }

  for (const rx of ROADS_X) {
    for (const ry of ROADS_Y) {
      const x = rx * S;
      const z = ry * S;
      const offset = (ROAD_HALF + 14) * S;
      crosswalk(batch, crossing, x, z - offset, "x");
      crosswalk(batch, crossing, x, z + offset, "x");
      crosswalk(batch, crossing, x - offset, z, "z");
      crosswalk(batch, crossing, x + offset, z, "z");
      const corner = (ROAD_HALF + 3) * S;
      const index = INTERSECTIONS.findIndex((point) => point.x === rx && point.y === ry);
      const vertical = signalLamps(index, "y");
      const horizontal = signalLamps(index, "x");
      signals.push(vertical, horizontal);
      trafficLight(batch, x - corner, z - corner, Math.PI, vertical);
      trafficLight(batch, x + corner, z - corner, -Math.PI / 2, horizontal);
      trafficLight(batch, x + corner, z + corner, 0, vertical);
      trafficLight(batch, x - corner, z + corner, Math.PI / 2, horizontal);
    }
  }

  const parkRandom = seeded(5);
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 + 0.3;
    const x = POND.cx + Math.cos(angle) * (POND.rx + 22);
    const y = POND.cy + Math.sin(angle) * (POND.ry + 22);
    bench(batch, x * S, y * S, Math.atan2(POND.cx - x, POND.cy - y));
  }
  for (const [fx, fy] of [
    [PARK.x + 60, PARK.y + 60],
    [PARK.x + PARK.w - 60, PARK.y + 60],
    [PARK.x + 60, PARK.y + PARK.h - 60],
    [PARK.x + PARK.w - 60, PARK.y + PARK.h - 60],
  ] as const) {
    flowers(batch, fx * S, fy * S, parkRandom);
  }

  decoratePark(scene);

  const busX = 1020 * S;
  const busZ = 755 * S;
  batch.cylinder(0.05, 0.05, 2.8, "#71717a", busX, 1.4, busZ, 8);
  const busSign = signBoard("BUS 42", "#1d4ed8", "#ffffff", 0.7, 0.35);
  busSign.position.set(busX, 2.6, busZ);
  scene.add(busSign);
  bench(batch, busX + 2, busZ - 0.4, 0);

  const cafe = PLACES.find((place) => place.id === "cafe");
  if (cafe) {
    const sx = (cafe.door.x + 60) * S;
    const sz = (cafe.door.y + 4) * S;
    batch.at(sx, 0, sz, 0, () => {
      batch.box(0.6, 0.9, 0.04, "#1f2a24", 0, 0.5, 0.18, 0, -0.35);
      batch.box(0.6, 0.9, 0.04, "#1f2a24", 0, 0.5, -0.18, 0, 0.35);
      batch.box(0.66, 0.05, 0.05, "#6b4226", 0, 0.92, 0);
    });
  }
  for (const [x, z] of [
    [1688, 360],
    [1688, 382],
    [1688, 404],
  ] as const) {
    model(scene, "/models/kenney/roads/construction-cone.glb", { height: 0.7 }, x * S, z * S);
  }
  model(scene, "/models/kenney/roads/construction-barrier.glb", { length: 2 }, 1688 * S, 428 * S, Math.PI / 2);

  const parked = ["sedan", "suv", "hatchback-sports", "van", "taxi", "sedan", "suv", "delivery"];
  for (const car of PARKED_CARS) {
    model(scene, `/models/kenney/cars/${parked[car.color % parked.length]}.glb`, { length: 4.3 }, car.x * S, car.y * S, car.facing === 1 ? Math.PI : 0);
  }

  scene.add(batch.build());
  return signals;
}
