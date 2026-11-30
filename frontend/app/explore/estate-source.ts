"use client";

import { useEffect, useState } from "react";
import { type EstateMap, type MapPlace, type Point } from "./layout-data";

type SourceMap = {
  viewBox: [number, number, number, number];
  buildings: {
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    rotation: number;
  }[];
  roads: { points: Point[] }[];
  landmarks: {
    id: string;
    name: string;
    x: number;
    y: number;
    width?: number;
    height?: number;
  }[];
  boundary: Point[];
  trees?: Point[];
  surroundingRoads?: { name: string; points: Point[] }[];
  vegetation?: { points: Point[] }[];
  playgroundOutline?: Point[];
  sourceStatus: string;
};

export function normalizeEstateMap(src: SourceMap): EstateMap {
  const xs = src.boundary.map((p) => p[0]),
    zs = src.boundary.map((p) => p[1]);
  const left = Math.min(...xs),
    top = Math.min(...zs),
    w = Math.max(...xs) - left,
    h = Math.max(...zs) - top;
  const k = Math.min(855 / w, 350 / h);
  const point = ([x, y]: Point): Point => [
    (x - left - w / 2) * k,
    (y - top - h / 2) * k,
  ];
  const groves = (src.vegetation ?? []).map((g) => g.points.map(point));
  const trees = (src.trees ?? []).map(point);
  // Tree positions illustrate the groves drawn on the signboard.
  for (const polygon of groves) {
    const px = polygon.map((p) => p[0]),
      pz = polygon.map((p) => p[1]);
    for (let x = Math.min(...px) + 5; x < Math.max(...px); x += 13) {
      for (let z = Math.min(...pz) + 5; z < Math.max(...pz); z += 12) {
        const offsetX = x + 3 * Math.sin(x + z),
          offsetZ = z + 2 * Math.cos(z - x);
        let inside = false;
        for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
          const [xi, zi] = polygon[i],
            [xj, zj] = polygon[j];
          if (
            zi > offsetZ !== zj > offsetZ &&
            offsetX < ((xj - xi) * (offsetZ - zi)) / (zj - zi) + xi
          )
            inside = !inside;
        }
        if (inside) trees.push([offsetX, offsetZ]);
      }
    }
  }
  const places: MapPlace[] = src.landmarks
    .filter((p) => ["gate-1", "gate-2", "mosque", "playground"].includes(p.id))
    .map((p) => ({
      name: p.name,
      type: p.id.startsWith("gate")
        ? "gate"
        : p.id === "mosque"
          ? "mosque"
          : "playground",
      position: point([p.x, p.y]),
      width:
        (p.width ??
          (p.id === "playground" ? 110 : p.id === "mosque" ? 28 : 15)) * k,
      depth:
        (p.height ??
          (p.id === "playground" ? 49 : p.id === "mosque" ? 20 : 5)) * k,
    }));
  const playground = places.find((place) => place.type === "playground");
  if (!playground) throw new Error("The estate drawing needs its playground landmark.");
  const [fieldX, fieldZ] = playground.position;
  return {
    buildings: src.buildings.map((b) => {
      const [x, z] = point([b.x, b.y]);
      return {
        id: b.id,
        x,
        z,
        width: b.width * k,
        depth: b.height * k,
        // The staircase facade is local +Z. Aim that face at the field.
        angle: Math.atan2(x - fieldX, fieldZ - z),
      };
    }),
    roads: src.roads.map((r) => r.points.map(point)),
    boundary: src.boundary.map(point),
    surroundings: (src.surroundingRoads ?? []).map((r) => ({
      name: r.name,
      points: r.points.map(point),
    })),
    field: (src.playgroundOutline ?? []).map(point),
    groves,
    trees,
    places,
  };
}

let pending: Promise<EstateMap> | null = null;
export function useEstateMap() {
  const [map, setMap] = useState<EstateMap | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    pending ??= fetch("/estate-map.json")
      .then((response) => {
        if (!response.ok) throw new Error("Map unavailable");
        return response.json() as Promise<SourceMap>;
      })
      .then(normalizeEstateMap)
      .catch((error) => {
        pending = null;
        throw error;
      });
    pending
      .then((value) => {
        if (active) {
          setMap(value);
          setFailed(false);
        }
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  return {
    map,
    failed,
    retry: () => {
      setFailed(false);
      setAttempt((n) => n + 1);
    },
  };
}
