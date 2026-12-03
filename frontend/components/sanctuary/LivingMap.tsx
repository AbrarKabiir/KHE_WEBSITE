"use client";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { map, trees, buildings as BUILDINGS, floorFlats, pad2 } from "./plan";
import { FACADE, bayX, floorY, stairX, facadeDataURI } from "./facade";
import {
  Counter,
  ease,
  easeInOut,
  range,
  useMediaQuery,
  useReducedMotion,
  useScrollProgress,
} from "./motion";
import { cx } from "./classes";
import { useResource, type Vacancy } from "../../lib/api";
import EstatePlan from "./EstatePlan";
const GATES = map.landmarks.filter((l) => l.id.startsWith("gate-"));
const MOSQUE = map.landmarks.find((l) => l.id === "mosque")!;
const u = (n: number) => `calc(var(--u) * ${n})`;
const H = 34; // building height in plan units (5 floors)
const FRONT = facadeDataURI();

export const LM_STAGES = [
  {
    n: "01",
    key: "Photograph",
    title: "It begins with a view.",
    text: "The central field, the canopy, and the city held at a distance beyond the trees.",
  },
  {
    n: "02",
    key: "Outline",
    title: "Every building shares one rhythm.",
    text: "Five floors. Two portions. Two independent staircases. Twenty numbered flats — odd numbers always to the right of their stair.",
  },
  {
    n: "03",
    key: "Blueprint",
    title: "Twelve buildings, one plan.",
    text: "Traced from the estate’s own map: two gates, the playground, the mosque, the paths between.",
  },
  {
    n: "04",
    key: "Miniature",
    title: "The neighbourhood rises.",
    text: "The plan lifts into a miniature model — every building in its true place, the canopy in between.",
  },
  {
    n: "05",
    key: "Explorer",
    title: "Now, step inside.",
    text: "Choose a building to preview it, then enter the full explorer to go floor by floor, flat by flat.",
  },
];

const STYLE = `
#ch-03 .map-photo{content-visibility:var(--photoContent,visible)}
.lm-outline{content-visibility:var(--outlineContent,hidden)}
.lm-stage{content-visibility:var(--modelContent,hidden);perspective:1900px;perspective-origin:50% 38%}
.lm-board{position:relative;transform-style:preserve-3d;width:var(--bw);height:calc(var(--u)*600);
  transform:translate3d(0,calc(var(--tilt)*6vh),0) rotateX(calc(var(--tilt)*54deg + var(--my)*-5deg*var(--live))) rotateZ(calc(var(--tilt)*-20deg + var(--mx)*9deg*var(--live))) scale(calc(1 + var(--tilt)*.1));will-change:transform}
.lm-box{position:absolute;transform-style:preserve-3d;transform:scale3d(1,1,var(--rise3))}
.lm-f{position:absolute;backface-visibility:visible;border:1px solid rgba(245,242,233,calc(.85 - var(--solid)*.85))}
.lm-f>i{position:absolute;inset:0;opacity:var(--solid);display:block}
.lm-canopy{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:var(--solid);transform:translateZ(calc(var(--u)*18*var(--rise)))}
`;

