import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import { useRoute, match } from '@/lib/router'
import { IntroLoader, PageCurtain, PublicNav, PublicShell } from '@/components/layout'
import { Spinner } from '@/components/ui'
import Home from '@/pages/Home'
import { NotFound, Maintenance } from '@/pages/System'

const Explore = lazy(() => import('@/pages/Explore'))
const PublicPages = lazy(() => import('@/pages/Public'))
const Auth = lazy(() => import('@/pages/Auth'))
const Portal = lazy(() => import('@/pages/Portal'))
const Admin = lazy(() => import('@/pages/Admin'))
const Studio = lazy(() => import('@/pages/Studio'))

type Kind = 'home' | 'public' | 'explore' | 'auth' | 'portal' | 'admin' | 'studio' | 'bare'

const PUBLIC = ['/about', '/community', '/events', '/events/:id', '/memories', '/notices', '/notices/:id', '/find-a-home', '/contact', '/privacy', '/terms', '/accessibility']
const AUTH = ['/portal/login', '/portal/register', '/portal/forgot', '/portal/reset', '/portal/status/:state', '/admin/login']

function kindOf(path: string): Kind {
  if (path === '/') return 'home'
  if (path === '/explore') return 'explore'
  if (path === '/maintenance') return 'bare'
  if (AUTH.some((p) => match(p, path))) return 'auth'
  if (path === '/portal' || path.startsWith('/portal/')) return 'portal'
  if (path === '/admin' || path.startsWith('/admin/')) return 'admin'
  if (path === '/studio' || path.startsWith('/studio/')) return 'studio'
  if (PUBLIC.some((p) => match(p, path))) return 'public'
  return 'public'
}

const LABELS: Record<string, string> = {
  '/': 'Home', '/explore': 'The Living Map', '/about': 'About KHE', '/community': 'Community', '/events': 'Events', '/memories': 'Memories', '/notices': 'Notices', '/find-a-home': 'Find a Home', '/contact': 'Contact & Office', '/privacy': 'Privacy', '/terms': 'Terms', '/accessibility': 'Accessibility', '/studio': 'Design System', '/admin': 'Administration', '/portal': 'Resident Portal',
}
const labelFor = (path: string) => LABELS[path] ?? LABELS['/' + path.split('/')[1]] ?? (path.startsWith('/portal') ? 'Resident Portal' : 'KHE')

function Loading() {
  return (
    <div className="flex min-h-[100svh] items-center justify-center bg-ivory text-forest-900">
      <Spinner className="size-6" />
    </div>
  )
}

export default function App() {
  const path = useRoute()
  const [shown, setShown] = useState(path)
  const [phase, setPhase] = useState<'idle' | 'cover' | 'reveal'>('idle')
  const [intro, setIntro] = useState(() => path === '/' && !sessionStorage.getItem('khe-intro'))
  const [ready, setReady] = useState(!intro)
  const lenis = useRef<Lenis | null>(null)
  const kind = kindOf(shown)

  const doneIntro = useCallback(() => {
    sessionStorage.setItem('khe-intro', '1')
    setIntro(false)
  }, [])
  useEffect(() => {
    if (!intro) {
      const t = setTimeout(() => setReady(true), 80)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setReady(true), 2500)
    return () => clearTimeout(t)
  }, [intro])

  // Page transitions: a curtain between public pages, a quiet swap inside apps.
  useEffect(() => {
    if (path === shown) return
    const from = kindOf(shown)
    const to = kindOf(path)
    const quiet = (from === to && ['portal', 'admin', 'studio', 'auth'].includes(to)) || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (quiet) {
      setShown(path)
      window.scrollTo(0, 0)
      return
    }
    setPhase('cover')
    const t1 = setTimeout(() => {
      setShown(path)
      lenis.current?.scrollTo(0, { immediate: true })
      window.scrollTo(0, 0)
      setPhase('reveal')
    }, 680)
    const t2 = setTimeout(() => setPhase('idle'), 1400)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [path, shown])

  // Smooth scrolling for storytelling pages only.
  useEffect(() => {
    const smooth = (kind === 'home' || kind === 'public') && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!smooth) return
    const l = new Lenis({ lerp: 0.085, wheelMultiplier: 1 })
    lenis.current = l
    let raf = 0
    const tick = (t: number) => {
      l.raf(t)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      l.destroy()
      lenis.current = null
    }
  }, [kind])

  useEffect(() => {
    document.title = `${labelFor(shown)} — KHE · Kallyanpur Housing Estate`
  }, [shown])

  let page
  if (kind === 'home') page = <PublicShell><Home ready={ready} /></PublicShell>
  else if (kind === 'explore') page = <><PublicNav /><Explore /></>
  else if (kind === 'bare') page = <Maintenance />
  else if (kind === 'auth') page = <Auth path={shown} />
  else if (kind === 'portal') page = <Portal path={shown} />
  else if (kind === 'admin') page = <Admin path={shown} />
  else if (kind === 'studio') page = <Studio path={shown} />
  else {
    const known = PUBLIC.some((p) => match(p, shown))
    page = <PublicShell>{known ? <PublicPages path={shown} /> : <NotFound />}</PublicShell>
  }

  return (
    <>
      {intro && <IntroLoader onDone={doneIntro} />}
      <Suspense fallback={<Loading />}>{page}</Suspense>
      <PageCurtain phase={phase} label={labelFor(path)} />
    </>
  )
}
