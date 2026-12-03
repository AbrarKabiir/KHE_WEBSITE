"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import dynamic from "next/dynamic";
import { Sun, Moon, Tag, Layers, View, Search } from "lucide-react";
import type { CameraHandle } from "./WebGLScene";
import type { SceneFocus } from "./world";
import { useReducedMotion } from "../../components/sanctuary/motion";
import "./explore.css";
import "./atlas.css";
const Scene = dynamic(() => import("./WebGLScene"), {
  ssr: false,
  loading: () => (
    <p className="khe-map-loading" role="status">
      Loading the architectural model…
    </p>
  ),
});

type Mode = "Model" | "Aerial" | "Plan" | "Ground";
const portions: Direction[] = ["LEFT", "RIGHT"];
const modes = [
  { label: "Aerial", Icon: View },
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
  const floorListings = vacancies?.filter((v) => v.building === building && v.floor === floor);
  const advertised = active && floorListings?.find((v) => v.flat === active.flat);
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
      <div className="khe-front-plan" aria-label={building + " floor " + floor + " from the front"}>
        {portions.map((portion) => {
          const pair = units.filter((u) => u.floor === floor && u.portion === portion);
          const draws = (side: Direction) => {
            const unit = pair.find((u) => u.side === side);
            if (!unit)
              return (
                <span className="khe-flat" aria-label="Flat details unavailable">
                  —
                </span>
              );
            const listing = floorListings?.some((v) => v.flat === unit.flat);
            const label = unit.kind === "OFFICE" ? "Office" : listing ? "For rent" : "Flat";
            return (
              <button
                className={
                  "khe-flat" + (unit.kind === "OFFICE" ? " is-office" : listing ? " is-listed" : "")
                }
                aria-description={word(side) + " of staircase"}
                aria-pressed={active?.flat === unit.flat}
                onClick={() => onFlat(unit.flat)}
                data-unit={unit.flat}
              >
                {unit.kind === "OFFICE" && <Landmark size={15} />}
                <strong>{unit.flat}</strong>
                <span>{label}</span>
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
            <b>{active.kind === "OFFICE" ? "Society office" : "Flat " + active.flat}</b> ·{" "}
            {building}, {floorNames[floor - 1].toLowerCase()} floor, {active.portion.toLowerCase()}{" "}
            portion, {active.side.toLowerCase()} of the staircase.
            {advertised ? " Approved rental verified " + advertised.verifiedOn + "." : ""}
          </>
        ) : (
          "Select a flat to inspect its position."
        )}
      </p>
      <div className="khe-rental-detail">
        <h3>Public rental listings</h3>
        {vacancyFailed ? (
          <p>
            Rental updates are unavailable. <button onClick={onRetry}>Try again</button>
          </p>
        ) : floorListings == null ? (
          <p role="status">Checking approved listings…</p>
        ) : floorListings.length === 0 ? (
          <p>No published rentals on this floor.</p>
        ) : (
          <ul>
            {floorListings.map((v, i) => (
              <li key={i}>
                {word(v.portion)} portion{v.flat ? ", Flat " + v.flat : ""} · Verified{" "}
                {v.verifiedOn}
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
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(false),
    [unavailable, setUnavailable] = useState(false);
  const [evening, setEvening] = useState(false),
    [labels, setLabels] = useState(true),
    [office, setOffice] = useState(true),
    [markers, setMarkers] = useState(true);
  const [focus, setFocus] = useState<SceneFocus>(null),
    [query, setQuery] = useState(""),
    [searchMessage, setSearchMessage] = useState("");
  const controls = useRef<CameraHandle | null>(null);
  const webgl = ready && mode !== "Plan" && !unavailable;
  const onFailure = useCallback(() => {
    setUnavailable(true);
    setMode("Plan");
    setCamera(plan);
  }, []);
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
      setFocus({ building: id, floor: null, flat: null });
      if (floors.includes(level)) {
        setFloor(level);
        setFocus({ building: id, floor: level, flat: null });
        const requested = query.get("flat");
        if (schematicUnits(id).some((u) => u.floor === level && u.flat === requested)) {
          setFlat(requested);
          setFocus({ building: id, floor: level, flat: requested });
        }
      }
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce), (max-width: 640px)").matches) {
      setMode("Plan");
      setCamera(plan);
    }
    setReady(true);
    const change = () => setFull(document.fullscreenElement === frame.current);
    setFullSupported(Boolean(document.fullscreenEnabled && frame.current?.requestFullscreen));
    document.addEventListener("fullscreenchange", change);
    return () => {
      document.removeEventListener("fullscreenchange", change);
      if (animation.current !== null) cancelAnimationFrame(animation.current);
    };
  }, []);
  function changeMode(next: Mode) {
    setMode(next);
    if (next === "Ground") setFocus({ building, floor: null, flat: null });
    if (next === "Aerial") setFocus(null);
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
    setFocus({ building: id, floor: null, flat: null });
    setFlat(null);
    const b = map?.buildings.find((item) => item.id === id);
    if (!b || !map) return;
    if (mode === "Ground") {
      setView("Building front");
      moveCamera(cameraForView(map, "Building front", id));
    } else if (!webgl) focusCamera({ ...camera, x: b.x * 0.65, z: b.z * 0.65, zoom: 1.55 });
  }
  function selectUnit(unit: Unit) {
    selectBuilding(unit.building);
    setFloor(unit.floor);
    setFlat(unit.flat);
    setFocus({ building: unit.building, floor: unit.floor, flat: unit.flat });
  }
  function selectOffice() {
    selectBuilding("B-06");
    setFloor(1);
    setFlat("01");
    setFocus({ building: "B-06", floor: 1, flat: "01" });
  }
  function changeView(name: string) {
    setView(name);
    if (map && !webgl) moveCamera(cameraForView(map, name, building));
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
    if (webgl) {
      controls.current?.zoom(factor);
      return;
    }
    stopAnimation();
    setCamera((c) => ({
      ...c,
      zoom: Math.min(5, Math.max(0.7, c.zoom * factor)),
    }));
  }
  function reset() {
    setFocus(null);
    setFlat(null);
    setMode("Model");
    setView("Building front");
    moveCamera(overview);
    if (!focus && mode === "Model") controls.current?.reset();
  }
  function chooseFloor(n: number) {
    setFloor(n);
    setFlat(null);
    setFocus({ building, floor: n, flat: null });
  }
  function search(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim().toLowerCase();
    const unit = q.match(/^(?:b[- ]?)?(\d{1,2})(?:\s*[/:-]\s*(\d{1,2}))?$/i);
    setSearchMessage("");
    if (q === "office" || q === "society office") {
      selectOffice();
      return;
    }
    const place = map?.places.find((p) => p.name.toLowerCase() === q);
    if (place) {
      changeMode("Ground");
      changeView(place.name);
      return;
    }
    if (unit) {
      const code = "B-" + unit[1].padStart(2, "0");
      if (buildings.includes(code)) {
        if (!unit[2]) {
          selectBuilding(code);
          return;
        }
        const u = units.find((u) => u.building === code && u.flat === unit[2].padStart(2, "0"));
        if (u) {
          selectUnit(u);
          return;
        }
      }
    }
    setSearchMessage("No matching building, flat or place.");
  }
  const floorPanel = (
    <FloorPlan
      building={building}
      units={units.filter((u) => u.building === building)}
      floor={floor}
      onFloor={chooseFloor}
      flat={flat}
      onFlat={(v) => {
        setFlat(v);
        setFocus({ building, floor, flat: v });
      }}
      vacancies={rentals.data}
      vacancyFailed={rentals.failed}
      onRetry={rentals.retry}
    />
  );
  return (
    <article
      className="khe-explore atlas"
      data-nav={evening && webgl ? "dark" : "light"}
      data-evening={evening && webgl}
    >
      <div className="khe-explore-frame" ref={frame}>
        <div className={"khe-map-stage" + (mode === "Ground" ? " is-ground" : "")}>
          {webgl ? (
            <Scene
              units={units}
              vacancies={listings}
              mode={mode}
              view={view}
              focus={focus}
              evening={evening}
              reduced={reduced}
              controls={controls}
              labels={labels}
              showOffice={office}
              showVacancies={markers}
              onFailure={onFailure}
              onBuilding={selectBuilding}
              onOffice={selectOffice}
              onUnit={selectUnit}
            />
          ) : ready && map ? (
            <MapScene
              map={map}
              inventory={units}
              vacancies={listings}
              selected={focus?.building ?? null}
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
                <button onClick={retry}>Reload estate drawing</button>
              ) : (
                "Loading estate drawing…"
              )}
            </div>
          )}
        </div>
        <header className="estate-heading">
          <span className="khe-eyebrow">The Living Map · Explorer</span>
          <h1>Explore KHE</h1>
          <nav aria-label="Explorer location">
            <button onClick={reset}>Estate</button>
            {focus && (
              <>
                {" "}
                / <button onClick={() => selectBuilding(building)}>{building}</button>
                {focus.floor && (
                  <>
                    {" "}
                    / <button onClick={() => chooseFloor(floor)}>Floor {floor}</button>
                  </>
                )}
                {flat && <> / {flat}</>}
              </>
            )}
          </nav>
        </header>
        <div className="estate-directory">
          <form className="estate-panel estate-search" onSubmit={search}>
            <label>
              <span className="sr-only">Search buildings, flats and places</span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search “6/05”, “office”, “mosque”"
              />
            </label>
            <button aria-label="Search estate" type="submit">
              <Search size={17} />
            </button>
            {searchMessage && <p role="status">{searchMessage}</p>}
          </form>
          <div className="estate-panel estate-buildings">
            <span className="khe-eyebrow">Buildings</span>
            <div>
              {buildings.map((id) => (
                <button
                  key={id}
                  aria-label={"Choose " + id}
                  aria-pressed={focus?.building === id}
                  data-listed={(markers && listings.some((v) => v.building === id)) || undefined}
                  onClick={() => selectBuilding(id)}
                >
                  {id.slice(2)}
                </button>
              ))}
            </div>
          </div>
          <div className="estate-panel estate-legend">
            <span className="khe-eyebrow">Legend</span>
            <span>
              <i /> Approved rental vacancy
            </span>
            <button onClick={selectOffice}>
              <i /> Society office · B-06 / 01
            </button>
            <span>
              <i /> Mosque
            </span>
          </div>
        </div>
        <aside className="estate-summary estate-panel" aria-label="Estate overview">
          {focus ? (
            <>
              <div className="estate-panel-head">
                <span className="khe-eyebrow">Building inspection</span>
                <button onClick={reset}>Full estate</button>
              </div>
              {floorPanel}
            </>
          ) : (
            <>
              <p className="khe-eyebrow">Full estate</p>
              <h2>Kallyanpur Housing Estate</h2>
              <dl>
                {[
                  [12, "Buildings"],
                  [240, "Flats"],
                  ["05", "Floors each"],
                  ["02", "Gates"],
                  ["01", "Mosque"],
                  ["01", "Playground"],
                ].map(([n, k]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{n}</dd>
                  </div>
                ))}
              </dl>
              <p>Select a building to explore its five floors.</p>
            </>
          )}
        </aside>
        <div className="estate-mobile-select">
          <label>
            Building{" "}
            <select value={focus?.building ?? ""} onChange={(e) => selectBuilding(e.target.value)}>
              <option disabled value="">
                Choose a building
              </option>
              {buildings.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </label>
        </div>
        {mode === "Ground" && (
          <label className="khe-viewpoint">
            Viewpoint{" "}
            <select value={view} onChange={(e) => changeView(e.target.value)}>
              {["Building front", "Internal lane", ...(map?.places.map((p) => p.name) ?? [])].map(
                (v) => (
                  <option key={v}>{v}</option>
                ),
              )}
            </select>
          </label>
        )}
        <div className="estate-dock">
          <div className="khe-modes" aria-label="Map view">
            {modes.map(({ label, Icon }) => (
              <button key={label} aria-pressed={mode === label} onClick={() => changeMode(label)}>
                <Icon size={16} />
                {label}
              </button>
            ))}
          </div>
          {webgl && (
            <div className="estate-layers">
              <button aria-pressed={evening} onClick={() => setEvening(!evening)}>
                {evening ? <Sun size={16} /> : <Moon size={16} />} {evening ? "Day" : "Evening"}
              </button>
              <button aria-pressed={markers} onClick={() => setMarkers(!markers)}>
                <Layers size={16} />
                Vacancies
              </button>
              <button aria-pressed={office} onClick={() => setOffice(!office)}>
                <Landmark size={16} />
                Office
              </button>
              <button aria-pressed={labels} onClick={() => setLabels(!labels)}>
                <Tag size={16} />
                Labels
              </button>
            </div>
          )}
          <div className="estate-camera">
            <button aria-label="Zoom in" title="Zoom in" onClick={() => adjustZoom(1.2)}>
              <Plus />
            </button>
            <button aria-label="Zoom out" title="Zoom out" onClick={() => adjustZoom(1 / 1.2)}>
              <Minus />
            </button>
            {mode !== "Plan" && (
              <button
                aria-label="Rotate camera"
                title="Rotate camera"
                onClick={() =>
                  webgl
                    ? controls.current?.rotate()
                    : moveCamera({ ...camera, yaw: camera.yaw + Math.PI / 8 })
                }
              >
                <RotateCw />
              </button>
            )}
            <button
              aria-label="Reset view"
              title="Reset view"
              onClick={() => (mode === "Plan" ? changeMode("Plan") : reset())}
            >
              <RotateCcw />
            </button>
            {fullSupported && (
              <button
                onClick={toggleFull}
                aria-label={full ? "Exit fullscreen" : "Enter fullscreen"}
              >
                {full ? <Minimize /> : <Maximize />}
              </button>
            )}
          </div>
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
        <button className="khe-office-locator" onClick={selectOffice}>
          <Landmark size={15} />
          Locate society office
        </button>
        <span>{mode === "Plan" ? "Drag to pan" : "Drag to orbit · Scroll to zoom"}</span>
      </div>
      {unavailable && (
        <p role="status">
          WebGL is unavailable. The estate drawing supports every building and floor.{" "}
          <button
            onClick={() => {
              setUnavailable(false);
              changeMode("Model");
            }}
          >
            Retry WebGL
          </button>
        </p>
      )}
      {fullError && <p role="status">Fullscreen is unavailable in this browser.</p>}
      {!focus && <div className="estate-default-floor">{floorPanel}</div>}
      <p className="khe-source-credit">
        Based on the estate’s original signboard. Building details and tree positions are schematic.
      </p>
      {inventory.failed && (
        <p className="khe-source-credit">
          Showing the confirmed architectural layout while the estate directory is offline.{" "}
          <button onClick={inventory.retry}>Reconnect</button>
        </p>
      )}
    </article>
  );
}
