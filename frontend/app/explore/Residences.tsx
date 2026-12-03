import { useLayoutEffect, useMemo, useEffect, useRef } from "react";
import * as THREE from "three";
import type { ThreeEvent } from "@react-three/fiber";
import { FACADE, facadeRects } from "../../components/sanctuary/facade";
import type { Unit, Vacancy } from "./layout-data";
import {
  footprints,
  floorHeight,
  bayCenter,
  bayIndex,
  type SceneFocus,
  type Footprint,
} from "./world";

// The export's facade occupies the left tile. Neutral walls and the roof share the right tile.
function facadeAtlas(evening: boolean) {
  const { W, H } = FACADE;
  const c = document.createElement("canvas");
  c.width = W * 2;
  c.height = H;
  const ctx = c.getContext("2d")!;
  for (const rect of facadeRects(evening)) {
    ctx.fillStyle = rect.fill;
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  }
  ctx.fillStyle = evening ? "#bab3a1" : "#e9dec9";
  ctx.fillRect(W, 0, W, H);
  for (let f = 1; f <= 5; f++) {
    ctx.fillStyle = "#c9b69b";
    ctx.fillRect(W, f * 64 + 16, W, 3);
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = evening ? "#857762" : "#a6ac9d";
      ctx.fillRect(W + 40 + i * 102, f * 64 - 17, 34, 13);
    }
  }
  ctx.fillStyle = "#d4bea1";
  ctx.fillRect(W, 0, W, 20);
  ctx.fillStyle = "#f2e8d6";
  ctx.fillRect(W, 0, 20, H);
  const atlas = new THREE.CanvasTexture(c);
  atlas.colorSpace = THREE.SRGBColorSpace;
  atlas.anisotropy = 2;
  return atlas;
}
// One instanced draw per storey, with a different slice of the same atlas on each floor.
function storeyGeometry(floor: number) {
  const geo = new THREE.BoxGeometry(1, 1, 1),
    uv = geo.attributes.uv;
  const { H, parapet, floorH } = FACADE;
  for (let i = 0; i < uv.count; i++) {
    const face = Math.floor(i / 4),
      u = uv.getX(i),
      v = uv.getY(i);
    const atlasX = face === 4 ? u * 0.498 : face === 5 ? 0.515 + u * 0.48 : 0.505;
    const atlasY =
      floor === 6 ? 1 - parapet / H + (v * parapet) / H : ((floor - 1 + v) * floorH) / H;
    uv.setXY(i, atlasX, atlasY);
  }
  return geo;
}
type Props = {
  units: Unit[];
  vacancies: Vacancy[];
  focus: SceneFocus;
  evening: boolean;
  showVacancies: boolean;
  onBuilding: (id: string) => void;
  onUnit: (unit: Unit) => void;
};
function Storey({
  level,
  material,
  focus,
  onPick,
}: {
  level: number;
  material: THREE.Material;
  focus: SceneFocus;
  onPick: (b: Footprint, level: number, e: ThreeEvent<MouseEvent>) => void;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => storeyGeometry(level), [level]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useLayoutEffect(() => {
    const t = new THREE.Object3D();
    const mesh = ref.current!;
    footprints.forEach((b, i) => {
      const roof = level === 6,
        hidden = b.code === focus?.building && focus.floor != null && level > focus.floor;
      t.position.set(b.x, roof ? floorHeight * 5 + 0.085 : (level - 0.5) * floorHeight, b.z);
      t.rotation.y = b.angle;
      t.scale.set(
        hidden ? 0 : b.width + (roof ? 0.05 : 0),
        hidden ? 0 : roof ? 0.17 : floorHeight,
        hidden ? 0 : b.depth + (roof ? 0.05 : 0),
      );
      t.updateMatrix();
      mesh.setMatrixAt(i, t.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [focus?.building, focus?.floor, level]);
  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, footprints.length]}
      castShadow
      receiveShadow
      onClick={(e) => {
        if (e.instanceId !== undefined && e.delta < 5) {
          e.stopPropagation();
          onPick(footprints[e.instanceId], level, e);
        }
      }}
    />
  );
}
export function Residences({
  units,
  vacancies,
  focus,
  evening,
  showVacancies,
  onBuilding,
  onUnit,
}: Props) {
  const atlas = useMemo(() => facadeAtlas(evening), [evening]);
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: atlas,
        roughness: 0.88,
        emissiveMap: evening ? atlas : null,
        emissive: evening ? "#b49a73" : "#000",
        emissiveIntensity: evening ? 0.24 : 0,
      }),
    [atlas, evening],
  );
  useEffect(
    () => () => {
      material.dispose();
      atlas.dispose();
    },
    [material, atlas],
  );
  const chosen = footprints.find((b) => b.code === focus?.building);
  const exact = showVacancies ? vacancies.filter((v) => v.flat != null) : [];
  const picked = (b: Footprint, level: number, e: ThreeEvent<MouseEvent>) => {
    if (b.code === focus?.building && level <= 5 && (e.face?.normal.z ?? 0) > 0.9) {
      const dx = e.point.x - b.x,
        dz = e.point.z - b.z;
      const localX = dx * Math.cos(b.angle) - dz * Math.sin(b.angle);
      const unit = units.find(
        (u) =>
          u.building === b.code &&
          u.floor === level &&
          Math.abs(bayCenter(b, bayIndex(u)) - localX) < (b.width * FACADE.bay) / FACADE.W / 2,
      );
      if (unit) {
        onUnit(unit);
        return;
      }
    }
    onBuilding(b.code);
  };
  return (
    <group>
      {[1, 2, 3, 4, 5, 6].map((level) => (
        <Storey key={level} level={level} material={material} focus={focus} onPick={picked} />
      ))}
      {exact.map((v) => {
        const unit = units.find((u) => u.building === v.building && u.flat === v.flat);
        const b = footprints.find((b) => b.code === v.building);
        if (
          !b ||
          !unit ||
          (focus?.building === b.code && focus.floor != null && unit.floor > focus.floor)
        )
          return null;
        return (
          <group key={b.code + v.flat} position={[b.x, 0, b.z]} rotation={[0, b.angle, 0]}>
            <mesh
              position={[
                bayCenter(b, bayIndex(unit)),
                (unit.floor - 0.5) * floorHeight,
                b.depth / 2 + 0.012,
              ]}
              onClick={(e) => {
                e.stopPropagation();
                onUnit(unit);
              }}
            >
              <planeGeometry args={[b.width * 0.18, 0.48]} />
              <meshStandardMaterial color="#c5a46d" emissive="#735325" emissiveIntensity={0.35} />
            </mesh>
          </group>
        );
      })}
      {chosen && focus?.floor && (
        <group
          position={[chosen.x, focus.floor * floorHeight, chosen.z]}
          rotation={[0, chosen.angle, 0]}
        >
          {units
            .filter((u) => u.building === chosen.code && u.floor === focus.floor)
            .map((u) => (
              <mesh
                key={u.flat}
                position={[bayCenter(chosen, bayIndex(u)), 0.16, 0]}
                onClick={(e) => {
                  e.stopPropagation();
                  onUnit(u);
                }}
              >
                <boxGeometry args={[chosen.width * 0.202, 0.31, chosen.depth * 0.92]} />
                <meshStandardMaterial
                  color={
                    focus.flat === u.flat
                      ? "#d2ab61"
                      : u.kind === "OFFICE"
                        ? "#bd7756"
                        : exact.some((v) => v.building === u.building && v.flat === u.flat)
                          ? "#dcc38f"
                          : "#f5efe0"
                  }
                />
              </mesh>
            ))}
          {[0, 2].map((i) => (
            <mesh
              key={i}
              position={[(bayCenter(chosen, i) + bayCenter(chosen, i + 1)) / 2, 0.18, 0]}
            >
              <boxGeometry args={[chosen.width * 0.043, 0.37, chosen.depth * 0.75]} />
              <meshStandardMaterial color="#ac694e" />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
