import {
  type EstateMap,
  type MapBuilding,
  type Point,
  type Unit,
  type Vacancy,
} from "./layout-data";

export type Vertex = [number, number, number];
export type Face = {
  vertices: Vertex[];
  fill: string;
  edge?: string;
  building?: string;
  layer?: number;
  surfaceDepth?: Vertex;
  unit?: Unit;
  window?: boolean;
};
export type Camera = {
  yaw: number;
  elevation: number;
  zoom: number;
  x: number;
  z: number;
  distance?: number;
};
export const overview: Camera = {
  yaw: -0.15,
  elevation: 0.88,
  zoom: 1,
  x: 0,
  z: 0,
};
export const plan: Camera = {
  yaw: 0,
  elevation: Math.PI / 2,
  zoom: 1,
  x: 0,
  z: 0,
};
const shades = ["#d2cbb4", "#bbb8a2", "#ede6cb", "#d6cfb5", "#e4e0c7"];
const selectedShades = ["#b47e55", "#a16c48", "#e1ba89", "#cf9d76", "#e6c7a0"];

function box(
  mesh: Face[],
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  colors: string[],
) {
  const left = x - w / 2,
    right = x + w / 2,
    front = z + d / 2,
    back = z - d / 2,
    top = y + h;
  const panels: Vertex[][] = [
    [
      [left, y, front],
      [right, y, front],
      [right, top, front],
      [left, top, front],
    ],
    [
      [left, y, back],
      [left, y, front],
      [left, top, front],
      [left, top, back],
    ],
    [
      [right, y, front],
      [right, y, back],
      [right, top, back],
      [right, top, front],
    ],
    [
      [right, y, back],
      [left, y, back],
      [left, top, back],
      [right, top, back],
    ],
    [
      [left, top, front],
      [right, top, front],
      [right, top, back],
      [left, top, back],
    ],
  ];
  panels.forEach((vertices, i) =>
    mesh.push({ vertices, fill: colors[i], edge: "#726e5f" }),
  );
}

function buildingMesh(
  b: MapBuilding,
  selected: boolean,
  units: Unit[],
  vacancies: Vacancy[],
  flatView: boolean,
) {
  const shell: Face[] = [];
  const facade: Face[] = [];
  const w = b.width,
    d = b.depth,
    storey = 4.7,
    height = storey * 5;
  const wall = selected ? selectedShades : shades;
  for (const portion of ["LEFT", "RIGHT"] as const) {
    const center = w * (portion === "LEFT" ? -0.25 : 0.25);
    box(shell, center, 0, 0, w * 0.48, height, d, wall);
    box(shell, center, height, 0, w * 0.49, 0.9, d * 1.03, wall);
    if (flatView) {
      // The entrance step identifies the front of each portion in plan view.
      box(facade, center, 0, d / 2 + 0.9, w * 0.12, 0.45, 1.8, wall);
      continue;
    }
    for (let floor = 1; floor <= 5; floor++) {
      const base = (floor - 1) * storey;
      const stairWidth = w * 0.041;
      facade.push({
        vertices: [
          [center - stairWidth, base + 0.2, d / 2 + 0.04],
          [center + stairWidth, base + 0.2, d / 2 + 0.04],
          [center + stairWidth, base + storey - 0.4, d / 2 + 0.04],
          [center - stairWidth, base + storey - 0.4, d / 2 + 0.04],
        ],
        fill: "#929382",
        edge: "#726e5f",
        surfaceDepth: [center, height / 2, d / 2 + 0.04],
      });
      const storeyFlats = units.filter(
        (unit) => unit.portion === portion && unit.floor === floor,
      );
      for (const unit of storeyFlats) {
        const windowX = center + (unit.side === "LEFT" ? -1 : 1) * w * 0.121;
        const half = w * 0.051;
        const listed = vacancies.some(
          (v) => v.flat === unit.flat && v.building === b.id,
        );
        facade.push({
          vertices: [
            [windowX - half, base + 1.3, d / 2 + 0.08],
            [windowX + half, base + 1.3, d / 2 + 0.08],
            [windowX + half, base + 3.7, d / 2 + 0.08],
            [windowX - half, base + 3.7, d / 2 + 0.08],
          ],
          fill:
            unit.kind === "OFFICE" ? "#ad6a32" : listed ? "#247956" : "#657b72",
          surfaceDepth: [center, height / 2, d / 2 + 0.08],
          unit,
          window: true,
        });
        // Two windows and the sill make each apartment readable from the lane.
        facade.push(
          {
            vertices: [
              [windowX - 0.19, base + 1.3, d / 2 + 0.1],
              [windowX + 0.19, base + 1.3, d / 2 + 0.1],
              [windowX + 0.19, base + 3.7, d / 2 + 0.1],
              [windowX - 0.19, base + 3.7, d / 2 + 0.1],
            ],
            fill: wall[0],
            surfaceDepth: [center, height / 2, d / 2 + 0.1],
            unit,
          },
          {
            vertices: [
              [windowX - half - 0.6, base + 0.95, d / 2 + 0.14],
              [windowX + half + 0.6, base + 0.95, d / 2 + 0.14],
              [windowX + half + 0.6, base + 1.35, d / 2 + 0.14],
              [windowX - half - 0.6, base + 1.35, d / 2 + 0.14],
            ],
            fill: "#ebdfbd",
            surfaceDepth: [center, height / 2, d / 2 + 0.14],
            unit,
          },
        );
      }
    }
  }
  const a = b.angle,
    c = Math.cos(a),
    s = Math.sin(a);
  function place(faces: Face[], facing: 1 | -1) {
    const toWorld = ([x, y, z]: Vertex): Vertex => [
      b.x + facing * (x * c - z * s),
      y,
      b.z + facing * (x * s + z * c),
    ];
    return faces.map((face) => ({
      ...face,
      building: b.id,
      vertices: face.vertices.map(toWorld),
      surfaceDepth: face.surfaceDepth && toWorld(face.surfaceDepth),
    }));
  }
  // Rotate only the entrance steps, staircases and flats around the original shell.
  return [...place(shell, 1), ...place(facade, -1)];
}

