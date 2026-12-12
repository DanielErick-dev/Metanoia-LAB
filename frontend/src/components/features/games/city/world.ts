import type { SituationKind } from "@/lib/types/dialogue";

export interface Point {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type Side = "north" | "south" | "east" | "west";

export const WORLD_W = 2400;
export const WORLD_H = 1600;
export const CITY_W = 1700;
export const ROAD_HALF = 40;
export const SIDEWALK = 22;
export const LANE_OFFSET = 20;
export const PLAYER_RADIUS = 5;

export const ROADS_X = [300, 900, 1500];
export const ROADS_Y = [300, 800, 1300];
export const HIGHWAY: Rect = { x: CITY_W, y: 800 - ROAD_HALF, w: 80, h: ROAD_HALF * 2 };

const CELL_X = [0, 300, 900, 1500, CITY_W];
const CELL_Y = [0, 300, 800, 1300, WORLD_H];

export interface Block extends Rect {
  col: number;
  row: number;
}

export const BLOCKS: Block[] = CELL_Y.slice(0, -1).flatMap((y0, row) =>
  CELL_X.slice(0, -1).map((x0, col) => {
    const x1 = CELL_X[col + 1]!;
    const y1 = CELL_Y[row + 1]!;
    const left = x0 === 0 ? 0 : x0 + ROAD_HALF;
    const top = y0 === 0 ? 0 : y0 + ROAD_HALF;
    const right = x1 === CITY_W ? CITY_W : x1 - ROAD_HALF;
    const bottom = y1 === WORLD_H ? WORLD_H : y1 - ROAD_HALF;
    return { x: left, y: top, w: right - left, h: bottom - top, col, row };
  }),
);

export function blockAt(col: number, row: number): Block {
  return BLOCKS.find((block) => block.col === col && block.row === row)!;
}

export interface Place {
  id: string;
  kind: SituationKind;
  name: string;
  title: string;
  color: string;
  sign: string;
  building: Rect;
  door: Point;
  side: Side;
}

export const PLACES: Place[] = [
  {
    id: "cafe",
    kind: "cafe",
    name: "Coffee Shop",
    title: "Cafeteria",
    color: "#34d399",
    sign: "COFFEE",
    building: { x: 362, y: 540, w: 230, h: 198 },
    door: { x: 477, y: 738 },
    side: "south",
  },
  {
    id: "pharmacy",
    kind: "pharmacy",
    name: "Pharmacy",
    title: "Farmácia",
    color: "#2dd4bf",
    sign: "PHARMACY",
    building: { x: 608, y: 540, w: 230, h: 198 },
    door: { x: 723, y: 738 },
    side: "south",
  },
  {
    id: "supermarket",
    kind: "supermarket",
    name: "Supermarket",
    title: "Supermercado",
    color: "#fbbf24",
    sign: "MARKET",
    building: { x: 362, y: 862, w: 476, h: 220 },
    door: { x: 600, y: 862 },
    side: "north",
  },
  {
    id: "airport",
    kind: "checkin",
    name: "Airport · Check-in",
    title: "Aeroporto: check-in",
    color: "#60a5fa",
    sign: "AIRPORT",
    building: { x: 1780, y: 640, w: 260, h: 320 },
    door: { x: 1780, y: 800 },
    side: "west",
  },
  {
    id: "office",
    kind: "interview",
    name: "Brightloop · Job interview",
    title: "Entrevista de emprego (dev)",
    color: "#fb923c",
    sign: "BRIGHTLOOP",
    building: { x: 1198, y: 540, w: 240, h: 198 },
    door: { x: 1318, y: 738 },
    side: "south",
  },
];

export const PARK = blockAt(2, 2);
export const POND = { cx: 1200, cy: 1050, rx: 90, ry: 55 };
export const PARKING: Rect = { x: 362, y: 1100, w: 476, h: 138 };
export const AIRPORT_ZONE: Rect = { x: CITY_W, y: 0, w: WORLD_W - CITY_W, h: WORLD_H };
export const RUNWAY: Rect = { x: 2160, y: 80, w: 100, h: 1440 };

const SPECIAL_FILLERS: Record<string, Rect[]> = {
  "1,1": [{ x: 362, y: 362, w: 476, h: 160 }],
  "2,1": [
    { x: 962, y: 540, w: 220, h: 198 },
    { x: 962, y: 362, w: 476, h: 160 },
  ],
  "1,2": [],
  "2,2": [],
};

function fillerBuildings(block: Block): Rect[] {
  const special = SPECIAL_FILLERS[`${block.col},${block.row}`];
  if (special) return special;
  const inner = { x: block.x + SIDEWALK, y: block.y + SIDEWALK, w: block.w - SIDEWALK * 2, h: block.h - SIDEWALK * 2 };
  const gap = 18;
  const columns = Math.max(1, Math.round(inner.w / 240));
  const rows = Math.max(1, Math.round(inner.h / 200));
  const w = (inner.w - gap * (columns - 1)) / columns;
  const h = (inner.h - gap * (rows - 1)) / rows;
  const list: Rect[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < columns; c++) list.push({ x: inner.x + c * (w + gap), y: inner.y + r * (h + gap), w, h });
  }
  return list;
}

