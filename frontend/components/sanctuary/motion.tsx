"use client";
import {
  createElement,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type ReactNode,
  type RefObject,
} from "react";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Map v from [a,b] to [0,1] (clamped). */
export const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const media = matchMedia(query);
    const sync = () => setMatches(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, [query]);
  return matches;
}
export const useReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce)");

export function useScrollProgress(
  ref: RefObject<HTMLElement | null>,
  onProgress?: (p: number) => void,
  mode: "sticky" | "pass" | "exit" = "sticky",
) {
  const callback = useRef(onProgress);
  callback.current = onProgress;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      visible = false;
    function measure() {
      frame = 0;
      if (!el || !visible) return;
      const rect = el.getBoundingClientRect(),
        vh = innerHeight;
      const p = media.matches
        ? 0.5
        : mode === "sticky"
          ? clamp(-rect.top / Math.max(1, rect.height - vh))
          : mode === "pass"
            ? clamp((vh - rect.top) / (vh + rect.height))
            : clamp(-rect.top / Math.max(1, rect.height));
      el.style.setProperty("--p", p.toFixed(4));
      callback.current?.(p);
    }
    function schedule() {
      if (visible && !frame) frame = requestAnimationFrame(measure);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        schedule();
      },
      { rootMargin: "50% 0px" },
    );
    const resize = new ResizeObserver(schedule);
    observer.observe(el);
    resize.observe(el);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    media.addEventListener("change", schedule);
    return () => {
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      media.removeEventListener("change", schedule);
    };
  }, [ref, mode]);
}

export function useInView<T extends Element>(
  opts: { once?: boolean; margin?: string; threshold?: number } = {},
) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  const { once = true, margin = "0px 0px -12% 0px", threshold = 0 } = opts;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) setInView(false);
      },
      { rootMargin: margin, threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [once, margin, threshold]);
  return [ref, inView] as const;
}

type RevealProps = {
  as?: ElementType;
  children?: ReactNode;
  className?: string;
  delay?: number;
  variant?: "up" | "mask";
  style?: CSSProperties;
  [k: string]: unknown;
};

/** Fades/masks its children in when scrolled into view. */
export function Reveal({
  as = "div",
  children,
  className = "",
  delay = 0,
  variant = "up",
  style,
  ...rest
}: RevealProps) {
  const [ref, inView] = useInView<HTMLElement>();
  return createElement(
    as,
    {
      ref,
      "data-in": inView,
      className: `${variant === "mask" ? "reveal-mask" : "reveal"} ${className}`,
      style: { ...style, "--d": delay } as CSSProperties,
      ...rest,
    },
    children,
  );
}

/** Words rise from individual masks, staggered. */
export function SplitText({
  text,
  className = "",
  delay = 0,
  as = "span",
  trigger,
}: {
  text: string;
  className?: string;
  delay?: number;
  as?: ElementType;
  trigger?: boolean;
}) {
  const [ref, inView] = useInView<HTMLElement>();
  const on = trigger ?? inView;
  const words = text.split(" ");
  return createElement(
    as,
    { ref, className, "data-in": on },
    <span className="sr-only">{text}</span>,
    words.map((w, i) => (
      <span key={i} className="split-line" aria-hidden="true">
        <span style={{ "--i": i, "--d": delay } as CSSProperties}>{w}</span>
        {i < words.length - 1 ? "\u00a0" : ""}
      </span>
    )),
  );
}

/** Animated counter, starts when visible. */
export function Counter({
  to,
  duration = 1800,
  className = "",
  pad = 0,
}: {
  to: number;
  duration?: number;
  className?: string;
  pad?: number;
}) {
  const [ref, inView] = useInView<HTMLSpanElement>();
  const [v, setV] = useState(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!inView) return;
    if (reduced) return setV(to);
    const start = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const k = clamp((t - start) / duration);
      setV(Math.round(to * ease(k)));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, duration, reduced]);
  return (
    <span ref={ref} className={`num ${className}`}>
      {String(v).padStart(pad, "0")}
    </span>
  );
}

/** Element drifts toward the pointer while hovered. */
export function Magnetic({
  children,
  strength = 0.35,
  className = "",
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  return (
    <span
      ref={ref}
      className={`inline-block transition-transform duration-500 ease-[var(--ease-sanctuary)] ${className}`}
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== "mouse") return;
        const el = ref.current!;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * strength;
        const y = (e.clientY - r.top - r.height / 2) * strength;
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }}
      onPointerLeave={() => {
        if (ref.current) ref.current.style.transform = "";
      }}
    >
      {children}
    </span>
  );
}
