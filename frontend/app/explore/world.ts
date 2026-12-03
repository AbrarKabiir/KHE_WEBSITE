import { buildings, map } from "../../components/sanctuary/plan";
import { FACADE, bayX } from "../../components/sanctuary/facade";
import type { Unit } from "./layout-data";
export const floorHeight = 0.66;
export const world = (x: number, y: number): [number, number] => [(x - 500) / 10, (y - 290) / 10];
export const footprints = buildings.map((b) => {
  const [x, z] = world(b.x, b.y);
  return {
    code: b.code,
    x,
    z,
    width: b.width / 10,
    depth: b.height / 10,
    angle: Math.PI - (b.rotation * Math.PI) / 180,
  };
});
export type Footprint = (typeof footprints)[number];
export function fromFront(b: Footprint, x: number, z: number): [number, number] {
  return [
    b.x + x * Math.cos(b.angle) + z * Math.sin(b.angle),
    b.z - x * Math.sin(b.angle) + z * Math.cos(b.angle),
  ];
}
export const bayIndex = (unit: Unit) =>
  (unit.portion === "LEFT" ? 0 : 2) + (unit.side === "LEFT" ? 0 : 1);
export const bayCenter = (b: Footprint, bay: number) =>
  ((bayX(bay) + FACADE.bay / 2) / FACADE.W - 0.5) * b.width;
export type SceneFocus = { building: string; floor: number | null; flat: string | null } | null;
export type SceneMode = "Model" | "Aerial" | "Ground";
export function cameraPose(
  mode: SceneMode,
  focus: SceneFocus,
  view: string,
  aspect: number,
  units: Unit[],
): [number, number, number, number, number, number] {
  const b = footprints.find((b) => b.code === focus?.building);
  if (mode === "Ground" && view !== "Building front") {
    const place = map.landmarks.find((p) => p.name === view);
    const [x, z] = place
      ? world(place.x, place.y)
      : world(...(map.roads[0].points[0] as [number, number]));
    const len = Math.hypot(x, z) || 1;
    return [
      x + (x / len) * 3,
      1.65,
      z + (z / len) * 3,
      x - (x / len) * 10,
      1.2,
      z - (z / len) * 10,
    ];
  }
  if (b && focus) {
    const unit = units.find((u) => u.building === b.code && u.flat === focus.flat);
    const localX = unit ? bayCenter(b, bayIndex(unit)) : 0;
    const [x, z] = fromFront(b, localX, 0);
    const k = Math.max(1, 0.95 / aspect);
    const y = focus.floor ? (focus.floor - 0.5) * floorHeight : 1.5;
    const ground = mode === "Ground";
    const [px, pz] = fromFront(
      b,
      localX + (ground ? 0 : focus.floor ? 1.2 : 3) * k,
      b.depth / 2 + (ground ? 6 : focus.floor ? 8 : 13) * k,
    );
    return [px, ground ? 1.6 : y + (focus.floor ? 6 : 8) * k, pz, x, y, z];
  }
  const k = Math.max(1, 1.72 / aspect);
  return mode === "Aerial" ? [0, 66 * k, 2 * k, 0, 0, 0] : [-24 * k, 40 * k, 57 * k, 0, 0, 0];
}