export const FILLERS: Rect[] = BLOCKS.flatMap(fillerBuildings);

export interface ParkedCar {
  x: number;
  y: number;
  facing: 1 | -1;
  color: number;
}

export const PARKED_CARS: ParkedCar[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((stall): ParkedCar[] => {
  const x = PARKING.x + 33 + stall * 46;
  if (x > PARKING.x + PARKING.w - 20) return [];
  const list: ParkedCar[] = [];
  if (stall % 2 === 0 || stall === 3) list.push({ x, y: PARKING.y + 30, facing: 1, color: stall });
  if (stall % 3 !== 1) list.push({ x, y: PARKING.y + PARKING.h - 30, facing: -1, color: stall + 4 });
  return list;
});

export const SOLIDS: Rect[] = [
  ...FILLERS,
  ...PLACES.map((place) => place.building),
  ...PARKED_CARS.map((car) => ({ x: car.x - 10, y: car.y - 22, w: 20, h: 44 })),
];

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export const TREE_RADIUS = 12;

export const TREES: Point[] = (() => {
  const random = seededRandom(7);
  const list: Point[] = [];
  for (let i = 0; i < 40; i++) {
    const x = PARK.x + SIDEWALK + 30 + random() * (PARK.w - SIDEWALK * 2 - 60);
    const y = PARK.y + SIDEWALK + 30 + random() * (PARK.h - SIDEWALK * 2 - 60);
    if (Math.hypot((x - POND.cx) / (POND.rx + 40), (y - POND.cy) / (POND.ry + 40)) < 1) continue;
    if (list.some((tree) => Math.hypot(tree.x - x, tree.y - y) < 45)) continue;
    list.push({ x, y });
  }
  return list;
})();

function circleHitsRect(point: Point, radius: number, rect: Rect): boolean {
  const nearestX = Math.max(rect.x, Math.min(point.x, rect.x + rect.w));
  const nearestY = Math.max(rect.y, Math.min(point.y, rect.y + rect.h));
  return (point.x - nearestX) ** 2 + (point.y - nearestY) ** 2 < radius * radius;
}

function insidePond(point: Point, radius: number): boolean {
  const dx = (point.x - POND.cx) / (POND.rx + radius);
  const dy = (point.y - POND.cy) / (POND.ry + radius);
  return dx * dx + dy * dy < 1;
}

export type PropKind = "lamp" | "tree" | "bench" | "bin" | "hydrant" | "newsbox" | "signal" | "seat";

export interface StreetProp extends Point {
  kind: PropKind;
  radius: number;
  ry: number;
  out: Point;
  k: number;
  half?: Point;
}

const PROP_RADIUS: Record<PropKind, number> = { lamp: 1.5, tree: 5, bench: 9, bin: 3, hydrant: 2, newsbox: 3, signal: 2, seat: 8 };

function hitsProp(point: Point, radius: number, item: StreetProp): boolean {
  if (Math.abs(point.x - item.x) > 20 || Math.abs(point.y - item.y) > 20) return false;
  if (item.half) return circleHitsRect(point, radius, { x: item.x - item.half.x, y: item.y - item.half.y, w: item.half.x * 2, h: item.half.y * 2 });
  return Math.hypot(point.x - item.x, point.y - item.y) < item.radius + radius;
}

function prop(kind: PropKind, x: number, y: number, ry: number, out: Point, k: number): StreetProp {
  const item: StreetProp = { kind, x, y, ry, out, k, radius: PROP_RADIUS[kind] };
  if (kind === "bench") item.half = out.y !== 0 ? { x: 9, y: 4 } : { x: 4, y: 9 };
  return item;
}

function insideSolid(x: number, y: number): boolean {
  return SOLIDS.some((rect) => x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h);
}

function blocksOpening(x: number, y: number, out: Point): boolean {
  const along = { x: Math.abs(out.y), y: Math.abs(out.x) };
  const depth = SIDEWALK + 4;
  const inner = (t: number) => insideSolid(x - out.x * depth + along.x * t, y - out.y * depth + along.y * t);
  const gap = [-16, -8, 0, 8, 16].some((t) => !inner(t));
  return gap && (inner(-45) || inner(45));
}

export const STREET_PROPS: StreetProp[] = (() => {
  const doors = PLACES.map((place) => place.door);
  const list: StreetProp[] = [];
  for (const block of BLOCKS) {
    const edges: { from: Point; to: Point; out: Point }[] = [];
    const curb = 4;
    if (block.y > 0) edges.push({ from: { x: block.x, y: block.y + curb }, to: { x: block.x + block.w, y: block.y + curb }, out: { x: 0, y: -1 } });
    if (block.y + block.h < WORLD_H) edges.push({ from: { x: block.x, y: block.y + block.h - curb }, to: { x: block.x + block.w, y: block.y + block.h - curb }, out: { x: 0, y: 1 } });
    if (block.x > 0) edges.push({ from: { x: block.x + curb, y: block.y }, to: { x: block.x + curb, y: block.y + block.h }, out: { x: -1, y: 0 } });
    if (block.x + block.w < CITY_W) edges.push({ from: { x: block.x + block.w - curb, y: block.y }, to: { x: block.x + block.w - curb, y: block.y + block.h }, out: { x: 1, y: 0 } });
    const park = block.x === PARK.x && block.y === PARK.y;
    edges.forEach((edge, edgeIndex) => {
      const length = Math.hypot(edge.to.x - edge.from.x, edge.to.y - edge.from.y);
      const steps = Math.floor((length - 60) / 70);
      const ry = Math.atan2(edge.out.x, edge.out.y);
      for (let k = 0; k <= steps; k++) {
        const t = (30 + k * ((length - 60) / Math.max(1, steps))) / length;
        const x = edge.from.x + (edge.to.x - edge.from.x) * t;
        const y = edge.from.y + (edge.to.y - edge.from.y) * t;
        if (doors.some((door) => Math.hypot(door.x - x, door.y - y) < 60)) continue;
        if (blocksOpening(x, y, edge.out)) continue;
        const slot = (k + edgeIndex) % 4;
        if (slot === 0) list.push(prop("lamp", x, y, ry, edge.out, k));
        else if (slot === 2) {
          if (!park) list.push(prop("tree", x, y, ry, edge.out, k));
        } else if (slot === 1 && k % 2 === 0) {
          list.push(prop("bench", x, y, ry, edge.out, k));
          const binX = x + (edge.out.y !== 0 ? 12 : 0);
          const binY = y + (edge.out.x !== 0 ? 12 : 0);
          if (!blocksOpening(binX, binY, edge.out)) list.push(prop("bin", binX, binY, ry, edge.out, k));
        } else if (slot === 3) list.push(prop(k % 3 === 0 ? "hydrant" : k % 3 === 1 ? "newsbox" : "bin", x, y, ry, edge.out, k));
      }
    });
  }
  for (const rx of ROADS_X) {
    for (const ry of ROADS_Y) {
      const corner = ROAD_HALF + 3;
      for (const [sx, sy] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ] as const)
        list.push(prop("signal", rx + sx * corner, ry + sy * corner, 0, { x: sx, y: sy }, 0));
    }
  }
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 + 0.3;
    list.push(prop("seat", POND.cx + Math.cos(angle) * (POND.rx + 22), POND.cy + Math.sin(angle) * (POND.ry + 22), 0, { x: 0, y: 0 }, 0));
  }
  list.push(prop("seat", 1040, 751, 0, { x: 0, y: 0 }, 0));
  list.push(prop("signal", 1020, 755, 0, { x: 0, y: 0 }, 0));
  for (const y of [360, 382, 404, 428]) list.push(prop("signal", 1688, y, 0, { x: 0, y: 0 }, 0));
  return list;
})();

