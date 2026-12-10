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
export const PLAYER_RADIUS = 10;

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
    { x: 1198, y: 540, w: 240, h: 198 },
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

export const SOLIDS: Rect[] = [...FILLERS, ...PLACES.map((place) => place.building)];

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

export function blocked(point: Point, radius = PLAYER_RADIUS): boolean {
  if (point.x < radius || point.y < radius || point.x > WORLD_W - radius || point.y > WORLD_H - radius) return true;
  if (insidePond(point, radius)) return true;
  if (TREES.some((tree) => Math.hypot(point.x - tree.x, point.y - tree.y) < TREE_RADIUS + radius)) return true;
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
