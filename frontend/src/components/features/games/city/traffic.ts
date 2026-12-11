import { LANES, Lane, Point, ROADS_X, ROADS_Y, ROAD_HALF, WALK_LOOPS } from "./world";

export type Axis = "x" | "y";
export type Light = "green" | "yellow" | "red";

export const INTERSECTIONS: Point[] = ROADS_X.flatMap((x) => ROADS_Y.map((y) => ({ x, y })));

const GREEN = 10;
const YELLOW = 2.5;
const CLEARANCE = 3;
const HALF = GREEN + YELLOW + CLEARANCE;
const CYCLE = HALF * 2;

export const STOP_GAP = ROAD_HALF + 14 + 13 + 22 + 4;

export function signal(index: number, axis: Axis, time: number): Light {
  const shifted = (((time + index * 7.3) % CYCLE) + CYCLE) % CYCLE;
  const local = axis === "x" ? shifted : (shifted + HALF) % CYCLE;
  if (local < GREEN) return "green";
  if (local < GREEN + YELLOW) return "yellow";
  return "red";
}

export interface LaneStop {
  index: number;
  center: number;
}

export const LANE_STOPS: LaneStop[][] = LANES.map((lane: Lane) => {
  const road = lane.axis === "x" ? ROADS_Y.find((y) => Math.abs(lane.fixed - y) < ROAD_HALF) : ROADS_X.find((x) => Math.abs(lane.fixed - x) < ROAD_HALF);
  if (road === undefined) return [];
  return INTERSECTIONS.flatMap((point, index) => {
    const onRoad = lane.axis === "x" ? point.y === road : point.x === road;
    if (!onRoad) return [];
    const center = lane.axis === "x" ? point.x : point.y;
    return center > lane.from && center < lane.to ? [{ index, center }] : [];
  });
});

export function stopAhead(laneIndex: number, position: number, time: number): number | null {
  const lane = LANES[laneIndex]!;
  let best: number | null = null;
  for (const stop of LANE_STOPS[laneIndex]!) {
    const line = stop.center - lane.direction * STOP_GAP;
    const distance = (line - position) * lane.direction;
    if (distance < -2 || distance > 120) continue;
    const light = signal(stop.index, lane.axis, time);
    if (light === "green" || (light === "yellow" && distance < 20)) continue;
    if (best === null || distance < best) best = distance;
  }
  return best;
}

export interface WalkNode extends Point {
  edges: number[];
}

export interface WalkEdge {
  a: number;
  b: number;
  length: number;
  inward: Point | null;
  crossing: { index: number; axis: Axis } | null;
}

export const WALK_NODES: WalkNode[] = [];
export const WALK_EDGES: WalkEdge[] = [];

function link(a: number, b: number, inward: Point | null, crossing: WalkEdge["crossing"]) {
  const from = WALK_NODES[a]!;
  const to = WALK_NODES[b]!;
  const id = WALK_EDGES.length;
  WALK_EDGES.push({ a, b, length: Math.hypot(to.x - from.x, to.y - from.y), inward, crossing });
  from.edges.push(id);
  to.edges.push(id);
}

for (const loop of WALK_LOOPS) {
  const { x, y, w, h } = loop.rect;
  const first = WALK_NODES.length;
  for (const corner of [
    { x, y },
    { x: x + w, y },
    { x: x + w, y: y + h },
    { x, y: y + h },
  ])
    WALK_NODES.push({ ...corner, edges: [] });
  link(first, first + 1, { x: 0, y: 1 }, null);
  link(first + 1, first + 2, { x: -1, y: 0 }, null);
  link(first + 2, first + 3, { x: 0, y: -1 }, null);
  link(first + 3, first, { x: 1, y: 0 }, null);
}

INTERSECTIONS.forEach((point, index) => {
  const near = WALK_NODES.map((node, id) => ({ node, id })).filter(({ node }) => Math.abs(node.x - point.x) < 80 && Math.abs(node.y - point.y) < 80);
  for (let i = 0; i < near.length; i++) {
    for (let j = i + 1; j < near.length; j++) {
      const a = near[i]!;
      const b = near[j]!;
      if (Math.abs(a.node.y - b.node.y) < 1) link(a.id, b.id, null, { index, axis: "y" });
      else if (Math.abs(a.node.x - b.node.x) < 1) link(a.id, b.id, null, { index, axis: "x" });
    }
  }
});

export function canCross(edge: WalkEdge, time: number): boolean {
  if (!edge.crossing) return true;
  return signal(edge.crossing.index, edge.crossing.axis, time) === "red";
}
