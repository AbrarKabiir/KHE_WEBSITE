"use client";
import { useCallback, useEffect, useState } from "react";
import { LogoMark } from "./Brand";

export function FirstVisit() {
  const [show, setShow] = useState(false);
  const dismiss = useCallback(() => setShow(false), []);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    try {
      if (sessionStorage.getItem("khe-arrival-seen")) return;
      sessionStorage.setItem("khe-arrival-seen", "1");
    } catch {
      return;
    }
    setShow(true);
    window.addEventListener("keydown", dismiss);
    window.addEventListener("pointerdown", dismiss);
    window.addEventListener("wheel", dismiss, { passive: true });
    motion.addEventListener("change", dismiss);
    return () => {
      window.removeEventListener("keydown", dismiss);
      window.removeEventListener("pointerdown", dismiss);
      window.removeEventListener("wheel", dismiss);
      motion.removeEventListener("change", dismiss);
    };
  }, [dismiss]);
  return show ? <IntroLoader onDone={dismiss} /> : null;
}

function IntroLoader({ onDone }: { onDone: () => void }) {
  const [year, setYear] = useState(1984);
  const [leaving, setLeaving] = useState(false);
  const end = Number(new Intl.DateTimeFormat("en", { year: "numeric", timeZone: "Asia/Dhaka" }).format(new Date()));
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dur = reduced ? 300 : 2100;
    const start = performance.now();
    let raf = 0,
      timer = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / dur);
      setYear(Math.round(1984 + (end - 1984) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(step);
      else {
        setLeaving(true);
        timer = window.setTimeout(onDone, reduced ? 100 : 1100);
      }
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [end, onDone]);
  return (
    <div
      data-intro={leaving ? "leaving" : "playing"}
      aria-hidden="true"

      className="pointer-events-none fixed inset-0 z-[120] flex flex-col justify-between bg-forest-950 p-6 text-ivory md:p-10"
      style={{
        clipPath: leaving ? "inset(0 0 100% 0)" : "inset(0 0 0 0)",
        transition: "clip-path 1100ms cubic-bezier(.83,0,.17,1)",
      }}
    >
      <div className="flex justify-between">
        <span className="eyebrow text-sage">Kallyanpur Housing Estate</span>
        <span className="eyebrow text-sage">Dhaka · Bangladesh</span>
      </div>
      <div className="flex flex-col items-center gap-6">
        <LogoMark className="size-20" tone="ivory" animate />
        <p className="display text-[26px] italic text-ivory/80">A living sanctuary since</p>
      </div>
      <div className="flex items-end justify-between">
        <span className="num display text-[22vw] leading-[0.8] tracking-[-0.04em] md:text-[16vw]">
          {year}
        </span>
        <span className="eyebrow mb-3 text-sage">Est. 1984</span>
      </div>
    </div>
  );
}
