"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useEstateMap } from "./estate-source";
import { MapScene } from "./MapScene";
import { buildings, schematicUnits, type Vacancy } from "./layout-data";
import { overview } from "./model";
import "./explore.css";

const empty: Vacancy[] = [];
function VisibleModel() {
  const { map, failed, retry } = useEstateMap();
  const units = useMemo(() => buildings.flatMap(schematicUnits), []);
  const router = useRouter();
  return map ? (
    <MapScene
      map={map}
      inventory={units}
      vacancies={empty}
      camera={overview}
      selected={null}
      flatView={false}
      small
      onOffice={() => router.push("/explore?building=B-06&floor=1&flat=01")}
      onSelect={(id) =>
        router.push("/explore?building=" + encodeURIComponent(id))
      }
    />
  ) : (
    <p role="status">
      {failed ? (
        <button onClick={retry}>Reload estate plan</button>
      ) : (
        "Loading estate plan…"
      )}
    </p>
  );
}
export default function EstatePreview() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!ref.current || !("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "180px" },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className="khe-estate-preview"
      style={{ aspectRatio: "960/460" }}
    >
      {visible && <VisibleModel />}
    </div>
  );
}
