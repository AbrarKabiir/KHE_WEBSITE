"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Camera, Layers3 } from "lucide-react";

const EstatePreview = dynamic(() => import("../app/explore/EstatePreview"), {
  ssr: false, loading: () => <div className="khe-estate-preview model-placeholder" role="status">Preparing the model…</div>,
});

export default function LivingMap() {
  const frame = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [manual, setManual] = useState<"photo" | "model" | null>(null);
  useEffect(() => {
    const stage = frame.current;
    if (!stage) return;
    if (!("IntersectionObserver" in window)) { setNear(true); stage.style.setProperty("--photograph", "0"); return; }
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0, visible = false;
    function draw() {
      raf = 0;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const t = Math.max(0, Math.min(1, (innerHeight * .95 - rect.top) / Math.max(1, innerHeight * .5)));
      stage.style.setProperty("--photograph", motion.matches ? "0" : String(1-t));
    }
    function schedule() { if (visible && !raf) raf = requestAnimationFrame(draw); }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) { setNear(true); schedule(); }
    }, {rootMargin:"180px"});
    observer.observe(stage);
    window.addEventListener("scroll", schedule, {passive:true});
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", schedule);
    return () => { observer.disconnect(); cancelAnimationFrame(raf); window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); motion.removeEventListener("change", schedule); };
  }, []);
  return <div className="living-map" ref={frame} data-view={manual || "scroll"}>
    <div className="model-stage">
      <div className="model-layer" inert={manual === "photo"}>{near ? <EstatePreview/> : <div className="khe-estate-preview model-placeholder" />}</div>
      <img className="map-photo" src="/photos/estate-green.jpg" loading="lazy" alt="" />
    </div>
    <div className="model-caption"><span>Playing field photograph / architectural reconstruction</span>
      <div role="group" aria-label="Estate view">
        <button aria-pressed={manual === "photo"} onClick={() => setManual("photo")}><Camera size={16}/> Photograph</button>
        <button aria-pressed={manual === "model"} onClick={() => setManual("model")}><Layers3 size={16}/> Model</button>
      </div>
    </div>
  </div>;
}
