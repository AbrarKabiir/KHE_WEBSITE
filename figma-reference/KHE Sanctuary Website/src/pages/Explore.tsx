import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, Box, ChevronRight, Expand, Eye, Home, KeyRound, Layers, Map as MapIcon, Minus, Moon, Plus, RotateCcw, RotateCw, Search, Shrink, Sun, Tag, X } from 'lucide-react'
import EstatePlan from '@/components/EstatePlan'
import type { EstateHandle, Env, Focus, Selection, View } from '@/components/explore/Estate3D'
import { BUILDINGS, GATES, OFFICE, VACANCIES, flatCode, flatInfo, floorFlats, isOffice, pad2, vacancyAt } from '@/lib/estate'
import { bdt } from '@/lib/content'
import { useMediaQuery, useReducedMotion } from '@/lib/motion'
import { Link } from '@/lib/router'
import { Segmented, Spinner, cx } from '@/components/ui'

const Estate3D = lazy(() => import('@/components/explore/Estate3D'))

const nearestGate = (b: number) => {
  const bb = BUILDINGS.find((k) => k.id === b)!
  return [...GATES].sort((a, c) => Math.hypot(a.x - bb.x, a.y - bb.y) - Math.hypot(c.x - bb.x, c.y - bb.y))[0].label
}

type Result = { label: string; sub: string; sel?: Selection; focus?: Focus }
function search(q: string): Result[] {
  const s = q.trim().toLowerCase()
  if (!s) return []
  const out: Result[] = []
  const pair = s.match(/^b?\s*-?\s*(\d{1,2})\s*[/\-.\s,]+\s*(?:f(?:lat)?\s*)?(\d{1,2})$/)
  if (pair) {
    const b = +pair[1]
    const f = +pair[2]
    if (b >= 1 && b <= 12 && f >= 1 && f <= 20) {
      const fi = flatInfo(b, f)
      out.push({ label: flatCode(b, f), sub: `Floor ${fi.floor} · ${fi.portion} portion`, sel: { b, floor: fi.floor, flat: f } })
    }
  }
  const one = s.match(/^(?:b(?:uilding)?\s*-?\s*)?(\d{1,2})$/)
  if (one && +one[1] >= 1 && +one[1] <= 12) out.push({ label: `Building ${pad2(+one[1])}`, sub: '5 floors · 20 flats', sel: { b: +one[1], floor: null, flat: null } })
  if ('society office'.includes(s) || s.startsWith('off')) out.push({ label: 'Society office', sub: 'B-06 · Flat 01', sel: { b: OFFICE.building, floor: 1, flat: OFFICE.flat } })
  if ('mosque'.startsWith(s)) out.push({ label: 'Mosque', sub: 'Beside Building 09 and 10', focus: 'mosque' })
  if ('playground'.startsWith(s) || 'field'.startsWith(s)) out.push({ label: 'Playground', sub: 'Central field', focus: 'playground' })
  if ('gate 1'.startsWith(s) || s === 'gate') out.push({ label: 'Gate 1', sub: 'Kallyanpur Notun Bazar Road', focus: 'gate1' })
  if ('gate 2'.startsWith(s) || s === 'gate') out.push({ label: 'Gate 2', sub: 'Kallyanpur Notun Bazar Road', focus: 'gate2' })
  if ('vacancy'.startsWith(s) || 'vacancies'.startsWith(s) || 'rent'.startsWith(s))
    VACANCIES.forEach((v) => {
      const fi = flatInfo(v.building, v.flat)
      out.push({ label: flatCode(v.building, v.flat), sub: `Approved vacancy · Floor ${fi.floor}`, sel: { b: v.building, floor: fi.floor, flat: v.flat } })
    })
  return out.slice(0, 7)
}

const panel = 'rounded-[var(--radius-md)] border border-ivory/10 bg-forest-950/88 text-ivory shadow-[var(--shadow-e3)] backdrop-blur-md'