function flatFace(
  points: Point[],
  fill: string,
  layer: number,
  edge?: string,
): Face {
  return { vertices: points.map(([x, z]) => [x, 0, z]), fill, layer, edge };
}

function roadSegments(
  mesh: Face[],
  points: Point[],
  width: number,
  fill: string,
  layer: number,
) {
  for (let i = 1; i < points.length; i++) {
    const [ax, az] = points[i - 1],
      [bx, bz] = points[i],
      length = Math.hypot(bx - ax, bz - az);
    if (!length) continue;
    const dx = ((-(bz - az) / length) * width) / 2,
      dz = (((bx - ax) / length) * width) / 2;
    mesh.push(
      flatFace(
        [
          [ax + dx, az + dz],
          [bx + dx, bz + dz],
          [bx - dx, bz - dz],
          [ax - dx, az - dz],
        ],
        fill,
        layer,
      ),
    );
  }
}

function tree(mesh: Face[], x: number, z: number, index: number) {
  const radius = 4.1 + (index % 4),
    height = radius * 2.35,
    rotation = index * 2.14;
  const crown: Vertex[] = Array.from({ length: 6 }, (_, i) => [
    x + radius * Math.cos(rotation + (i * Math.PI) / 3),
    height * 0.51,
    z + radius * Math.sin(rotation + (i * Math.PI) / 3),
  ]);
  const upper: Vertex[] = Array.from({ length: 6 }, (_, i) => [
    x + radius * 0.58 * Math.cos(rotation + (i * Math.PI) / 3 + 0.18),
    height * 0.87,
    z + radius * 0.58 * Math.sin(rotation + (i * Math.PI) / 3 + 0.18),
  ]);
  const colors = [
    "#7d9b71",
    "#648960",
    "#567958",
    "#668b61",
    "#7d9b70",
    "#96ab7b",
  ];
  mesh.push(
    flatFace(
      crown.map(([cx, , cz]) => [cx + 2.3, cz + 2.4]),
      "#92a478",
      -2,
    ),
  );
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6;
    mesh.push({
      vertices: [crown[i], crown[j], upper[j], upper[i]],
      fill: colors[(i + index) % 6],
    });
  }
  mesh.push({ vertices: upper, fill: index % 3 === 0 ? "#a4b681" : "#91aa79" });
}