function Elevation() {
  const { W, H: FH, parapet, floorH, bay, stair } = FACADE;
  const d = "draw";
  return (
    <svg
      viewBox={`-70 -70 ${W + 140} ${FH + 150}`}
      className="w-full"
      fill="none"
      role="img"
      aria-label="Front elevation of a KHE building with its twenty flat numbers"
    >
      <path
        d={`M0,${FH} V0 H${W} V${FH}`}
        stroke="#f5f2e9"
        strokeWidth="2"
        pathLength={1}
        className={d}
      />
      <path
        d={`M-40,${FH} H${W + 40}`}
        stroke="#f5f2e9"
        strokeWidth="2"
        pathLength={1}
        className={d}
      />
      <path
        d={`M0,${parapet} H${W}`}
        stroke="#c5a46d"
        strokeWidth="1.5"
        pathLength={1}
        className={d}
      />
      {[1, 2, 3, 4].map((f) => (
        <path
          key={f}
          d={`M0,${floorY(f)} H${W}`}
          stroke="#f5f2e9"
          strokeOpacity=".45"
          pathLength={1}
          className={d}
        />
      ))}
      {[0, 1].map((i) => (
        <g key={i}>
          <path
            d={`M${stairX(i)},${parapet} V${FH} M${stairX(i) + stair},${parapet} V${FH}`}
            stroke="#f5f2e9"
            strokeOpacity=".8"
            pathLength={1}
            className={d}
          />
          {[1, 2, 3, 4, 5].map((f) => (
            <path
              key={f}
              d={`M${stairX(i) + 16},${floorY(f) + 26} h8 v30 h-8 Z`}
              stroke="#f5f2e9"
              strokeOpacity=".6"
              pathLength={1}
              className={d}
            />
          ))}
        </g>
      ))}
      <path
        d={`M${2 * bay + stair + FACADE.margin},${parapet} V${FH}`}
        stroke="#c5a46d"
        strokeOpacity=".6"
        strokeDasharray="4 6"
      />
      {[1, 2, 3, 4, 5].map((f) =>
        [0, 1, 2, 3].map((b) => (
          <g key={`${f}-${b}`}>
            {[22, 104].map((wx) => (
              <path
                key={wx}
                d={`M${bayX(b) + wx},${floorY(f) + 16} h54 v30 h-54 Z`}
                stroke="#f5f2e9"
                strokeOpacity=".5"
                pathLength={1}
                className={d}
              />
            ))}
            <text
              x={bayX(b) + bay / 2}
              y={floorY(f) + floorH - 9}
              textAnchor="middle"
              fill="#c5a46d"
              fontSize="13"
              fontFamily="Geist Mono"
              letterSpacing="1"
              style={{ opacity: "calc(var(--draw) * 3 - 2)" }}
            >
              {pad2(floorFlats(f)[b])}
            </text>
          </g>
        )),
      )}
      <g
        fontFamily="Geist Mono"
        fontSize="12"
        letterSpacing="2"
        fill="#a4b89a"
        style={{ opacity: "calc(var(--draw) * 3 - 1.6)" }}
      >
        <text x={bayX(0)} y="-24">
          LEFT PORTION
        </text>
        <text x={bayX(2)} y="-24">
          RIGHT PORTION
        </text>
        <text x={stairX(0) + 20} y="-46" textAnchor="middle" fill="#c5a46d">
          STAIR
        </text>
        <text x={stairX(1) + 20} y="-46" textAnchor="middle" fill="#c5a46d">
          STAIR
        </text>
        <path
          d={`M${stairX(0) + 20},-38 v30 M${stairX(1) + 20},-38 v30`}
          stroke="#c5a46d"
          strokeDasharray="2 3"
        />
        <text x={-30} y={floorY(5) + 40} textAnchor="end">
          F5
        </text>
        <text x={-30} y={floorY(1) + 40} textAnchor="end">
          F1
        </text>
        <text x={W / 2} y={FH + 48} textAnchor="middle" fill="#f5f2e9">
          TWO STAIRCASES · FIVE FLOORS · TWENTY NUMBERED FLATS
        </text>
      </g>
    </svg>
  );
}

