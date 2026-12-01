"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const targets = ".story-copy,.story-heading,.photo-pair figure,.lane-portrait,.section-lead,.closing > div,.split-page,.gallery-button,.page-heading,.prose";

export default function PageMotion() {
  const path = usePathname();
  const publicPage = path !== "/portal" && path !== "/admin";
  useEffect(() => {
    if (!publicPage || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("entered-view");
          observer.unobserve(entry.target);
        }
      }
    }, {threshold:0.08});
    const elements = document.querySelectorAll("main :is(" + targets + ")");
    elements.forEach(element => observer.observe(element));
    return () => {
      observer.disconnect();
      elements.forEach(element => element.classList.remove("entered-view"));
    };
  }, [path,publicPage]);
  return publicPage ? <div className="reading-progress" aria-hidden="true" /> : null;
}
