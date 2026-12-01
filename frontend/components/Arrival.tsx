"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Compass,
  Images,
  ChevronLeft,
  ChevronRight,
  Mouse,
} from "lucide-react";
const views = [
  {
    file: "estate-green",
    name: "The playing field",
    alt: "A green playing field framed by trees and estate buildings",
    position: "center 55%",
  },
  {
    file: "tree-lane",
    name: "A shaded estate lane",
    alt: "Tree-lined lane within Kallyanpur Housing Estate",
    position: "center 52%",
  },
  {
    file: "residences",
    name: "The residential buildings",
    alt: "The estate's residential architecture among the trees",
    position: "center 50%",
  },
];
export default function Arrival() {
  const [index, setIndex] = useState(0);
  const stage = useRef<HTMLElement>(null);
  useEffect(() => {
    const hero = stage.current;
    if (!hero) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
    let frame = 0, pointerX = 0, pointerY = 0;
    function render() {
      frame = 0;
      if (!hero || motion.matches) return;
      const rect = hero.getBoundingClientRect();
      const travel = Math.min(1, Math.max(0, -rect.top / rect.height));
      hero.style.setProperty("--travel", travel.toFixed(4));
      hero.style.setProperty("--pan-x", pointerX.toFixed(2) + "px");
      hero.style.setProperty("--pan-y", pointerY.toFixed(2) + "px");
    }
    function schedule() {
      if (!frame && !motion.matches) frame = requestAnimationFrame(render);
    }
    function pointer(event: PointerEvent) {
      if (!hero || motion.matches || !finePointer.matches || event.pointerType !== "mouse") return;
      const rect = hero.getBoundingClientRect();
      pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * -16;
      pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * -10;
      schedule();
    }
    function reset() { pointerX = 0; pointerY = 0; schedule(); }
    function scroll() {
      if (window.scrollY <= hero!.offsetHeight + window.innerHeight) schedule();
    }
    schedule();
    window.addEventListener("scroll", scroll, {passive:true});
    window.addEventListener("resize", schedule);
    hero.addEventListener("pointermove", pointer, {passive:true});
    hero.addEventListener("pointerleave", reset);
    motion.addEventListener("change",reset);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll",scroll);
      window.removeEventListener("resize",schedule);
      hero.removeEventListener("pointermove",pointer);
      hero.removeEventListener("pointerleave",reset);
      motion.removeEventListener("change",reset);
    };
  }, []);
  const view = views[index];
  const step = (n: number) =>
    setIndex((i) => (i + n + views.length) % views.length);
  return (
    <section
      ref={stage}
      className="arrival"
      aria-label="Welcome to Kallyanpur Housing Estate"
    >
      <a className="skip" href="#around-the-estate">Skip the introduction</a>
      <div className="arrival-atmosphere">
        <div className="arrival-camera">
          {views.map((shot,i) => <img className="arrival-image" key={shot.file}
            data-current={i === index} aria-hidden={i !== index}
            src={"/photos/" + shot.file + ".jpg"} style={{objectPosition:shot.position}}
            alt={i === index ? shot.alt : ""} fetchPriority={i === 0 ? "high" : "low"} />)}
        </div>
      </div>
      <div className="arrival-shade" />
      <div className="arrival-inner shell">
        <div className="hero-main">
          <div className="overline hero-kicker">
            <span />
            Kallyanpur, Dhaka <i /> Established 1984
          </div>
          <div className="hero-monogram" aria-hidden="true">KHE<span>.</span></div>
          <h1>
            <span className="title-line"><span>A little heaven</span></span>{" "}
            <span className="title-line"><em>in the heart of Dhaka.</em></span>
          </h1>
          <p>
            A green corner of Dhaka, where twelve buildings share
            <br className="desktop-break" /> a playing field, a history, and a
            sense of home.
          </p>
          <div className="hero-actions">
            <Link className="button light" href="/explore">
              <Compass />
              Explore the estate
            </Link>
            <Link href="/memories" className="button ghost">
              <Images />
              Browse memories
            </Link>
          </div>
        </div>
        <div className="hero-foot">
          <a className="arrival-scroll" href="#around-the-estate"><Mouse aria-hidden="true" size={18}/> Around the estate</a>
          <div className="photo-controls">
            <div className="shot-caption" aria-live="polite">
              <span className="slide-index">0{index + 1} / 03</span>
              <span className="photo-label">{view.name}</span>
            </div>
            <div className="shot-strip" role="group" aria-label="Estate photographs">
              {views.map((shot,i) => <button key={shot.file} type="button" aria-label={"Show " + shot.name.toLowerCase()}
                aria-pressed={i === index} onClick={() => setIndex(i)}>
                <img src={"/photos/" + shot.file + ".jpg"} alt="" />
              </button>)}
            </div>
            <button
              onClick={() => step(-1)}
              aria-label="Previous estate photograph"
            >
              <ChevronLeft />
            </button>
            <button onClick={() => step(1)} aria-label="Next estate photograph">
              <ChevronRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
