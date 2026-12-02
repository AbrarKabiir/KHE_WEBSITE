import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { Link, useRoute } from '@/lib/router'
import { SOCIETY } from '@/lib/estate'
import { LogoMark, Wordmark } from './brand'
import { Button, cx } from './ui'
import EstatePlan from './EstatePlan'

export const PRIMARY_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/explore', label: 'Explore' },
  { to: '/community', label: 'Community' },
  { to: '/notices', label: 'Notices' },
  { to: '/memories', label: 'Memories' },
  { to: '/find-a-home', label: 'Find a Home' },
  { to: '/about', label: 'About' },
]

const isActive = (path: string, to: string) => (to === '/' ? path === '/' : path === to || path.startsWith(to + '/') || (to === '/community' && path.startsWith('/events')))

/** Rolling text: the label slides up and a copy slides in from below. */
function Roll({ children }: { children: string }) {
  return (
    <span className="relative inline-flex overflow-hidden">
      <span className="transition-transform duration-500 ease-[var(--ease-sanctuary)] group-hover/nav:-translate-y-full">{children}</span>
      <span aria-hidden className="absolute inset-0 translate-y-full transition-transform duration-500 ease-[var(--ease-sanctuary)] group-hover/nav:translate-y-0">
        {children}
      </span>
    </span>
  )
}

export function PublicNav() {
  const path = useRoute()
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false)
  const last = useRef(0)

  useEffect(() => {
    let raf = 0
    const check = () => {
      raf = 0
      const y = window.scrollY
      setScrolled(y > 40)
      const delta = y - last.current
      if (Math.abs(delta) > 6) setHidden(delta > 0 && y > 480)
      last.current = y
      const zones = document.querySelectorAll<HTMLElement>('[data-nav]')
      let t: 'dark' | 'light' = 'light'
      zones.forEach((z) => {
        const r = z.getBoundingClientRect()
        if (r.top <= 40 && r.bottom > 40) t = (z.dataset.nav as 'dark' | 'light') ?? 'light'
      })
      setTheme(t)
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(check)
    }
    check()
    const t = setTimeout(check, 120)
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      clearTimeout(t)
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
      cancelAnimationFrame(raf)
    }
  }, [path])

  useEffect(() => setOpen(false), [path])
  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : ''
  }, [open])

  const dark = theme === 'dark'
  return (
    <>
      <header
        className={cx(
          'fixed inset-x-0 top-0 z-[60] transition-[transform,background-color,border-color,color] duration-700 ease-[var(--ease-sanctuary)]',
          hidden && !open ? '-translate-y-full' : 'translate-y-0',
          scrolled ? (dark ? 'border-b border-ivory/10 bg-forest-950/70 backdrop-blur-xl' : 'border-b border-forest-900/10 bg-ivory/85 backdrop-blur-xl') : 'border-b border-transparent',
          dark ? 'text-ivory' : 'text-forest-950',
        )}
      >
        <div className={cx('mx-auto flex max-w-[1680px] items-center justify-between gap-6 px-5 transition-[height] duration-500 md:px-10', scrolled ? 'h-16' : 'h-20 md:h-24')}>
          <Link to="/" aria-label="KHE home">
            <Wordmark tone={dark ? 'ivory' : 'forest'} compact={scrolled} />
          </Link>
          <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex xl:gap-9">
            {PRIMARY_LINKS.map((l) => {
              const active = isActive(path, l.to)
              return (
                <Link key={l.to} to={l.to} aria-current={active ? 'page' : undefined} className={cx('group/nav relative py-2 text-[13.5px] tracking-[-0.005em] transition-opacity', active ? 'opacity-100' : 'opacity-70 hover:opacity-100')}>
                  <Roll>{l.label}</Roll>
                  <span className={cx('absolute -bottom-0.5 left-1/2 h-[5px] w-[5px] -translate-x-1/2 rotate-45 bg-gold transition-all duration-500 ease-[var(--ease-sanctuary)]', active ? 'scale-100 opacity-100' : 'scale-0 opacity-0')} />
                </Link>
              )
            })}
          </nav>
          <div className="flex items-center gap-3">
            <Link
              to="/portal/login"
              className={cx(
                'group/btn hidden h-11 items-center gap-2 rounded-[var(--radius-sm)] px-4 text-[13.5px] font-medium transition-colors sm:inline-flex',
                dark ? 'bg-ivory text-forest-950 hover:bg-gold' : 'bg-forest-900 text-ivory hover:bg-forest-700',
              )}
            >
              <span className="size-1.5 rounded-full bg-gold group-hover/btn:bg-forest-950" aria-hidden />
              Resident Portal
            </Link>
            <button
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              className={cx('relative z-[70] inline-flex size-11 items-center justify-center rounded-[var(--radius-sm)] border lg:hidden', open ? 'border-ivory/30 text-ivory' : dark ? 'border-ivory/30' : 'border-forest-900/20')}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </header>
      <MobileMenu open={open} path={path} />
    </>
  )
}

