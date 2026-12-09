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
  Point,
  ROADS_X,
  ROADS_Y,
  ROAD_HALF,
  RUNWAY,
  Rect,
  SIDEWALK,
  WORLD_H,
  WORLD_W,
} from "./world";

const FONT = "600 14px ui-sans-serif, system-ui, sans-serif";
const ROOFS = ["#3a404b", "#433b36", "#373d46", "#3d3a44", "#35403f"];

function roundRect(ctx: CanvasRenderingContext2D, rect: Rect, radius: number) {
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, radius);
}

function drawRoof(ctx: CanvasRenderingContext2D, rect: Rect, color: string) {
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  roundRect(ctx, { x: rect.x + 6, y: rect.y + 8, w: rect.w, h: rect.h }, 6);
  ctx.fill();
  ctx.fillStyle = color;
  roundRect(ctx, rect, 6);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = 3;
  roundRect(ctx, { x: rect.x + 8, y: rect.y + 8, w: rect.w - 16, h: rect.h - 16 }, 4);
  ctx.stroke();
  const units = Math.max(1, Math.floor(rect.w / 70));
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  for (let i = 0; i < units; i++) {
    ctx.fillRect(rect.x + 18 + i * 60, rect.y + 18, 26, 18);
  }
}

function drawSignRoof(ctx: CanvasRenderingContext2D, place: Place) {
  const rect = place.building;
  drawRoof(ctx, rect, "#2b313a");
  ctx.fillStyle = `${place.color}40`;
  roundRect(ctx, { x: rect.x + 12, y: rect.y + 12, w: rect.w - 24, h: rect.h - 24 }, 6);
  ctx.fill();
  ctx.fillStyle = place.color;
  ctx.font = "800 26px ui-sans-serif, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const vertical = rect.h > rect.w * 1.1;
  ctx.save();
  ctx.translate(rect.x + rect.w / 2, rect.y + rect.h / 2);
  if (vertical) ctx.rotate(-Math.PI / 2);
  ctx.fillText(place.sign, 0, 0);
  ctx.restore();

  ctx.fillStyle = "#fef3c7";
  const doorW = 34;
  const thick = 8;
  const { x, y } = place.door;
  if (place.side === "south" || place.side === "north") {
    ctx.fillRect(x - doorW / 2, place.side === "south" ? y - thick : y, doorW, thick);
    ctx.fillStyle = place.color;
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(x - 30 + i * 12, place.side === "south" ? y : y - 10, 6, 10);
    }
  } else {
    ctx.fillRect(place.side === "west" ? x : x - thick, y - doorW / 2, thick, doorW);
    ctx.fillStyle = place.color;
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(place.side === "west" ? x - 10 : x, y - 30 + i * 12, 10, 6);
    }
  }
}

function drawCrosswalks(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  for (const x of ROADS_X) {
    for (const y of ROADS_Y) {
      for (let i = -3; i <= 3; i++) {
        ctx.fillRect(x + i * 11 - 3, y - ROAD_HALF - 18, 6, 14);
        ctx.fillRect(x + i * 11 - 3, y + ROAD_HALF + 4, 6, 14);
        ctx.fillRect(x - ROAD_HALF - 18, y + i * 11 - 3, 14, 6);
        ctx.fillRect(x + ROAD_HALF + 4, y + i * 11 - 3, 14, 6);
      }
    }
  }
}

