"use client";

import { useMemo, useRef } from "react";
import type { PointerEvent } from "react";
import type { EstateMap, Unit, Vacancy } from "./layout-data";
import { makeModel, projectedFaces, projector, type Camera } from "./model";

export function MapScene({
  map,
  inventory,
  vacancies,
  selected,
  camera,
  flatView,
  onSelect,
  onCamera,
  onUnit,
  onOffice,
  small = false,
}: {
  map: EstateMap;
  inventory: Unit[];
  vacancies: Vacancy[];
  selected: string | null;
  camera: Camera;
  flatView: boolean;
  small?: boolean;
  onSelect: (id: string) => void;
  onCamera?: (change: Camera) => void;
  onUnit?: (unit: Unit) => void;
  onOffice: () => void;
}) {
  const mesh = useMemo(
    () => makeModel(map, selected, inventory, vacancies, flatView),
    [map, selected, inventory, vacancies, flatView],
  );
  const project = useMemo(() => projector(camera), [camera]);
  const faces = useMemo(() => projectedFaces(mesh, project), [mesh, project]);
  function labelOccluded(p: ReturnType<typeof project>, self?: string) {
    if (!camera.distance) return false;
    return faces.some((face) => {
      if (!face.building || face.building === self || face.depth < p.depth + 2)
        return false;
      const polygon = face.screen;
      let inside = false;
      for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const a = polygon[i],
          b = polygon[j];
        if (
          a.y > p.y !== b.y > p.y &&
          p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x
        )
          inside = !inside;
      }
      return inside;
    });
  }
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const drag = useRef(false);
  const origin = useRef<{ x: number; y: number } | null>(null);
  const frame = useRef<SVGSVGElement>(null);
  function start(event: PointerEvent<SVGSVGElement>) {
    if (!onCamera || event.button !== 0) return;
    pointers.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
    if (pointers.current.size === 1) {
      drag.current = false;
      origin.current = { x: event.clientX, y: event.clientY };
    } else drag.current = true;
  }
  function move(event: PointerEvent<SVGSVGElement>) {
    const prev = pointers.current.get(event.pointerId);
    if (!prev || !onCamera) return;
    const dx = event.clientX - prev.x,
      dy = event.clientY - prev.y;
    if (
      origin.current &&
      Math.hypot(
        event.clientX - origin.current.x,
        event.clientY - origin.current.y,
      ) > 4
    )
      drag.current = true;
    const other = [...pointers.current.entries()].find(
      ([id]) => id !== event.pointerId,
    )?.[1];
    pointers.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
    if (!drag.current) return;
    if (!event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.setPointerCapture(event.pointerId);
    if (other) {
      const oldDistance = Math.hypot(other.x - prev.x, other.y - prev.y);
      const distance = Math.hypot(
        other.x - event.clientX,
        other.y - event.clientY,
      );
      if (oldDistance > 1)
        onCamera({
          ...camera,
          zoom: Math.max(
            0.7,
            Math.min(5, (camera.zoom * distance) / oldDistance),
          ),
        });
    } else if (event.shiftKey || flatView) {
      const k =
        960 /
        Math.max(1, frame.current?.getBoundingClientRect().width || 960) /
        camera.zoom;
      const c = Math.cos(camera.yaw),
        s = Math.sin(camera.yaw),
        dz = dy / Math.max(0.15, Math.sin(camera.elevation));
      onCamera({
        ...camera,
        x: camera.x - (dx * c + dz * s) * k,
        z: camera.z - (-dx * s + dz * c) * k,
      });
    } else {
      onCamera({
        ...camera,
        yaw: camera.yaw - dx * 0.006,
        elevation: Math.max(
          camera.distance ? 0.02 : 0.12,
          Math.min(1.46, camera.elevation + dy * 0.004),
        ),
      });
    }
  }
  function end(event: PointerEvent<SVGSVGElement>) {
    pointers.current.delete(event.pointerId);
  }
  function select(id: string) {
    if (!drag.current || !onCamera) onSelect(id);
  }
  return (
    <svg
      ref={frame}
      className="khe-map-svg"
      viewBox="0 0 960 460"
      role="group"
      aria-label="Interactive estate map"
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
      onPointerLeave={(event) => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) end(event);
      }}
    >
      <g strokeLinejoin="round" strokeWidth={flatView ? 0.8 : 0.48}>
        {faces.map((f) => (
          <polygon
            key={f.index}
            points={f.points}
            fill={f.fill}
            stroke={f.edge ?? f.fill}
            data-window={
              f.window ? f.unit?.building + "-" + f.unit?.flat : undefined
            }
            onClick={
              f.unit && onUnit
                ? () => {
                    if (!drag.current) onUnit(f.unit!);
                  }
                : f.building
                  ? () => select(f.building!)
                  : undefined
            }
            className={f.building ? "khe-map-pick" : undefined}
          />
        ))}
      </g>
      {map.places.map((place) => {
        const p = project([
          place.position[0],
          place.type === "mosque" ? 14 : 0,
          place.position[1],
        ]);
        if (p.behind || labelOccluded(p)) return null;
        return (
          <text
            key={place.name}
            x={p.x}
            y={p.y + (place.type === "gate" ? 15 : -6)}
            textAnchor="middle"
            className="khe-map-place"
          >
            {place.name}
          </text>
        );
      })}
      {map.buildings.map((b) => {
        const p = project([b.x, flatView ? 0 : 26, b.z]),
          active = b.id === selected;
        if (p.behind || labelOccluded(p, b.id)) return null;
        const office = b.id === "B-06";
        const activate = () => office ? onOffice() : onSelect(b.id);
        return (
          <g
            key={b.id}
            role="button"
            aria-label={office ? undefined : "Inspect " + b.id}
            tabIndex={0}
            className={"khe-map-label" + (office ? " khe-office-pin" : "") + (active ? " is-active" : "")}
            transform={`translate(${p.x} ${p.y})`}
            onClick={() => { if (!drag.current || !onCamera) activate(); }}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                activate();
              }
            }}
          >
            {office ? <>
              <path d="M0 0v-8" stroke="#79511e" strokeWidth="2"/>
              <circle r="2.8" fill="#79511e"/>
              <rect x="-48" y="-38" width="96" height="32" rx="5" />
              <text textAnchor="middle" y="-24">Society office </text>
              <text textAnchor="middle" y="-12" className="khe-office-address">B-06 · Flat 01</text>
            </> : <>
              <rect x="-23" y="-13" width="46" height="23" rx="4" />
              <text textAnchor="middle" y="3">{b.id}</text>
            </>}
          </g>
        );
      })}
      {!small && flatView && (
        <g transform="translate(920,57)" aria-label="North points down">
          <path d="M 0 0 L -4 -15 L 0 -12 L 4 -15 Z" fill="#304833" />
          <text y="15" textAnchor="middle" className="khe-map-place">
            N
          </text>
        </g>
      )}
    </svg>
  );
}
