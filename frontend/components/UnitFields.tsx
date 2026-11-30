"use client";
import { Field } from "./Common";
import { Unit, unitName } from "../lib/api";
export default function UnitFields({
  units,
  building,
  flat,
  choose,
  office = false,
}: {
  units: Unit[];
  building: string;
  flat: string;
  choose: (building: string, flat: string) => void;
  office?: boolean;
}) {
  const buildings = [...new Set(units.map((u) => u.building))].sort();
  const available = units
    .filter(
      (u) => u.building === building && (office || u.kind === "RESIDENTIAL"),
    )
    .sort(
      (a, b) =>
        a.floor - b.floor ||
        a.portion.localeCompare(b.portion) ||
        a.side.localeCompare(b.side),
    );
  return (
    <>
      <Field label="Building">
        <select
          required
          value={building}
          onChange={(e) => choose(e.target.value, "")}
        >
          <option value="">Select building</option>
          {buildings.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </select>
      </Field>
      <Field label="Flat and staircase">
        <select
          required
          value={flat}
          disabled={!building}
          onChange={(e) => choose(building, e.target.value)}
        >
          <option value="">Select flat</option>
          {available.map((u) => (
            <option key={u.flat} value={u.flat}>
              {unitName(u)}
              {u.kind === "OFFICE" ? " · Society office" : ""}
            </option>
          ))}
        </select>
      </Field>
    </>
  );
}
