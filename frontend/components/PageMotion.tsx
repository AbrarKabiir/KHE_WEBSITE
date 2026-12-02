"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

import { LogoMark } from "./sanctuary/Brand";
import { PRIMARY_LINKS } from "./sanctuary/navigation";

const targets =
  ".story-copy,.story-heading,.photo-pair figure,.lane-portrait,.section-lead,.closing > div,.split-page,.gallery-button,.page-heading,.prose";

export default function PageMotion() {
  const path = usePathname();
  const publicPage = path !== "/portal" && path !== "/admin";
  const lastPath = useRef(path);
  const curtain = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = lastPath.current;
    lastPath.current = path;
    const cover = curtain.current;
    if (!cover || previous === path || previous === "/admin" || previous === "/portal") return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    const animation = cover.animate(
      [
        { transform: "translateY(100%)", easing: "cubic-bezier(.83,0,.17,1)" },
        { transform: "translateY(0)", easing: "cubic-bezier(.83,0,.17,1)" },
        { transform: "translateY(-100%)" },
      ],
      { duration: 1300, easing: "linear", iterations: 1 },
    );
    const stop = () => animation.cancel();
    motion.addEventListener("change", stop);
    return () => {
      stop();
      motion.removeEventListener("change", stop);
    };
  }, [path]);

  useEffect(() => {
    if (!publicPage || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("entered-view");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08 },
    );
    const elements = document.querySelectorAll("main :is(" + targets + ")");
    elements.forEach((element) => observer.observe(element));
    return () => {
      observer.disconnect();
      elements.forEach((element) => element.classList.remove("entered-view"));
    };
  }, [path, publicPage]);
  if (!publicPage) return null;
  const label = PRIMARY_LINKS.find((link) => link.to === path)?.label ?? "KHE";
  return (
    <div className="sanctuary" aria-hidden="true">
      <div className="reading-progress" />
      <div
        ref={curtain}
        style={{ transform: "translateY(100%)" }}
        className="pointer-events-none fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4 bg-forest-950 text-ivory"
      >
        <LogoMark className="size-12" tone="ivory" />
        <span className="display text-[44px] italic">{label}</span>
      </div>
    </div>
  );
}
