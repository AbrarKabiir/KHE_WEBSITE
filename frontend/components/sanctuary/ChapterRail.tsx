"use client";
import { useEffect, useState } from "react";
import { cx } from "./classes";
const pad2 = (n: number) => String(n).padStart(2, "0");
export const CHAPTERS = [
  "The Arrival",
  "Beyond the Noise",
  "A World of Its Own",
  "Where Childhood Grows",
  "One Community",
  "Rooted in Time",
  "Moments That Stay",
  "A Community Connected",
  "Home",
];

/* ------------------------------------------------------------------ */
/* Chapter rail — context-aware chapter navigation (desktop)           */
/* ------------------------------------------------------------------ */
export default function ChapterRail() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const mid = window.innerHeight / 2;
      document.querySelectorAll<HTMLElement>("[data-chapter]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom >= mid) setActive(Number(el.dataset.chapter) - 1);
      });
    };
    const on = () => (raf ||= requestAnimationFrame(check));
    window.addEventListener("scroll", on, { passive: true });
    check();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
    };
  }, []);
  return (
    <div className="sanctuary">
      <nav
        aria-label="Chapters"
        className="fixed top-1/2 right-2 z-40 hidden -translate-y-1/2 text-ivory mix-blend-difference lg:block"
      >
        <ol className="flex flex-col items-end gap-2">
          {CHAPTERS.map((c, i) => (
            <li key={c}>
              <a
                href={i === 1 ? "#around-the-estate" : "#ch-" + pad2(i + 1)}
                className="group flex items-center gap-3 py-0.5"
                aria-label={`Chapter ${pad2(i + 1)}: ${c}`}
                aria-current={active === i ? "step" : undefined}
              >
                <span className="eyebrow !text-[10px] whitespace-nowrap opacity-0 transition-opacity duration-300 group-hover:opacity-80 group-focus-visible:opacity-80">
                  {pad2(i + 1)} {c}
                </span>
                <span
                  className={cx(
                    "h-px bg-current transition-all duration-500",
                    active === i ? "w-7" : "w-2.5 opacity-50 group-hover:w-5",
                  )}
                />
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}
