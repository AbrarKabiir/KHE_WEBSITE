import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowRight, ArrowUpRight, Bell, CalendarDays, Home as HomeIcon, KeyRound, Receipt, Wrench } from 'lucide-react'
import LivingMap from '@/components/LivingMap'
import { Button, cx } from '@/components/ui'
import { LogoMark } from '@/components/brand'
import { ARCHIVE, EVENTS, IMG, MEMORIES, NOTICES, bdt, fmtDate, BILL_TOTAL } from '@/lib/content'
import { VACANCIES, flatCode, pad2 } from '@/lib/estate'
import { Counter, Magnetic, Reveal, SplitText, ease, easeInOut, range, useInView, useMouseParallax, useReducedMotion, useScrollProgress } from '@/lib/motion'
import { Link } from '@/lib/router'

const CHAPTERS = ['The Arrival', 'Beyond the Noise', 'A World of Its Own', 'Where Childhood Grows', 'One Community', 'Rooted in Time', 'Moments That Stay', 'A Community Connected', 'Home']

/* ------------------------------------------------------------------ */
/* Chapter rail — context-aware chapter navigation (desktop)           */
/* ------------------------------------------------------------------ */
function ChapterRail() {
  const [active, setActive] = useState(0)
  useEffect(() => {
    let raf = 0
    const check = () => {
      raf = 0
      const mid = window.innerHeight / 2
      document.querySelectorAll<HTMLElement>('[data-chapter]').forEach((el) => {
        const r = el.getBoundingClientRect()
        if (r.top <= mid && r.bottom >= mid) setActive(Number(el.dataset.chapter) - 1)
      })
    }
    const on = () => (raf ||= requestAnimationFrame(check))
    window.addEventListener('scroll', on, { passive: true })
    check()
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <nav aria-label="Chapters" className="fixed top-1/2 right-2 z-40 hidden -translate-y-1/2 text-ivory mix-blend-difference xl:block">
      <ol className="flex flex-col items-end gap-2">
        {CHAPTERS.map((c, i) => (
          <li key={c}>
            <a
              href="#/"
              onClick={(e) => {
                e.preventDefault()
                document.getElementById(`ch-${pad2(i + 1)}`)?.scrollIntoView({ behavior: 'smooth' })
              }}
              className="group flex items-center gap-3 py-0.5"
              aria-label={`Chapter ${pad2(i + 1)}: ${c}`}
              aria-current={active === i ? 'step' : undefined}
            >
              <span className="eyebrow !text-[10px] whitespace-nowrap opacity-0 transition-opacity duration-300 group-hover:opacity-80 group-focus-visible:opacity-80">
                {pad2(i + 1)} {c}
              </span>
              <span className={cx('h-px bg-current transition-all duration-500', active === i ? 'w-7' : 'w-2.5 opacity-50 group-hover:w-5')} />
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

/* ------------------------------------------------------------------ */
/* 01 — The Arrival                                                    */
/* ------------------------------------------------------------------ */
function Arrival({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  useMouseParallax(ref, !reduced)
  useScrollProgress(ref, undefined, 'exit')
  const layer: CSSProperties = { transform: 'translate3d(calc(var(--mx) * -14px), calc(var(--my) * -8px + var(--p) * 24vh), 0)' }
  const push = ready ? { animation: 'hero-push 3.2s var(--ease-sanctuary) both' } : { transform: 'scale(1.18)' }
  const img = <img src={IMG.hero} alt="" className="h-full w-full object-cover object-[50%_45%]" style={{ filter: 'saturate(.74) contrast(1.06) brightness(.86) sepia(.08)' }} />
  return (
    <section ref={ref} id="ch-01" data-chapter="01" data-nav="dark" aria-label="Chapter 01 — The Arrival" className="relative h-[100svh] min-h-[620px] overflow-hidden bg-forest-950 text-ivory" style={{ '--mx': 0, '--my': 0, '--p': 0 } as CSSProperties}>
      <div className="absolute inset-0" style={push}>
        <div className="absolute -inset-[4%]" style={layer} role="img" aria-label="Tall grass in the foreground of the central field, with KHE residential buildings behind under a monsoon sky">
          {img}
        </div>
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-forest-950/80 via-forest-950/20 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-forest-950/45 via-transparent to-transparent" />
      <div className="pointer-events-none absolute -top-[30%] -right-[15%] size-[85vw] rounded-full bg-[radial-gradient(circle,rgba(240,214,150,.55),transparent_62%)] mix-blend-soft-light" style={{ transform: 'translate3d(calc(var(--mx) * 40px), calc(var(--my) * 24px), 0)' }} />

      {/* The letters stand in the field: between the photograph and its foreground grass */}
      <div className="absolute inset-x-0 bottom-[3vh] flex justify-center md:bottom-[1vh]" style={{ transform: 'translate3d(calc(var(--mx) * -30px), calc(var(--p) * -14vh), 0)', opacity: 'calc(1 - var(--p) * 1.6)' }}>
        <h1 className="display flex text-[44vw] leading-[0.8] tracking-[-0.045em] text-ivory drop-shadow-[0_20px_60px_rgba(10,28,20,.35)] md:text-[34vw]">
          <span className="sr-only">KHE — Kallyanpur Housing Estate</span>
          {['K', 'H', 'E'].map((l, i) => (
            <span key={l} aria-hidden className="-mt-[0.16em] inline-block overflow-hidden pt-[0.16em] pb-[0.02em]">
              <span className="inline-block" style={ready ? { animation: `rise-in 1.7s var(--ease-out-expo) ${250 + i * 120}ms both` } : { transform: 'translateY(105%)' }}>
                {l}
              </span>
            </span>
          ))}
        </h1>
      </div>
      <div className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent_68%,black_90%)]">
        <div className="absolute inset-0" style={push}>
          <div className="absolute -inset-[4%]" style={layer}>
            {img}
          </div>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-[22vh] bg-gradient-to-t from-forest-950/60 to-transparent" />
      <div className="grain" />

      <div className="relative mx-auto flex h-full max-w-[1680px] flex-col px-5 pt-28 md:px-10 md:pt-36">
        <div className="flex items-start justify-between gap-6">
          <div className="max-w-[680px]">
            <p className="eyebrow text-ivory/75" style={ready ? { animation: 'fade-in 1.2s 900ms both' } : { opacity: 0 }}>
              Kallyanpur Housing Estate — Dhaka, Bangladesh
            </p>
            <SplitText as="p" trigger={ready} delay={700} text="A little heaven in the heart of Dhaka." className="display mt-5 block text-[42px] leading-[0.98] md:text-[68px] lg:text-[78px]" />
          </div>
          <div className="hidden flex-col items-end text-right md:flex" style={ready ? { animation: 'fade-in 1.4s 1300ms both' } : { opacity: 0 }}>
            <span className="eyebrow text-ivory/70">Established</span>
            <span className="display num text-[64px] leading-none">1984</span>
            <span className="mt-3 h-12 w-px bg-ivory/40" />
          </div>
        </div>
        <div className="mt-auto flex items-end justify-between pb-6 md:pb-8" style={ready ? { animation: 'fade-in 1.4s 1700ms both' } : { opacity: 0 }}>
          <p className="eyebrow max-w-[16rem] text-ivory/70 md:hidden">Established 1984</p>
          <p className="eyebrow hidden text-ivory/60 md:block">Chapter 01 · The Arrival</p>
          <a href="#/" onClick={(e) => { e.preventDefault(); document.getElementById('ch-02')?.scrollIntoView({ behavior: 'smooth' }) }} className="group flex items-center gap-3 text-ivory/85">
            <span className="eyebrow">Scroll to enter</span>
            <span className="relative h-10 w-px overflow-hidden bg-ivory/25">
              <span className="absolute inset-x-0 top-0 h-1/2 bg-gold [animation:rise-in_1.8s_var(--ease-cinema)_infinite_reverse]" />
            </span>
          </a>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* 02 — Beyond the Noise                                               */
/* ------------------------------------------------------------------ */
const NOISE = [
  ['Horns', '12%', '22%'],
  ['Engines', '70%', '18%'],
  ['Crowds', '18%', '68%'],
  ['Deadlines', '76%', '72%'],
  ['Dust', '46%', '84%'],
  ['Traffic', '84%', '44%'],
  ['Signboards', '6%', '44%'],
]
function BeyondNoise() {
  const ref = useRef<HTMLElement>(null)
  const portal = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  useScrollProgress(ref, (raw) => {
    const p = reduced ? (raw < 0.45 ? 0.1 : 1) : raw
    const s = ref.current!.style
    const open = easeInOut(range(p, 0.24, 0.76))
    const vw = window.innerWidth
    const vh = window.innerHeight
    const w0 = Math.min(vw * 0.34, 300)
    const h0 = Math.min(vh * 0.46, 400)
    const w = w0 + (vw - w0) * open
    const h = h0 + (vh - h0) * open
    const ix = (vw - w) / 2
    const iy = (vh - h) / 2 + 20 * (1 - open)
    const r = (w / 2) * (1 - open)
    if (portal.current) portal.current.style.clipPath = `inset(${iy}px ${ix}px ${Math.max(0, (vh - h) / 2 - 20 * (1 - open))}px ${ix}px round ${r}px ${r}px 2px 2px)`
    s.setProperty('--open', open.toFixed(4))
    s.setProperty('--portal', range(p, 0.06, 0.16).toFixed(3))
    s.setProperty('--noise', (range(p, 0.0, 0.14) * (1 - range(p, 0.3, 0.5))).toFixed(3))
    s.setProperty('--h1', (1 - range(p, 0.3, 0.5)).toFixed(3))
    s.setProperty('--h2', range(p, 0.6, 0.78).toFixed(3))
    s.setProperty('--calm', range(p, 0.78, 0.92).toFixed(3))
    s.setProperty('--zoom', (1.05 + p * 0.3).toFixed(3))
  })
  return (
    <section ref={ref} id="ch-02" data-chapter="02" data-nav="dark" aria-label="Chapter 02 — Beyond the Noise" className="relative h-[300vh] bg-charcoal text-ivory" style={{ '--open': 0, '--portal': 0, '--noise': 0, '--h1': 1, '--h2': 0, '--calm': 0, '--zoom': 1.05 } as CSSProperties}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="absolute inset-0">
          <img src={IMG.dhaka} alt="Conceptual image: a congested Dhaka street with rickshaws, buses and tangled overhead wires" className="h-full w-full object-cover" style={{ transform: 'scale(var(--zoom))', filter: 'grayscale(.55) contrast(1.12) brightness(calc(.62 - var(--open) * .3)) blur(calc(var(--open) * 6px))' }} />
          <div className="absolute inset-0 bg-charcoal/30" />
          <span className="absolute bottom-6 left-5 rounded-[2px] border border-dashed border-ivory/40 px-2 py-1 font-mono text-[10px] tracking-[0.14em] text-ivory/70 uppercase md:left-10" style={{ opacity: 'calc(1 - var(--open))' }}>
            Conceptual image · Not KHE
          </span>
        </div>
        {NOISE.map(([w, x, y], i) => (
          <span key={w} aria-hidden className="display absolute text-[22px] text-ivory/70 italic md:text-[30px]" style={{ left: x, top: y, opacity: `calc(var(--noise) * ${0.5 + (i % 3) * 0.25})`, transform: `translateY(calc((1 - var(--noise)) * ${20 + i * 6}px))` }}>
            {w}
          </span>
        ))}
        <div className="absolute inset-0 flex items-center justify-center px-5" style={{ opacity: 'var(--h1)', transform: 'scale(calc(1.4 - var(--h1) * .4))', filter: 'blur(calc((1 - var(--h1)) * 8px))' }}>
          <h2 className="display text-center text-[15vw] leading-[0.9] md:text-[10vw]">
            Beyond the noise,
          </h2>
        </div>

        {/* The portal — shaped like an arched gateway — opens onto KHE */}
        <div ref={portal} className="absolute inset-0 will-change-[clip-path]" style={{ opacity: 'var(--portal)', clipPath: 'inset(30% 40% 30% 40% round 200px 200px 2px 2px)' }}>
          <img src={IMG.fieldBlue} alt="The open central field of KHE under a bright sky, buildings among the trees" className="absolute inset-0 h-full w-full object-cover" style={{ transform: 'scale(calc(1.45 - var(--open) * .45))' }} />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950/80 via-forest-950/10 to-forest-950/40" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_50%,rgba(10,28,20,.5),transparent_70%)]" style={{ opacity: 'var(--h2)' }} />
        </div>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
          <h2 className="display text-[14vw] leading-[0.9] italic drop-shadow-[0_6px_40px_rgba(10,28,20,.55)] md:text-[9.5vw]" style={{ opacity: 'var(--h2)', transform: 'translateY(calc((1 - var(--h2)) * 60px))' }}>
            a quieter world awaits.
          </h2>
          <p className="eyebrow mt-10 text-ivory/80" style={{ opacity: 'var(--calm)' }}>
            Birdsong · Leaves · Footsteps · Children at play · The evening adhan
          </p>
        </div>
        <p className="eyebrow absolute top-28 left-5 text-ivory/60 md:left-10">Chapter 02 · Beyond the Noise</p>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* 04 — Where Childhood Grows                                          */
/* ------------------------------------------------------------------ */
function Par({ speed, className, children, style }: { speed: number; className?: string; children: React.ReactNode; style?: CSSProperties }) {
  return (
    <div className={className} style={{ ...style, transform: `translate3d(0, calc((var(--p) - .5) * ${speed}px), 0)` }}>
      {children}
    </div>
  )
}
function Photo({ src, alt, className, caption, n }: { src: string; alt: string; className?: string; caption?: string; n?: string }) {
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
  )
}

function Childhood() {
  const ref = useRef<HTMLElement>(null)
  useScrollProgress(ref, undefined, 'pass')
  const words = ['Football until dusk', 'Sack races', 'First bicycles', 'Monsoon puddles', 'Badminton under floodlights', 'Musical chairs', 'Painting the alpona', 'Hide and seek between buildings']
  return (
    <section ref={ref} id="ch-04" data-chapter="04" data-nav="light" aria-label="Chapter 04 — Where Childhood Grows" className="relative overflow-hidden bg-ivory py-28 md:py-40" style={{ '--p': 0.5 } as CSSProperties}>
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
              Generations of children have learned to ride, to run, to lose and to win on the same patch of grass. Ask anyone who grew up here and they will tell you about a monsoon afternoon, a final that went to penalties, a friend from the next building.
            </Reveal>
          </div>
        </div>

        <div className="relative mt-20 grid grid-cols-12 gap-4 md:mt-28 md:gap-6">
          <Par speed={-90} className="col-span-7 md:col-span-5">
            <Photo src={IMG.raincoat} alt="A child in a yellow raincoat holding an umbrella on a wet estate road" className="aspect-[4/5]" caption="A monsoon afternoon on the estate road." n="04.1" />
          </Par>
          <Par speed={60} className="col-span-5 mt-24 md:col-span-3 md:mt-40">
            <Photo src={IMG.race} alt="Children sprinting across the field during a race" className="aspect-[3/4]" caption="The sprint." n="04.2" />
          </Par>
          <Par speed={-160} className="col-span-12 md:col-span-4 md:-mt-10">
            <Photo src={IMG.rainBike} alt="A boy cycling through rain on the estate road" className="aspect-[4/5]" caption="First puddles, first bicycles." n="04.3" />
          </Par>
          <div className="col-span-12 flex items-end md:col-span-4 md:row-start-2 md:pb-10">
            <Reveal as="blockquote" className="display text-[36px] leading-[1.05] text-forest-950 md:text-[44px]">
              “Every corner here remembers a <em className="text-botanical">childhood</em>.”
            </Reveal>
          </div>
          <Par speed={40} className="col-span-12 md:col-span-6 md:col-start-6 md:row-start-2 md:mt-16">
            <Photo src={IMG.girlsGame} alt="Girls in festive dress looking up during a traditional biscuit game" className="aspect-[16/10]" caption="The biscuit race, a festival favourite." n="04.4" />
          </Par>
        </div>
      </div>
      <div className="mt-24 overflow-hidden border-y border-forest-900/10 py-6" aria-hidden>
        <div className="flex w-max [animation:marquee_48s_linear_infinite]">
          {[...words, ...words].map((w, i) => (
            <span key={i} className="display flex items-center gap-10 px-5 text-[40px] whitespace-nowrap text-forest-900/80 italic md:text-[56px]">
              {w} <LogoMark className="size-7 opacity-60" leaf />
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* 05 — Twelve Buildings. One Community.                               */
/* ------------------------------------------------------------------ */
function MiniElevation({ n }: { n: number }) {
  return (
    <svg viewBox="0 0 84 44" className="w-full" fill="none" aria-hidden>
      <path d="M2 42V2h80v40" stroke="currentColor" strokeWidth="1" pathLength={1} className="draw-on" style={{ '--d': n * 70 } as CSSProperties} />
      {[10, 18, 26, 34].map((y) => (
        <path key={y} d={`M2 ${y}h80`} stroke="currentColor" strokeOpacity=".35" strokeWidth=".8" pathLength={1} className="draw-on" style={{ '--d': n * 70 + 200 } as CSSProperties} />
      ))}
      <path d="M21 2v40M63 2v40" stroke="#c5a46d" strokeWidth="1" pathLength={1} className="draw-on" style={{ '--d': n * 70 + 400 } as CSSProperties} />
      <path d="M0 42h84" stroke="currentColor" strokeWidth="1" />
    </svg>
  )
}

function OneCommunity() {
  const [ref, inView] = useInView<HTMLDivElement>()
  const [hover, setHover] = useState<number | null>(null)
  const moments = [
    { src: IMG.eid, alt: 'Residents at Eid prayer beneath a colourful shamiana', t: 'Eid Jamaat', s: 'Prayer, then greetings that take the whole morning.' },
    { src: IMG.dance, alt: 'A dancer performing on a stage decorated for Borsho Boron', t: 'Borsho Boron', s: 'The New Year arrives on the estate’s own stage.' },
    { src: IMG.footballCup, alt: 'Football teams lined up behind a trophy on the field', t: 'The cup', s: 'Finals watched by every balcony.' },
    { src: IMG.flood, alt: 'Residents wading through floodwater carrying relief', t: 'When the water rose', s: 'Neighbours waded in with relief for families in need.' },
  ]
  return (
    <section id="ch-05" data-chapter="05" data-nav="dark" aria-label="Chapter 05 — Twelve Buildings. One Community." className="relative overflow-hidden bg-forest-900 py-28 text-ivory md:py-40">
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
            <span className="eyebrow text-ivory/60">× 20 flats = <Counter to={240} className="text-gold" /></span>
          </div>
        </div>

        <div ref={ref} data-in={inView} className="mt-16 grid grid-cols-4 gap-x-3 gap-y-6 sm:grid-cols-6 md:mt-24 lg:grid-cols-12">
          {Array.from({ length: 12 }, (_, i) => (
            <Link key={i} to={`/explore?b=${i + 1}`} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} className={cx('group flex flex-col gap-2 text-ivory/80 transition-all duration-500 hover:-translate-y-1.5 hover:text-ivory', hover !== null && hover !== i && 'opacity-40')}>
              <MiniElevation n={i} />
              <span className="num eyebrow !text-[10px]">B-{pad2(i + 1)}{i === 5 && <span className="text-gold"> · Office</span>}</span>
            </Link>
          ))}
        </div>

        <div className="mt-24 grid gap-6 md:mt-32 md:grid-cols-12">
          <div className="md:col-span-7">
            <Photo src={IMG.reflection} alt="KHE buildings at blue hour, mirrored in a sheet of rainwater" className="aspect-[4/3] [&_figcaption]:text-ivory/60" caption="Blue hour, after rain. Photograph © Sohan Islam." n="05.1" />
          </div>
          <div className="flex flex-col justify-between gap-10 md:col-span-4 md:col-start-9">
            <Reveal as="p" className="text-[17px] leading-[1.7] text-ivory/75">
              Two hundred and forty front doors, two gates, one field. Life here is lived in the spaces between buildings — the stairwell greetings, the tea stall talk, the evening walk past every balcony.
            </Reveal>
            <Photo src={IMG.groupRoad} alt="A large group of residents of all ages posing together on the estate road" className="aspect-[4/3] [&_figcaption]:text-ivory/60" caption="Neighbours, on the estate road." n="05.2" />
          </div>
        </div>

        <div className="mt-20 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
          {moments.map((m, i) => (
            <Reveal key={m.t} delay={i * 90} className={cx(i % 2 === 1 && 'lg:mt-16')}>
              <div className="group overflow-hidden">
                <img src={m.src} alt={m.alt} loading="lazy" className="aspect-[4/5] w-full object-cover transition-transform duration-[1.6s] ease-[var(--ease-sanctuary)] group-hover:scale-105" />
              </div>
              <p className="display mt-4 text-[28px]">{m.t}</p>
              <p className="mt-1 text-[14px] leading-relaxed text-ivory/60">{m.s}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* 06 — Rooted in Time                                                 */
/* ------------------------------------------------------------------ */
function TimelineEntry({ e, i, onActive }: { e: (typeof ARCHIVE)[number]; i: number; onActive: (i: number) => void }) {
  const [ref, inView] = useInView<HTMLDivElement>({ once: false, margin: '-45% 0px -45% 0px' })
  useEffect(() => {
    if (inView) onActive(i)
  }, [inView, i, onActive])
  return (
    <div ref={ref} className="grid gap-6 border-t border-forest-900/15 py-12 md:grid-cols-[1fr_1.1fr] md:gap-10">
      <div className="group overflow-hidden bg-forest-900/10">
        <img src={e.img} alt={e.title} loading="lazy" className={cx('aspect-[4/3] w-full object-cover transition-all duration-[1.2s]', inView ? 'grayscale-0 sepia-0' : 'grayscale sepia-[.35]')} />
      </div>
      <div className="flex flex-col">
        <p className="eyebrow text-gold-ink">{e.kind}</p>
        <p className="num mt-3 font-mono text-[13px] tracking-[0.1em] text-stone">{e.year}</p>
        <h3 className="display mt-3 text-[34px] leading-[1.02] text-forest-950 md:text-[40px]">{e.title}</h3>
        <p className="mt-3 text-[15.5px] leading-relaxed text-ink/75">{e.text}</p>
      </div>
    </div>
  )
}

function RootedInTime() {
  const [active, setActive] = useState(0)
  const e = ARCHIVE[active]
  return (
    <section id="ch-06" data-chapter="06" data-nav="light" aria-label="Chapter 06 — Rooted in Time" className="paper-texture relative py-28 md:py-40">
      <div className="mx-auto grid max-w-[1560px] gap-10 px-5 md:grid-cols-12 md:px-10">
        <div className="md:col-span-5">
          <div className="md:sticky md:top-28">
            <p className="eyebrow text-gold-ink">Chapter 06 · Rooted in Time</p>
            <p aria-hidden className="display num mt-6 text-[26vw] leading-[0.78] tracking-[-0.05em] text-forest-950 transition-all md:text-[11vw]">
              <span key={e.year} className="inline-block [animation:fade-in_700ms]">{e.year.match(/\d{4}$/)?.[0]}</span>
            </p>
            <p className="mt-6 max-w-sm text-[15.5px] leading-relaxed text-ink/75">
              Kallyanpur Housing Estate has been home since 1984. These moments are dated from the community’s own photographs and posters — nothing has been added.
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              {ARCHIVE.map((a, i) => (
                <span key={a.year} className={cx('num h-1.5 rounded-full transition-all duration-500', i === active ? 'w-10 bg-forest-900' : 'w-3 bg-forest-900/20')} />
              ))}
            </div>
          </div>
        </div>
        <div className="md:col-span-7">
          {ARCHIVE.map((a, i) => (
            <TimelineEntry key={a.year} e={a} i={i} onActive={setActive} />
          ))}
          <div className="border-t border-dashed border-forest-900/30 py-12">
            <p className="eyebrow text-stone">The archive is open</p>
            <p className="display mt-3 text-[34px] leading-[1.05] text-forest-950">1984 – 2014: help us fill the years.</p>
            <p className="mt-3 max-w-lg text-[15.5px] leading-relaxed text-ink/75">Residents are invited to share photographs, programmes and stories with the society office at Building 06, Flat 01. Each contribution is verified before it joins the timeline.</p>
            <Button to="/contact" variant="outline" className="mt-6" arrow>
              Contribute to the archive
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* 07 — Moments That Stay                                              */
/* ------------------------------------------------------------------ */
function Moments() {
  const ref = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const picks = [MEMORIES[0], MEMORIES[17], MEMORIES[12], MEMORIES[7], MEMORIES[3], MEMORIES[14], MEMORIES[18], MEMORIES[23], MEMORIES[9]]
  useScrollProgress(ref, (p) => {
    const t = track.current
    if (!t) return
    const max = t.scrollWidth - window.innerWidth
    t.style.transform = `translate3d(${-max * ease(p) * 1}px,0,0)`
    ref.current!.style.setProperty('--hp', p.toFixed(4))
  })
  return (
    <section ref={ref} id="ch-07" data-chapter="07" data-nav="dark" aria-label="Chapter 07 — Moments That Stay" className="relative h-[340vh] bg-charcoal text-ivory" style={{ '--hp': 0 } as CSSProperties}>
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
        <div className="absolute top-24 left-5 md:top-32 md:left-10">
          <p className="eyebrow text-gold">Chapter 07</p>
          <h2 className="display mt-3 text-[13vw] leading-[0.88] md:text-[6.4vw]">
            Moments <em>that stay.</em>
          </h2>
        </div>
        <div ref={track} className="mt-[22vh] flex w-max items-center gap-6 pr-[10vw] pl-[40vw] will-change-transform md:mt-[18vh] md:gap-10">
          {picks.map((m, i) => (
            <figure key={m.src + i} className={cx('relative shrink-0', ['h-[44vh] w-[34vh]', 'h-[38vh] w-[56vh]', 'h-[52vh] w-[40vh]', 'h-[34vh] w-[50vh]', 'h-[46vh] w-[62vh]', 'h-[40vh] w-[64vh]', 'h-[48vh] w-[36vh]', 'h-[42vh] w-[32vh]', 'h-[36vh] w-[54vh]'][i], i % 2 ? 'translate-y-[6vh]' : '-translate-y-[4vh]')}>
              <div className="h-full w-full overflow-hidden">
                <img src={m.src} alt={m.title} loading="lazy" className="h-full w-full object-cover" style={{ transform: `translateX(calc((var(--hp) - ${i / picks.length}) * -60px)) scale(1.15)` }} />
              </div>
              <figcaption className="mt-3 flex items-baseline gap-3">
                <span className="num eyebrow !text-[10px] text-gold">{pad2(i + 1)}</span>
                <span className="display text-[22px]">{m.title}</span>
              </figcaption>
            </figure>
          ))}
          <Link to="/memories" className="group flex h-[44vh] w-[40vh] shrink-0 flex-col justify-between border border-ivory/20 p-8 transition-colors hover:border-gold hover:bg-ivory/5">
            <span className="eyebrow text-sage">The Memories exhibition</span>
            <span className="display text-[48px] leading-[0.95]">
              Enter the <em>gallery</em>
            </span>
            <ArrowUpRight className="size-8 transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1" />
          </Link>
        </div>
        <div className="absolute right-5 bottom-8 left-5 h-px bg-ivory/15 md:right-10 md:left-10">
          <div className="h-px origin-left bg-gold" style={{ transform: 'scaleX(var(--hp))' }} />
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* 08 — A Community Connected                                          */
/* ------------------------------------------------------------------ */
const SERVICES = [
  { key: 'notices', icon: Bell, title: 'Notices', text: 'Every announcement from the society office, searchable and never lost on a stairwell wall.', to: '/notices' },
  { key: 'vacancy', icon: KeyRound, title: 'Rental vacancies', text: 'Approved flats available to rent, shown on the estate map. No private details, ever.', to: '/find-a-home' },
  { key: 'portal', icon: HomeIcon, title: 'Resident portal', text: 'One verified account per flat — your bills, requests and passes in one calm place.', to: '/portal/login' },
  { key: 'payments', icon: Receipt, title: 'Society payments', text: 'Monthly dues itemised exactly as on the office receipt, with downloadable records.', to: '/portal/bills' },
  { key: 'events', icon: CalendarDays, title: 'Community events', text: 'From Pohela Boishakh mornings to winter tournaments under the floodlights.', to: '/events' },
  { key: 'maintenance', icon: Wrench, title: 'Maintenance services', text: 'Report a leak or a broken light, then follow it until it is fixed.', to: '/portal/maintenance' },
]

function PhoneScreen({ k }: { k: string }) {
  if (k === 'notices')
    return (
      <div className="flex flex-col gap-2.5">
        <p className="display text-[26px] leading-none">Notices</p>
        {NOTICES.slice(0, 4).map((n) => (
          <div key={n.id} className="rounded-[6px] border border-forest-900/10 bg-white p-3">
            <span className={cx('eyebrow !text-[8.5px]', n.priority === 'Urgent' ? 'text-brick-ink' : 'text-gold-ink')}>{n.priority} · {n.category}</span>
            <p className="mt-1 text-[12.5px] leading-snug font-medium">{n.title}</p>
          </div>
        ))}
      </div>
    )
  if (k === 'vacancy')
    return (
      <div className="flex flex-col gap-2.5">
        <p className="display text-[26px] leading-none">Find a home</p>
        {VACANCIES.slice(0, 3).map((v) => (
          <div key={v.id} className="flex items-center justify-between rounded-[6px] border border-forest-900/10 bg-white p-3">
            <div>
              <p className="num text-[13px] font-medium">{flatCode(v.building, v.flat)}</p>
              <p className="text-[11px] text-stone">{v.availableFrom}</p>
            </div>
            <span className="num text-[12.5px]">{bdt(v.rent)}</span>
          </div>
        ))}
        <p className="text-[10px] text-stone">Sample listings</p>
      </div>
    )
  if (k === 'payments' || k === 'portal')
    return (
      <div className="flex flex-col gap-3">
        <p className="text-[12px] text-stone">{k === 'portal' ? 'Good evening' : 'This month'}</p>
        <div className="rounded-[8px] bg-forest-900 p-4 text-ivory">
          <p className="eyebrow !text-[8.5px] text-sage">Amount due</p>
          <p className="num mt-1 text-[28px] font-medium tracking-tight">{bdt(BILL_TOTAL)}</p>
          <div className="mt-3 h-8 rounded-[4px] bg-gold text-center text-[12px] leading-8 font-medium text-forest-950">Review & pay</div>
        </div>
        {['General fund', 'Water', 'Development fund'].map((h, i) => (
          <div key={h} className="flex justify-between border-b border-forest-900/10 pb-2 text-[12px]">
            <span>{h}</span>
            <span className="num">{bdt([1250, 1600, 250][i])}</span>
          </div>
        ))}
      </div>
    )
  if (k === 'events')
    return (
      <div className="flex flex-col gap-2.5">
        <p className="display text-[26px] leading-none">Events</p>
        {EVENTS.slice(0, 3).map((e) => (
          <div key={e.id} className="flex gap-3 rounded-[6px] border border-forest-900/10 bg-white p-2.5">
            <img src={e.img} alt="" className="size-12 rounded-[4px] object-cover" />
            <div>
              <p className="text-[12.5px] leading-snug font-medium">{e.title}</p>
              <p className="text-[11px] text-stone">{e.date ? fmtDate(e.date, { day: 'numeric', month: 'short' }) : 'TBA'}</p>
            </div>
          </div>
        ))}
      </div>
    )
  return (
    <div className="flex flex-col gap-3">
      <p className="display text-[26px] leading-none">Request #MR-118</p>
      {['Submitted', 'Assigned to electrician', 'In progress', 'Resolved'].map((s, i) => (
        <div key={s} className="flex items-center gap-3 text-[12.5px]">
          <span className={cx('size-3 rounded-full border-2', i < 3 ? 'border-botanical bg-botanical' : 'border-forest-900/25')} />
          <span className={i < 3 ? '' : 'text-stone'}>{s}</span>
        </div>
      ))}
      <div className="rounded-[6px] bg-mist p-3 text-[12px]">Stairwell light, Building 04 — left stair.</div>
    </div>
  )
}

function Connected() {
  const [active, setActive] = useState('notices')
  return (
    <section id="ch-08" data-chapter="08" data-nav="light" aria-label="Chapter 08 — A Community Connected" className="relative bg-ivory py-28 md:py-40">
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
          <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-ink/75">The same care, now with fewer queues. Practical services for residents and visitors — designed to be effortless for every generation.</p>
          <ul className="mt-14 border-t border-forest-900/12">
            {SERVICES.map((s, i) => {
              const Icon = s.icon
              const on = active === s.key
              return (
                <li key={s.key} className="border-b border-forest-900/12">
                  <Link to={s.to} onMouseEnter={() => setActive(s.key)} onFocus={() => setActive(s.key)} className="group grid grid-cols-[40px_1fr_auto] items-center gap-4 py-6 md:grid-cols-[60px_240px_1fr_auto]">
                    <span className="num eyebrow text-stone">{pad2(i + 1)}</span>
                    <span className={cx('display text-[30px] leading-none transition-colors md:text-[36px]', on ? 'text-forest-950 italic' : 'text-forest-900/70')}>{s.title}</span>
                    <span className="col-span-3 col-start-2 row-start-2 text-[14.5px] leading-relaxed text-stone md:col-span-1 md:col-start-auto md:row-start-auto">{s.text}</span>
                    <span className={cx('flex size-11 items-center justify-center rounded-full border transition-all duration-500', on ? 'border-forest-900 bg-forest-900 text-ivory' : 'border-forest-900/20 text-forest-900')}>
                      <Icon className="size-4" />
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
        <div className="hidden lg:col-span-4 lg:col-start-9 lg:block">
          <div className="sticky top-28">
            <div className="relative mx-auto w-[320px] rounded-[44px] border border-forest-900/15 bg-forest-950 p-3 shadow-[var(--shadow-e3)]">
              <div className="h-[600px] overflow-hidden rounded-[34px] bg-ivory">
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
            <p className="mt-5 text-center text-[12px] text-stone">Resident portal preview · sample data</p>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* 09 — Home                                                           */
/* ------------------------------------------------------------------ */
function Closing() {
  const ref = useRef<HTMLElement>(null)
  useScrollProgress(ref, undefined, 'pass')
  return (
    <section ref={ref} id="ch-09" data-chapter="09" data-nav="dark" aria-label="Chapter 09 — Home" className="relative flex min-h-[110svh] items-center overflow-hidden bg-forest-950 text-ivory" style={{ '--p': 0 } as CSSProperties}>
      <img src={IMG.festiveNight} alt="String lights glowing in a tree beside KHE buildings at night" className="absolute inset-0 h-full w-full object-cover" style={{ transform: 'scale(calc(1.25 - var(--p) * .2))', filter: 'saturate(.95) brightness(.7)' }} />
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
            <Button to="/explore" variant="light" size="lg" arrow>
              Explore KHE
            </Button>
          </Magnetic>
          <Magnetic>
            <Button to="/portal/login" variant="outline-light" size="lg">
              Resident Portal
            </Button>
          </Magnetic>
        </Reveal>
      </div>
    </section>
  )
}

export default function Home({ ready }: { ready: boolean }) {
  return (
    <>
      <ChapterRail />
      <Arrival ready={ready} />
      <BeyondNoise />
      <LivingMap />
      <Childhood />
      <OneCommunity />
      <RootedInTime />
      <Moments />
      <Connected />
      <Closing />
    </>
  )
}