function Box({
  x,
  y,
  w,
  d,
  h,
  angle = 0,
  children,
  top,
  front = FRONT,
  side = "#e0cfb4",
  topColor = "#f2e8d6",
}: {
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
  angle?: number;
  children?: ReactNode;
  top?: ReactNode;
  front?: string;
  side?: string;
  topColor?: string;
}) {
  return (
    <div
      className="lm-box"
      style={{
        left: u(x - w / 2),
        top: u(y - d / 2),
        rotate: angle + "deg",
        width: u(w),
        height: u(d),
      }}
    >
      <div
        className="lm-f"
        style={{
          left: 0,
          top: u(d),
          width: u(w),
          height: u(h),
          transformOrigin: "top",
          transform: "rotateX(90deg)",
        }}
      >
        <i style={{ background: side }} />
      </div>
      <div
        className="lm-f"
        style={{
          left: 0,
          top: u(-h),
          width: u(w),
          height: u(h),
          transformOrigin: "bottom",
          transform: "rotateX(-90deg)",
        }}
      >
        <i
          style={{
            backgroundImage: front,
            backgroundSize: "100% 100%",
            filter: "brightness(.78)",
            transform: "scaleX(-1)",
          }}
        />
      </div>
      <div
        className="lm-f"
        style={{
          left: u(-h),
          top: 0,
          width: u(h),
          height: u(d),
          transformOrigin: "right",
          transform: "rotateY(90deg)",
        }}
      >
        <i style={{ background: side, filter: "brightness(.86)" }} />
      </div>
      <div
        className="lm-f"
        style={{
          left: u(w),
          top: 0,
          width: u(h),
          height: u(d),
          transformOrigin: "left",
          transform: "rotateY(-90deg)",
        }}
      >
        <i style={{ background: side, filter: "brightness(.68)" }} />
      </div>
      <div className="lm-f" style={{ inset: 0, transform: `translateZ(${u(h)})` }}>
        <i
          style={{
            background: topColor,
            boxShadow: "inset 0 0 0 calc(var(--u)*1.6) #c26a4c",
            transition: "background .4s",
          }}
        />
        {top}
      </div>
      {children}
    </div>
  );
}

