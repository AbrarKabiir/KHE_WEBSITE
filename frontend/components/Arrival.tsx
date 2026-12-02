"use client";
import { useEffect, useRef, type CSSProperties } from "react";
import { FirstVisit } from "./sanctuary/FirstVisit";

function SplitText({ text, className }: { text: string; className: string }) {
  return (
    <p className={className} data-tagline>
      <span className="sr-only">{text}</span>
      {text.split(" ").map((word, i, words) => (
        <span className="split-line" aria-hidden="true" key={i}>
          <span style={{ "--i": i } as CSSProperties}>{word}</span>
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </p>
  );
}

export default function Arrival() {
  const stage = useRef<HTMLElement>(null);
  const local = process.env.NODE_ENV === "development";
  const photo = local ? "/development/arrival-photo" : "/photos/residences.jpg";
  const description = local
    ? "Tall grass and residential buildings under a monsoon sky at KHE"
    : "Residential buildings beyond the estate playing field";
  useEffect(() => {
    const el = stage.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    let frame = 0,
      x = 0,
      y = 0,
      targetX = 0,
      targetY = 0;
    function draw() {
      frame = 0;
      const bounds = el.getBoundingClientRect();
      const progress = reduced.matches ? 0 : Math.min(1, Math.max(0, -bounds.top / bounds.height));
      x += (targetX - x) * 0.06;
      y += (targetY - y) * 0.06;
      el.style.setProperty("--p", progress.toFixed(4));
      el.style.setProperty("--mx", reduced.matches ? "0" : x.toFixed(4));
      el.style.setProperty("--my", reduced.matches ? "0" : y.toFixed(4));
      if (
        !reduced.matches &&
        bounds.bottom > 0 &&
        Math.max(Math.abs(targetX - x), Math.abs(targetY - y)) > 0.001
      )
        schedule();
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function pointer(e: PointerEvent) {
      if (reduced.matches || !fine.matches || e.pointerType !== "mouse") return;
      targetX = (e.clientX / innerWidth) * 2 - 1;
      targetY = (e.clientY / innerHeight) * 2 - 1;
      schedule();
    }
    draw();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    el.addEventListener("pointermove", pointer, { passive: true });
    reduced.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      el.removeEventListener("pointermove", pointer);
      reduced.removeEventListener("change", schedule);
    };
  }, []);
  const layer: CSSProperties = {
    transform: "translate3d(calc(var(--mx) * -14px), calc(var(--my) * -8px + var(--p) * 24vh), 0)",
  };
  const push = { animation: "hero-push 3.2s var(--ease-sanctuary) both" };
  const img = (
    <img
      src={photo}
      fetchPriority="high"
      alt=""
      className="h-full w-full object-cover object-[50%_45%]"
      style={{ filter: "saturate(.74) contrast(1.06) brightness(.86) sepia(.08)" }}
    />
  );
  return (
    <div className="sanctuary">
      <FirstVisit />
      <section
        ref={stage}
        id="ch-01"
        data-chapter="01"
        data-nav="dark"
        aria-label="Chapter 01 — The Arrival"
        className="relative h-[100svh] min-h-[620px] overflow-hidden bg-forest-950 text-ivory"
        style={{ "--mx": 0, "--my": 0, "--p": 0 } as CSSProperties}
      >
        <div className="absolute inset-0" style={push}>
          <div
            className="absolute -inset-[4%]"
            data-depth
            style={layer}
            role="img"
            aria-label={description}
          >
            {img}
          </div>
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-forest-950/80 via-forest-950/20 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-950/45 via-transparent to-transparent" />
        <div
          className="pointer-events-none absolute -top-[30%] -right-[15%] size-[85vw] rounded-full bg-[radial-gradient(circle,rgba(240,214,150,.55),transparent_62%)] mix-blend-soft-light"
          data-depth
          style={{ transform: "translate3d(calc(var(--mx) * 40px), calc(var(--my) * 24px), 0)" }}
        />

        {/* The letters stand in the field: between the photograph and its foreground grass */}
        <div
          className="absolute inset-x-0 bottom-[3vh] flex justify-center md:bottom-[1vh]"
          data-depth
          style={{
            transform: "translate3d(calc(var(--mx) * -30px), calc(var(--p) * -14vh), 0)",
            opacity: "calc(1 - var(--p) * 1.6)",
          }}
        >
          <h1 className="display flex text-[44vw] leading-[0.8] tracking-[-0.045em] text-ivory drop-shadow-[0_20px_60px_rgba(10,28,20,.35)] md:text-[34vw]">
            <span className="sr-only">KHE — Kallyanpur Housing Estate</span>
            {["K", "H", "E"].map((l, i) => (
              <span
                key={l}
                aria-hidden
                className="-mt-[0.16em] inline-block overflow-hidden pt-[0.16em] pb-[0.02em]"
              >
                <span
                  className="inline-block"
                  style={{ animation: `rise-in 1.7s var(--ease-out-expo) ${250 + i * 120}ms both` }}
                >
                  {l}
                </span>
              </span>
            ))}
          </h1>
        </div>
        <div className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent_68%,black_90%)]">
          <div className="absolute inset-0" style={push}>
            <div className="absolute -inset-[4%]" data-depth style={layer}>
              {img}
            </div>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-[22vh] bg-gradient-to-t from-forest-950/60 to-transparent" />
        <div className="grain" />

        <div className="relative mx-auto flex h-full max-w-[1680px] flex-col px-5 pt-28 md:px-10 md:pt-36">
          <div className="flex items-start justify-between gap-6">
            <div className="max-w-[680px]">
              <p
                className="eyebrow text-ivory/75"
                style={{ animation: "sanctuary-fade 1.2s 900ms both" }}
              >
                Kallyanpur Housing Estate — Dhaka, Bangladesh
              </p>
              <SplitText
                text="A little heaven in the heart of Dhaka."
                className="display mt-5 block text-[42px] leading-[0.98] md:text-[68px] lg:text-[78px]"
              />
            </div>
            <div
              className="hidden flex-col items-end text-right md:flex"
              style={{ animation: "sanctuary-fade 1.4s 1300ms both" }}
            >
              <span className="eyebrow text-ivory/70">Established</span>
              <span className="display num text-[64px] leading-none">1984</span>
              <span className="mt-3 h-12 w-px bg-ivory/40" />
            </div>
          </div>
          <div
            className="mt-auto flex items-end justify-between pb-6 md:pb-8"
            style={{ animation: "sanctuary-fade 1.4s 1700ms both" }}
          >
            <p className="eyebrow max-w-[16rem] text-ivory/70 md:hidden">Established 1984</p>
            <p className="eyebrow hidden text-ivory/60 md:block">Chapter 01 · The Arrival</p>
            <a href="#around-the-estate" className="group flex items-center gap-3 text-ivory/85">
              <span className="eyebrow">Scroll to enter</span>
              <span className="relative h-10 w-px overflow-hidden bg-ivory/25">
                <span className="absolute inset-x-0 top-0 h-1/2 bg-gold [animation:rise-in_1.8s_var(--ease-cinema)_infinite_reverse]" />
              </span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
