"use client";

import { useResource } from "../lib/api";
import { ServiceState } from "./Common";
import type { Person } from "./Portal";

const staffMetrics = [
  ["buildings", "Buildings"],
  ["residences", "Residential units"],
  ["offices", "Society office"],
  ["residents", "Verified residents"],
  ["applications", "Pending applications"],
  ["requests", "Open requests"],
  ["rentals", "Published rentals"],
  ["events", "Upcoming events"],
];
const residentMetrics = [
  ["requests", "Open requests"],
  ["notices", "Current notices"],
  ["events", "Upcoming events"],
];

export default function Overview({ user }: { user: Person }) {
  const staff = user.role !== "RESIDENT";
  const summary = useResource<Record<string, number>>(
    staff ? "/admin/overview" : "/resident/overview",
  );
  return (
    <section>
      <h2>Overview</h2>
      <ServiceState {...summary} />
      {summary.data && (
        <dl className="dashboard-metrics">
          {(staff ? staffMetrics : residentMetrics).map(([key, label]) => (
            <div key={key}>
              <dt>{label}</dt>
              <dd>{summary.data![key]}</dd>
            </div>
          ))}
        </dl>
      )}
      <p className="body-copy">
        {staff
          ? "Review residency applications, publish notices and keep the estate’s rental availability current."
          : "Use the tabs above to view your flat, follow service requests and read announcements from the office."}
      </p>
    </section>
  );
}
