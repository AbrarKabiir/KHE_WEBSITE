import { useRef, useEffect } from "react";
import * as THREE from "three";
import { map, trees } from "../../components/sanctuary/plan";
import { world, type Footprint } from "./world";
const MOSQUE = map.landmarks.find((p) => p.id === "mosque")!;
const GATES = map.landmarks.filter((p) => p.id.startsWith("gate-"));
function shapeFor(points: number[][]) {
  const shape = new THREE.Shape();
  points.forEach(([x, y], i) => {
    const [wx, wz] = world(x, y);
    if (i === 0) shape.moveTo(wx, -wz);
    else shape.lineTo(wx, -wz);
  });
  shape.closePath();
  return shape;
}
const boundary = shapeFor(map.boundary),
  field = shapeFor(map.playgroundOutline);
const west = map.playgroundOutline[0],
  east = map.playgroundOutline[2];
const [fieldX, fieldZ] = world((west[0] + east[0]) / 2, (west[1] + east[1]) / 2);
export function Ground() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, 0]} receiveShadow>
        <extrudeGeometry args={[boundary, { depth: 1.2, bevelEnabled: false }]} />
        <meshStandardMaterial attach="material-0" color="#8fa77b" roughness={1} />
        <meshStandardMaterial attach="material-1" color="#535b4e" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.22, 0]} receiveShadow>
        <planeGeometry args={[580, 580]} />
        <meshStandardMaterial color="#d2d7c9" roughness={1} />
      </mesh>
      {map.surroundingRoads.map((r) =>
        r.points
          .slice(1)
          .map((p, i) => (
            <RoadSeg key={r.id + i} a={r.points[i]} b={p} w={2.8} y={-1.17} color="#859182" />
          )),
      )}
      {map.roads.map((r) =>
        r.points
          .slice(1)
          .map((p, i) => (
            <RoadSeg key={r.id + i} a={r.points[i]} b={p} w={1.25} y={0.015} color="#dbd4c0" />
          )),
      )}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.024, 0]} receiveShadow>
        <shapeGeometry args={[field]} />
        <meshStandardMaterial color="#a5ba82" roughness={1} />
      </mesh>
      <group position={[fieldX, 0.045, fieldZ]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.9, 0.96, 32]} />
          <meshBasicMaterial color="#e6e5cc" />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.055, 6.3]} />
          <meshBasicMaterial color="#e6e5cc" />
        </mesh>
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 6, 0, 0]}>
            {[-1, 1].map((z) => (
              <mesh key={z} position={[0, 0.35, z]}>
                <boxGeometry args={[0.055, 0.7, 0.055]} />
                <meshStandardMaterial color="#eeeede" />
              </mesh>
            ))}
            <mesh position={[0, 0.71, 0]}>
              <boxGeometry args={[0.055, 0.055, 2.05]} />
              <meshStandardMaterial color="#eeeede" />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
function RoadSeg({
  a,
  b,
  w,
  y,
  color,
}: {
  a: number[];
  b: number[];
  w: number;
  y: number;
  color: string;
}) {
  const [ax, az] = world(a[0], a[1]);
  const [bx, bz] = world(b[0], b[1]);
  const len = Math.hypot(bx - ax, bz - az) + w;
  const ang = Math.atan2(bz - az, bx - ax);
  return (
    <mesh
      position={[(ax + bx) / 2, y, (az + bz) / 2]}
      rotation={[-Math.PI / 2, 0, -ang]}
      receiveShadow
    >
      <planeGeometry args={[len, w]} />
      <meshStandardMaterial color={color} roughness={1} />
    </mesh>
  );
}

export function Trees({ clear }: { clear: Footprint | undefined }) {
  const canopy = useRef<THREE.InstancedMesh>(null);
  const trunk = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const day = ["#4f7d45", "#62904f", "#3f6a3d"];

    const c = new THREE.Color();
    trees.forEach((t, i) => {
      const [x, z] = world(t.x, t.y);
      const hide =
        clear &&
        Math.abs(x - clear.x) < clear.width * 0.75 &&
        Math.abs(z - clear.z) < 6 &&
        z < clear.z;
      const r = hide ? 0.0001 : (t.r / 10) * 0.9;
      const h = 0.9 + r * 2.1;
      m.compose(new THREE.Vector3(x, h, z), q, new THREE.Vector3(r * 1.05, r * 0.95, r * 1.05));
      canopy.current!.setMatrixAt(i, m);
      canopy.current!.setColorAt(i, c.set(day[t.tone]));
      m.compose(
        new THREE.Vector3(x, h / 2, z),
        q,
        new THREE.Vector3(hide ? 0.0001 : 1, hide ? 0.0001 : h, hide ? 0.0001 : 1),
      );
      trunk.current!.setMatrixAt(i, m);
    });
    canopy.current!.instanceMatrix.needsUpdate = true;
    if (canopy.current!.instanceColor) canopy.current!.instanceColor.needsUpdate = true;
    trunk.current!.instanceMatrix.needsUpdate = true;
  }, [clear]);
  return (
    <group>
      <instancedMesh
        ref={canopy}
        args={[undefined, undefined, trees.length]}
        castShadow
        receiveShadow
      >
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial roughness={0.9} flatShading />
      </instancedMesh>
      <instancedMesh ref={trunk} args={[undefined, undefined, trees.length]} castShadow>
        <cylinderGeometry args={[0.09, 0.12, 1, 6]} />
        <meshStandardMaterial color="#5a4632" roughness={1} />
      </instancedMesh>
    </group>
  );
}

export function Landmarks() {
  const [mx, mz] = world(MOSQUE.x, MOSQUE.y);

  return (
    <group>
      <group position={[mx, 0, mz]}>
        <mesh position={[0, 0.7, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.8, 1.4, 2]} />
          <meshStandardMaterial color="#f2eee4" />
        </mesh>
        <mesh
          position={[0, 1.4 + 0.45, 0]}
          rotation={[0, Math.PI / 4, 0]}
          scale={[2.8 / 1.3, 1, 2 / 1.3]}
          castShadow
        >
          <coneGeometry args={[1, 0.9, 4]} />
          <meshStandardMaterial color="#3f8a5e" roughness={0.6} />
        </mesh>
      </group>
      {GATES.map((g) => {
        const [gx, gz] = world(g.x, g.y);
        return (
          <group key={g.id} position={[gx, 0, gz]}>
            {[-1, 1].map((s) => (
              <mesh key={s} position={[s * 1.0, 0.75, 0]} castShadow>
                <boxGeometry args={[0.35, 1.5, 0.35]} />
                <meshStandardMaterial color="#c5a46d" />
              </mesh>
            ))}
            <mesh position={[0, 1.55, 0]} castShadow>
              <boxGeometry args={[2.4, 0.16, 0.3]} />
              <meshStandardMaterial color="#102c21" />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
