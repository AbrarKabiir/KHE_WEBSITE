import map from "../../public/estate-map.json";
import { schematicUnits } from "../../app/explore/layout-data";
export const pad2 = (n: number) => String(n).padStart(2, "0");
export const buildings = map.buildings.map((b) => ({
  ...b,
  code: b.id,
  id: Number(b.id.slice(2)),
}));
export function floorFlats(floor: number) {
  return schematicUnits("B-01")
    .filter((u) => u.floor === floor)
    .sort((a, b) => a.portion.localeCompare(b.portion) || a.side.localeCompare(b.side))
    .map((u) => Number(u.flat));
}
export { map };

const mosque = map.landmarks.find((m) => m.id === "mosque")!;
function pointInPoly(x: number, y: number, poly: number[][]) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function distToSeg(px: number, py: number, [ax, ay]: number[], [bx, by]: number[]) {
  const dx = bx - ax,
    dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

/** Deterministic tree placement inside the estate, away from roads and buildings. */
export const trees: { x: number; y: number; r: number; tone: number }[] = (() => {
  let s = 1984;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const out: { x: number; y: number; r: number; tone: number }[] = [];
  let guard = 0;
  while (out.length < 240 && guard++ < 9000) {
    const x = rnd() * 1000;
    const y = rnd() * 600;
    if (!pointInPoly(x, y, map.boundary)) continue;
    const r = 5 + rnd() * 7;
    if (
      buildings.some(
        (b) => Math.abs(x - b.x) < b.width / 2 + r + 4 && Math.abs(y - b.y) < b.height / 2 + r + 4,
      )
    )
      continue;
    if (pointInPoly(x, y, map.playgroundOutline)) continue;
    if (Math.abs(x - mosque.x) < 34 && Math.abs(y - mosque.y) < 26) continue;
    if (
      map.roads.some(({ points: rd }) =>
        rd.some((p, i) => i > 0 && distToSeg(x, y, rd[i - 1], p) < r + 9),
      )
    )
      continue;
    if (out.some((t) => Math.hypot(t.x - x, t.y - y) < (t.r + r) * 0.9)) continue;
    out.push({ x, y, r, tone: Math.floor(rnd() * 3) });
  }
  return out;
})();