export function blocked(point: Point, radius = PLAYER_RADIUS): boolean {
  if (point.x < radius || point.y < radius || point.x > WORLD_W - radius || point.y > WORLD_H - radius) return true;
  if (insidePond(point, radius)) return true;
  if (TREES.some((tree) => Math.hypot(point.x - tree.x, point.y - tree.y) < TREE_RADIUS + radius)) return true;
  if (STREET_PROPS.some((item) => hitsProp(point, radius, item))) return true;
  return SOLIDS.some((rect) => circleHitsRect(point, radius, rect));
}

export function move(from: Point, dx: number, dy: number, radius = PLAYER_RADIUS): Point {
  let next = { ...from };
  if (dx !== 0 && !blocked({ x: next.x + dx, y: next.y }, radius)) next = { x: next.x + dx, y: next.y };
  if (dy !== 0 && !blocked({ x: next.x, y: next.y + dy }, radius)) next = { x: next.x, y: next.y + dy };
  return next;
}

const OUTWARD: Record<Side, Point> = {
  north: { x: 0, y: -1 },
  south: { x: 0, y: 1 },
  east: { x: 1, y: 0 },
  west: { x: -1, y: 0 },
};

export function doorstep(place: Place, distance = 20): Point {
  const out = OUTWARD[place.side];
  return { x: place.door.x + out.x * distance, y: place.door.y + out.y * distance };
}