function FlatRow({ b, floor, flat, onPick, light }: { b: number; floor: number; flat: number | null; onPick: (n: number) => void; light?: boolean }) {
  const nums = floorFlats(floor)
  const cell = (n: number) => {
    const office = isOffice(b, n)
    const vac = vacancyAt(b, n)
    const on = flat === n
    return (
      <button
        key={n}
        onClick={() => onPick(n)}
        aria-pressed={on}
        aria-label={`Flat ${pad2(n)}${office ? ', society office' : ''}${vac ? ', approved vacancy' : ''}`}
        className={cx(
          'num relative flex h-14 flex-1 flex-col items-center justify-center rounded-[3px] border text-[15px] font-medium transition-colors',
          on ? 'border-gold bg-gold text-forest-950' : office ? 'border-brick/60 bg-brick/25' : vac ? 'border-gold/60 bg-gold/15' : light ? 'border-forest-900/15 bg-white hover:border-forest-900/40' : 'border-ivory/15 bg-ivory/[0.04] hover:border-ivory/40',
        )}
      >
        {pad2(n)}
        {(office || vac) && <span className={cx('absolute top-1 right-1 size-1.5 rounded-full', office ? 'bg-brick' : 'bg-gold')} />}
      </button>
    )
  }
  const stair = <span className={cx('flex w-5 shrink-0 items-center justify-center font-mono text-[8px] tracking-widest [writing-mode:vertical-rl]', light ? 'text-stone' : 'text-ivory/45')}>STAIR</span>
  return (
    <div>
      <div className="flex gap-1.5">
        <div className="flex flex-1 gap-1">
          {cell(nums[0])}
          {stair}
          {cell(nums[1])}
        </div>
        <span className={cx('w-px', light ? 'bg-forest-900/15' : 'bg-ivory/15')} />
        <div className="flex flex-1 gap-1">
          {cell(nums[2])}
          {stair}
          {cell(nums[3])}
        </div>
      </div>
      <div className={cx('mt-1.5 flex justify-between font-mono text-[9.5px] tracking-[0.14em] uppercase', light ? 'text-stone' : 'text-ivory/45')}>
        <span>Left portion</span>
        <span>Right portion</span>
      </div>
    </div>
  )
}