export function makeModel(
  map: EstateMap,
  selected: string | null,
  inventory: Unit[],
  vacancies: Vacancy[],
  flatView: boolean,
): Face[] {
  const mesh: Face[] = [flatFace(map.boundary, "#b9c79e", -5, "#879475")];
  for (const road of map.surroundings)
    roadSegments(mesh, road.points, 10, "#c6c3ab", -6);
  for (const grove of map.groves) mesh.push(flatFace(grove, "#9ab27e", -4));
  for (const road of map.roads) {
    roadSegments(mesh, road, 9, "#9ca68a", -4);
    roadSegments(mesh, road, 7.4, "#e5dfc7", -3);
  }
  for (const place of map.places) {
    const [x, z] = place.position,
      w = place.width,
      d = place.depth;
    if (place.type === "playground") {
      mesh.push(
        flatFace(
          map.field.length
            ? map.field
            : [
                [x - w / 2, z - d / 2],
                [x + w / 2, z - d / 2],
                [x + w / 2, z + d / 2],
                [x - w / 2, z + d / 2],
              ],
          "#a1b982",
          -2,
          "#839c77",
        ),
      );
    } else if (place.type === "mosque") {
      box(mesh, x, 0, z, w, 8, d, [
        "#cbc9b5",
        "#b4baa7",
        "#e3dfca",
        "#bfc4ac",
        "#d5d6bd",
      ]);
      const r = Math.min(w, d) * 0.24,
        dome: Vertex[] = Array.from({ length: 10 }, (_, i) => [
          x + r * Math.cos((i * Math.PI) / 5),
          8,
          z + r * Math.sin((i * Math.PI) / 5),
        ]);
      dome.forEach((v, i) =>
        mesh.push({
          vertices: [v, dome[(i + 1) % 10], [x, 8 + r * 0.8, z]],
          fill: i < 5 ? "#759485" : "#52776a",
        }),
      );
    } else {
      box(mesh, x - w / 2, 0, z, 2.4, 5, 2.4, shades);
      box(mesh, x + w / 2, 0, z, 2.4, 5, 2.4, shades);
    }
  }
  map.trees.forEach(([x, z], i) => tree(mesh, x, z, i));
  for (const b of map.buildings) {
    const shadow: Point[] = [
      [-b.width / 2, -b.depth / 2],
      [b.width / 2, -b.depth / 2],
      [b.width / 2 + 4, b.depth / 2 + 7],
      [-b.width / 2 + 3, b.depth / 2 + 7],
    ];
    mesh.push(
      flatFace(
        shadow.map(([x, z]) => [
          b.x + x * Math.cos(b.angle) - z * Math.sin(b.angle),
          b.z + x * Math.sin(b.angle) + z * Math.cos(b.angle),
        ]),
        "#9da984",
        -1,
      ),
    );
    mesh.push(
      ...buildingMesh(
        b,
        b.id === selected,
        inventory.filter((u) => u.building === b.id),
        vacancies,
        flatView,
      ),
    );
  }
  return mesh;
}

export function projector(camera: Camera) {
  const cy = Math.cos(camera.yaw),
    sy = Math.sin(camera.yaw),
    ce = Math.cos(camera.elevation),
    se = Math.sin(camera.elevation);
  return ([x, y, z]: Vertex) => {
    const dx = x - camera.x,
      dz = z - camera.z;
    const horizontal = dx * cy - dz * sy,
      near = dx * sy + dz * cy;
    const depth = near * ce + y * se;
    const factor = camera.distance
      ? camera.distance / Math.max(12, camera.distance - depth)
      : 1;
    return {
      x: 480 + horizontal * camera.zoom * factor,
      y: 244 + (near * se - y * ce) * camera.zoom * factor,
      depth,
      behind: !!camera.distance && depth > camera.distance - 12,
    };
  };
}

export function projectedFaces(
  mesh: Face[],
  project: ReturnType<typeof projector>,
) {
  return mesh
    .map((face, index) => {
      const screen = face.vertices.map(project);
      const area =
        (screen[1].x - screen[0].x) * (screen[2].y - screen[0].y) -
        (screen[2].x - screen[0].x) * (screen[1].y - screen[0].y);
      return {
        index,
        fill: face.fill,
        edge: face.edge,
        building: face.building,
        unit: face.unit,
        window: face.window,
        layer: face.layer ?? 0,
        visible:
          !screen.every((p) => p.behind) && (!face.building || area < -0.001),
        depth: face.surfaceDepth
          ? project(face.surfaceDepth).depth
          : screen.reduce((sum, p) => sum + p.depth, 0) / screen.length,
        screen,
        points: screen
          .map((p) => p.x.toFixed(1) + "," + p.y.toFixed(1))
          .join(" "),
      };
    })
    .filter((face) => face.visible)
    .sort((a, b) => a.layer - b.layer || a.depth - b.depth);
}
