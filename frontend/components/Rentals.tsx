"use client";
import { useState } from "react";
import EstatePlan from "./sanctuary/EstatePlan";
import Link from "next/link";
import { House } from "lucide-react";
import { useResource, Vacancy, dateLabel, titles } from "../lib/api";
import { Field, ServiceState } from "./Common";
export default function Rentals() {
  const store = useResource<Vacancy[]>("/vacancies");
  const [building, setBuilding] = useState(""),
    [floor, setFloor] = useState(""),
    [portion, setPortion] = useState("");
  const rows = store.data?.filter(
    (v) =>
      (!building || v.building === building) &&
      (!floor || v.floor === +floor) &&
      (!portion || v.portion === portion),
  );
  return (
    <div className="rental-layout">
      <div>
        <div className="filters">
          <Field label="Building">
            <select value={building} onChange={(e) => setBuilding(e.target.value)}>
              <option value="">All buildings</option>
              {Array.from({ length: 12 }, (_, i) => "B-" + String(i + 1).padStart(2, "0")).map(
                (n) => (
                  <option key={n}>{n}</option>
                ),
              )}
            </select>
          </Field>
          <Field label="Floor">
            <select value={floor} onChange={(e) => setFloor(e.target.value)}>
              <option value="">All floors</option>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </Field>
          <Field label="Portion">
            <select value={portion} onChange={(e) => setPortion(e.target.value)}>
              <option value="">Both portions</option>
              <option value="LEFT">Left</option>
              <option value="RIGHT">Right</option>
            </select>
          </Field>
        </div>
        <ServiceState {...store} />
        {rows &&
          (rows.length ? (
            <div className="stack">
              {rows.map((v, i) => (
                <article key={i} className="entry rental-entry">
                  <div className="rental-elevation" aria-hidden="true">
                    {[5, 4, 3, 2, 1].map((level) => (
                      <span key={level} data-listed={level === v.floor}>
                        <i data-selected={level === v.floor && v.portion === "LEFT"}></i>
                        <i data-selected={level === v.floor && v.portion === "RIGHT"}></i>
                      </span>
                    ))}
                  </div>
                  <small>Available for rent</small>
                  <h2>
                    {v.building}
                    {v.flat ? " · Flat " + v.flat : ""}
                  </h2>
                  <p>
                    Floor {v.floor} · {titles(v.portion)} portion
                    {v.side ? " · " + titles(v.side) + " of stairs" : ""}
                  </p>
                  <p className="meta">
                    Verified {dateLabel(v.verifiedOn)} · Listed through {dateLabel(v.expiresOn)}
                  </p>
                  <Link
                    href={
                      "/explore?building=" +
                      v.building +
                      "&floor=" +
                      v.floor +
                      (v.flat ? "&flat=" + v.flat : "")
                    }
                  >
                    View building
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty">
              <House />
              <p>
                {store.data?.length
                  ? "No rentals match your selection."
                  : "There are currently no office-approved rental listings."}
              </p>
            </div>
          ))}
      </div>
      <aside aria-label="Rental map">
        <h2>On the estate plan</h2>
        <EstatePlan highlight={rows?.map((v) => v.building)} onSelect={setBuilding} />
        <Link href="/explore">Open the estate explorer</Link>
      </aside>
    </div>
  );
}
