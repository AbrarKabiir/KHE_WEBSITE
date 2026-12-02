import {
  createElement,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type ReactNode,
  type RefObject,
} from 'react'

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
/** Map v from [a,b] to [0,1] (clamped). */
export const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const ease = (t: number) => 1 - Math.pow(1 - t, 3)
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

export function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

export function useMediaQuery(q: string) {
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches)
  useEffect(() => {
    const mq = window.matchMedia(q)
    const on = () => setM(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [q])
  return m
}

/* One shared rAF loop for every scroll-linked scene. */
type Tick = () => void
const ticks = new Set<Tick>()
let running = false
function loop() {
  ticks.forEach((t) => t())
  if (ticks.size) requestAnimationFrame(loop)
  else running = false
}
let scrollBound = false
const runAll = () => ticks.forEach((t) => t())
export function addTick(t: Tick) {
  if (!scrollBound && typeof window !== 'undefined') {
    // Also tick on native scroll so scenes stay in sync when rAF is throttled.
    window.addEventListener('scroll', runAll, { passive: true })
    window.addEventListener('resize', runAll)
    scrollBound = true
  }
  ticks.add(t)
  if (!running) {
    running = true
    requestAnimationFrame(loop)
  }
  return () => {
    ticks.delete(t)
  }
}

/**
 * Writes the scroll progress of a tall (sticky) section to `--p` (0 → 1)
 * on the element, and optionally calls onProgress. No React re-render.
 */
export function useScrollProgress(
  ref: RefObject<HTMLElement | null>,
  onProgress?: (p: number) => void,
  mode: 'sticky' | 'pass' | 'exit' = 'sticky',
) {
  const cb = useRef(onProgress)
  cb.current = onProgress
  useEffect(() => {
    let last = -1
    return addTick(() => {
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      const p =
        mode === 'sticky'
          ? clamp(-r.top / Math.max(1, r.height - vh))
          : mode === 'exit'
            ? clamp(-r.top / Math.max(1, r.height))
            : clamp((vh - r.top) / (vh + r.height))
      if (Math.abs(p - last) < 0.0005) return
      last = p
      el.style.setProperty('--p', p.toFixed(4))
      cb.current?.(p)
    })
  }, [ref, mode])
}

/** Smoothed pointer position written to --mx / --my (−1 → 1) on the element. */
export function useMouseParallax(ref: RefObject<HTMLElement | null>, enabled = true) {
  useEffect(() => {
    if (!enabled) return
    let tx = 0,
      ty = 0,
      x = 0,
      y = 0
    const move = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1
      ty = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', move, { passive: true })
    const off = addTick(() => {
      x += (tx - x) * 0.06
      y += (ty - y) * 0.06
      const el = ref.current
      if (!el) return
      el.style.setProperty('--mx', x.toFixed(4))
      el.style.setProperty('--my', y.toFixed(4))
    })
    return () => {
      window.removeEventListener('pointermove', move)
      off()
    }
  }, [ref, enabled])
}

export function useInView<T extends Element>(opts: { once?: boolean; margin?: string; threshold?: number } = {}) {
  const ref = useRef<T | null>(null)
  const [inView, setInView] = useState(false)
  const { once = true, margin = '0px 0px -12% 0px', threshold = 0 } = opts
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true)
          if (once) io.disconnect()
        } else if (!once) setInView(false)
      },
      { rootMargin: margin, threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [once, margin, threshold])
  return [ref, inView] as const
}

type RevealProps = {
  as?: ElementType
  children?: ReactNode
  className?: string
  delay?: number
  variant?: 'up' | 'mask'
  style?: CSSProperties
  [k: string]: unknown
}

/** Fades/masks its children in when scrolled into view. */
export function Reveal({ as = 'div', children, className = '', delay = 0, variant = 'up', style, ...rest }: RevealProps) {
  const [ref, inView] = useInView<HTMLElement>()
  return createElement(
    as,
    {
      ref,
      'data-in': inView,
      className: `${variant === 'mask' ? 'reveal-mask' : 'reveal'} ${className}`,
      style: { ...style, '--d': delay } as CSSProperties,
      ...rest,
    },
    children,
  )
}

/** Words rise from individual masks, staggered. */
export function SplitText({
  text,
  className = '',
  delay = 0,
  as = 'span',
  trigger,
}: {
  text: string
  className?: string
  delay?: number
  as?: ElementType
  trigger?: boolean
}) {
  const [ref, inView] = useInView<HTMLElement>()
  const on = trigger ?? inView
  const words = text.split(' ')
  return createElement(
    as,
    { ref, className, 'data-in': on, 'aria-label': text },
    words.map((w, i) => (
      <span key={i} className="split-line" aria-hidden="true">
        <span style={{ '--i': i, '--d': delay } as CSSProperties}>{w}</span>
        {i < words.length - 1 ? '\u00a0' : ''}
      </span>
    )),
  )
}

/** Animated counter, starts when visible. */
export function Counter({ to, duration = 1800, className = '', pad = 0 }: { to: number; duration?: number; className?: string; pad?: number }) {
  const [ref, inView] = useInView<HTMLSpanElement>()
  const [v, setV] = useState(0)
  const reduced = useReducedMotion()
  useEffect(() => {
    if (!inView) return
    if (reduced) return setV(to)
    const start = performance.now()
    let raf = 0
    const step = (t: number) => {
      const k = clamp((t - start) / duration)
      setV(Math.round(to * ease(k)))
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [inView, to, duration, reduced])
  return (
    <span ref={ref} className={`num ${className}`}>
      {String(v).padStart(pad, '0')}
    </span>
  )
}

/** Element drifts toward the pointer while hovered. */
export function Magnetic({ children, strength = 0.35, className = '' }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()
  return (
    <span
      ref={ref}
      className={`inline-block transition-transform duration-500 ease-[var(--ease-sanctuary)] ${className}`}
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== 'mouse') return
        const el = ref.current!
        const r = el.getBoundingClientRect()
        const x = (e.clientX - r.left - r.width / 2) * strength
        const y = (e.clientY - r.top - r.height / 2) * strength
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`
      }}
      onPointerLeave={() => {
        if (ref.current) ref.current.style.transform = ''
      }}
    >
      {children}
    </span>
  )
}
