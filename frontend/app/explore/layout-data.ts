export type Direction = "LEFT" | "RIGHT";
export type Unit = {
  building: string;
  flat: string;
  floor: number;
  portion: Direction;
  side: Direction;
  kind: "OFFICE" | "RESIDENTIAL";
};

export type Vacancy = {
  building: string;
  flat: string | null;
  floor: number;
  portion: Direction;
  side: Direction | null;
  verifiedOn: string;
  expiresOn: string;
};

export const buildings = Array.from(
  { length: 12 },
  (_, i) => "B-" + String(i + 1).padStart(2, "0"),
);
export const floors = [1, 2, 3, 4, 5];

// Only fixed, public architectural information may be inferred offline.
export function schematicUnits(building: string): Unit[] {
  return Array.from({ length: 20 }, (_, i) => {
    const flat = String(i + 1).padStart(2, "0");
    return {
      building,
      flat,
      floor: Math.floor((i % 10) / 2) + 1,
      portion: i < 10 ? "RIGHT" : "LEFT",
      side: i % 2 === 0 ? "RIGHT" : "LEFT",
      kind: building === "B-06" && flat === "01" ? "OFFICE" : "RESIDENTIAL",
    };
  });
}

export type Point = [number, number];
export type MapBuilding = {
  id: string;
  x: number;
  z: number;
  width: number;
  depth: number;
  angle: number;
};
export type MapPlace = {
  name: string;
  type: "playground" | "mosque" | "gate";
  position: Point;
  width: number;
  depth: number;
};
export type EstateMap = {
  buildings: MapBuilding[];
  roads: Point[][];
  surroundings: { name: string; points: Point[] }[];
  field: Point[];
  groves: Point[][];
  boundary: Point[];
  places: MapPlace[];
  trees: Point[];
};
