"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

const photos = [
  {
    file: "estate-green",
    title: "The playing field",
    album: "Green spaces",
    description:
      "A sunlit lawn stretches between residential buildings and tall trees beneath a blue sky.",
  },
  {
    file: "tree-lane",
    title: "A shaded lane",
    album: "Green spaces",
    description:
      "Sunlight falls through the trees onto a lane beside the playing field.",
  },
  {
    file: "residences",
    title: "Residential buildings",
    album: "Everyday life",
    description:
      "Five-storey buildings overlook a grassy field beneath an overcast sky.",
  },
  {
    file: "mosque",
    title: "The estate mosque",
    album: "Everyday life",
    description:
      "A straight path leads through a leafy entrance to the green-roofed mosque.",
  },
  {
    file: "playground",
    title: "Goalposts on the field",
    album: "Sports",
    description:
      "Football goalposts stand in front of tall trees at the edge of the playing field.",
  },
  {
    file: "night-pitch",
    title: "Under the floodlights",
    album: "Sports",
    description:
      "A small football goal stands on a bright green pitch after dark.",
  },
  {
    file: "blossoms",
    title: "In bloom",
    album: "Green spaces",
    description: "White blossoms cluster along branches overhead.",
  },
  {
    file: "gathering",
    title: "Under the stage lights",
    album: "Community",
    description:
      "Figures appear in silhouette beneath bright blue stage lights.",
  },
  {
    file: "evening-lights",
    title: "Evening lights",
    album: "Community",
    description:
      "Warm lights hang from the trees beside the residential buildings after dark.",
  },
  {
    file: "fallen-flowers",
    title: "Fallen blossoms",
    album: "Green spaces",
    description: "Small white and orange flowers lie scattered on the earth.",
  },
  {
    file: "courtyard",
    title: "The courtyard garden",
    album: "Everyday life",
    description:
      "A view from above shows paths and geometric hedges around a planted garden.",
  },
];

const allAlbums = "All photographs";
const albums = [allAlbums, ...new Set(photos.map((photo) => photo.album))];

export default function Gallery() {
  const [album, setAlbum] = useState(allAlbums);
  const [active, setActive] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const visible = photos.filter(
    (photo) => album === allAlbums || photo.album === album,
  );
  const current = active === null ? null : visible[active];

  useEffect(() => {
    if (active !== null && !dialog.current?.open) dialog.current?.showModal();
    if (active === null && dialog.current?.open) dialog.current.close();
  }, [active]);

  function step(offset: number) {
    setActive((index) =>
      index === null ? 0 : (index + offset + visible.length) % visible.length,
    );
  }

  return (
    <>
      <div className="tabs" role="group" aria-label="Photo albums">
        {albums.map((name) => (
          <button
            key={name}
            className="tab"
            aria-pressed={album === name}
            onClick={() => setAlbum(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="gallery-grid exhibition">
        {visible.map((photo, index) => (
          <button
            key={photo.file}
            className="gallery-button"
            onClick={() => setActive(index)}
          >
            <span>
              <span className="sr-only">View photograph </span>
              <img
                loading="lazy"
                src={"/photos/" + photo.file + ".jpg"}
                alt=""
              />
            </span>
            <h3>{photo.title}</h3>
            <small>{photo.album}</small>
          </button>
        ))}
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
            <img
              src={"/photos/" + current.file + ".jpg"}
              alt={current.description}
            />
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
              <button
                className="icon-button"
                aria-label="Next photograph"
                onClick={() => step(1)}
              >
                <ChevronRight />
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
