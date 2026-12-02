"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

import { Shell } from "./sanctuary/PublicLayout";
import { SplitText, Reveal } from "./sanctuary/motion";
import { cx } from "./sanctuary/classes";
import { pad2 } from "./sanctuary/plan";
import { Expand } from "lucide-react";
import { photos, photoUrl } from "./sanctuary/photographs";

const allAlbums = "All photographs";
const albums = [allAlbums, ...new Set(photos.map((photo) => photo.album))];

export default function Gallery() {
  const [album, setAlbum] = useState(allAlbums);
  const [active, setActive] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const visible = photos.filter((photo) => album === allAlbums || photo.album === album);
  const layouts = [
    [
      "md:col-span-5 md:row-span-2 aspect-[4/5]",
      "md:col-span-4 aspect-[4/5] md:mt-24",
      "md:col-span-3 aspect-[3/4]",
      "md:col-span-7 aspect-[16/9]",
      "md:col-span-5 aspect-[4/3] md:-mt-16",
      "md:col-span-6 md:col-start-4 aspect-[16/10]",
    ],
    [
      "md:col-span-8 aspect-[16/9]",
      "md:col-span-4 aspect-[3/4] md:mt-20",
      "md:col-span-4 aspect-[4/3]",
      "md:col-span-4 aspect-[4/3] md:mt-12",
      "md:col-span-4 aspect-[4/3]",
      "md:col-span-6 md:col-start-7 aspect-[16/10]",
    ],
    [
      "md:col-span-6 aspect-[4/3]",
      "md:col-span-6 aspect-[4/3] md:mt-28",
      "md:col-span-12 aspect-[21/9]",
      "md:col-span-5 aspect-[4/3]",
      "md:col-span-4 md:col-start-8 aspect-[4/5]",
    ],
    [
      "md:col-span-12 aspect-[21/9]",
      "md:col-span-4 aspect-square",
      "md:col-span-4 aspect-square md:mt-16",
      "md:col-span-4 aspect-square",
      "md:col-span-6 md:col-start-4 aspect-[16/10]",
    ],
    [
      "md:col-span-4 aspect-[4/5]",
      "md:col-span-5 aspect-[3/4] md:mt-24",
      "md:col-span-3 aspect-[4/5]",
      "md:col-span-6 aspect-[16/10]",
      "md:col-span-6 aspect-[16/10] md:mt-16",
      "md:col-span-8 md:col-start-3 aspect-[16/9]",
    ],
  ];
  const current = active === null ? null : visible[active];

  useEffect(() => {
    if (active !== null && !dialog.current?.open) dialog.current?.showModal();
    if (active === null && dialog.current?.open) dialog.current.close();
  }, [active]);

  function step(offset: number) {
    setActive((index) => (index === null ? 0 : (index + offset + visible.length) % visible.length));
  }

  return (
    <>
      <section
        data-nav="dark"
        className="relative overflow-hidden bg-charcoal pt-40 pb-16 text-ivory md:pt-48"
      >
        <Shell>
          <p className="eyebrow text-gold">Memories · A photographic exhibition</p>
          <h1 className="display mt-6 text-[17vw] leading-[0.82] md:text-[11vw]">
            <SplitText text="Moments" trigger />
            <br />
            <em className="text-gold-soft">
              <SplitText text="that stay." trigger delay={160} />
            </em>
          </h1>
          <div className="mt-10 flex flex-wrap items-end justify-between gap-8">
            <p className="max-w-md text-[16px] leading-relaxed text-ivory/65">
              Estate photographs arranged by subject. Select any photograph to view it fullscreen;
              use the arrow keys to move through the exhibition.
            </p>
            <p className="num font-mono text-[12px] tracking-[0.14em] text-ivory/65">
              {photos.length} PHOTOGRAPHS · {albums.length - 1} ROOMS
            </p>
          </div>
        </Shell>
        <div className="mt-14 border-y border-ivory/10">
          <Shell className="no-scrollbar flex gap-1 overflow-x-auto py-3">
            {albums.map((name) => (
              <button
                key={name}
                onClick={() => setAlbum(name)}
                aria-pressed={album === name}
                className={cx(
                  "shrink-0 rounded-full px-4 py-2 text-[13px]",
                  album === name ? "bg-ivory text-forest-950" : "text-ivory/80",
                )}
              >
                {name}
              </button>
            ))}
          </Shell>
        </div>
      </section>
      <div data-nav="dark" className="bg-charcoal pb-24 text-ivory">
        {albums
          .slice(1)
          .filter((name) => album === allAlbums || album === name)
          .map((name) => {
            const ri = albums.indexOf(name) - 1;
            const list = visible.filter((p) => p.album === name);
            return (
              <section key={name} aria-label={name} className="py-16 md:py-24">
                <Shell>
                  <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-ivory/10 pb-6">
                    <div className="flex items-baseline gap-5">
                      <span className="num font-mono text-[12px] text-gold">
                        ROOM {pad2(ri + 1)}
                      </span>
                      <h2 className="display text-[44px] leading-none md:text-[64px]">{name}</h2>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-12 md:gap-5">
                    {list.map((m, k) => {
                      const gi = visible.indexOf(m);
                      return (
                        <Reveal
                          key={m.file}
                          delay={(k % 3) * 90}
                          className={cx(
                            "group",
                            k % 3 === 0 ? "col-span-2" : "col-span-1",
                            layouts[ri][k % layouts[ri].length].replace(/aspect-\S+/, ""),
                          )}
                        >
                          <button
                            onClick={() => setActive(gi)}
                            className="relative block w-full overflow-hidden text-left"
                            aria-label={`View photograph ${m.title}`}
                          >
                            <img
                              src={photoUrl(m.file)}
                              alt={m.title}
                              loading="lazy"
                              className={cx(
                                "w-full object-cover transition-transform duration-[1.4s] ease-[var(--ease-sanctuary)] group-hover:scale-[1.04]",
                                layouts[ri][k % layouts[ri].length].match(/aspect-\S+/)?.[0],
                              )}
                            />
                            <span className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-full bg-forest-950/60 opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
                              <Expand className="size-4" />
                            </span>
                          </button>
                          <p className="mt-3 flex items-baseline gap-3">
                            <span className="num font-mono text-[10px] text-gold">
                              {pad2(gi + 1)}
                            </span>
                            <span className="display text-[20px] md:text-[22px]">{m.title}</span>
                          </p>
                        </Reveal>
                      );
                    })}
                  </div>
                </Shell>
              </section>
            );
          })}
      </div>
      <dialog
        ref={dialog}
        aria-label="Photograph viewer"
        className="lightbox"
        onClose={() => setActive(null)}
        onClick={(event) => {
          if (event.target === dialog.current) setActive(null);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(1);
          if (event.key === "ArrowLeft") step(-1);
        }}
      >
        {current && active !== null && (
          <>
            <div className="lightbox-top">
              <span>{current.album}</span>
              <button
                autoFocus
                className="icon-button"
                aria-label="Close photograph"
                onClick={() => setActive(null)}
              >
                <X size={18} />
              </button>
            </div>
            <img src={"/photos/" + current.file + ".jpg"} alt={current.description} />
            <div className="lightbox-foot">
              <button
                className="icon-button"
                aria-label="Previous photograph"
                onClick={() => step(-1)}
              >
                <ChevronLeft />
              </button>
              <span aria-live="polite">
                {current.title} &middot; {active + 1}/{visible.length}
              </span>
              <button className="icon-button" aria-label="Next photograph" onClick={() => step(1)}>
                <ChevronRight />
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