export default function LivingMap() {
  const root = useRef<HTMLElement>(null);
  const stageRef = useRef(0);
  const [stage, setStage] = useState(0);
  const [hover, setHover] = useState<number>(6);
  const reduced = useReducedMotion();
  const mobile = useMediaQuery("(max-width: 767px)");
  const [manual, setManual] = useState<number | null>(null);
  const last = useRef(0);
  const vacancies = useResource<Vacancy[]>("/vacancies");

  const bigTrees = useMemo(
    () => trees.filter((t, i) => t.r > 7.5 || i % 4 === 0).slice(0, mobile ? 50 : 120),
    [mobile],
  );
  const vacB = useMemo(() => new Set(vacancies.data?.map((v) => v.building)), [vacancies.data]);

  const paint = (raw: number) => {
    const p = manual ?? (reduced ? 1 : raw);
    const s = root.current!.style;
    // Skip layout and rasterization of each full-viewport layer outside its crossfade.
    s.setProperty("--photoContent",p<.24?"visible":"hidden");
    s.setProperty("--outlineContent",p>.08 && p<.43?"visible":"hidden");
    s.setProperty("--modelContent",p>.36?"visible":"hidden");
    const rise = ease(range(p, 0.62, 0.84));
    s.setProperty("--photo", (1 - range(p, 0.12, 0.24)).toFixed(3));
    s.setProperty("--photoZoom", (1.18 - range(p, 0, 0.22) * 0.16).toFixed(3));
    s.setProperty("--outline", range(p, 0.1, 0.32).toFixed(3));
    s.setProperty("--outlineVis", (range(p, 0.08, 0.15) * (1 - range(p, 0.35, 0.43))).toFixed(3));
    s.setProperty("--outlineScale", (1 - range(p, 0.34, 0.44) * 0.75).toFixed(3));
    s.setProperty("--plan", range(p, 0.38, 0.6).toFixed(3));
    s.setProperty("--planVis", range(p, 0.36, 0.43).toFixed(3));
    s.setProperty("--tilt", easeInOut(range(p, 0.58, 0.8)).toFixed(4));
    s.setProperty("--rise", rise.toFixed(4));
    s.setProperty("--rise3", Math.max(0.002, rise).toFixed(4));
    s.setProperty("--solid", range(p, 0.72, 0.88).toFixed(3));
    s.setProperty("--live", range(p, 0.86, 0.95).toFixed(3));
    s.setProperty("--stats", range(p, 0.44, 0.52).toFixed(3));
    const idx = p < 0.2 ? 0 : p < 0.38 ? 1 : p < 0.6 ? 2 : p < 0.85 ? 3 : 4;
    if (idx !== stageRef.current) {
      stageRef.current = idx;
      setStage(idx);
    }
    const cuts = [0, 0.2, 0.38, 0.6, 0.85, 1];
    for (let i = 0; i < 5; i++)
      s.setProperty(`--seg${i}`, range(p, cuts[i], cuts[i + 1]).toFixed(3));
  };
  useScrollProgress(root, (raw) => {
    last.current = raw;
    paint(raw);
  });
  useEffect(() => {
    paint(last.current);
  }, [manual, reduced]);

  const st = LM_STAGES[stage];
  const live = stage === 4;
  const hb = BUILDINGS.find((b) => b.id === hover)!;

  return (
    <section
      ref={root}
      onPointerMove={(event) => {
        if (!live || reduced || event.pointerType !== "mouse") return;
        const style = event.currentTarget.style;
        style.setProperty("--mx", String((2 * event.clientX) / window.innerWidth - 1));
        style.setProperty("--my", String((2 * event.clientY) / window.innerHeight - 1));
      }}
      onPointerLeave={(event) => {
        event.currentTarget.style.setProperty("--mx", "0");
        event.currentTarget.style.setProperty("--my", "0");
      }}
      id="ch-03"
      data-chapter="03"
      data-stage={stage}
      data-manual={manual !== null}
      data-chapter-title="A World of Its Own"
      data-nav="dark"
      aria-label="Chapter 03 — A World of Its Own: The Living Map"
      className="relative bg-forest-950 text-ivory"
      style={
        {
          height: reduced ? "max(740px,100svh)" : "640vh",
          "--bw": "min(92vw, 1260px, 128vh)",
          "--u": "calc(var(--bw) / 1000)",
          "--mx": 0,
          "--my": 0,
          "--photo": 1,
          "--planVis": 0,
          "--outlineVis": 0,
          "--solid": 0,
          "--rise3": 0.002,
          "--live": 0,
          "--tilt": 0,
          "--stats": 0,
        } as CSSProperties
      }
    >
      <style>{STYLE}</style>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="blueprint-grid absolute inset-0" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_55%,transparent_20%,#0a1c14_85%)]" />

        {/* 01 — photograph */}
        <div className="map-photo absolute inset-0" style={{ opacity: "var(--photo)" } as CSSProperties}>
          <img
            src="/photos/estate-green.jpg"
            alt="The central field and tree canopy inside KHE"
            className="absolute inset-0 h-full w-full object-cover"
            style={{
              transform: "scale(var(--photoZoom, 1.18))",
              filter: "saturate(calc(.4 + var(--photo) * .5)) contrast(1.05)",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-forest-950/70 via-forest-950/10 to-forest-950/85" />
          <div className="absolute inset-x-0 bottom-[18vh] px-5 md:px-10">
            <p className="eyebrow mb-4 text-gold">Chapter 03 · The Living Map</p>
            <h2 className="display max-w-5xl text-[16vw] leading-[0.86] md:text-[9.5vw]">
              A world of <em>its own.</em>
            </h2>
          </div>
        </div>

        {/* 02 — architectural outline */}
        <div
          className="lm-outline pointer-events-none absolute inset-0 flex items-end justify-center px-4 pt-56 pb-24 md:px-16 lg:items-center lg:justify-end lg:pt-24 lg:pb-10 lg:pl-[30%]"
          style={{ opacity: "var(--outlineVis)", "--draw": "var(--outline)" } as CSSProperties}
        >
          <div
            className="w-full max-w-5xl lg:w-[90%]"
            style={{
              transform:
                "scale(var(--outlineScale, 1)) translateY(calc((1 - var(--outlineScale, 1)) * 18vh))",
            }}
          >
            <Elevation />
          </div>
        </div>

        {/* 03–05 — plan → miniature → explorer */}
        <div
          inert={!live}
          className="lm-stage absolute inset-0 flex items-center justify-center pt-16"
          style={{ opacity: "var(--planVis)" } as CSSProperties}
        >
          <div className="lm-board">
            <EstatePlan
              theme="blueprint"
              draw="var(--plan)"
              className="absolute inset-0 h-full"
              showCompass={!mobile}
            />
            <div className="absolute inset-0" style={{ opacity: "var(--solid)" }}>
              <EstatePlan
                theme="color"
                showLabels={false}
                showCompass={false}
                className="absolute inset-0 h-full"
              />
            </div>
            <svg viewBox="0 0 1000 600" className="lm-canopy" aria-hidden="true">
              <defs>
                <radialGradient id="khe-canopy" cx="35%" cy="30%">
                  <stop stopColor="#8db274" />
                  <stop offset=".55" stopColor="#456f42" />
                  <stop offset="1" stopColor="#284d30" />
                </radialGradient>
              </defs>
              {bigTrees.map((tree, i) => (
                <circle key={i} cx={tree.x} cy={tree.y} r={tree.r} fill="url(#khe-canopy)" />
              ))}
            </svg>
            <Box
              x={MOSQUE.x}
              y={MOSQUE.y}
              w={28}
              d={20}
              h={12}
              front="linear-gradient(#f4efe4,#e7ddc9)"
              topColor="#3f8a5e"
              side="#e9e1d0"
            />
            {GATES.map((g) => (
              <div key={g.id}>
                <Box
                  x={g.x - 13}
                  y={g.y}
                  w={4}
                  d={4}
                  h={10}
                  front="linear-gradient(#c5a46d,#c5a46d)"
                  topColor="#c5a46d"
                  side="#a6834a"
                />
                <Box
                  x={g.x + 13}
                  y={g.y}
                  w={4}
                  d={4}
                  h={10}
                  front="linear-gradient(#c5a46d,#c5a46d)"
                  topColor="#c5a46d"
                  side="#a6834a"
                />
              </div>
            ))}
            {BUILDINGS.map((b) => {
              const on = live && hover === b.id;
              return (
                <Box
                  key={b.id}
                  x={b.x}
                  y={b.y}
                  w={b.width}
                  angle={b.rotation}
                  d={b.height}
                  h={H}
                  topColor={on ? "#c5a46d" : "#f2e8d6"}
                  top={
                    <button
                      tabIndex={live ? 0 : -1}
                      aria-label={`Inspect ${b.code}`}
                      onPointerEnter={() => live && setHover(b.id)}
                      onFocus={() => setHover(b.id)}
                      onClick={() => setHover(b.id)}
                      className={cx(
                        "absolute inset-0 flex items-center justify-center font-mono font-medium text-forest-950",
                        live ? "cursor-pointer" : "pointer-events-none",
                      )}
                      style={{ fontSize: u(11), opacity: "var(--solid)" }}
                    >
                      {b.code}
                    </button>
                  }
                >
                  {vacB.has(b.code) && (
                    <span
                      className="absolute rounded-full bg-gold shadow-[0_0_18px_6px_rgba(197,164,109,.55)]"
                      style={{
                        right: u(3),
                        top: u(3),
                        width: u(6),
                        height: u(6),
                        transform: `translateZ(${u(H + 12)})`,
                        opacity: "var(--live)",
                      }}
                    />
                  )}
                </Box>
              );
            })}
          </div>
        </div>

        {/* Stage copy */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-forest-950/70 to-transparent px-5 pt-24 pb-10 md:px-10 md:pt-32 [@media(max-height:700px)]:pt-20"
          style={{ opacity: "calc(1 - var(--photo))" }}
        >
          <div className="max-w-md">
            <p className="eyebrow text-gold">
              <span className="num">{st.n}</span> / 05 · {st.key}
            </p>
            <h3
              key={st.title}
              className="display mt-3 text-[32px] leading-[1] [animation:fade-in_700ms] md:text-[46px] xl:text-[54px] [@media(max-height:700px)]:text-[30px]"
            >
              {st.title}
            </h3>
            <p
              key={st.text}
              className="mt-4 hidden max-w-sm text-[14.5px] leading-relaxed text-ivory/70 [animation:fade-in_900ms] sm:block [@media(max-height:700px)]:hidden"
            >
              {st.text}
            </p>
          </div>
        </div>

        {manual !== null && !reduced && (
          <button
            className="absolute bottom-20 left-5 rounded-sm bg-forest-950 px-3 py-2 text-sm text-ivory"
            onClick={() => setManual(null)}
          >
            Follow scroll
          </button>
        )}
        {/* Stage rail */}
        <div className="absolute bottom-6 left-5 flex w-[min(520px,calc(100%-40px))] gap-2 md:bottom-10 md:left-10">
          {LM_STAGES.map((s, i) => (
            <button
              type="button"
              key={s.key}
              onClick={() => setManual([0, 0.3, 0.52, 0.79, 1][i])}
              aria-pressed={stage === i}
              className="flex-1 min-h-8 text-left"
            >
              <span className="block h-px bg-ivory/20">
                <span
                  className="block h-px origin-left bg-gold"
                  style={{ transform: `scaleX(var(--seg${i}, 0))` }}
                />
              </span>
              <span
                className={cx(
                  "block eyebrow mt-2 !text-[9px] !tracking-[0.12em] transition-colors sm:!text-[9.5px]",
                  i === stage ? "text-ivory" : "text-ivory/80",
                )}
              >
                <span className="hidden sm:inline">{s.n} </span>
                {s.key}
              </span>
            </button>
          ))}
        </div>

        {/* Estate facts */}
        <div
          className="pointer-events-none absolute right-5 bottom-24 hidden flex-col items-end gap-2 md:right-10 md:bottom-12 xl:flex [@media(max-height:760px)]:!hidden"
          style={{ opacity: "calc(var(--stats) * (1 - var(--live)))" }}
        >
          {(
            [
              [12, "buildings", 2],
              [240, "numbered flats", 0],
              [1, "playground", 2],
              [1, "mosque", 2],
              [2, "entrance gates", 2],
            ] as const
          ).map(([v, l, pad]) => (
            <p key={l} className="flex items-baseline gap-3">
              <span className="eyebrow text-ivory/55">{l}</span>
              <Counter to={v} pad={pad} className="display text-[40px] leading-none" />
            </p>
          ))}
          <p className="eyebrow mt-1 text-gold">Community since 1984</p>
        </div>

        {/* Explorer card */}
        <div
          className={cx(
            "absolute right-4 bottom-20 w-[min(340px,calc(100%-32px))] transition-all duration-700 ease-[var(--ease-sanctuary)] md:right-10 md:bottom-12",
            live ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0",
          )}
          aria-hidden={!live}
          inert={!live}
        >
          <div className="rounded-[var(--radius-md)] border border-ivory/12 bg-forest-950/80 p-5 backdrop-blur-xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="eyebrow text-sage">Preview</p>
                <p className="display mt-1 text-[44px] leading-none">{hb.code}</p>
              </div>
              {vacB.has(hb.code) && (
                <span className="rounded-[2px] bg-gold px-2 py-0.5 text-[11px] font-medium text-forest-950">
                  Vacancy listed
                </span>
              )}
            </div>
            <p className="mt-3 text-[13.5px] leading-relaxed text-ivory/70">
              5 floors · 20 numbered flats · 2 staircases
              {hb.id === 6 && (
                <>
                  <br />
                  <Link
                    href="/explore?building=B-06&floor=1&flat=01"
                    className="text-gold underline"
                  >
                    Society office · B-06 · Flat 01
                  </Link>
                </>
              )}
            </p>
            <div
              className="mt-4 grid grid-cols-6 gap-1.5"
              role="group"
              aria-label="Choose a building"
            >
              {BUILDINGS.map((b) => (
                <button
                  key={b.id}
                  tabIndex={live ? 0 : -1}
                  aria-pressed={hover === b.id}
                  onClick={() => setHover(b.id)}
                  className={cx(
                    "num h-8 rounded-[3px] text-[12px] transition-colors",
                    hover === b.id
                      ? "bg-gold text-forest-950"
                      : "bg-ivory/[0.08] text-ivory/80 hover:bg-ivory/15",
                  )}
                >
                  {pad2(b.id)}
                </button>
              ))}
            </div>
            <Link
              href={`/explore?building=${hb.code}`}
              tabIndex={live ? 0 : -1}
              className="group/btn mt-5 flex h-12 items-center justify-between rounded-[var(--radius-sm)] bg-ivory px-4 text-[14px] font-medium text-forest-950 hover:bg-gold"
            >
              Enter the 3D explorer{" "}
              <ArrowRight className="size-4 transition-transform group-hover/btn:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
