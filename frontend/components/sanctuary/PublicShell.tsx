"use client";
import { useEffect, useRef, useState, type RefObject } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { DemoBanner } from "../DemoPreview";
import { LogoMark, Wordmark } from "./Brand";
import {CHAPTERS} from "./ChapterRail";
import { cx } from "./classes";
import map from "../../public/estate-map.json";

import { PRIMARY_LINKS } from "./navigation";

const isActive = (path: string, to: string) =>
  to === "/"
    ? path === "/"
    : path === to ||
      path.startsWith(to + "/") ||
      (to === "/community" && path.startsWith("/events"));

/** Rolling text: the label slides up and a copy slides in from below. */
function Roll({ children }: { children: string }) {
  return (
    <span className="relative inline-flex overflow-hidden">
      <span className="transition-transform duration-500 ease-[var(--ease-sanctuary)] group-hover/nav:-translate-y-full">
        {children}
      </span>
      <span
        aria-hidden
        className="absolute inset-0 translate-y-full transition-transform duration-500 ease-[var(--ease-sanctuary)] group-hover/nav:translate-y-0"
      >
        {children}
      </span>
    </span>
  );
}

export function PublicNav() {
  const path = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const [theme, setTheme] = useState<"dark" | "light">(path === "/" ? "dark" : "light");
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const last = useRef(0);

  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const y = window.scrollY;
      setScrolled(y > 40);
      const delta = y - last.current;
      if (Math.abs(delta) > 6) setHidden(delta > 0 && y > 480);
      last.current = y;
      const zones = document.querySelectorAll<HTMLElement>("[data-nav]");
      let t: "dark" | "light" = "light";
      zones.forEach((z) => {
        const r = z.getBoundingClientRect();
        if (r.top <= 40 && r.bottom > 40) t = (z.dataset.nav as "dark" | "light") ?? "light";
      });
      setTheme(t);
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    const t = setTimeout(check, 120);
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      clearTimeout(t);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, [path]);

  useEffect(() => {
    if (open) menu.current?.showModal();
    else menu.current?.close();
  }, [open]);
  useEffect(() => {
    const desktop = matchMedia("(min-width: 1024px)");
    const changed = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener("change", changed);
    return () => desktop.removeEventListener("change", changed);
  }, []);
  useEffect(() => {
    if (!open) return;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = previous;
    };
  }, [open]);

  const dark = theme === "dark";
  return (
    <div className="sanctuary">
      {path === "/explore" && <div aria-hidden className="h-20 md:h-24" />}
      <header
        className={cx(
          "fixed inset-x-0 top-0 z-[60] transition-[transform,background-color,border-color,color] duration-700 ease-[var(--ease-sanctuary)]",
          hidden && !open ? "nav-away" : "translate-y-0",
          scrolled
            ? dark
              ? "border-b border-ivory/10 bg-forest-950/70 backdrop-blur-xl"
              : "border-b border-forest-900/10 bg-ivory/85 backdrop-blur-xl"
            : "border-b border-transparent",
          dark ? "text-ivory" : "text-forest-950",
        )}
      >
        <div
          className={cx(
            "mx-auto flex max-w-[1680px] items-center justify-between gap-6 px-5 transition-[height] duration-500 md:px-10",
            scrolled ? "h-16" : "h-20 md:h-24",
          )}
        >
          <Link href="/">
            <Wordmark tone={dark ? "ivory" : "forest"} compact={scrolled} />
            <span className="sr-only"> home</span>
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-7 lg:flex xl:gap-9">
            {PRIMARY_LINKS.map((l) => {
              const active = isActive(path, l.to);
              return (
                <Link
                  key={l.to}
                  href={l.to}
                  aria-current={active ? "page" : undefined}
                  className={cx(
                    "group/nav relative py-2 text-[13.5px] tracking-[-0.005em] transition-opacity",
                    active ? "opacity-100" : "opacity-70 hover:opacity-100",
                  )}
                >
                  <Roll>{l.label}</Roll>
                  <span
                    className={cx(
                      "absolute -bottom-0.5 left-1/2 h-[5px] w-[5px] -translate-x-1/2 rotate-45 bg-gold transition-all duration-500 ease-[var(--ease-sanctuary)]",
                      active ? "scale-100 opacity-100" : "scale-0 opacity-0",
                    )}
                  />
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-3">
            <Link
              href="/portal"
              className={cx(
                "group/btn hidden h-11 items-center gap-2 rounded-[var(--radius-sm)] px-4 text-[13.5px] font-medium transition-colors sm:inline-flex",
                dark
                  ? "bg-ivory text-forest-950 hover:bg-gold"
                  : "bg-forest-900 text-ivory hover:bg-forest-700",
              )}
            >
              <span
                className="size-1.5 rounded-full bg-gold group-hover/btn:bg-forest-950"
                aria-hidden
              />
              Resident Portal
            </Link>
            <button
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close navigation" : "Open navigation"}
              className={cx(
                "relative z-[70] inline-flex size-11 items-center justify-center rounded-[var(--radius-sm)] border lg:hidden",
                open
                  ? "border-ivory/30 text-ivory"
                  : dark
                    ? "border-ivory/30"
                    : "border-forest-900/20",
              )}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
        <DemoBanner />
      </header>
      <MobileMenu menu={menu} path={path} close={() => setOpen(false)} />
    </div>
  );
}

function MobileMenu({
  menu,
  path,
  close,
}: {
  menu: RefObject<HTMLDialogElement | null>;
  path: string;
  close: () => void;
}) {
  const links = [
    ...PRIMARY_LINKS,
    { to: "/events", label: "Events" },
    { to: "/contact", label: "Contact & Office" },
  ];
  return (
    <dialog
      ref={menu}
      id="mobile-menu"
      aria-label="Site navigation"
      onClose={close}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const links = event.currentTarget.querySelectorAll<HTMLElement>("button, a[href]");
        const first = links[0],
          last = links[links.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }}
      className="fixed inset-0 z-[65] m-0 h-full max-h-none w-full max-w-none overflow-y-auto bg-forest-950 p-0 text-ivory"
    >
      <button
        autoFocus
        type="button"
        onClick={close}
        aria-label="Close navigation"
        className="absolute right-5 top-[18px] z-10 inline-flex size-11 items-center justify-center rounded-sm border border-ivory/30"
      >
        <X className="size-5" />
      </button>
      <MenuPlan />
      <nav
        aria-label="Main"
        className="relative flex min-h-full flex-col justify-center px-6 pt-28 pb-10"
      >
        <p className="eyebrow mb-6 text-sage">Menu</p>
        <ul>
          {links.map(({ to, label }, i) => (
            <li key={to} className="overflow-hidden border-b border-ivory/10">
              <Link
                href={to}
                onClick={close}
                aria-current={path === to ? "page" : undefined}
                className="flex items-baseline gap-4 py-3"
              >
                <span className="eyebrow num w-6 text-sage">{String(i + 1).padStart(2, "0")}</span>
                <span
                  className={cx(
                    "display text-[44px] leading-[1.02]",
                    path === to && "italic text-gold",
                  )}
                >
                  {label}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {path==="/" && <label className="mt-4 flex items-center gap-4 text-sm">Jump to chapter
          <select defaultValue="" className="min-w-0 rounded-sm bg-forest-900 p-2 text-ivory" onChange={event=>{
            const id=event.target.value
            if(id){close();requestAnimationFrame(()=>{window.location.hash=id})}
          }}><option value="">Choose a chapter</option>{CHAPTERS.map((chapter,i)=><option key={chapter} value={"ch-"+String(i+1).padStart(2,"0")}>{String(i+1).padStart(2,"0")} · {chapter}</option>)}</select></label>}
        <Link
          href="/portal"
          onClick={close}
          className="mt-10 flex min-h-12 items-center justify-center gap-2 rounded-sm bg-gold text-forest-950"
        >
          Resident Portal <ArrowUpRight size={16} />
        </Link>
        <p className="mt-3 text-[13px] text-ivory/75">Society office · B-06, Flat 01</p>
      </nav>
    </dialog>
  );
}

function MenuPlan() {
  return (
    <svg
      aria-hidden="true"
      viewBox={map.viewBox.join(" ")}
      className="pointer-events-none absolute inset-x-0 bottom-0 w-full text-sage opacity-[0.18]"
      fill="none"
      stroke="currentColor"
    >
      <polygon points={map.boundary.map((p) => p.join(",")).join(" ")} />
      {map.roads.map((r, i) => (
        <polyline key={i} points={r.points.map((p) => p.join(",")).join(" ")} />
      ))}
      {map.buildings.map((b) => (
        <rect
          key={b.id}
          x={b.x - b.width / 2}
          y={b.y - b.height / 2}
          width={b.width}
          height={b.height}
          transform={`rotate(${b.rotation} ${b.x} ${b.y})`}
        />
      ))}
    </svg>
  );
}

export function PublicFooter() {
  const cols = [
    {
      title: "The Estate",
      links: [
        ["Explore the Living Map", "/explore"],
        ["About KHE", "/about"],
        ["Find a Home", "/find-a-home"],
        ["Contact & Office", "/contact"],
      ],
    },
    {
      title: "Life here",
      links: [
        ["Community", "/community"],
        ["Events", "/events"],
        ["Memories", "/memories"],
        ["Notice board", "/notices"],
      ],
    },
    {
      title: "Residents",
      links: [
        ["Resident login", "/portal"],
        ["Administration", "/admin"],
      ],
    },
    {
      title: "Information",
      links: [
        ["Privacy policy", "/privacy"],
        ["Terms of use", "/terms"],
        ["Accessibility", "/accessibility"],
      ],
    },
  ];
  return (
    <div className="sanctuary">
      <footer data-nav="dark" className="relative overflow-hidden bg-forest-950 text-ivory">
        <div className="mx-auto max-w-[1680px] px-5 pt-24 md:px-10">
          <div className="grid gap-14 lg:grid-cols-[1.2fr_2fr]">
            <div>
              <LogoMark className="size-14" tone="ivory" />
              <p className="display mt-8 max-w-md text-[40px] leading-[1.02] md:text-[52px]">
                A little heaven in the heart of <em className="text-gold">Dhaka.</em>
              </p>
              <p className="mt-6 max-w-sm text-[14px] leading-relaxed text-ivory/60">
                Kallyanpur Housing Estate
                <br />
                Society office · B-06, Flat 01 · Dhaka, Bangladesh
              </p>
            </div>
            <div className="grid grid-cols-2 gap-10 md:grid-cols-4">
              {cols.map((c) => (
                <div key={c.title}>
                  <p className="eyebrow mb-5 text-sage">{c.title}</p>
                  <ul className="flex flex-col gap-3">
                    {c.links.map(([label, to]) => (
                      <li key={to}>
                        <Link
                          href={to}
                          className="link-underline text-[14.5px] text-ivory/85 hover:text-ivory"
                        >
                          {label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-ivory/10 py-6 text-[12.5px] text-ivory/50">
            <span>© {new Intl.DateTimeFormat("en", { year: "numeric", timeZone: "Asia/Dhaka" }).format(new Date())} Kallyanpur Housing Estate. Established 1984.</span>
            <span className="flex items-center gap-5">
              <a href="#main" className="inline-flex items-center gap-1 hover:text-ivory">
                Back to top <ArrowUpRight className="size-3.5 -rotate-45" />
              </a>
            </span>
          </div>
        </div>
        <svg
          aria-hidden="true"
          focusable="false"
          className="display pointer-events-none -mb-[0.2em] h-[0.8em] w-full text-[34vw] tracking-[-0.04em] text-ivory/[0.045]"
        >
          <text x="50%" y=".72em" textAnchor="middle" fill="currentColor">
            KHE
          </text>
        </svg>
      </footer>
    </div>
  );
}