export default function Explore() {
  const reduced = useReducedMotion()
  const mobile = useMediaQuery('(max-width: 767px)')
  const initialB = Number(new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('b')) || null
  const [sel, setSelRaw] = useState<Selection>({ b: initialB && initialB <= 12 ? initialB : null, floor: null, flat: null })
  const [focus, setFocus] = useState<Focus>(null)
  const [view, setView] = useState<View>('iso')
  const [env, setEnv] = useState<Env>('day')
  const [layers, setLayers] = useState({ vacancies: true, office: true, labels: true })
  const [mode2d, setMode2d] = useState(false)
  const [query, setQuery] = useState('')
  const [full, setFull] = useState(false)
  const [sheet, setSheet] = useState(false)
  const h = useRef<EstateHandle>(null)
  const wrap = useRef<HTMLDivElement>(null)
  const results = useMemo(() => search(query), [query])
  const night = env === 'evening'

  const setSel = (s: Selection) => {
    setFocus(null)
    setSelRaw(s)
    if (s.b) setSheet(true)
  }
  useEffect(() => {
    // Let the navigation re-evaluate its colour theme against the new environment.
    window.dispatchEvent(new Event('scroll'))
  }, [night, mode2d])
  useEffect(() => {
    const on = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', on)
    return () => document.removeEventListener('fullscreenchange', on)
  }, [])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return
      if (e.key === 'Escape') up()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })

  const up = () => {
    if (sel.flat) setSel({ ...sel, flat: null })
    else if (sel.floor) setSel({ ...sel, floor: null })
    else if (sel.b) setSel({ b: null, floor: null, flat: null })
  }
  const toggleFull = () => {
    if (document.fullscreenElement) document.exitFullscreen()
    else wrap.current?.requestFullscreen?.()
  }
  const b = sel.b ? BUILDINGS.find((k) => k.id === sel.b)! : null
  const vacHere = sel.b ? VACANCIES.filter((v) => v.building === sel.b) : []
  const level = sel.flat ? 'flat' : sel.floor ? 'floor' : sel.b ? 'building' : 'estate'

  const crumbs = [
    { label: 'Estate', on: () => setSel({ b: null, floor: null, flat: null }) },
    ...(sel.b ? [{ label: `B-${pad2(sel.b)}`, on: () => setSel({ b: sel.b, floor: null, flat: null }) }] : []),
    ...(sel.floor ? [{ label: `Floor ${sel.floor}`, on: () => setSel({ ...sel, flat: null }) }] : []),
    ...(sel.flat ? [{ label: `Flat ${pad2(sel.flat)}`, on: () => {} }] : []),
  ]

  const info = (
    <div className="flex flex-col gap-5">
      {level === 'estate' && (
        <>
          <div>
            <p className="eyebrow text-sage">Full estate</p>
            <p className="display mt-1 text-[34px] leading-[1]">Kallyanpur Housing Estate</p>
          </div>
          <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-[4px] bg-ivory/10">
            {[
              ['12', 'Buildings'],
              ['240', 'Flats'],
              ['05', 'Floors each'],
              ['02', 'Gates'],
              ['01', 'Mosque'],
              ['01', 'Playground'],
            ].map(([v, l]) => (
              <div key={l} className="bg-forest-950 p-3">
                <dd className="display num text-[28px] leading-none">{v}</dd>
                <dt className="mt-1 text-[11.5px] text-ivory/55">{l}</dt>
              </div>
            ))}
          </dl>
          <p className="text-[13.5px] leading-relaxed text-ivory/65">Select any building in the model, use the list, or search for a flat such as “6/05”.</p>
        </>
      )}
      {level !== 'estate' && b && (
        <>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow text-sage">{level === 'building' ? 'Selected building' : level === 'floor' ? `Building ${pad2(b.id)}` : `Building ${pad2(b.id)} · Floor ${sel.floor}`}</p>
              <p className="display mt-1 text-[44px] leading-[0.95]">{level === 'flat' ? `Flat ${pad2(sel.flat!)}` : level === 'floor' ? `Floor ${sel.floor}` : b.code}</p>
            </div>
            <button onClick={up} className="mt-1 inline-flex h-9 items-center gap-1.5 rounded-[3px] border border-ivory/20 px-2.5 text-[12.5px] text-ivory/80 hover:border-ivory/50" aria-label="Go up one level">
              <ArrowLeft className="size-3.5" /> Back
            </button>
          </div>

          {level === 'building' && (
            <>
              <ul className="grid grid-cols-2 gap-2 text-[13px]">
                {[
                  ['Floors', '5'],
                  ['Numbered flats', '20'],
                  ['Staircases', '2 independent'],
                  ['Nearest gate', nearestGate(b.id)],
                ].map(([k, v]) => (
                  <li key={k} className="rounded-[3px] bg-ivory/[0.05] px-3 py-2.5">
                    <p className="text-[11px] text-ivory/50">{k}</p>
                    <p className="mt-0.5 font-medium">{v}</p>
                  </li>
                ))}
              </ul>
              {b.id === OFFICE.building && (
                <p className="flex items-center gap-2 rounded-[3px] border border-brick/40 bg-brick/15 px-3 py-2.5 text-[13px]">
                  <span className="size-2 rounded-full bg-brick" /> Society office — Flat 01, ground floor
                </p>
              )}
              <div>
                <p className="eyebrow mb-2 text-ivory/55">Choose a floor</p>
                <div className="flex flex-col gap-1.5">
                  {[5, 4, 3, 2, 1].map((f) => {
                    const v = vacHere.some((x) => flatInfo(x.building, x.flat).floor === f)
                    return (
                      <button key={f} onClick={() => setSel({ b: b.id, floor: f, flat: null })} className="group flex h-11 items-center justify-between rounded-[3px] border border-ivory/12 px-3 text-[13.5px] transition-colors hover:border-gold hover:bg-ivory/[0.04]">
                        <span className="flex items-center gap-3">
                          <span className="num w-5 font-mono text-ivory/50">F{f}</span>
                          <span className="num text-ivory/85">Flats {floorFlats(f).map(pad2).join(' · ')}</span>
                        </span>
                        <span className="flex items-center gap-2">
                          {v && <span className="size-1.5 rounded-full bg-gold" aria-label="Has vacancy" />}
                          <ChevronRight className="size-4 text-ivory/40 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </>
          )}

          {level === 'floor' && (
            <>
              <p className="text-[13.5px] leading-relaxed text-ivory/65">Viewed from the front. Odd-numbered flats sit to the right of their staircase.</p>
              <FlatRow b={b.id} floor={sel.floor!} flat={sel.flat} onPick={(n) => setSel({ b: b.id, floor: sel.floor, flat: n })} />
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((f) => (
                  <button key={f} onClick={() => setSel({ b: b.id, floor: f, flat: null })} aria-pressed={sel.floor === f} className={cx('num h-9 flex-1 rounded-[3px] text-[12.5px]', sel.floor === f ? 'bg-ivory text-forest-950' : 'bg-ivory/[0.06] text-ivory/70 hover:bg-ivory/12')}>
                    F{f}
                  </button>
                ))}
              </div>
            </>
          )}

          {level === 'flat' &&
            (() => {
              const fi = flatInfo(b.id, sel.flat!)
              const vac = vacancyAt(b.id, sel.flat!)
              const office = isOffice(b.id, sel.flat!)
              return (
                <>
                  <ul className="grid grid-cols-2 gap-2 text-[13px]">
                    {[
                      ['Floor', String(fi.floor)],
                      ['Portion', fi.portion],
                      ['Position', `${fi.side} of staircase`],
                      ['Flat code', flatCode(b.id, sel.flat!)],
                    ].map(([k, v]) => (
                      <li key={k} className="rounded-[3px] bg-ivory/[0.05] px-3 py-2.5">
                        <p className="text-[11px] text-ivory/50">{k}</p>
                        <p className="num mt-0.5 font-medium">{v}</p>
                      </li>
                    ))}
                  </ul>
                  {office ? (
                    <div className="rounded-[4px] border border-brick/40 bg-brick/15 p-4">
                      <p className="font-medium">Society office</p>
                      <p className="mt-1 text-[13px] text-ivory/70">Kallyanpur Estate Multipurpose Cooperative Society Ltd. This flat cannot be registered as a residence.</p>
                      <Link to="/contact" className="mt-3 inline-flex items-center gap-1 text-[13px] text-gold hover:underline">
                        Office details <ChevronRight className="size-3.5" />
                      </Link>
                    </div>
                  ) : vac ? (
                    <div className="rounded-[4px] border border-gold/50 bg-gold/10 p-4">
                      <div className="flex items-center justify-between">
                        <p className="font-medium">Approved rental vacancy</p>
                        <span className="font-mono text-[9px] tracking-[0.14em] text-gold uppercase">Sample</span>
                      </div>
                      <p className="num mt-2 text-[24px] font-medium tracking-tight">
                        {bdt(vac.rent)} <span className="text-[12px] font-normal text-ivory/55">/ month</span>
                      </p>
                      <p className="mt-1 text-[13px] text-ivory/70">{vac.availableFrom} · {vac.approvedOn}</p>
                      <Link to={`/find-a-home?v=${vac.id}`} className="mt-3 flex h-10 items-center justify-center gap-2 rounded-[3px] bg-gold text-[13px] font-medium text-forest-950 hover:bg-gold-soft">
                        <KeyRound className="size-4" /> View listing
                      </Link>
                    </div>
                  ) : (
                    <div className="rounded-[4px] border border-ivory/12 bg-ivory/[0.04] p-4">
                      <p className="flex items-center gap-2 font-medium">
                        <Home className="size-4 text-sage" /> Private residence
                      </p>
                      <p className="mt-1 text-[13px] leading-relaxed text-ivory/65">Resident identities and occupancy are never shown publicly. Residents can register this flat through the portal.</p>
                    </div>
                  )}
                  <FlatRow b={b.id} floor={sel.floor!} flat={sel.flat} onPick={(n) => setSel({ b: b.id, floor: sel.floor, flat: n })} />
                </>
              )
            })()}
        </>
      )}
    </div>
  )

  return (
    <div ref={wrap} data-nav={night ? 'dark' : 'light'} className={cx('relative h-[100svh] min-h-[560px] w-full overflow-hidden', night ? 'bg-[radial-gradient(ellipse_at_50%_0%,#253247,#0d1813_70%)]' : 'bg-[radial-gradient(ellipse_at_50%_0%,#eef1ea,#b9c7b9_80%)]')}>
      <h1 className="sr-only">Explore Kallyanpur Housing Estate — interactive 3D estate explorer</h1>

      {/* Scene */}
      <div className="absolute inset-0" data-lenis-prevent>
        {mode2d ? (
          <div className={cx('flex h-full items-center justify-center px-4 pt-28 pb-40 md:px-[380px]', night ? 'bg-forest-950' : 'bg-paper')}>
            <EstatePlan theme={night ? 'night' : 'paper'} selected={sel.b} onSelect={(id) => setSel({ b: id, floor: null, flat: null })} showVacancies={layers.vacancies} showOffice={layers.office} showLabels={layers.labels} title="Accessible 2D map of the estate. Each building is a button." className="max-h-full" />
          </div>
        ) : (
          <Suspense
            fallback={
              <div className="flex h-full flex-col items-center justify-center gap-3 text-forest-900">
                <Spinner />
                <span className="eyebrow">Building the miniature…</span>
              </div>
            }
          >
            <Estate3D ref={h} sel={sel} onSelect={setSel} view={view} env={env} layers={layers} reduced={reduced} lowPower={mobile} focus={focus} />
          </Suspense>
        )}
      </div>

      {/* Title + breadcrumbs */}
      <div className={cx('pointer-events-none absolute top-20 left-4 md:top-28 md:left-10', night ? 'text-ivory' : 'text-forest-950')}>
        <p className="eyebrow opacity-70">The Living Map · Explorer</p>
        <p className="display mt-1 text-[32px] leading-none md:text-[46px]">Explore KHE</p>
        <nav aria-label="Explorer location" className="pointer-events-auto mt-3">
          <ol className="flex flex-wrap items-center gap-1.5 text-[12.5px]">
            {crumbs.map((c, i) => (
              <li key={c.label} className="flex items-center gap-1.5">
                <button onClick={c.on} aria-current={i === crumbs.length - 1 ? 'location' : undefined} className={cx('rounded-[2px] px-2 py-1 font-mono tracking-wide', i === crumbs.length - 1 ? 'bg-forest-950 text-ivory' : night ? 'bg-ivory/10 hover:bg-ivory/20' : 'bg-forest-950/10 hover:bg-forest-950/20')}>
                  {c.label}
                </button>
                {i < crumbs.length - 1 && <ChevronRight className="size-3 opacity-50" />}
              </li>
            ))}
          </ol>
        </nav>
      </div>

      {/* Left: search + building navigation (desktop) */}
      <div className="absolute top-[236px] left-10 hidden w-[300px] flex-col gap-3 lg:flex">
        <div className={cx(panel, 'p-3')}>
          <label className="relative block">
            <span className="sr-only">Search buildings, flats and places</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ivory/50" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search “6/05”, “office”, “mosque”" className="h-11 w-full rounded-[3px] border border-ivory/15 bg-ivory/[0.05] pr-8 pl-9 text-[13.5px] text-ivory placeholder:text-ivory/40 outline-none focus:border-gold" />
            {query && (
              <button onClick={() => setQuery('')} aria-label="Clear search" className="absolute top-1/2 right-2 -translate-y-1/2 p-1 text-ivory/50 hover:text-ivory">
                <X className="size-4" />
              </button>
            )}
          </label>
          {query && (
            <ul className="mt-2 flex flex-col" role="listbox" aria-label="Search results">
              {results.length === 0 && <li className="px-2 py-3 text-[13px] text-ivory/55">No match. Try a building number (1–12) or building/flat, e.g. 9/03.</li>}
              {results.map((r) => (
                <li key={r.label + r.sub}>
                  <button
                    onClick={() => {
                      if (r.sel) setSel(r.sel)
                      else {
                        setSelRaw({ b: null, floor: null, flat: null })
                        setFocus(r.focus ?? null)
                      }
                      setQuery('')
                    }}
                    className="flex w-full items-center justify-between rounded-[3px] px-2 py-2 text-left hover:bg-ivory/[0.06]"
                  >
                    <span>
                      <span className="block text-[13.5px] font-medium">{r.label}</span>
                      <span className="block text-[12px] text-ivory/55">{r.sub}</span>
                    </span>
                    <ChevronRight className="size-4 text-ivory/40" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className={cx(panel, 'p-3')}>
          <p className="eyebrow mb-2.5 px-1 text-ivory/55">Buildings</p>
          <div className="grid grid-cols-6 gap-1.5" role="group" aria-label="Go to building">
            {BUILDINGS.map((k) => (
              <button key={k.id} onClick={() => setSel({ b: k.id, floor: null, flat: null })} aria-pressed={sel.b === k.id} className={cx('num relative h-9 rounded-[3px] text-[12.5px] transition-colors', sel.b === k.id ? 'bg-gold text-forest-950' : 'bg-ivory/[0.06] text-ivory/80 hover:bg-ivory/15')}>
                {pad2(k.id)}
                {layers.vacancies && VACANCIES.some((v) => v.building === k.id) && <span className="absolute top-1 right-1 size-1 rounded-full bg-gold" />}
              </button>
            ))}
          </div>
        </div>
        <div className={cx(panel, 'flex flex-col gap-2 p-3 text-[12px] text-ivory/70')}>
          <p className="eyebrow px-1 text-ivory/55">Legend</p>
          <p className="flex items-center gap-2 px-1"><span className="size-2.5 rounded-[1px] bg-gold" /> Approved rental vacancy (sample)</p>
          <p className="flex items-center gap-2 px-1"><span className="size-2.5 rounded-full bg-brick" /> Society office · B-06 / 01</p>
          <p className="flex items-center gap-2 px-1"><span className="size-2.5 rounded-[1px] bg-[#3f8a5e]" /> Mosque</p>
        </div>
      </div>

      {/* Right: contextual information (desktop) */}
      <aside aria-label="Selection details" aria-live="polite" className={cx(panel, 'thin-scrollbar absolute top-28 right-10 hidden max-h-[calc(100svh-260px)] w-[360px] overflow-y-auto p-5 md:block')}>
        {info}
      </aside>

      {/* Mobile bottom sheet */}
      <div className={cx('absolute inset-x-0 bottom-0 z-10 md:hidden', panel, 'rounded-b-none transition-transform duration-500 ease-[var(--ease-sanctuary)]', sheet ? 'translate-y-0' : 'translate-y-[calc(100%-132px)]')}>
        <button onClick={() => setSheet((s) => !s)} className="flex w-full flex-col items-center gap-2 pt-2.5 pb-1" aria-expanded={sheet} aria-label={sheet ? 'Collapse details' : 'Expand details'}>
          <span className="h-1 w-10 rounded-full bg-ivory/30" />
        </button>
        <div className="max-h-[62svh] overflow-y-auto px-4 pb-6">
          <div className="no-scrollbar mb-4 flex gap-1.5 overflow-x-auto">
            {BUILDINGS.map((k) => (
              <button key={k.id} onClick={() => setSel({ b: k.id, floor: null, flat: null })} aria-pressed={sel.b === k.id} className={cx('num h-10 min-w-11 rounded-[3px] text-[13px]', sel.b === k.id ? 'bg-gold text-forest-950' : 'bg-ivory/[0.07]')}>
                {pad2(k.id)}
              </button>
            ))}
          </div>
          {info}
        </div>
      </div>

      {/* Bottom toolbar */}
      <div className="absolute inset-x-0 bottom-[148px] flex justify-center px-3 md:bottom-8">
        <div className={cx(panel, 'no-scrollbar flex max-w-full items-center gap-2 overflow-x-auto p-1.5')}>
          <Segmented
            tone="light"
            size="sm"
            label="Camera view"
            value={view}
            onChange={(v) => {
              setSelRaw({ b: null, floor: null, flat: null })
              setFocus(null)
              setMode2d(false)
              setView(v)
            }}
            options={[
              { value: 'aerial', label: <><Eye className="size-3.5" /> Aerial</> },
              { value: 'iso', label: <><Box className="size-3.5" /> Isometric</> },
              { value: 'ground', label: <><Home className="size-3.5" /> Ground</> },
            ]}
          />
          <span className="h-6 w-px shrink-0 bg-ivory/15" />
          <Segmented tone="light" size="sm" label="Environment" value={env} onChange={setEnv} options={[{ value: 'day', label: <><Sun className="size-3.5" /> Day</> }, { value: 'evening', label: <><Moon className="size-3.5" /> Evening</> }]} />
          <span className="h-6 w-px shrink-0 bg-ivory/15" />
          {(
            [
              ['vacancies', KeyRound, 'Vacancies'],
              ['office', Tag, 'Office'],
              ['labels', Layers, 'Labels'],
            ] as const
          ).map(([k, Icon, l]) => (
            <button key={k} onClick={() => setLayers((s) => ({ ...s, [k]: !s[k] }))} aria-pressed={layers[k]} className={cx('inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[3px] px-2.5 text-[12px] font-medium transition-colors', layers[k] ? 'bg-ivory/15 text-ivory' : 'text-ivory/50 hover:text-ivory')}>
              <Icon className="size-3.5" /> {l}
            </button>
          ))}
          <span className="h-6 w-px shrink-0 bg-ivory/15" />
          <button onClick={() => setMode2d((m) => !m)} aria-pressed={mode2d} className={cx('inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[3px] px-2.5 text-[12px] font-medium', mode2d ? 'bg-gold text-forest-950' : 'text-ivory/80 hover:bg-ivory/10')}>
            <MapIcon className="size-3.5" /> 2D map
          </button>
        </div>
      </div>

      {/* Camera controls */}
      {!mode2d && (
        <div className="absolute top-1/2 right-3 flex -translate-y-1/2 flex-col gap-1.5 md:top-auto md:right-10 md:bottom-8 md:translate-y-0 md:flex-row">
          {(
            [
              ['Zoom in', Plus, () => h.current?.zoom(10)],
              ['Zoom out', Minus, () => h.current?.zoom(-10)],
              ['Rotate left', RotateCcw, () => h.current?.rotate(Math.PI / 8)],
              ['Rotate right', RotateCw, () => h.current?.rotate(-Math.PI / 8)],
              ['Reset camera', Box, () => h.current?.reset()],
              [full ? 'Exit fullscreen' : 'Fullscreen', full ? Shrink : Expand, toggleFull],
            ] as const
          ).map(([l, Icon, fn], i) => (
            <button key={l} onClick={fn} aria-label={l} title={l} className={cx(panel, 'flex size-10 items-center justify-center !rounded-[4px] hover:border-gold', i === 5 && 'hidden md:flex', (i === 2 || i === 3) && 'hidden md:flex')}>
              <Icon className="size-4" />
            </button>
          ))}
        </div>
      )}

      {!mobile && !mode2d && (
        <p className={cx('pointer-events-none absolute bottom-10 left-10 hidden font-mono text-[10.5px] tracking-[0.14em] uppercase xl:block', night ? 'text-ivory/45' : 'text-forest-950/50')}>
          Drag to orbit · Right-drag to pan · Scroll to zoom · Esc to go back
        </p>
      )}
    </div>
  )
}