function MobileMenu({ open, path }: { open: boolean; path: string }) {
  const links = [...PRIMARY_LINKS, { to: '/events', label: 'Events' }, { to: '/contact', label: 'Contact & Office' }]
  return (
    <div
      id="mobile-menu"
      className={cx('fixed inset-0 z-[65] flex flex-col overflow-y-auto bg-forest-950 text-ivory transition-[clip-path] duration-[900ms] ease-[var(--ease-cinema)] lg:hidden', open ? '[clip-path:inset(0_0_0_0)]' : 'pointer-events-none [clip-path:inset(0_0_100%_0)]')}
      aria-hidden={!open}
    >
      <div className="pointer-events-none absolute inset-x-0 bottom-0 opacity-[0.18]">
        <EstatePlan theme="blueprint" showLabels={false} showCompass={false} showOuter={false} />
      </div>
      <nav aria-label="Mobile" className="relative flex flex-1 flex-col justify-center px-6 pt-28 pb-10">
        <p className="eyebrow mb-6 text-sage">Menu</p>
        <ul className="flex flex-col">
          {links.map((l, i) => {
            const active = isActive(path, l.to)
            return (
              <li key={l.to} className="overflow-hidden border-b border-ivory/10">
                <Link
                  to={l.to}
                  tabIndex={open ? 0 : -1}
                  className="flex items-baseline gap-4 py-3 transition-[transform,opacity] duration-700 ease-[var(--ease-sanctuary)]"
                  style={{ transform: open ? 'none' : 'translateY(100%)', opacity: open ? 1 : 0, transitionDelay: open ? `${180 + i * 50}ms` : '0ms' }}
                >
                  <span className="num eyebrow w-6 text-sage">{String(i + 1).padStart(2, '0')}</span>
                  <span className={cx('display text-[44px] leading-[1.02]', active && 'italic text-gold')}>{l.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
        <div className="mt-10 flex flex-col gap-3">
          <Button to="/portal/login" variant="gold" size="lg" arrow tabIndex={open ? 0 : -1}>
            Resident Portal
          </Button>
          <p className="text-[13px] text-ivory/60">Society office · {SOCIETY.office}</p>
        </div>
      </nav>
    </div>
  )
}

export function Footer() {
  const cols = [
    { title: 'The Estate', links: [['Explore the Living Map', '/explore'], ['About KHE', '/about'], ['Find a Home', '/find-a-home'], ['Contact & Office', '/contact']] },
    { title: 'Life here', links: [['Community', '/community'], ['Events', '/events'], ['Memories', '/memories'], ['Notice board', '/notices']] },
    { title: 'Residents', links: [['Resident login', '/portal/login'], ['Register your flat', '/portal/register'], ['Society payments', '/portal/bills'], ['Administration', '/admin/login']] },
    { title: 'Information', links: [['Privacy policy', '/privacy'], ['Terms of use', '/terms'], ['Accessibility', '/accessibility'], ['Design system', '/studio']] },
  ]
  return (
    <footer data-nav="dark" className="relative overflow-hidden bg-forest-950 text-ivory">
      <div className="mx-auto max-w-[1680px] px-5 pt-24 md:px-10">
        <div className="grid gap-14 lg:grid-cols-[1.2fr_2fr]">
          <div>
            <LogoMark className="size-14" tone="ivory" />
            <p className="display mt-8 max-w-md text-[40px] leading-[1.02] md:text-[52px]">
              A little heaven in the heart of <em className="text-gold">Dhaka.</em>
            </p>
            <p className="mt-6 max-w-sm text-[14px] leading-relaxed text-ivory/60">
              {SOCIETY.name}
              <br />
              Registration no. {SOCIETY.registration} · {SOCIETY.address}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-10 md:grid-cols-4">
            {cols.map((c) => (
              <div key={c.title}>
                <p className="eyebrow mb-5 text-sage">{c.title}</p>
                <ul className="flex flex-col gap-3">
                  {c.links.map(([label, to]) => (
                    <li key={to}>
                      <Link to={to} className="link-underline text-[14.5px] text-ivory/85 hover:text-ivory">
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
          <span>© {new Date().getFullYear()} Kallyanpur Housing Estate. Established 1984.</span>
          <span className="flex items-center gap-5">
            <a href={`mailto:${SOCIETY.email}`} className="link-underline hover:text-ivory">
              {SOCIETY.email}
            </a>
            <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="inline-flex items-center gap-1 hover:text-ivory">
              Back to top <ArrowUpRight className="size-3.5 -rotate-45" />
            </button>
          </span>
        </div>
      </div>
      <div aria-hidden className="display pointer-events-none -mb-[0.2em] text-center text-[34vw] leading-[0.8] tracking-[-0.04em] text-ivory/[0.045] select-none">
        KHE
      </div>
    </footer>
  )
}

/** Curtain that covers the viewport between public pages. */
export function PageCurtain({ phase, label }: { phase: 'idle' | 'cover' | 'reveal'; label: string }) {
  return (
    <div
      aria-hidden
      className={cx(
        'pointer-events-none fixed inset-0 z-[100] flex items-center justify-center bg-forest-950 text-ivory',
        phase === 'idle' && 'invisible',
      )}
      style={{
        transform: phase === 'cover' ? 'translateY(0)' : phase === 'reveal' ? 'translateY(-100%)' : 'translateY(100%)',
        transition: phase === 'idle' ? 'none' : 'transform 650ms cubic-bezier(.83,0,.17,1)',
      }}
    >
      <div className="flex flex-col items-center gap-4" style={{ opacity: phase === 'cover' ? 1 : 0, transition: 'opacity 300ms' }}>
        <LogoMark className="size-12" tone="ivory" />
        <span className="display text-[44px] italic">{label}</span>
      </div>
    </div>
  )
}

/** First-visit loader: the years count up from 1984 while the mark draws itself. */
export function IntroLoader({ onDone }: { onDone: () => void }) {
  const [year, setYear] = useState(1984)
  const [leaving, setLeaving] = useState(false)
  const end = new Date().getFullYear()
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dur = reduced ? 300 : 2100
    const start = performance.now()
    let raf = 0
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / dur)
      setYear(Math.round(1984 + (end - 1984) * (1 - Math.pow(1 - k, 3))))
      if (k < 1) raf = requestAnimationFrame(step)
      else {
        setLeaving(true)
        setTimeout(onDone, reduced ? 100 : 1100)
      }
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [end, onDone])
  return (
    <div
      role="status"
      aria-label="Loading KHE"
      className="fixed inset-0 z-[120] flex flex-col justify-between bg-forest-950 p-6 text-ivory md:p-10"
      style={{ clipPath: leaving ? 'inset(0 0 100% 0)' : 'inset(0 0 0 0)', transition: 'clip-path 1100ms cubic-bezier(.83,0,.17,1)' }}
    >
      <div className="flex justify-between">
        <span className="eyebrow text-sage">Kallyanpur Housing Estate</span>
        <span className="eyebrow text-sage">Dhaka · Bangladesh</span>
      </div>
      <div className="flex flex-col items-center gap-6">
        <LogoMark className="size-20" tone="ivory" animate />
        <p className="display text-[26px] italic text-ivory/80">A living sanctuary since</p>
      </div>
      <div className="flex items-end justify-between">
        <span className="num display text-[22vw] leading-[0.8] tracking-[-0.04em] md:text-[16vw]">{year}</span>
        <span className="eyebrow mb-3 text-sage">Est. 1984</span>
      </div>
    </div>
  )
}

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <>
      <PublicNav />
      <main id="main">{children}</main>
      <Footer />
    </>
  )
}
