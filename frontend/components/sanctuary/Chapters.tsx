"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bell,
  CalendarDays,
  Home as HomeIcon,
  KeyRound,
  Receipt,
  Wrench,
} from "lucide-react";
import { Button } from "./PublicLayout";
import { LogoMark } from "./Brand";
import { cx } from "./classes";
import {
  Counter,
  Magnetic,
  Reveal,
  SplitText,
  ease,
  easeInOut,
  range,
  useInView,
  useReducedMotion,
  useScrollProgress,
} from "./motion";
import { photos, photoUrl } from "./photographs";
import { pad2 } from "./plan";
import { dateLabel, titles, useResource, type Post, type Vacancy } from "../../lib/api";
import { ServiceState } from "../Common";
import type { Album } from "../ManagedAlbums";
import LivingMap from "./LivingMap";
type Milestone = { id: number; year: string; title: string; text: string; kind: string };
const NOISE = [
  ["Horns", "12%", "22%"],
  ["Engines", "70%", "18%"],
  ["Crowds", "18%", "68%"],
  ["Deadlines", "76%", "72%"],
  ["Dust", "46%", "84%"],
  ["Traffic", "84%", "44%"],
  ["Signboards", "6%", "44%"],
];
function BeyondNoise() {
  const ref = useRef<HTMLElement>(null);
  const portal = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useScrollProgress(ref, (raw) => {
    const p = reduced ? 1 : raw;
    const s = ref.current!.style;
    const open = easeInOut(range(p, 0.24, 0.76));
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const w0 = Math.min(vw * 0.34, 300);
    const h0 = Math.min(vh * 0.46, 400);
    const w = w0 + (vw - w0) * open;
    const h = h0 + (vh - h0) * open;
    const ix = (vw - w) / 2;
    const iy = (vh - h) / 2 + 20 * (1 - open);
    const r = (w / 2) * (1 - open);
    if (portal.current)
      portal.current.style.clipPath = `inset(${iy}px ${ix}px ${Math.max(0, (vh - h) / 2 - 20 * (1 - open))}px ${ix}px round ${r}px ${r}px 2px 2px)`;
    s.setProperty("--open", open.toFixed(4));
    s.setProperty("--portal", range(p, 0.06, 0.16).toFixed(3));
    s.setProperty("--noise", (range(p, 0.0, 0.14) * (1 - range(p, 0.3, 0.5))).toFixed(3));
    s.setProperty("--h1", (1 - range(p, 0.3, 0.5)).toFixed(3));
    s.setProperty("--h2", range(p, 0.6, 0.78).toFixed(3));
    s.setProperty("--calm", range(p, 0.78, 0.92).toFixed(3));
    s.setProperty("--zoom", (1.05 + p * 0.3).toFixed(3));
  });
  return (
    <section
      ref={ref}
      id="ch-02"
      data-chapter="02"
      data-nav="dark"
      aria-label="Chapter 02 — Beyond the Noise"
      className="relative h-[300vh] bg-charcoal text-ivory"
      style={
        {
          "--open": 0,
          "--portal": 0,
          "--noise": 0,
          "--h1": 1,
          "--h2": 0,
          "--calm": 0,
          "--zoom": 1.05,
        } as CSSProperties
      }
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="absolute inset-0">
          <div
            className="street-lines absolute inset-0"
            aria-hidden
            style={{ transform: "scale(var(--zoom))" }}
          />
        </div>
        {NOISE.map(([w, x, y], i) => (
          <span
            key={w}
            aria-hidden
            className="display absolute text-[22px] text-ivory/70 italic md:text-[30px]"
            style={{
              left: x,
              top: y,
              opacity: `calc(var(--noise) * ${0.5 + (i % 3) * 0.25})`,
              transform: `translateY(calc((1 - var(--noise)) * ${20 + i * 6}px))`,
            }}
          >
            {w}
          </span>
        ))}
        <div
          className="absolute inset-0 flex items-center justify-center px-5"
          style={{
            opacity: "var(--h1)",
            transform: "scale(calc(1.4 - var(--h1) * .4))",
            filter: "blur(calc((1 - var(--h1)) * 8px))",
          }}
        >
          <h2 className="display text-center text-[15vw] leading-[0.9] md:text-[10vw]">
            Beyond the noise,
          </h2>
        </div>

        {/* The portal — shaped like an arched gateway — opens onto KHE */}
        <div
          ref={portal}
          className="absolute inset-0 will-change-[clip-path]"
          style={{
            opacity: "var(--portal)",
            clipPath: "inset(30% 40% 30% 40% round 200px 200px 2px 2px)",
          }}
        >
          <img
            src={photoUrl("estate-green")}
            alt="The open central field of KHE under a bright sky, buildings among the trees"
            className="absolute inset-0 h-full w-full object-cover"
            style={{ transform: "scale(calc(1.45 - var(--open) * .45))" }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950/80 via-forest-950/10 to-forest-950/40" />
          <div
            className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_50%,rgba(10,28,20,.5),transparent_70%)]"
            style={{ opacity: "var(--h2)" }}
          />
        </div>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
          <h2
            className="display text-[14vw] leading-[0.9] italic drop-shadow-[0_6px_40px_rgba(10,28,20,.55)] md:text-[9.5vw]"
            style={{ opacity: "var(--h2)", transform: "translateY(calc((1 - var(--h2)) * 60px))" }}
          >
            a quieter world awaits.
          </h2>
          <p className="eyebrow mt-10 text-ivory/80" style={{ opacity: "var(--calm)" }}>
            Birdsong · Leaves · Footsteps · Children at play · The evening adhan
          </p>
        </div>
        <p className="eyebrow absolute top-28 left-5 text-ivory/60 md:left-10">
          Chapter 02 · Beyond the Noise
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 04 — Where Childhood Grows                                          */
/* ------------------------------------------------------------------ */
function Par({
  speed,
  className,
  children,
  style,
}: {
  speed: number;
  className?: string;
  children: React.ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div
      className={className}
      style={{ ...style, transform: `translate3d(0, calc((var(--p) - .5) * ${speed}px), 0)` }}
    >
      {children}
    </div>
  );
}
function Photo({
  src,
  alt,
  className,
  caption,
  n,
}: {
  src: string;
  alt: string;
  className?: string;
  caption?: string;
  n?: string;
}) {
  return (
    <figure className={className}>
      <Reveal variant="mask" className="relative h-full overflow-hidden bg-forest-900/10">
        <img src={src} alt={alt} loading="lazy" className="h-full w-full object-cover" />
      </Reveal>
      {caption && (
        <figcaption className="mt-3 flex items-baseline gap-3 text-[12.5px] text-stone">
          {n && <span className="num eyebrow !text-[10px] text-gold-ink">{n}</span>}
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

function Childhood() {
  const ref = useRef<HTMLElement>(null);
  useScrollProgress(ref, undefined, "pass");
  const words = [
    "Football until dusk",
    "Sack races",
    "First bicycles",
    "Monsoon puddles",
    "Badminton under floodlights",
    "Musical chairs",
    "Painting the alpona",
    "Hide and seek between buildings",
  ];
  return (
    <section
      ref={ref}
      id="ch-04"
      data-chapter="04"
      data-nav="light"
      aria-label="Chapter 04 — Where Childhood Grows"
      className="relative overflow-hidden bg-ivory py-28 md:py-40"
      style={{ "--p": 0.5 } as CSSProperties}
    >
      <div className="mx-auto max-w-[1560px] px-5 md:px-10">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="eyebrow text-gold-ink">Chapter 04</p>
            <h2 className="display mt-5 text-[17vw] leading-[0.84] text-forest-950 md:text-[9.4vw]">
              <SplitText text="Where" />
              <br />
              <em className="text-botanical">
                <SplitText text="childhood" delay={120} />
              </em>
              <br />
              <SplitText text="grows." delay={240} />
            </h2>
          </div>
          <div className="flex flex-col justify-end md:col-span-4 md:col-start-9">
            <Reveal as="p" className="text-[17px] leading-[1.65] text-ink/80">
              Generations of children have learned to ride, to run, to lose and to win on the same
              patch of grass. Ask anyone who grew up here and they will tell you about a monsoon
              afternoon, a final that went to penalties, a friend from the next building.
            </Reveal>
          </div>
        </div>

        <div className="relative mt-20 grid grid-cols-12 gap-4 md:mt-28 md:gap-6">
          <Par speed={-90} className="col-span-7 md:col-span-5">
            <Photo
              src={photoUrl("tree-lane")}
              alt="A shaded lane beside the field"
              className="aspect-[4/5]"
              caption="On the estate road."
              n="04.1"
            />
          </Par>
          <Par speed={60} className="col-span-5 mt-24 md:col-span-3 md:mt-40">
            <Photo
              src={photoUrl("playground")}
              alt="Goalposts on the playing field"
              className="aspect-[3/4]"
              caption="The playing field."
              n="04.2"
            />
          </Par>
          <Par speed={-160} className="col-span-12 md:col-span-4 md:-mt-10">
            <Photo
              src={photoUrl("night-pitch")}
              alt="A small goal under the floodlights"
              className="aspect-[4/5]"
              caption="Football after dusk."
              n="04.3"
            />
          </Par>
          <div className="col-span-12 flex items-end md:col-span-4 md:row-start-2 md:pb-10">
            <Reveal
              as="blockquote"
              className="display text-[36px] leading-[1.05] text-forest-950 md:text-[44px]"
            >
              “Every corner here remembers a <em className="text-botanical">childhood</em>.”
            </Reveal>
          </div>
          <Par
            speed={40}
            className="col-span-12 md:col-span-6 md:col-start-6 md:row-start-2 md:mt-16"
          >
            <Photo
              src={photoUrl("gathering")}
              alt="Silhouettes at a community gathering"
              className="aspect-[16/10]"
              caption="An evening together."
              n="04.4"
            />
          </Par>
        </div>
      </div>
      <div className="mt-24 overflow-hidden border-y border-forest-900/10 py-6" aria-hidden>
        <div className="flex w-max [animation:marquee_48s_linear_infinite]">
          {[...words, ...words].map((w, i) => (
            <span
              key={i}
              className="display flex items-center gap-10 px-5 text-[40px] whitespace-nowrap text-forest-900/80 italic md:text-[56px]"
            >
              {w} <LogoMark className="size-7 opacity-60" leaf />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 05 — Twelve Buildings. One Community.                               */
/* ------------------------------------------------------------------ */
function MiniElevation({ n }: { n: number }) {
  return (
    <svg viewBox="0 0 84 44" className="w-full" fill="none" aria-hidden>
      <path
        d="M2 42V2h80v40"
        stroke="currentColor"
        strokeWidth="1"
        pathLength={1}
        className="draw-on"
        style={{ "--d": n * 70 } as CSSProperties}
      />
      {[10, 18, 26, 34].map((y) => (
        <path
          key={y}
          d={`M2 ${y}h80`}
          stroke="currentColor"
          strokeOpacity=".35"
          strokeWidth=".8"
          pathLength={1}
          className="draw-on"
          style={{ "--d": n * 70 + 200 } as CSSProperties}
        />
      ))}
      <path
        d="M21 2v40M63 2v40"
        stroke="#c5a46d"
        strokeWidth="1"
        pathLength={1}
        className="draw-on"
        style={{ "--d": n * 70 + 400 } as CSSProperties}
      />
      <path d="M0 42h84" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

function OneCommunity() {
  const [ref, inView] = useInView<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const moments = [
    {
      src: photoUrl("mosque"),
      alt: "Tree-lined entrance to the mosque",
      t: "The mosque",
      s: "A quiet path through the trees.",
    },
    {
      src: photoUrl("gathering"),
      alt: "Blue stage lighting at a gathering",
      t: "The gathering",
      s: "Neighbours gather under evening lights.",
    },
    {
      src: photoUrl("night-pitch"),
      alt: "Goalposts lit after dark",
      t: "The field",
      s: "One more game before heading home.",
    },
    {
      src: photoUrl("blossoms"),
      alt: "White flowers on a branch",
      t: "The garden",
      s: "A season marked by new blossoms.",
    },
  ];
  return (
    <section
      id="ch-05"
      data-chapter="05"
      data-nav="dark"
      aria-label="Chapter 05 — Twelve Buildings. One Community."
      className="relative overflow-hidden bg-forest-900 py-28 text-ivory md:py-40"
    >
      <div className="blueprint-grid absolute inset-0 opacity-60" />
      <div className="relative mx-auto max-w-[1560px] px-5 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-10">
          <div>
            <p className="eyebrow text-gold">Chapter 05</p>
            <h2 className="display mt-5 text-[15vw] leading-[0.86] md:text-[8vw]">
              <SplitText text="Twelve buildings." />
              <br />
              <em className="text-sage">
                <SplitText text="One community." delay={200} />
              </em>
            </h2>
          </div>
          <div className="flex items-baseline gap-4">
            <span className="display num text-[88px] leading-none md:text-[120px]">
              <Counter to={12} pad={2} />
            </span>
            <span className="eyebrow text-ivory/60">
              × 20 flats = <Counter to={240} className="text-gold" />
            </span>
          </div>
        </div>

        <div
          ref={ref}
          data-in={inView}
          className="mt-16 grid grid-cols-4 gap-x-3 gap-y-6 sm:grid-cols-6 md:mt-24 lg:grid-cols-12"
        >
          {Array.from({ length: 12 }, (_, i) => (
            <Link
              key={i}
              href={`/explore?building=B-${pad2(i + 1)}`}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
              className={cx(
                "group flex flex-col gap-2 text-ivory/80 transition-all duration-500 hover:-translate-y-1.5 hover:text-ivory",
                hover !== null && hover !== i && "opacity-40",
              )}
            >
              <MiniElevation n={i} />
              <span className="num eyebrow !text-[10px]">
                B-{pad2(i + 1)}
                {i === 5 && <span className="text-gold"> · Office</span>}
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-24 grid gap-6 md:mt-32 md:grid-cols-12">
          <div className="md:col-span-7">
            <Photo
              src={photoUrl("residences")}
              alt="Residential buildings beyond the field"
              className="aspect-[4/3] [&_figcaption]:text-ivory/60"
              caption="The buildings across the field."
              n="05.1"
            />
          </div>
          <div className="flex flex-col justify-between gap-10 md:col-span-4 md:col-start-9">
            <Reveal as="p" className="text-[17px] leading-[1.7] text-ivory/75">
              Two hundred and forty front doors, two gates, one field. Life here is lived in the
              spaces between buildings — the stairwell greetings, the tea stall talk, the evening
              walk past every balcony.
            </Reveal>
            <Photo
              src={photoUrl("courtyard")}
              alt="A planted courtyard seen from above"
              className="aspect-[4/3] [&_figcaption]:text-ivory/60"
              caption="Between the buildings."
              n="05.2"
            />
          </div>
        </div>

        <div className="mt-20 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
          {moments.map((m, i) => (
            <Reveal key={m.t} delay={i * 90} className={cx(i % 2 === 1 && "lg:mt-16")}>
              <div className="group overflow-hidden">
                <img
                  src={m.src}
                  alt={m.alt}
                  loading="lazy"
                  className="aspect-[4/5] w-full object-cover transition-transform duration-[1.6s] ease-[var(--ease-sanctuary)] group-hover:scale-105"
                />
              </div>
              <p className="display mt-4 text-[28px]">{m.t}</p>
              <p className="mt-1 text-[14px] leading-relaxed text-ivory/60">{m.s}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 06 — Rooted in Time                                                 */
/* ------------------------------------------------------------------ */
function TimelineEntry({
  e,
  i,
  onActive,
}: {
  e: Milestone;
  i: number;
  onActive: (i: number) => void;
}) {
  const [ref, inView] = useInView<HTMLDivElement>({ once: false, margin: "-45% 0px -45% 0px" });
  useEffect(() => {
    if (inView) onActive(i);
  }, [inView, i, onActive]);
  return (
    <div
      ref={ref}
      className="grid gap-6 border-t border-forest-900/15 py-12 md:grid-cols-[1fr_1.1fr] md:gap-10"
    >
      <div className="group overflow-hidden bg-forest-900/10">
        <img
          src={photoUrl(i === 0 ? "residences" : "tree-lane")}
          alt={
            i === 0
              ? "Present-day residential buildings at KHE"
              : "A present-day shaded path through the estate"
          }
          loading="lazy"
          className={cx(
            "aspect-[4/3] w-full object-cover transition-all duration-[1.2s]",
            inView ? "grayscale-0 sepia-0" : "grayscale sepia-[.35]",
          )}
        />
      </div>
      <div className="flex flex-col">
        <p className="eyebrow text-gold-ink">{e.kind}</p>
        <p className="num mt-3 font-mono text-[13px] tracking-[0.1em] text-stone">{e.year}</p>
        <h3 className="display mt-3 text-[34px] leading-[1.02] text-forest-950 md:text-[40px]">
          {e.title}
        </h3>
        <p className="mt-3 text-[15.5px] leading-relaxed text-ink/75">{e.text}</p>
      </div>
    </div>
  );
}

function RootedInTime() {
  const [active, setActive] = useState(0);
  const history =
    useResource<{ id: number; year: number; title: string; story: string }[]>("/heritage");
  const archive: Milestone[] = [
    {
      id: 0,
      year: "1984",
      title: "Kallyanpur Housing Estate is established",
      text: "The estate’s founding year.",
      kind: "Foundation",
    },
    ...(history.data ?? []).map((item) => ({
      ...item,
      year: String(item.year),
      text: item.story,
      kind: "Verified milestone",
    })),
  ].sort((a, b) => Number(a.year) - Number(b.year));
  const e = archive[active] ?? archive[0];
  return (
    <section
      id="ch-06"
      data-chapter="06"
      data-nav="light"
      aria-label="Chapter 06 — Rooted in Time"
      className="paper-texture relative py-28 md:py-40"
    >
      <div className="mx-auto grid max-w-[1560px] gap-10 px-5 md:grid-cols-12 md:px-10">
        <div className="md:col-span-5">
          <div className="md:sticky md:top-28">
            <p className="eyebrow text-gold-ink">Chapter 06 · Rooted in Time</p>
            <p
              aria-hidden
              className="display num mt-6 text-[26vw] leading-[0.78] tracking-[-0.05em] text-forest-950 transition-all md:text-[11vw]"
            >
              <span key={e.year} className="inline-block [animation:fade-in_700ms]">
                {e.year.match(/\d{4}$/)?.[0]}
              </span>
            </p>
            <p className="mt-6 max-w-sm text-[15.5px] leading-relaxed text-ink/75">
              Kallyanpur Housing Estate has been home since 1984. The society office verifies
              contributions before adding them to this timeline.
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              {archive.map((a, i) => (
                <span
                  key={a.id}
                  className={cx(
                    "num h-1.5 rounded-full transition-all duration-500",
                    i === active ? "w-10 bg-forest-900" : "w-3 bg-forest-900/20",
                  )}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="md:col-span-7">
          <ServiceState {...history} />
          {archive.map((a, i) => (
            <TimelineEntry key={a.id} e={a} i={i} onActive={setActive} />
          ))}
          <div className="border-t border-dashed border-forest-900/30 py-12">
            <p className="eyebrow text-stone">The archive is open</p>
            <p className="display mt-3 text-[34px] leading-[1.05] text-forest-950">
              Help us fill the years.
            </p>
            <p className="mt-3 max-w-lg text-[15.5px] leading-relaxed text-ink/75">
              Residents are invited to share photographs, programmes and stories with the society
              office at Building 06, Flat 01. Each contribution is verified before it joins the
              timeline.
            </p>
            <Button href="/contact" variant="outline" className="mt-6" arrow>
              Contribute to the archive
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 07 — Moments That Stay                                              */
/* ------------------------------------------------------------------ */
function Moments() {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const albums = useResource<Album[]>("/gallery/albums");
  const published = (albums.data ?? [])
    .filter((a) => a.published)
    .flatMap((a) => a.photos.filter((p) => p.published && p.consent))
    .slice(0, 3);
  const picks = [
    ...photos
      .slice(0, 9 - published.length)
      .map((p) => ({ src: photoUrl(p.file), title: p.title })),
    ...published.map((p) => ({ src: "/api/gallery/photos/" + p.id, title: p.caption })),
  ];
  useScrollProgress(ref, (p) => {
    const t = track.current;
    if (!t) return;
    const max = t.scrollWidth - window.innerWidth;
    t.style.transform = `translate3d(${-max * ease(p) * 1}px,0,0)`;
    ref.current!.style.setProperty("--hp", p.toFixed(4));
  });
  return (
    <section
      ref={ref}
      id="ch-07"
      data-chapter="07"
      data-nav="dark"
      aria-label="Chapter 07 — Moments That Stay"
      className="relative h-[340vh] bg-charcoal text-ivory"
      style={{ "--hp": 0 } as CSSProperties}
    >
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
        <div className="absolute top-24 left-5 md:top-32 md:left-10">
          <p className="eyebrow text-gold">Chapter 07</p>
          <h2 className="display mt-3 text-[13vw] leading-[0.88] md:text-[6.4vw]">
            Moments <em>that stay.</em>
          </h2>
        </div>
        <div
          ref={track}
          className="memory-track mt-[22vh] flex w-max items-center gap-6 pr-[10vw] pl-[40vw] will-change-transform md:mt-[18vh] md:gap-10"
        >
          {picks.map((m, i) => (
            <figure
              key={m.src + i}
              className={cx(
                "relative shrink-0",
                [
                  "h-[44vh] w-[34vh]",
                  "h-[38vh] w-[56vh]",
                  "h-[52vh] w-[40vh]",
                  "h-[34vh] w-[50vh]",
                  "h-[46vh] w-[62vh]",
                  "h-[40vh] w-[64vh]",
                  "h-[48vh] w-[36vh]",
                  "h-[42vh] w-[32vh]",
                  "h-[36vh] w-[54vh]",
                ][i],
                i % 2 ? "translate-y-[6vh]" : "-translate-y-[4vh]",
              )}
            >
              <div className="h-full w-full overflow-hidden">
                <img
                  src={m.src}
                  alt={m.title}
                  loading="lazy"
                  className="h-full w-full object-cover"
                  style={{
                    transform: `translateX(calc((var(--hp) - ${i / picks.length}) * -60px)) scale(1.15)`,
                  }}
                />
              </div>
              <figcaption className="mt-3 flex items-baseline gap-3">
                <span className="num eyebrow !text-[10px] text-gold">{pad2(i + 1)}</span>
                <span className="display text-[22px]">{m.title}</span>
              </figcaption>
            </figure>
          ))}
          <Link
            href="/memories"
            onFocus={(event) => {
              const el = ref.current;
              if (
                el &&
                event.currentTarget.matches(":focus-visible") &&
                !matchMedia("(prefers-reduced-motion: reduce)").matches
              )
                window.scrollTo({
                  top: scrollY + el.getBoundingClientRect().bottom - innerHeight,
                  behavior: "instant",
                });
            }}
            className="group flex h-[44vh] w-[40vh] shrink-0 flex-col justify-between border border-ivory/20 p-8 transition-colors hover:border-gold hover:bg-ivory/5"
          >
            <span className="eyebrow text-sage">The Memories exhibition</span>
            <span className="display text-[48px] leading-[0.95]">
              Enter the <em>gallery</em>
            </span>
            <ArrowUpRight className="size-8 transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1" />
          </Link>
        </div>
        <div className="absolute right-5 bottom-8 left-5 h-px bg-ivory/15 md:right-10 md:left-10">
          <div className="h-px origin-left bg-gold" style={{ transform: "scaleX(var(--hp))" }} />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 08 — A Community Connected                                          */
/* ------------------------------------------------------------------ */
const SERVICES = [
  {
    key: "notices",
    icon: Bell,
    title: "Notices",
    text: "Every announcement from the society office, searchable and never lost on a stairwell wall.",
    to: "/notices",
  },
  {
    key: "vacancy",
    icon: KeyRound,
    title: "Rental vacancies",
    text: "Approved flats available to rent, shown on the estate map. No private details, ever.",
    to: "/find-a-home",
  },
  {
    key: "portal",
    icon: HomeIcon,
    title: "Resident portal",
    text: "One verified account per flat — your bills, requests and passes in one calm place.",
    to: "/portal",
  },
  {
    key: "payments",
    icon: Receipt,
    title: "Society payments",
    text: "Monthly dues itemised exactly as on the office receipt, with downloadable records.",
    to: "/portal",
  },
  {
    key: "events",
    icon: CalendarDays,
    title: "Community events",
    text: "From Pohela Boishakh mornings to winter tournaments under the floodlights.",
    to: "/events",
  },
  {
    key: "maintenance",
    icon: Wrench,
    title: "Maintenance services",
    text: "Report a leak or a broken light, then follow it until it is fixed.",
    to: "/portal",
  },
];

function PhoneScreen({ k }: { k: string }) {
  const posts = useResource<Post[]>(k === "notices" || k === "events" ? "/" + k : null);
  const homes = useResource<Vacancy[]>(k === "vacancy" ? "/vacancies" : null);
  const service = SERVICES.find((item) => item.key === k)!;
  const records =
    k === "vacancy"
      ? homes.data
          ?.slice(0, 3)
          .map((v) => ({
            title: v.building + (v.flat ? " · Flat " + v.flat : ""),
            detail: "Floor " + v.floor + " · " + titles(v.portion) + " portion",
          }))
      : posts.data
          ?.slice(0, 4)
          .map((p) => ({
            title: p.title,
            detail: p.category + " · " + dateLabel(p.startsAt || p.publishAt),
          }));
  return (
    <div className="flex flex-col gap-3">
      <p className="display text-[26px]">{service.title}</p>
      <ServiceState {...(k === "vacancy" ? homes : posts)} />
      {records?.map((row, i) => (
        <div key={i} className="rounded-md border border-forest-900/10 bg-white p-3">
          <p className="text-[11px] text-gold-ink">{row.detail}</p>
          <p className="mt-1 text-[14px]">{row.title}</p>
        </div>
      ))}
      {records?.length === 0 && <p className="text-sm text-stone">No published records.</p>}
      {!["vacancy", "notices", "events"].includes(k) && (
        <p className="rounded-md bg-forest-900 p-4 text-ivory">
          Sign in to use this resident service.
        </p>
      )}
    </div>
  );
}
function Connected() {
  const [active, setActive] = useState("notices");
  return (
    <section
      id="ch-08"
      data-chapter="08"
      data-nav="light"
      aria-label="Chapter 08 — A Community Connected"
      className="relative bg-ivory py-28 md:py-40"
    >
      <div className="mx-auto grid max-w-[1560px] gap-16 px-5 md:px-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="eyebrow text-gold-ink">Chapter 08</p>
          <h2 className="display mt-5 text-[14vw] leading-[0.88] text-forest-950 md:text-[6.6vw]">
            <SplitText text="A community," />
            <br />
            <em className="text-botanical">
              <SplitText text="connected." delay={150} />
            </em>
          </h2>
          <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-ink/75">
            The same care, now with fewer queues. Practical services for residents and visitors —
            designed to be effortless for every generation.
          </p>
          <ul className="mt-14 border-t border-forest-900/12">
            {SERVICES.map((s, i) => {
              const Icon = s.icon;
              const on = active === s.key;
              return (
                <li key={s.key} className="border-b border-forest-900/12">
                  <Link
                    href={s.to}
                    onMouseEnter={() => setActive(s.key)}
                    onFocus={() => setActive(s.key)}
                    className="group grid grid-cols-[40px_1fr_auto] items-center gap-4 py-6 md:grid-cols-[60px_240px_1fr_auto]"
                  >
                    <span className="num eyebrow text-stone">{pad2(i + 1)}</span>
                    <span
                      className={cx(
                        "display text-[30px] leading-none transition-colors md:text-[36px]",
                        on ? "text-forest-950 italic" : "text-forest-900/70",
                      )}
                    >
                      {s.title}
                    </span>
                    <span className="col-span-3 col-start-2 row-start-2 text-[14.5px] leading-relaxed text-stone md:col-span-1 md:col-start-auto md:row-start-auto">
                      {s.text}
                    </span>
                    <span
                      className={cx(
                        "flex size-11 items-center justify-center rounded-full border transition-all duration-500",
                        on
                          ? "border-forest-900 bg-forest-900 text-ivory"
                          : "border-forest-900/20 text-forest-900",
                      )}
                    >
                      <Icon className="size-4" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="hidden lg:col-span-4 lg:col-start-9 lg:block">
          <div className="sticky top-28">
            <div className="relative mx-auto w-full max-w-[320px] rounded-[44px] border border-forest-900/15 bg-forest-950 p-3 shadow-[var(--shadow-e3)]">
              <div className="h-[600px] overflow-hidden rounded-[34px] bg-ivory text-ink">
                <div className="flex items-center justify-between px-6 pt-4 pb-2 text-[11px] font-medium">
                  <span className="num">9:41</span>
                  <span className="h-5 w-20 rounded-full bg-forest-950" />
                  <LogoMark className="size-4" />
                </div>
                <div key={active} className="px-5 pt-4 [animation:fade-in_500ms]">
                  <PhoneScreen k={active} />
                </div>
              </div>
            </div>
            <p className="mt-5 text-center text-[12px] text-stone">Estate services</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 09 — Home                                                           */
/* ------------------------------------------------------------------ */
function Closing() {
  const ref = useRef<HTMLElement>(null);
  useScrollProgress(ref, undefined, "pass");
  return (
    <section
      ref={ref}
      id="ch-09"
      data-chapter="09"
      data-nav="dark"
      aria-label="Chapter 09 — Home"
      className="relative flex min-h-[110svh] items-center overflow-hidden bg-forest-950 text-ivory"
      style={{ "--p": 0 } as CSSProperties}
    >
      <img
        src={photoUrl("evening-lights")}
        alt="String lights glowing in a tree beside KHE buildings at night"
        className="absolute inset-0 h-full w-full object-cover"
        style={{
          transform: "scale(calc(1.25 - var(--p) * .2))",
          filter: "saturate(.95) brightness(.7)",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-forest-950 via-forest-950/30 to-forest-950" />
      <div className="grain" />
      <div className="relative mx-auto w-full max-w-[1560px] px-5 py-40 text-center md:px-10">
        <p className="eyebrow text-gold">Chapter 09 · Home</p>
        <h2 className="display mt-8 text-[13vw] leading-[0.9] md:text-[8vw]">
          <SplitText text="Some places are built." />
          <br />
          <em className="text-gold-soft">
            <SplitText text="Others become home." delay={400} />
          </em>
        </h2>
        <Reveal delay={700} className="mt-14 flex flex-wrap justify-center gap-4">
          <Magnetic>
            <Button href="/explore" variant="light" size="lg" arrow>
              Explore KHE
            </Button>
          </Magnetic>
          <Magnetic>
            <Button href="/portal" variant="outline-light" size="lg">
              Resident Portal
            </Button>
          </Magnetic>
        </Reveal>
      </div>
    </section>
  );
}

export default function Chapters() {
  return (
    <div className="sanctuary">
      <div className="public-story public-content">
        <div id="around-the-estate">
          <BeyondNoise />
        </div>
        <LivingMap />
        <Childhood />
        <OneCommunity />
        <RootedInTime />
        <Moments />
        <Connected />
        <Closing />
      </div>
    </div>
  );
}
