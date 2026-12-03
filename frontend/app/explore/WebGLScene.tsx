"use client";
import {
  Component,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { CameraControls } from "@react-three/drei/core/CameraControls";
import * as THREE from "three";
import { map } from "../../components/sanctuary/plan";
import { Ground, Trees, Landmarks } from "./Landscape";
import { Residences } from "./Residences";
import {
  world,
  footprints,
  bayIndex,
  bayCenter,
  fromFront,
  cameraPose,
  floorHeight,
  type SceneFocus,
  type SceneMode,
} from "./world";
import type { Unit, Vacancy } from "./layout-data";

export type CameraHandle = {
  zoom: (factor: number) => void;
  rotate: () => void;
  reset: () => void;
};
export type SceneProps = {
  mode: SceneMode;
  view: string;
  focus: SceneFocus;
  units: Unit[];
  vacancies: Vacancy[];
  evening: boolean;
  reduced: boolean;
  labels: boolean;
  showOffice: boolean;
  showVacancies: boolean;
  controls: RefObject<CameraHandle | null>;
  onUnit: (u: Unit) => void;
  onBuilding: (id: string) => void;
  onOffice: () => void;
  onFailure: () => void;
};
class Boundary extends Component<
  { children: ReactNode; onFailure: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
function Rig({ mode, focus, view, reduced, controls, units }: SceneProps) {
  const ref = useRef<CameraControls>(null);
  const { size, invalidate } = useThree();
  const pose = useMemo(
    () => cameraPose(mode, focus, view, size.width / size.height, units),
    [mode, focus?.building, focus?.floor, focus?.flat, view, size.width, size.height, units],
  );
  const initial = useRef(true);
  useEffect(() => {
    ref.current?.setLookAt(...pose, !initial.current && !reduced);
    initial.current = false;
    invalidate();
  }, [pose, reduced, invalidate]);
  useImperativeHandle(
    controls,
    () => ({
      zoom: (factor) => {
        const c = ref.current;
        if (c) c.dolly(c.distance * (1 - 1 / factor), !reduced);
      },
      rotate: () => ref.current?.rotate(Math.PI / 8, 0, !reduced),
      reset: () => ref.current?.setLookAt(...pose, !reduced),
    }),
    [pose, reduced],
  );
  return (
    <CameraControls
      ref={ref}
      makeDefault
      smoothTime={reduced ? 0.001 : 0.46}
      draggingSmoothTime={reduced ? 0.001 : 0.1}
      minDistance={2}
      maxDistance={260}
      maxPolarAngle={Math.PI / 2 - 0.012}
      dollyToCursor
    />
  );
}
function Environment({
  evening,
  reduced,
  low,
  onBudget,
  onFailure,
  focus,
}: {
  evening: boolean;
  reduced: boolean;
  low: boolean;
  onBudget: () => void;
  onFailure: () => void;
  focus: SceneFocus;
}) {
  const { gl, scene, invalidate } = useThree();
  const sun = useRef<THREE.DirectionalLight>(null),
    sky = useRef<THREE.HemisphereLight>(null);
  const mix = useRef(evening ? 1 : 0),
    slow = useRef(0);
  const palette = useMemo(
    () =>
      ["#e0e4d7", "#253244", "#fff0d2", "#f1b58a", "#ebf1ed", "#96aaca"].map(
        (v) => new THREE.Color(v),
      ),
    [],
  );
  useEffect(() => {
    const canvas = gl.domElement;
    const lost = (e: Event) => {
      e.preventDefault();
      onFailure();
    };
    canvas.addEventListener("webglcontextlost", lost);
    return () => canvas.removeEventListener("webglcontextlost", lost);
  }, [gl, onFailure]);
  useEffect(() => {
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    invalidate();
  }, [gl, low, focus?.floor, focus?.building, evening, invalidate]);
  useFrame((_, dt) => {
    const goal = evening ? 1 : 0;
    const diff = goal - mix.current;
    const t = (mix.current =
      reduced || Math.abs(diff) < 0.005
        ? goal
        : THREE.MathUtils.damp(mix.current, goal, 5, Math.min(0.08, dt)));
    const bg = scene.background as THREE.Color;
    bg.lerpColors(palette[0], palette[1], t);
    (scene.fog as THREE.Fog).color.copy(bg);
    const light = sun.current!;
    light.color.lerpColors(palette[2], palette[3], t);
    light.intensity = 2.15 - 1.25 * t;
    sky.current!.color.lerpColors(palette[4], palette[5], t);
    sky.current!.intensity = 1.35 - 0.93 * t;
    if (t !== goal) invalidate();
    // Exclude idle intervals. Only reduce resolution after sustained work misses the frame budget.
    if (!low && dt > 0.033 && dt < 0.24) {
      if (++slow.current >= 12) {
        slow.current = 0;
        onBudget();
      }
    } else slow.current = Math.max(0, slow.current - 1);
  });
  return (
    <>
      <color attach="background" args={["#e0e4d7"]} />
      <fog attach="fog" args={["#e0e4d7", 85, 250]} />
      <hemisphereLight ref={sky} args={["#ebf1ed", "#69765a", 1.35]} />
      <directionalLight
        ref={sun}
        position={[-35, 55, -32]}
        castShadow={!low}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-58}
        shadow-camera-right={58}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
        shadow-camera-far={155}
        shadow-bias={-0.0004}
      />
    </>
  );
}
type Label = {
  id: string;
  point: [number, number, number];
  caption: string;
  kind: "building" | "office" | "flat" | "place";
  click?: () => void;
  listed?: boolean;
};
function Projector({
  labels,
  refs,
}: {
  labels: Label[];
  refs: RefObject<Record<string, HTMLElement | null>>;
}) {
  const vec = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, size }) => {
    for (const item of labels) {
      const el = refs.current[item.id];
      if (!el) continue;
      vec.set(...item.point).project(camera);
      const seen = vec.z >= -1 && vec.z <= 1 && Math.abs(vec.x) < 0.99 && Math.abs(vec.y) < 0.97;
      el.style.visibility = seen ? "visible" : "hidden";
      if (seen)
        el.style.transform = `translate(${(((vec.x + 1) / 2) * size.width).toFixed(1)}px,${(((1 - vec.y) / 2) * size.height).toFixed(1)}px) translate(-50%,-100%)`;
    }
  });
  return null;
}
export default function WebGLScene(props: SceneProps) {
  const { evening, focus, units, vacancies } = props;
  const [low, setLow] = useState(() => matchMedia("(max-width: 740px), (pointer:coarse)").matches);
  const refs = useRef<Record<string, HTMLElement | null>>({});
  const selected = footprints.find((b) => b.code === focus?.building);
  const labels: Label[] = [];
  if (props.labels)
    for (const b of footprints) {
      if (focus && b.code !== focus.building) continue;
      if (focus?.floor) continue;
      labels.push({
        id: b.code,
        point: [b.x, 3.95, b.z],
        kind: "building",
        caption: b.code,
        click: () => props.onBuilding(b.code),
        listed: props.showVacancies && vacancies.some((v) => v.building === b.code),
      });
    }
  if (props.labels && !focus)
    for (const m of map.landmarks) {
      const [x, z] = world(m.x, m.y);
      labels.push({
        id: m.id,
        point: [x, m.id === "mosque" ? 2.6 : m.id.startsWith("gate") ? 2 : 0.4, z],
        kind: "place",
        caption: m.name,
      });
    }
  if (props.showOffice && (!focus || focus.building === "B-06") && !focus?.floor) {
    const b = footprints.find((v) => v.code === "B-06")!;
    const [x, z] = fromFront(b, bayCenter(b, 3), b.depth / 2 + 0.15);
    labels.push({
      id: "office",
      point: [x, 4.6, z],
      caption: "Society office · 01",
      kind: "office",
      click: props.onOffice,
    });
  }
  if (selected && focus?.floor)
    for (const u of units.filter((u) => u.building === selected.code && u.floor === focus.floor)) {
      const [x, z] = fromFront(selected, bayCenter(selected, bayIndex(u)), 0);
      labels.push({
        id: u.flat,
        point: [x, u.floor * floorHeight + 0.45, z],
        kind: "flat",
        caption: u.flat,
        click: () => props.onUnit(u),
      });
    }
  return (
    <div className="estate-webgl" data-quality={low ? "economy" : "detail"}>
      <Boundary onFailure={props.onFailure}>
        <Canvas
          frameloop="demand"
          shadows={low ? false : "percentage"}
          dpr={low ? 0.85 : Math.min(devicePixelRatio, 1.5)}
          camera={{ position: [0, 45, 58], fov: 35, near: 0.12, far: 420 }}
          gl={{ alpha: false, antialias: true, powerPreference: "low-power" }}
          fallback={<Unavailable onFailure={props.onFailure} />}
        >
          <Environment
            evening={evening}
            reduced={props.reduced}
            low={low}
            onBudget={() => setLow(true)}
            onFailure={props.onFailure}
            focus={focus}
          />
          <Ground />
          <Trees clear={selected} />
          <Landmarks />
          <Residences {...props} />
          <Rig {...props} />
          <Projector labels={labels} refs={refs} />
        </Canvas>
      </Boundary>
      <div className="estate-chips">
        {labels.map((l) =>
          l.click ? (
            <button
              key={l.id}
              className={"chip " + l.kind}
              data-listed={l.listed || undefined}
              aria-label={
                l.kind === "building"
                  ? "Inspect " + l.caption
                  : l.kind === "flat"
                    ? "Inspect flat " + l.caption
                    : "Society office B-06 · Flat 01"
              }
              ref={(el) => {
                refs.current[l.id] = el;
              }}
              onClick={l.click}
            >
              {l.caption}
            </button>
          ) : (
            <span
              key={l.id}
              className="chip place"
              ref={(el) => {
                refs.current[l.id] = el;
              }}
            >
              {l.caption}
            </span>
          ),
        )}
      </div>
    </div>
  );
}
function Unavailable({ onFailure }: { onFailure: () => void }) {
  useEffect(onFailure, [onFailure]);
  return null;
}
