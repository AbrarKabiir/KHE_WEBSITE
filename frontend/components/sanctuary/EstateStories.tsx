"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button, PageHero, SectionHead, Shell } from "./PublicLayout";
import { cx } from "./classes";
import { Counter, Reveal, SplitText } from "./motion";
import EstatePlan from "./EstatePlan";
import { floorFlats, pad2 } from "./plan";
import { photos, photoUrl } from "./photographs";
import { LogoMark } from "./Brand";
import { HeritageTimeline } from "../Heritage";
import Board from "../Board";
export function About() {
  const values = [
    ["Peace", "A green pause in the middle of Dhaka. Quiet is something we protect together."],
    ["Neighbourliness", "Twelve buildings share the same field, gates and residential lanes."],
    ["Greenery", "The canopy is part of the estate’s architecture."],
    ["Care", "Shared gardens, paths and playing spaces belong to the whole community."],
  ];
  return (
    <>
      <PageHero
        eyebrow="About KHE"
        title="Since 1984,"
        italic="a living sanctuary."
        lead="Kallyanpur Housing Estate is a residential community of twelve buildings, gathered around a central field, a mosque and an old green canopy — managed by its own cooperative society."
        img={photoUrl("residences")}
        alt="KHE residential buildings beside the central field under a cloudy sky"
        crumbs={[{ label: "Home", to: "/" }, { label: "About" }]}
      />

      <section data-nav="light" className="bg-ivory py-24 md:py-36">
        <Shell>
          <div className="grid gap-10 md:grid-cols-12">
            <Reveal className="md:col-span-5">
              <p className="eyebrow text-gold-ink">Identity</p>
              <p className="display mt-5 text-[40px] leading-[1.02] text-forest-950 md:text-[56px]">
                A little heaven in the heart of Dhaka.
              </p>
            </Reveal>
            <Reveal
              delay={150}
              className="flex flex-col gap-5 text-[17px] leading-[1.75] text-ink/80 md:col-span-5 md:col-start-8"
            >
              <p>
                Beyond the two entrance gates, the city softens. Children cross the field to school,
                elders walk the estate road at dusk, and the call to prayer carries over the trees
                from the estate mosque.
              </p>
              <p>
                The estate has been home to families since 1984. Many residents grew up here; some
                now raise their own children in the same buildings. That continuity is the quiet
                heart of KHE.
              </p>
            </Reveal>
          </div>
          <div className="mt-20 grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-sm)] bg-forest-900/12 md:grid-cols-6">
            {[
              [12, "Buildings", 2],
              [240, "Numbered flats", 0],
              [5, "Floors each", 2],
              [2, "Staircases each", 2],
              [2, "Entrance gates", 2],
              [1984, "Established", 0],
            ].map(([v, l, p]) => (
              <div key={l as string} className="bg-ivory p-6">
                <Counter
                  to={v as number}
                  pad={p as number}
                  className="display text-[56px] leading-none text-forest-950"
                />
                <p className="mt-2 text-[13px] text-stone">{l}</p>
              </div>
            ))}
          </div>
        </Shell>
      </section>

      <section
        data-nav="dark"
        className="relative overflow-hidden bg-forest-950 py-24 text-ivory md:py-36"
      >
        <div className="blueprint-grid absolute inset-0 opacity-70" />
        <Shell className="relative">
          <SectionHead
            tone="dark"
            n="01"
            eyebrow="The architecture"
            title={
              <>
                One building, <em className="text-sage">twelve times.</em>
              </>
            }
            text="Every KHE building follows the same typology: five floors, split into a left and a right portion, each served by its own independent staircase. Flats are numbered 01 to 20."
          />
          <div className="mt-16 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] border-collapse text-center">
                  <caption className="sr-only">Flat arrangement viewed from the front</caption>
                  <thead>
                    <tr className="eyebrow text-ivory/70">
                      <th className="py-3 text-left font-normal">Floor</th>
                      <th className="font-normal" colSpan={2}>
                        Left portion
                      </th>
                      <th className="font-normal" colSpan={2}>
                        Right portion
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {[5, 4, 3, 2, 1].map((f) => (
                      <tr key={f} className="border-t border-ivory/10">
                        <th
                          scope="row"
                          className="num py-4 text-left font-mono text-[13px] font-normal text-ivory/60"
                        >
                          F{f}
                        </th>
                        {floorFlats(f).map((n, i) => (
                          <td
                            key={n}
                            className={cx(
                              "py-3",
                              i === 1 && "border-r border-dashed border-ivory/20",
                            )}
                          >
                            <span
                              className={cx(
                                "num display inline-flex h-12 w-16 items-center justify-center rounded-[3px] text-[26px]",
                                n % 2 ? "bg-gold/15 text-gold-soft" : "bg-ivory/[0.06]",
                              )}
                            >
                              {pad2(n)}
                            </span>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-5 flex items-center gap-3 text-[13.5px] text-ivory/60">
                <span className="inline-block size-3 rounded-[2px] bg-gold/40" /> Odd-numbered flats
                are always to the right of their staircase. Even-numbered flats are to the left.
              </p>
            </div>
            <div className="flex flex-col gap-4 lg:col-span-4 lg:col-start-9">
              <img
                src={photoUrl("residences")}
                alt="Residential buildings beyond the playing field"
                className="aspect-[4/3] w-full object-cover"
              />
              <p className="text-[12.5px] text-ivory/70">Buildings beside the field.</p>
            </div>
          </div>
        </Shell>
      </section>

      <section data-nav="light" className="paper-texture py-24 md:py-36">
        <Shell>
          <SectionHead
            n="02"
            eyebrow="The plan"
            title={
              <>
                Drawn from the <em className="text-botanical">estate’s own map.</em>
              </>
            }
            text="Translated from the plaque at the estate. Twelve buildings, two gates, the playground and the mosque."
          />
          <Reveal className="mt-14 rounded-[var(--radius-md)] border border-forest-900/10 bg-ivory p-4 md:p-8">
            <EstatePlan
              theme="color"
              showOffice
              title="Estate plan with all twelve buildings, gates, playground and mosque"
            />
          </Reveal>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div className="flex items-center gap-4 text-[14px] text-ink/75">
              Original plaque map, translated from Bangla.
            </div>
            <p className="text-[14px] text-ink/75">
              The plaque places North at the bottom; this orientation has been kept so residents
              recognise it.
            </p>
            <Link
              href="/explore"
              className="group inline-flex items-center gap-2 self-center text-[15px] font-medium text-forest-950"
            >
              Walk through it in 3D{" "}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </Shell>
      </section>

      <section data-nav="light" className="bg-ivory py-24 md:py-36">
        <Shell>
          <HeritageTimeline />
          <SectionHead n="03" eyebrow="What we keep" title="Community values" />
          <ol className="mt-14 border-t border-forest-900/12">
            {values.map(([t, d], i) => (
              <Reveal
                as="li"
                key={t}
                delay={i * 80}
                className="grid gap-4 border-b border-forest-900/12 py-10 md:grid-cols-12 md:items-baseline"
              >
                <span className="num eyebrow text-stone md:col-span-1">{pad2(i + 1)}</span>
                <span className="display text-[48px] leading-none text-forest-950 md:col-span-5 md:text-[72px]">
                  {t}
                </span>
                <span className="max-w-md text-[16px] leading-relaxed text-ink/75 md:col-span-5 md:col-start-8">
                  {d}
                </span>
              </Reveal>
            ))}
          </ol>
        </Shell>
      </section>

      <section data-nav="dark" className="bg-forest-900 py-24 text-ivory md:py-32">
        <Shell className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-6">
            <LogoMark tone="ivory" className="size-14" />
            <p className="eyebrow mt-8 text-gold">The society</p>
            <p className="display mt-4 text-[40px] leading-[1.02] md:text-[56px]">
              {"Kallyanpur Housing Estate"}
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-6 self-end md:col-span-5 md:col-start-8">
            {[
              ["Society office", "B-06, Flat 01 · First floor"],
              ["Address", "Kallyanpur, Dhaka"],
              ["Established", "1984"],
            ].map(([k, v]) => (
              <div key={k} className="border-t border-ivory/15 pt-4">
                <dt className="eyebrow text-ivory/70">{k}</dt>
                <dd className="mt-2 text-[15px]">{v}</dd>
              </div>
            ))}
          </dl>
        </Shell>
      </section>
    </>
  );
}

/* ============================== COMMUNITY ============================== */

const STRANDS = [
  {
    id: "sports",
    n: "01",
    title: "Sports",
    italic: "on our own field",
    text: "The playing field sits between the buildings. At dusk the floodlights come on.",
    imgs: ["night-pitch", "playground", "estate-green", "residences"],
    tags: ["Football", "The playing field"],
  },
  {
    id: "children",
    n: "02",
    title: "Children",
    italic: "at play",
    text: "The open field and tree-lined lanes give childhood room to grow.",
    imgs: ["playground", "tree-lane", "courtyard", "estate-green"],
    tags: ["The playground", "Outdoor games"],
  },
  {
    id: "culture",
    n: "03",
    title: "Culture",
    italic: "and celebration",
    text: "Neighbours gather for performances and evenings under the lights.",
    imgs: ["gathering", "evening-lights"],
    tags: ["Community gatherings"],
  },
  {
    id: "faith",
    n: "04",
    title: "Faith",
    italic: "among the trees",
    text: "A shaded path leads to the estate mosque.",
    imgs: ["mosque", "tree-lane"],
    tags: ["Estate mosque"],
  },
  {
    id: "care",
    n: "05",
    title: "Care",
    italic: "for one another",
    text: "Shared gardens and familiar paths connect one home to the next.",
    imgs: ["courtyard", "blossoms", "fallen-flowers", "tree-lane"],
    tags: ["Green spaces"],
  },
];
export function Community() {
  return (
    <>
      <PageHero
        eyebrow="Community"
        title="Life between"
        italic="the buildings."
        lead="Sport, childhood, culture, faith and care — the five strands that hold KHE together."
        img={photoUrl("gathering")}
        alt="Silhouettes at an evening community gathering"
        crumbs={[{ label: "Home", to: "/" }, { label: "Community" }]}
      >
        <nav aria-label="Community sections" className="mt-10 flex flex-wrap gap-2">
          {STRANDS.map((s) => (
            <a
              key={s.id}
              href={`#c-${s.id}`}
              className="rounded-full border border-ivory/30 px-4 py-2 text-[13px] text-ivory/85 transition-colors hover:border-ivory hover:bg-ivory/10"
            >
              <span className="num mr-2 text-gold">{s.n}</span>
              {s.title}
            </a>
          ))}
          <Link
            href="/events"
            className="rounded-full bg-ivory px-4 py-2 text-[13px] font-medium text-forest-950 hover:bg-gold"
          >
            Events calendar →
          </Link>
        </nav>
      </PageHero>
      {STRANDS.map((s, i) => {
        const dark = i % 2 === 1;
        return (
          <section
            key={s.id}
            id={`c-${s.id}`}
            data-nav={dark ? "dark" : "light"}
            className={cx(
              "py-24 md:py-36",
              dark ? "bg-forest-900 text-ivory" : i === 4 ? "paper-texture" : "bg-ivory",
            )}
          >
            <Shell>
              <div className="grid gap-10 md:grid-cols-12">
                <div className={cx("md:col-span-5", i % 2 === 1 && "md:order-2 md:col-start-8")}>
                  <p className={cx("eyebrow", dark ? "text-gold" : "text-gold-ink")}>
                    <span className="num mr-3">{s.n}</span>Community
                  </p>
                  <h2
                    className={cx(
                      "display mt-4 text-[64px] leading-[0.88] md:text-[96px]",
                      !dark && "text-forest-950",
                    )}
                  >
                    <SplitText text={s.title} />
                    <br />
                    <em className={dark ? "text-sage" : "text-botanical"}>
                      <SplitText text={s.italic} delay={120} />
                    </em>
                  </h2>
                  <p
                    className={cx(
                      "mt-8 max-w-md text-[17px] leading-relaxed",
                      dark ? "text-ivory/70" : "text-ink/75",
                    )}
                  >
                    {s.text}
                  </p>
                  <div className="mt-8 flex flex-wrap gap-2">
                    {s.tags.map((t) => (
                      <span
                        key={t}
                        className={cx(
                          "rounded-full border px-3 py-1.5 text-[12.5px]",
                          dark
                            ? "border-ivory/20 text-ivory/80"
                            : "border-forest-900/15 text-forest-900",
                        )}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <div
                  className={cx(
                    "grid grid-cols-6 gap-3 md:col-span-7 md:gap-4",
                    i % 2 === 1 && "md:order-1",
                  )}
                >
                  {s.imgs.map((src, k) => (
                    <Reveal
                      key={src}
                      variant="mask"
                      delay={k * 100}
                      className={cx(
                        "overflow-hidden",
                        [
                          "col-span-6 aspect-[16/10] md:col-span-4",
                          "col-span-3 aspect-[3/4] md:col-span-2 md:mt-16",
                          "col-span-3 aspect-[3/4] md:col-span-2 md:-mt-10",
                          "col-span-6 aspect-[16/9] md:col-span-4",
                        ][k],
                      )}
                    >
                      <img
                        src={photoUrl(src)}
                        alt={photos.find((p) => p.file === src)?.description ?? ""}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </Reveal>
                  ))}
                </div>
              </div>
            </Shell>
          </section>
        );
      })}
      <section id="events" className="bg-ivory py-20">
        <Shell>
          <h2 className="display mb-8 text-[54px]">Community events</h2>
          <Board type="events" />
        </Shell>
      </section>
      <section data-nav="dark" className="bg-forest-950 py-24 text-center text-ivory">
        <Shell>
          <p className="display text-[44px] leading-[1] md:text-[72px]">
            What’s happening <em className="text-gold-soft">next.</em>
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Button href="/events" variant="light" size="lg" arrow>
              See upcoming events
            </Button>
            <Button href="/memories" variant="outline-light" size="lg">
              Visit the Memories
            </Button>
          </div>
        </Shell>
      </section>
    </>
  );
}
