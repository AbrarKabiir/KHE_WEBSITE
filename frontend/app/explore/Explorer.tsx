"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Box,
  Map,
  Footprints,
  Minus,
  Plus,
  RotateCcw,
  RotateCw,
  Maximize,
  Minimize,
  Landmark,
} from "lucide-react";
import { MapScene } from "./MapScene";
import { useEstateMap } from "./estate-source";
import {
  buildings,
  floors,
  schematicUnits,
  type Direction,
  type EstateMap,
  type Unit,
  type Vacancy,
} from "./layout-data";
import { overview, plan, type Camera } from "./model";
import "./explore.css";

type Mode = "Model" | "Plan" | "Ground";
const portions: Direction[] = ["LEFT", "RIGHT"];
const modes = [
  { label: "Model", Icon: Box },
  { label: "Plan", Icon: Map },
  { label: "Ground", Icon: Footprints },
] as const;
const word = (s: string) => s[0] + s.slice(1).toLowerCase();
const floorNames = ["First", "Second", "Third", "Fourth", "Fifth"];
function usePublicData<T>(url: string) {
  const [data, setData] = useState<T[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetch(url, { signal: controller.signal, cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw new Error("Request failed");
        const rows: unknown = await r.json();
        if (!Array.isArray(rows)) throw new Error("Expected records");
        return rows as T[];
      })
      .then((rows) => {
        setData(rows);
        setFailed(false);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [url, attempt]);
  return {
    data,
    failed,
    retry: () => {
      setFailed(false);
      setAttempt((a) => a + 1);
    },
  };
}

function cameraForView(map: EstateMap, view: string, building: string): Camera {
  const target = map.buildings.find((b) => b.id === building)!;
  if (view === "Building front")
    return {
      x: target.x,
      z: target.z,
      yaw: Math.PI - target.angle,
      elevation: 0.095,
      distance: target.depth / 2 + 24,
      zoom: 2.7,
    };
  const place = map.places.find((p) => p.name === view);
  const [x, z] = place?.position ?? map.roads[0]?.[0] ?? [0, 0];
  const distance = 115;
  const yaw = Math.atan2(x, z);
  return {
    x: x - Math.sin(yaw) * distance,
    z: z - Math.cos(yaw) * distance,
    yaw,
    elevation: 0.05,
    distance,
    zoom: 2.6,
  };
}

function Staircase() {
  return (
    <div className="khe-staircase" aria-label="Independent staircase">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M2 21h5v-5h5v-5h5V6h5M2 16 16 2" />
      </svg>
      <span>Stairs</span>
    </div>
  );
}

function FloorPlan({
  building,
  units,
  floor,
  onFloor,
  flat,
  onFlat,
  vacancies,
  vacancyFailed,
  onRetry,
}: {
  building: string;
  units: Unit[];
  floor: number;
  onFloor: (n: number) => void;
  flat: string | null;
  onFlat: (flat: string | null) => void;
  vacancies: Vacancy[] | null;
  vacancyFailed: boolean;
  onRetry: () => void;
}) {
  const active = units.find((u) => u.floor === floor && u.flat === flat);
  const floorListings = vacancies?.filter(
    (v) => v.building === building && v.floor === floor,
  );
  const advertised =
    active && floorListings?.find((v) => v.flat === active.flat);
  return (
    <section className="khe-inspection" aria-label="Building inspection">
      <div className="khe-inspection-title">
        <div>
          <span className="khe-eyebrow">Building inspection</span>
          <h2>{building}</h2>
        </div>
        <p>
          5 floors <span aria-hidden="true">·</span> 2 independent staircases
        </p>
      </div>
      <div className="khe-floor-controls">
        <h3>Front view</h3>
        <label>
          Floor{" "}
          <select
            value={floor}
            onChange={(e) => {
              onFlat(null);
              onFloor(Number(e.target.value));
            }}
          >
            {floors.map((n) => (
              <option value={n} key={n}>
                {floorNames[n - 1]} floor
              </option>
            ))}
          </select>
        </label>
      </div>
      <div
        className="khe-front-plan"
        aria-label={building + " floor " + floor + " from the front"}
      >
        {portions.map((portion) => {
          const pair = units.filter(
            (u) => u.floor === floor && u.portion === portion,
          );
          const draws = (side: Direction) => {
            const unit = pair.find((u) => u.side === side);
            if (!unit)
              return (
                <span
                  className="khe-flat"
                  aria-label="Flat details unavailable"
                >
                  —
                </span>
              );
            const listing = floorListings?.some((v) => v.flat === unit.flat);
            const label = unit.kind === "OFFICE" ? "Office" : listing ? "For rent" : "Flat";
            return (
              <button
                className={
                  "khe-flat" +
                  (unit.kind === "OFFICE"
                    ? " is-office"
                    : listing
                      ? " is-listed"
                      : "")
                }
                aria-description={word(side) + " of staircase"}
                aria-pressed={active?.flat === unit.flat}
                onClick={() => onFlat(unit.flat)}
                data-unit={unit.flat}
              >
                {unit.kind === "OFFICE" && <Landmark size={15} />}
                <strong>{unit.flat}</strong>
                <span>
                  {label}
                </span>
              </button>
            );
          };
          return (
            <div className="khe-portion" key={portion}>
              <h4>{word(portion)} portion</h4>
              <div className="khe-floor-row">
                {draws("LEFT")}
                <Staircase />
                {draws("RIGHT")}
              </div>
            </div>
          );
        })}
      </div>
      <p className="khe-flat-detail" aria-live="polite">
        {active ? (
          <>
            <b>
              {active.kind === "OFFICE"
                ? "Society office"
                : "Flat " + active.flat}
            </b>{" "}
            · {building}, {floorNames[floor - 1].toLowerCase()} floor,{" "}
            {active.portion.toLowerCase()} portion, {active.side.toLowerCase()}{" "}
            of the staircase.
            {advertised
              ? " Approved rental verified " + advertised.verifiedOn + "."
              : ""}
          </>
        ) : (
          "Select a flat to inspect its position."
        )}
      </p>
      <div className="khe-rental-detail">
        <h3>Public rental listings</h3>
        {vacancyFailed ? (
          <p>
            Rental updates are unavailable.{" "}
            <button onClick={onRetry}>Try again</button>
          </p>
        ) : floorListings == null ? (
          <p role="status">Checking approved listings…</p>
        ) : floorListings.length === 0 ? (
          <p>No published rentals on this floor.</p>
        ) : (
          <ul>
            {floorListings.map((v, i) => (
              <li key={i}>
                {word(v.portion)} portion{v.flat ? ", Flat " + v.flat : ""} ·
                Verified {v.verifiedOn}
              </li>
            ))}
          </ul>
        )}
        <Link href="/find-a-home">Browse estate rentals</Link>
      </div>
    </section>
  );
}

export default function Explorer() {
  const { map, failed, retry } = useEstateMap();
  const inventory = usePublicData<Unit>("/api/units");
  const rentals = usePublicData<Vacancy>("/api/vacancies");
  const fallback = useMemo(() => buildings.flatMap(schematicUnits), []);
  const listings = useMemo(() => rentals.data ?? [], [rentals.data]);
  const units = inventory.data ?? fallback;
  const [building, setBuilding] = useState("B-06"),
    [floor, setFloor] = useState(1);
  const [flat, setFlat] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("Model"),
    [camera, setCamera] = useState<Camera>(overview),
    [view, setView] = useState("Building front");
  const [full, setFull] = useState(false),
    [fullSupported, setFullSupported] = useState(false),
    [fullError, setFullError] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const animation = useRef<number | null>(null);
  function stopAnimation() {
    if (animation.current !== null) {
      cancelAnimationFrame(animation.current);
      animation.current = null;
    }
  }
  function moveCamera(next: Camera) {
    stopAnimation();
    setCamera(next);
  }
  function focusCamera(next: Camera) {
    stopAnimation();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCamera(next);
      return;
    }
    const start = performance.now(),
      previous = camera;
    const update = (now: number) => {
      const t = Math.min(1, (now - start) / 280),
        ease = 1 - (1 - t) ** 3;
      const interpolate = (a: number, b: number) => a + (b - a) * ease;
      setCamera({
        ...next,
        x: interpolate(previous.x, next.x),
        z: interpolate(previous.z, next.z),
        zoom: interpolate(previous.zoom, next.zoom),
      });
      if (t < 1) animation.current = requestAnimationFrame(update);
      else animation.current = null;
    };
    animation.current = requestAnimationFrame(update);
  }
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const id = query.get("building"),
      level = Number(query.get("floor"));
    if (id && buildings.includes(id)) {
      setBuilding(id);
      if (floors.includes(level)) {
        setFloor(level);
        const requested = query.get("flat");
        if (schematicUnits(id).some((u) => u.floor === level && u.flat === requested)) {
          setFlat(requested);
        }
      }
    }
    if (
      window.matchMedia("(prefers-reduced-motion: reduce), (max-width: 640px)")
        .matches
    ) {
      setMode("Plan");
      setCamera(plan);
    }
    const change = () => setFull(document.fullscreenElement === frame.current);
    setFullSupported(
      Boolean(document.fullscreenEnabled && frame.current?.requestFullscreen),
    );
    document.addEventListener("fullscreenchange", change);
    return () => {
      document.removeEventListener("fullscreenchange", change);
      if (animation.current !== null) cancelAnimationFrame(animation.current);
    };
  }, []);
  function changeMode(next: Mode) {
    setMode(next);
    moveCamera(
      next === "Plan"
        ? plan
        : next === "Ground" && map
          ? cameraForView(map, view, building)
          : overview,
    );
  }
  function selectBuilding(id: string) {
    setBuilding(id);
    setFlat(null);
    const b = map?.buildings.find((item) => item.id === id);
    if (!b || !map) return;
    if (mode === "Ground") {
      setView("Building front");
      moveCamera(cameraForView(map, "Building front", id));
    } else focusCamera({ ...camera, x: b.x * 0.65, z: b.z * 0.65, zoom: 1.55 });
  }
  function selectUnit(unit: Unit) {
    selectBuilding(unit.building);
    setFloor(unit.floor);
    setFlat(unit.flat);
  }
  function selectOffice() {
    selectBuilding("B-06");
    setFloor(1);
    setFlat("01");
  }
  function changeView(name: string) {
    setView(name);
    if (map) moveCamera(cameraForView(map, name, building));
  }
  async function toggleFull() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await frame.current?.requestFullscreen();
      setFullError(false);
    } catch {
      setFullError(true);
    }
  }
  function adjustZoom(factor: number) {
    stopAnimation();
    setCamera((c) => ({
      ...c,
      zoom: Math.min(5, Math.max(0.7, c.zoom * factor)),
    }));
  }
  return (
    <article className="khe-explore">
      <header className="khe-explore-intro">
        <div className="khe-eyebrow">Kallyanpur Housing Estate</div>
        <h1>
          Explore the <em>estate.</em>
        </h1>
        <p>
          Follow the lanes, find a building and step through its five floors.
        </p>
      </header>
      <div className="khe-explore-frame" ref={frame}>
        <div className="khe-map-toolbar">
          <div className="khe-modes" aria-label="Map view">
            {modes.map(({ label, Icon }) => (
              <button
                key={label}
                aria-pressed={mode === label}
                onClick={() => changeMode(label)}
              >
                <Icon size={17} />
                {label}
              </button>
            ))}
          </div>
          <label>
            Building{" "}
            <select
              value={building}
              onChange={(e) => selectBuilding(e.target.value)}
            >
              {buildings.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </label>
        </div>
        <div
          className={"khe-map-stage" + (mode === "Ground" ? " is-ground" : "")}
        >
          {map ? (
            <MapScene
              map={map}
              inventory={units}
              vacancies={listings}
              selected={building}
              camera={camera}
              flatView={mode === "Plan"}
              onSelect={selectBuilding}
              onUnit={selectUnit}
              onOffice={selectOffice}
              onCamera={moveCamera}
            />
          ) : (
            <div className="khe-map-loading" role="status">
              {failed ? (
                <>
                  <p>The estate drawing could not load.</p>
                  <button onClick={retry}>Reload map</button>
                </>
              ) : (
                "Loading estate drawing…"
              )}
            </div>
          )}
          {mode === "Ground" && (
            <label className="khe-viewpoint">
              Viewpoint{" "}
              <select value={view} onChange={(e) => changeView(e.target.value)}>
                {[
                  "Building front",
                  "Internal lane",
                  ...(map?.places.map((p) => p.name) ?? []),
                ].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          )}
          <div className="khe-camera-controls">
            <button
              aria-label="Zoom in"
              title="Zoom in"
              onClick={() => adjustZoom(1.2)}
            >
              <Plus />
            </button>
            <button
              aria-label="Zoom out"
              title="Zoom out"
              onClick={() => adjustZoom(1 / 1.2)}
            >
              <Minus />
            </button>
            {mode !== "Plan" && (
              <button
                aria-label="Rotate camera"
                title="Rotate camera"
                onClick={() =>
                  moveCamera({ ...camera, yaw: camera.yaw + Math.PI / 8 })
                }
              >
                <RotateCw />
              </button>
            )}
            <button
              aria-label="Reset view"
              title="Reset view"
              onClick={() => changeMode(mode)}
            >
              <RotateCcw />
            </button>
            {fullSupported && (
              <button
                onClick={toggleFull}
                aria-label={full ? "Exit fullscreen" : "Enter fullscreen"}
                title={full ? "Exit fullscreen" : "Enter fullscreen"}
              >
                {full ? <Minimize /> : <Maximize />}
              </button>
            )}
          </div>
        </div>
        <div className="khe-map-caption">
          <span>
            {mode === "Ground"
              ? "Conceptual ground view"
              : mode === "Plan"
                ? "Estate plan · North points down"
                : "Architectural model"}
          </span>
          <button className="khe-office-locator" type="button" onClick={selectOffice}>
            <Landmark size={15} aria-hidden="true" /> Locate society office
          </button>
          <span>
            {mode === "Plan"
              ? "Drag to pan"
              : "Drag to orbit · Shift-drag to pan"}
          </span>
        </div>
        {fullError && (
          <p role="status">Fullscreen is unavailable in this browser.</p>
        )}
      </div>
      <p className="khe-source-credit">
        Based on the estate’s original signboard. Building details and tree
        positions are schematic.
      </p>
      <FloorPlan
        key={building}
        building={building}
        units={units.filter((u) => u.building === building)}
        floor={floor}
        onFloor={setFloor}
        flat={flat}
        onFlat={setFlat}
        vacancies={rentals.data}
        vacancyFailed={rentals.failed}
        onRetry={rentals.retry}
      />
      {inventory.failed && (
        <p className="khe-source-credit">
          Showing the confirmed architectural layout while the estate directory
          is offline. <button onClick={inventory.retry}>Reconnect</button>
        </p>
      )}
    </article>
  );
}