export const ENTER_DISTANCE = 46;

export function nearestPlace(point: Point): Place | null {
  let best: Place | null = null;
  let bestDistance = ENTER_DISTANCE;
  for (const place of PLACES) {
    const spot = doorstep(place, 14);
    const distance = Math.hypot(point.x - spot.x, point.y - spot.y);
    if (distance < bestDistance) {
      best = place;
      bestDistance = distance;
    }
  }
  return best;
}

export const START: Point = { x: 340, y: 780 };

export interface Loop {
  rect: Rect;
  perimeter: number;
}

export const WALK_LOOPS: Loop[] = BLOCKS.map((block) => {
  const rect = { x: block.x + SIDEWALK / 2, y: block.y + SIDEWALK / 2, w: block.w - SIDEWALK, h: block.h - SIDEWALK };
  return { rect, perimeter: 2 * (rect.w + rect.h) };
});

export function pointOnLoop(loop: Loop, distance: number): { point: Point; heading: number } {
  const { x, y, w, h } = loop.rect;
  let d = ((distance % loop.perimeter) + loop.perimeter) % loop.perimeter;
  if (d < w) return { point: { x: x + d, y }, heading: 0 };
  d -= w;
  if (d < h) return { point: { x: x + w, y: y + d }, heading: Math.PI / 2 };
  d -= h;
  if (d < w) return { point: { x: x + w - d, y: y + h }, heading: Math.PI };
  d -= w;
  return { point: { x, y: y + h - d }, heading: -Math.PI / 2 };
}

export interface Lane {
  axis: "x" | "y";
  fixed: number;
  from: number;
  to: number;
  direction: 1 | -1;
}

export const LANES: Lane[] = [
  ...ROADS_Y.flatMap((y): Lane[] => {
    const to = y === 800 ? HIGHWAY.x + HIGHWAY.w : CITY_W;
    return [
      { axis: "x", fixed: y + LANE_OFFSET, from: 0, to, direction: 1 },
      { axis: "x", fixed: y - LANE_OFFSET, from: 0, to, direction: -1 },
    ];
  }),
  ...ROADS_X.flatMap((x): Lane[] => [
    { axis: "y", fixed: x - LANE_OFFSET, from: 0, to: WORLD_H, direction: 1 },
    { axis: "y", fixed: x + LANE_OFFSET, from: 0, to: WORLD_H, direction: -1 },
  ]),
];

export function lanePoint(lane: Lane, position: number): Point {
  return lane.axis === "x" ? { x: position, y: lane.fixed } : { x: lane.fixed, y: position };
}