function drawRoads(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#2d3138";
  for (const x of ROADS_X) ctx.fillRect(x - ROAD_HALF, 0, ROAD_HALF * 2, WORLD_H);
  for (const y of ROADS_Y) ctx.fillRect(0, y - ROAD_HALF, CITY_W, ROAD_HALF * 2);
  ctx.fillRect(HIGHWAY.x, HIGHWAY.y, HIGHWAY.w, HIGHWAY.h);

  ctx.strokeStyle = "#d4a72c";
  ctx.lineWidth = 2;
  ctx.setLineDash([22, 18]);
  ctx.beginPath();
  for (const x of ROADS_X) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, WORLD_H);
  }
  for (const y of ROADS_Y) {
    ctx.moveTo(0, y);
    ctx.lineTo(y === 800 ? HIGHWAY.x + HIGHWAY.w : CITY_W, y);
  }
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawPark(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#2c5236";
  ctx.fillRect(PARK.x + SIDEWALK, PARK.y + SIDEWALK, PARK.w - SIDEWALK * 2, PARK.h - SIDEWALK * 2);
  ctx.strokeStyle = "#8b8f7a";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(PARK.x + 30, PARK.y + 30);
  ctx.quadraticCurveTo(PARK.x + PARK.w / 2, PARK.y + PARK.h / 2 - 60, PARK.x + PARK.w - 30, PARK.y + PARK.h - 30);
  ctx.moveTo(PARK.x + PARK.w - 30, PARK.y + 30);
  ctx.quadraticCurveTo(PARK.x + PARK.w / 2 - 80, PARK.y + PARK.h / 2, PARK.x + 30, PARK.y + PARK.h - 30);
  ctx.stroke();
  ctx.fillStyle = "#1e3a8a";
  ctx.beginPath();
  ctx.ellipse(POND.cx, POND.cy, POND.rx, POND.ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#3b82f6";
  ctx.lineWidth = 3;
  ctx.stroke();
  const trees: Point[] = [
    { x: 1000, y: 900 },
    { x: 1080, y: 930 },
    { x: 1390, y: 900 },
    { x: 1330, y: 960 },
    { x: 990, y: 1190 },
    { x: 1060, y: 1210 },
    { x: 1400, y: 1200 },
    { x: 1320, y: 1170 },
    { x: 1230, y: 900 },
    { x: 1130, y: 1200 },
  ];
  for (const tree of trees) {
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.beginPath();
    ctx.arc(tree.x + 5, tree.y + 6, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1f4a2b";
    ctx.beginPath();
    ctx.arc(tree.x, tree.y, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2e6b3e";
    ctx.beginPath();
    ctx.arc(tree.x - 6, tree.y - 6, 12, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawParking(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#33373e";
  ctx.fillRect(PARKING.x, PARKING.y, PARKING.w, PARKING.h);
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = 2;
  for (let x = PARKING.x + 10; x < PARKING.x + PARKING.w; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, PARKING.y + 8);
    ctx.lineTo(x, PARKING.y + 52);
    ctx.moveTo(x, PARKING.y + PARKING.h - 52);
    ctx.lineTo(x, PARKING.y + PARKING.h - 8);
    ctx.stroke();
  }
  const parked = ["#b91c1c", "#1d4ed8", "#e5e7eb", "#15803d", "#a16207", "#6b21a8"];
  parked.forEach((color, i) => {
    drawCarShape(ctx, { x: PARKING.x + 33 + i * 92, y: PARKING.y + 30 }, Math.PI / 2, color);
  });
}

function drawAirport(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#30353d";
  ctx.fillRect(AIRPORT_ZONE.x, AIRPORT_ZONE.y, AIRPORT_ZONE.w, AIRPORT_ZONE.h);
  ctx.fillStyle = "#24282e";
  ctx.fillRect(RUNWAY.x, RUNWAY.y, RUNWAY.w, RUNWAY.h);
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  for (let y = RUNWAY.y + 80; y < RUNWAY.y + RUNWAY.h - 80; y += 70) {
    ctx.fillRect(RUNWAY.x + RUNWAY.w / 2 - 3, y, 6, 36);
  }
  for (const y of [RUNWAY.y + 14, RUNWAY.y + RUNWAY.h - 50]) {
    for (let i = 0; i < 6; i++) ctx.fillRect(RUNWAY.x + 10 + i * 15, y, 8, 36);
  }
  ctx.strokeStyle = "#d4a72c";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(2040, 800);
  ctx.lineTo(2160, 800);
  ctx.moveTo(2040, 700);
  ctx.lineTo(2100, 700);
  ctx.lineTo(2100, 300);
  ctx.lineTo(2160, 300);
  ctx.stroke();
  drawPlane(ctx, { x: 2095, y: 520 }, Math.PI / 2);
  drawPlane(ctx, { x: 2210, y: 1180 }, 0);
  drawPlane(ctx, { x: 1910, y: 1150 }, Math.PI);
}

function drawPlane(ctx: CanvasRenderingContext2D, at: Point, angle: number) {
  ctx.save();
  ctx.translate(at.x, at.y);
  ctx.rotate(angle);
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.translate(8, 10);
  planePath(ctx);
  ctx.fill();
  ctx.translate(-8, -10);
  ctx.fillStyle = "#cbd5e1";
  planePath(ctx);
  ctx.fill();
  ctx.restore();
}

function planePath(ctx: CanvasRenderingContext2D) {
  ctx.beginPath();
  ctx.moveTo(0, -70);
  ctx.quadraticCurveTo(10, -60, 9, -20);
  ctx.lineTo(70, 10);
  ctx.lineTo(70, 22);
  ctx.lineTo(9, 10);
  ctx.lineTo(7, 50);
  ctx.lineTo(26, 62);
  ctx.lineTo(26, 70);
  ctx.lineTo(0, 64);
  ctx.lineTo(-26, 70);
  ctx.lineTo(-26, 62);
  ctx.lineTo(-7, 50);
  ctx.lineTo(-9, 10);
  ctx.lineTo(-70, 22);
  ctx.lineTo(-70, 10);
  ctx.lineTo(-9, -20);
  ctx.quadraticCurveTo(-10, -60, 0, -70);
  ctx.closePath();
}

export function drawCarShape(ctx: CanvasRenderingContext2D, at: Point, angle: number, color: string) {
  ctx.save();
  ctx.translate(at.x, at.y);
  ctx.rotate(angle);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.roundRect(-20, -9, 46, 24, 6);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(-23, -11, 46, 22, 6);
  ctx.fill();
  ctx.fillStyle = "rgba(15,23,42,0.85)";
  ctx.beginPath();
  ctx.roundRect(4, -8, 10, 16, 3);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-16, -8, 7, 16, 3);
  ctx.fill();
  ctx.fillStyle = "#fde68a";
  ctx.fillRect(21, -9, 3, 5);
  ctx.fillRect(21, 4, 3, 5);
  ctx.restore();
}

export function buildStaticLayer(): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = WORLD_W;
  canvas.height = WORLD_H;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#1c2026";
  ctx.fillRect(0, 0, WORLD_W, WORLD_H);
  drawAirport(ctx);
  for (const block of BLOCKS) {
    ctx.fillStyle = "#5b616b";
    ctx.fillRect(block.x, block.y, block.w, block.h);
    ctx.fillStyle = "#3a3f47";
    ctx.fillRect(block.x + SIDEWALK, block.y + SIDEWALK, block.w - SIDEWALK * 2, block.h - SIDEWALK * 2);
  }
  drawRoads(ctx);
  drawCrosswalks(ctx);
  drawPark(ctx);
  drawParking(ctx);
  FILLERS.forEach((rect, i) => drawRoof(ctx, rect, ROOFS[i % ROOFS.length]!));
  PLACES.forEach((place) => drawSignRoof(ctx, place));
  ctx.font = FONT;
  return canvas;
}

export function drawPerson(
  ctx: CanvasRenderingContext2D,
  at: Point,
  heading: number,
  step: number,
  shirt: string,
  skin: string,
  hair: string,
  scale = 1,
) {
  ctx.save();
  ctx.translate(at.x, at.y);
  ctx.rotate(heading);
  ctx.scale(scale, scale);
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.beginPath();
  ctx.ellipse(3, 4, 11, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  const swing = Math.sin(step) * 5;
  ctx.fillStyle = "#1f2937";
  ctx.beginPath();
  ctx.ellipse(swing, -5, 4, 3, 0, 0, Math.PI * 2);
  ctx.ellipse(-swing, 5, 4, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = shirt;
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(1, 0, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.arc(-0.5, 0, 5, Math.PI / 2, (3 * Math.PI) / 2);
  ctx.fill();
  ctx.restore();
}

export function drawDoorGlow(ctx: CanvasRenderingContext2D, place: Place, time: number, active: boolean) {
  const pulse = 0.5 + Math.sin(time * 3) * 0.5;
  const out = place.side === "south" ? { x: 0, y: 14 } : place.side === "north" ? { x: 0, y: -14 } : place.side === "west" ? { x: -14, y: 0 } : { x: 14, y: 0 };
  ctx.save();
  ctx.globalAlpha = active ? 0.85 : 0.35 + pulse * 0.3;
  ctx.fillStyle = place.color;
  ctx.beginPath();
  ctx.arc(place.door.x + out.x, place.door.y + out.y, active ? 16 : 12 + pulse * 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawWaypointArrow(ctx: CanvasRenderingContext2D, from: Point, to: Point, color: string) {
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  ctx.save();
  ctx.translate(from.x + Math.cos(angle) * 34, from.y + Math.sin(angle) * 34);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.moveTo(12, 0);
  ctx.lineTo(-6, -8);
  ctx.lineTo(-2, 0);
  ctx.lineTo(-6, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
