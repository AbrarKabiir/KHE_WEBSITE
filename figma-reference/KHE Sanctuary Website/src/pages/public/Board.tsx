import { useMemo, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowRight, CalendarDays, Clock, Info, KeyRound, Mail, MapPin, Phone, Pin, Printer, Share2, SlidersHorizontal } from 'lucide-react'
import EstatePlan from '@/components/EstatePlan'
import { Alert, Badge, Button, Drawer, EmptyState, Field, MonthCalendar, SampleTag, SearchInput, Select, TextArea, cx } from '@/components/ui'
import { ARCHIVE, EVENTS, NOTICES, NOTICE_CATEGORIES, bdt, fmtDate, type Notice, type Priority } from '@/lib/content'
import { BUILDINGS, SOCIETY, VACANCIES, flatCode, flatInfo, pad2 } from '@/lib/estate'
import { Reveal, SplitText } from '@/lib/motion'
import { Link } from '@/lib/router'
import { PageHero, Shell } from './shared'

const prioTone = (p: Priority) => (p === 'Urgent' ? 'brick' : p === 'Important' ? 'gold' : 'neutral') as 'brick' | 'gold' | 'neutral'

/* ============================== NOTICES ============================== */

function NoticeRow({ n }: { n: Notice }) {
  return (
    <Link to={`/notices/${n.id}`} className="group grid gap-3 border-b border-forest-900/10 py-6 transition-colors hover:bg-forest-900/[0.02] md:grid-cols-[140px_1fr_200px_32px] md:items-center md:gap-6 md:px-2">
      <div className="flex items-center gap-3 md:flex-col md:items-start md:gap-1">
        <span className="num font-mono text-[12.5px] text-stone">{fmtDate(n.date)}</span>
        <Badge tone={prioTone(n.priority)} dot>
          {n.priority}
        </Badge>
      </div>
      <div>
        <p className="display text-[26px] leading-[1.1] text-forest-950 transition-colors group-hover:text-botanical md:text-[30px]">{n.title}</p>
        <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink/70">{n.excerpt}</p>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-stone md:flex-col">
        <span>{n.category}</span>
        <span>{n.audience}</span>
      </div>
      <ArrowRight className="hidden size-5 text-forest-900/40 transition-transform group-hover:translate-x-1 group-hover:text-forest-900 md:block" />
    </Link>
  )
}

export function Notices() {
  const [cat, setCat] = useState<string>('All')
  const [prio, setPrio] = useState<string>('Any')
  const [q, setQ] = useState('')
  const list = useMemo(
    () =>
      NOTICES.filter((n) => (cat === 'All' || n.category === cat) && (prio === 'Any' || n.priority === prio) && (!q || (n.title + n.excerpt + n.audience).toLowerCase().includes(q.toLowerCase()))),
    [cat, prio, q],
  )
  const pinned = NOTICES.filter((n) => n.pinned)
  return (
    <>
      <section data-nav="light" className="paper-texture pt-36 pb-14 md:pt-44">
        <Shell>
          <div className="flex flex-wrap items-end justify-between gap-8">
            <div>
              <p className="eyebrow text-gold-ink">Digital notice board</p>
              <h1 className="display mt-4 text-[16vw] leading-[0.84] text-forest-950 md:text-[9vw] xl:text-[140px]">
                <SplitText text="Notices" trigger />
              </h1>
            </div>
            <div className="flex items-center gap-3 pb-4 text-[13.5px] text-stone">
              <SampleTag>Sample notices</SampleTag>
              Published by the society office · {SOCIETY.office}
            </div>
          </div>
          <div className="mt-14 grid gap-4 md:grid-cols-2">
            {pinned.map((n, i) => (
              <Reveal key={n.id} delay={i * 100}>
                <Link to={`/notices/${n.id}`} className={cx('group relative flex h-full flex-col justify-between gap-10 overflow-hidden rounded-[var(--radius-md)] p-7 transition-transform duration-500 hover:-translate-y-1 md:p-9', i === 0 ? 'bg-forest-900 text-ivory' : 'border border-forest-900/12 bg-ivory')}>
                  <div className="flex items-center justify-between">
                    <span className={cx('eyebrow flex items-center gap-2', i === 0 ? 'text-gold' : 'text-gold-ink')}>
                      <Pin className="size-3.5" /> Pinned · {n.category}
                    </span>
                    <Badge tone={i === 0 ? 'dark' : prioTone(n.priority)} dot>
                      {n.priority}
                    </Badge>
                  </div>
                  <div>
                    <p className={cx('display text-[36px] leading-[1.02] md:text-[44px]', i !== 0 && 'text-forest-950')}>{n.title}</p>
                    <p className={cx('mt-3 max-w-lg text-[15px] leading-relaxed', i === 0 ? 'text-ivory/70' : 'text-ink/70')}>{n.excerpt}</p>
                  </div>
                  <div className={cx('flex items-center justify-between text-[13px]', i === 0 ? 'text-ivory/60' : 'text-stone')}>
                    <span className="num">{fmtDate(n.date)} · {n.audience}</span>
                    <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </Shell>
      </section>
      <section data-nav="light" className="bg-ivory py-16 md:py-24">
        <Shell>
          <div className="sticky top-16 z-10 -mx-5 flex flex-col gap-4 border-b border-forest-900/10 bg-ivory/95 px-5 py-4 backdrop-blur md:-mx-10 md:flex-row md:items-center md:justify-between md:px-10">
            <div className="no-scrollbar flex gap-1 overflow-x-auto" role="tablist" aria-label="Notice categories">
              {NOTICE_CATEGORIES.map((c) => (
                <button key={c} role="tab" aria-selected={cat === c} onClick={() => setCat(c)} className={cx('shrink-0 rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors', cat === c ? 'bg-forest-900 text-ivory' : 'text-forest-900/70 hover:bg-forest-900/5')}>
                  {c}
                  <span className="num ml-1.5 opacity-60">{c === 'All' ? NOTICES.length : NOTICES.filter((n) => n.category === c).length}</span>
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <select aria-label="Priority" value={prio} onChange={(e) => setPrio(e.target.value)} className="h-11 rounded-[var(--radius-sm)] border border-forest-900/18 bg-white/70 px-3 text-[13.5px]">
                {['Any', 'Urgent', 'Important', 'Information'].map((p) => (
                  <option key={p}>{p === 'Any' ? 'Any priority' : p}</option>
                ))}
              </select>
              <SearchInput value={q} onChange={setQ} placeholder="Search notices" className="w-full md:w-72" />
            </div>
          </div>
          <div aria-live="polite">
            {list.length ? (
              list.map((n) => <NoticeRow key={n.id} n={n} />)
            ) : (
              <EmptyState title="Nothing on the board" text="No notices match these filters. Try another category or clear your search." action={<Button variant="outline" onClick={() => { setCat('All'); setPrio('Any'); setQ('') }}>Clear filters</Button>} />
            )}
          </div>
        </Shell>
      </section>
    </>
  )
}

export function NoticeDetail({ id }: { id: string }) {
  const n = NOTICES.find((x) => x.id === id)
  if (!n)
    return (
      <div data-nav="light" className="bg-ivory pt-40 pb-24">
        <EmptyState title="Notice not found" text="It may have been withdrawn or archived by the society office." action={<Button to="/notices" variant="outline">Back to notices</Button>} />
      </div>
    )
  const others = NOTICES.filter((x) => x.id !== n.id).slice(0, 3)
  return (
    <article data-nav="light" className="bg-ivory pt-32 pb-24 md:pt-40">
      <Shell className="grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <Link to="/notices" className="inline-flex items-center gap-2 text-[13.5px] text-stone hover:text-forest-950">
            <ArrowLeft className="size-4" /> All notices
          </Link>
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <Badge tone={prioTone(n.priority)} dot>
              {n.priority}
            </Badge>
            <Badge>{n.category}</Badge>
            <SampleTag>Sample notice</SampleTag>
          </div>
          <h1 className="display mt-6 text-[48px] leading-[0.98] text-forest-950 md:text-[76px]">{n.title}</h1>
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-2 border-y border-forest-900/10 py-4 text-[13.5px] text-stone">
            <span className="num">Published {fmtDate(n.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
            <span>For: {n.audience}</span>
            <span>Ref. KHE/N/{n.id.slice(0, 4).toUpperCase()}</span>
          </div>
          {n.priority === 'Urgent' && (
            <div className="mt-8">
              <Alert tone="warning" title="This notice needs your attention">Please read and share with members of your household.</Alert>
            </div>
          )}
          <div className="mt-8 flex max-w-2xl flex-col gap-5 text-[18px] leading-[1.75] text-ink/85">
            {n.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            <p className="text-[15px] text-stone">— Society office, {SOCIETY.name}</p>
          </div>
          <div className="mt-10 flex gap-3">
            <Button variant="outline" icon={<Printer className="size-4" />} onClick={() => window.print()}>
              Print
            </Button>
            <Button variant="ghost" icon={<Share2 className="size-4" />} onClick={() => navigator.clipboard?.writeText(window.location.href)}>
              Copy link
            </Button>
          </div>
        </div>
        <aside className="lg:col-span-3 lg:col-start-10">
          <p className="eyebrow text-stone">More notices</p>
          <ul className="mt-4 flex flex-col">
            {others.map((o) => (
              <li key={o.id} className="border-t border-forest-900/10 py-4">
                <Link to={`/notices/${o.id}`} className="group block">
                  <span className="num font-mono text-[11.5px] text-stone">{fmtDate(o.date)}</span>
                  <span className="mt-1 block text-[15px] leading-snug font-medium text-forest-950 group-hover:text-botanical">{o.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      </Shell>
    </article>
  )
}

/* ============================== EVENTS ============================== */

export function Events() {
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const [picked, setPicked] = useState<Date | null>(null)
  const marks = EVENTS.filter((e) => e.date).map((e) => e.date!)
  const same = (a: Date, b: Date) => a.toDateString() === b.toDateString()
  const shown = picked ? EVENTS.filter((e) => e.date && same(e.date, picked)) : EVENTS
  const lead = EVENTS[0]
  return (
    <>
      <PageHero tone="forest" eyebrow="Events" title="Gather on" italic="the field." lead="Upcoming programmes, tournaments and celebrations across the estate — and the ones we remember." crumbs={[{ label: 'Home', to: '/' }, { label: 'Community', to: '/community' }, { label: 'Events' }]}>
        <div className="mt-10">
          <SampleTag className="!border-gold/60 !text-gold">Sample schedule · dates confirmed by the society office</SampleTag>
        </div>
      </PageHero>
      <section data-nav="light" className="bg-ivory py-16 md:py-24">
        <Shell className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Link to={`/events/${lead.id}`} className="group relative block overflow-hidden rounded-[var(--radius-md)] bg-forest-950 text-ivory">
              <img src={lead.img} alt={lead.title} className="aspect-[16/9] w-full object-cover opacity-80 transition-transform duration-[1.6s] group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-6 p-6 md:p-10">
                <div>
                  <p className="eyebrow text-gold">Next up · {lead.kind}</p>
                  <p className="display mt-3 text-[40px] leading-[0.98] md:text-[64px]">{lead.title}</p>
                  <p className="mt-2 text-[14.5px] text-ivory/70">{lead.place} · {lead.time}</p>
                </div>
                <div className="text-right">
                  <p className="display num text-[72px] leading-none">{lead.date ? pad2(lead.date.getDate()) : '—'}</p>
                  <p className="eyebrow text-ivory/60">{lead.date ? fmtDate(lead.date, { month: 'long', year: 'numeric' }) : 'TBA'}</p>
                </div>
              </div>
            </Link>
            <div className="mt-14 flex items-center justify-between">
              <h2 className="display text-[40px] text-forest-950">{picked ? `On ${fmtDate(picked, { day: 'numeric', month: 'long' })}` : 'Upcoming'}</h2>
              {picked && (
                <Button variant="ghost" size="sm" onClick={() => setPicked(null)}>
                  Show all
                </Button>
              )}
            </div>
            <ul className="mt-6 border-t border-forest-900/12">
              {shown.length === 0 && <EmptyState title="A quiet day" text="Nothing is scheduled for this date yet." />}
              {shown.map((e) => (
                <li key={e.id} className="border-b border-forest-900/12">
                  <Link to={`/events/${e.id}`} className="group grid grid-cols-[72px_1fr] items-center gap-5 py-6 md:grid-cols-[96px_1fr_160px_120px]">
                    <div className="text-center">
                      <p className="display num text-[44px] leading-none text-forest-950">{e.date ? pad2(e.date.getDate()) : '··'}</p>
                      <p className="eyebrow mt-1 !text-[10px] text-stone">{e.date ? fmtDate(e.date, { month: 'short' }) : 'TBA'}</p>
                    </div>
                    <div>
                      <p className="eyebrow !text-[10px] text-gold-ink">{e.kind}</p>
                      <p className="display mt-1 text-[28px] leading-[1.05] text-forest-950 group-hover:text-botanical">{e.title}</p>
                      <p className="mt-1 text-[13.5px] text-stone">{e.dateNote ?? `${e.place} · ${e.time}`}</p>
                    </div>
                    <img src={e.img} alt="" className="hidden aspect-[4/3] w-full rounded-[3px] object-cover md:block" />
                    <span className="hidden items-center justify-end gap-2 text-[13.5px] font-medium text-forest-950 md:flex">
                      Details <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-[var(--radius-md)] border border-forest-900/12 bg-white/60 p-5">
              <div className="flex items-center justify-between">
                <p className="display text-[26px] text-forest-950">{fmtDate(month, { month: 'long', year: 'numeric' })}</p>
                <div className="flex gap-1">
                  <button aria-label="Previous month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))} className="flex size-9 items-center justify-center rounded-[3px] hover:bg-forest-900/5">
                    <ArrowLeft className="size-4" />
                  </button>
                  <button aria-label="Next month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))} className="flex size-9 items-center justify-center rounded-[3px] hover:bg-forest-900/5">
                    <ArrowRight className="size-4" />
                  </button>
                </div>
              </div>
              <div className="mt-4">
                <MonthCalendar month={month} marks={marks} selected={picked} onSelect={setPicked} />
              </div>
              <p className="mt-4 flex items-center gap-2 text-[12.5px] text-stone">
                <span className="size-1.5 rounded-full bg-gold-ink" /> Days with a programme
              </p>
            </div>
          </aside>
        </Shell>
      </section>
      <section data-nav="dark" className="bg-charcoal py-20 text-ivory md:py-28">
        <Shell>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="display text-[48px] leading-none md:text-[72px]">
              Previous <em className="text-gold-soft">activities</em>
            </h2>
            <Link to="/memories" className="text-[14px] text-ivory/70 hover:text-ivory">
              All photographs →
            </Link>
          </div>
          <div className="no-scrollbar mt-12 flex snap-x gap-5 overflow-x-auto pb-4">
            {ARCHIVE.slice(1).map((a) => (
              <figure key={a.title} className="w-[78vw] shrink-0 snap-start sm:w-[340px]">
                <img src={a.img} alt={a.title} loading="lazy" className="aspect-[4/5] w-full object-cover" />
                <figcaption className="mt-4">
                  <p className="num font-mono text-[11.5px] text-gold">{a.year}</p>
                  <p className="display mt-1 text-[24px]">{a.title}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </Shell>
      </section>
    </>
  )
}

export function EventDetail({ id }: { id: string }) {
  const e = EVENTS.find((x) => x.id === id)
  const [rsvp, setRsvp] = useState(false)
  if (!e) return <div data-nav="light" className="bg-ivory pt-40 pb-24"><EmptyState title="Event not found" text="This event may have finished or been rescheduled." action={<Button to="/events" variant="outline">All events</Button>} /></div>
  return (
    <>
      <PageHero eyebrow={`Event · ${e.kind}`} title={e.title} img={e.img} alt={e.title} crumbs={[{ label: 'Home', to: '/' }, { label: 'Events', to: '/events' }, { label: e.title }]} />
      <section data-nav="light" className="bg-ivory py-16 md:py-24">
        <Shell className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-[19px] leading-[1.7] text-ink/85">{e.text}</p>
            <p className="mt-6 text-[15px] leading-relaxed text-stone">Programme details, timings and volunteer roles are published by the society office and the estate youth association closer to the date.</p>
            <div className="mt-6"><SampleTag>Sample event</SampleTag></div>
          </div>
          <aside className="lg:col-span-4 lg:col-start-9">
            <dl className="flex flex-col divide-y divide-forest-900/10 rounded-[var(--radius-md)] border border-forest-900/12 bg-white/60">
              {[
                [CalendarDays, 'Date', e.date ? fmtDate(e.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : e.dateNote],
                [Clock, 'Time', e.time],
                [MapPin, 'Place', e.place],
              ].map(([Icon, k, v]) => {
                const I = Icon as typeof Clock
                return (
                  <div key={k as string} className="flex gap-4 p-5">
                    <I className="mt-0.5 size-5 text-botanical" />
                    <div>
                      <dt className="text-[12.5px] text-stone">{k as string}</dt>
                      <dd className="mt-0.5 text-[15px] font-medium text-forest-950">{v as string}</dd>
                    </div>
                  </div>
                )
              })}
            </dl>
            <Button block size="lg" className="mt-4" variant={rsvp ? 'subtle' : 'primary'} onClick={() => setRsvp(!rsvp)}>
              {rsvp ? 'Added to your reminders ✓' : 'Remind me (residents)'}
            </Button>
          </aside>
        </Shell>
      </section>
    </>
  )
}

/* ============================== FIND A HOME ============================== */

export function FindHome() {
  const [b, setB] = useState<string>('Any')
  const [floor, setFloor] = useState<string>('Any')
  const [open, setOpen] = useState<string | null>(() => new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('v'))
  const list = VACANCIES.filter((v) => (b === 'Any' || v.building === +b) && (floor === 'Any' || flatInfo(v.building, v.flat).floor === +floor))
  const v = VACANCIES.find((x) => x.id === open)
  return (
    <>
      <section data-nav="light" className="paper-texture pt-36 pb-12 md:pt-44">
        <Shell>
          <p className="eyebrow text-gold-ink">Find a Home · Approved rental availability</p>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-8">
            <h1 className="display text-[15vw] leading-[0.86] text-forest-950 md:text-[8.4vw] xl:text-[128px]">
              <SplitText text="Room to" trigger />
              <br />
              <em className="text-botanical">
                <SplitText text="belong." trigger delay={160} />
              </em>
            </h1>
            <p className="max-w-sm pb-3 text-[15px] leading-relaxed text-ink/75">Only flats approved by the society office appear here. Enquiries go through the office — no bookings, payments or private details online.</p>
          </div>
        </Shell>
      </section>
      <section data-nav="light" className="bg-ivory pb-24">
        <Shell className="grid gap-10 pt-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex flex-wrap items-end gap-3 rounded-[var(--radius-md)] border border-forest-900/12 bg-white/60 p-4">
              <SlidersHorizontal className="mb-3.5 size-4 text-stone" />
              <Select label="Building" value={b} onChange={(e) => setB(e.target.value)} options={['Any', ...BUILDINGS.map((k) => ({ value: String(k.id), label: k.code }))]} className="min-w-32 flex-1" />
              <Select label="Floor" value={floor} onChange={(e) => setFloor(e.target.value)} options={['Any', '1', '2', '3', '4', '5'].map((f) => ({ value: f, label: f === 'Any' ? 'Any floor' : `Floor ${f}` }))} className="min-w-32 flex-1" />
            </div>
            <div className="mt-6 flex items-center justify-between">
              <p className="text-[14px] text-stone" aria-live="polite">
                <span className="num font-medium text-forest-950">{list.length}</span> approved {list.length === 1 ? 'flat' : 'flats'}
              </p>
              <SampleTag>Sample listings</SampleTag>
            </div>
            <ul className="mt-4 flex flex-col gap-3">
              {list.map((x) => {
                const fi = flatInfo(x.building, x.flat)
                return (
                  <li key={x.id}>
                    <button onClick={() => setOpen(x.id)} className={cx('group grid w-full grid-cols-[1fr_auto] items-center gap-4 rounded-[var(--radius-md)] border p-5 text-left transition-all', open === x.id ? 'border-forest-900 bg-white' : 'border-forest-900/12 bg-white/50 hover:border-forest-900/40')}>
                      <div>
                        <p className="num display text-[34px] leading-none text-forest-950">{flatCode(x.building, x.flat)}</p>
                        <p className="mt-2 text-[13.5px] text-stone">Floor {fi.floor} · {fi.portion} portion · {x.availableFrom}</p>
                      </div>
                      <div className="text-right">
                        <p className="num text-[18px] font-medium text-forest-950">{bdt(x.rent)}</p>
                        <p className="text-[12px] text-stone">per month</p>
                      </div>
                    </button>
                  </li>
                )
              })}
            </ul>
            {list.length === 0 && (
              <EmptyState
                icon={<KeyRound className="size-6" />}
                title="No approved vacancies here"
                text="Nothing matches this building and floor right now. New listings appear once the society office approves them."
                action={<Button variant="outline" onClick={() => { setB('Any'); setFloor('Any') }}>Show all vacancies</Button>}
              />
            )}
          </div>
          <div className="lg:col-span-7">
            <div className="sticky top-24 rounded-[var(--radius-md)] border border-forest-900/12 bg-paper/60 p-4 md:p-6">
              <div className="mb-3 flex items-center justify-between">
                <p className="eyebrow text-stone">Estate map · vacancies highlighted</p>
                <Link to="/explore" className="text-[13px] font-medium text-forest-950 hover:underline">Open in 3D →</Link>
              </div>
              <EstatePlan theme="paper" highlight={list.map((x) => x.building)} selected={v?.building ?? null} dim onSelect={(id) => { setB(String(id)); setFloor('Any') }} showVacancies title="Estate map. Buildings with approved vacancies are highlighted and selectable." />
              <p className="mt-3 text-[12.5px] text-stone">Select a highlighted building to filter the list.</p>
            </div>
          </div>
        </Shell>
      </section>
      <Drawer
        open={!!v}
        onClose={() => setOpen(null)}
        title={v ? flatCode(v.building, v.flat) : ''}
        footer={
          <div className="flex flex-col gap-2">
            <Button block size="lg" to="/contact" arrow>
              Enquire with the society office
            </Button>
            <p className="text-center text-[12px] text-stone">Enquiries are handled in person or by email. No online booking or payment.</p>
          </div>
        }
      >
        {v &&
          (() => {
            const fi = flatInfo(v.building, v.flat)
            return (
              <div className="flex flex-col gap-6">
                <div className="flex items-center gap-2">
                  <Badge tone="forest" dot>Approved by society office</Badge>
                  <SampleTag />
                </div>
                <div>
                  <p className="num text-[36px] font-medium tracking-tight text-forest-950">{bdt(v.rent)}</p>
                  <p className="text-[13.5px] text-stone">Monthly rent, as listed · {v.availableFrom}</p>
                </div>
                <dl className="grid grid-cols-2 gap-3">
                  {[
                    ['Building', `B-${pad2(v.building)}`],
                    ['Flat', pad2(v.flat)],
                    ['Floor', String(fi.floor)],
                    ['Portion', fi.portion],
                    ['Staircase side', fi.side],
                    ['Listing', v.approvedOn],
                  ].map(([k, val]) => (
                    <div key={k} className="rounded-[3px] bg-paper/70 p-3">
                      <dt className="text-[12px] text-stone">{k}</dt>
                      <dd className="mt-0.5 text-[15px] font-medium text-forest-950">{val}</dd>
                    </div>
                  ))}
                </dl>
                <p className="text-[15px] leading-relaxed text-ink/80">{v.note}</p>
                <Alert tone="info" title="Privacy">Owner and resident details are never published. The office will arrange a viewing.</Alert>
              </div>
            )
          })()}
      </Drawer>
    </>
  )
}

/* ============================== CONTACT ============================== */

export function Contact() {
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const er: Record<string, string> = {}
    if (!String(f.get('name')).trim()) er.name = 'Please tell us your name.'
    if (!/^\S+@\S+\.\S+$/.test(String(f.get('email')))) er.email = 'Enter an email address like name@example.com.'
    if (String(f.get('message')).trim().length < 10) er.message = 'A few more words will help the office reply.'
    setErrors(er)
    if (Object.keys(er).length) return
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      setSent(true)
    }, 900)
  }
  return (
    <>
      <PageHero tone="forest" eyebrow="Contact & Office" title="Find us at" italic="Building 06, Flat 01." lead="The society office is on the ground floor of Building 06, a short walk from Gate 1 on Kallyanpur Notun Bazar Road." crumbs={[{ label: 'Home', to: '/' }, { label: 'Contact & Office' }]} />
      <section data-nav="light" className="bg-ivory py-16 md:py-24">
        <Shell className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="rounded-[var(--radius-md)] border border-forest-900/12 bg-paper/60 p-4 md:p-6">
              <EstatePlan theme="paper" selected={6} highlight={[]} dim showOffice title="Map showing the society office in Building 06, near Gate 1" />
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-stone">
                <span className="flex items-center gap-2"><span className="size-2.5 rounded-[1px] bg-gold" /> Building 06</span>
                <span className="flex items-center gap-2"><span className="size-2.5 rounded-full bg-brick" /> Society office, Flat 01</span>
                <span>Enter by Gate 1, then turn right at the first internal road.</span>
              </div>
            </div>
            <dl className="mt-10 grid gap-px overflow-hidden rounded-[var(--radius-md)] bg-forest-900/10 sm:grid-cols-2">
              {[
                [MapPin, 'Address', SOCIETY.address, null],
                [Mail, 'Email', SOCIETY.email, `mailto:${SOCIETY.email}`],
                [Phone, 'Office phone', 'Configured by the society office', null],
                [Clock, 'Office hours', 'Configured by the society office', null],
              ].map(([Icon, k, v, href]) => {
                const I = Icon as typeof Mail
                return (
                  <div key={k as string} className="flex gap-4 bg-ivory p-6">
                    <I className="mt-0.5 size-5 shrink-0 text-botanical" />
                    <div>
                      <dt className="text-[12.5px] text-stone">{k as string}</dt>
                      <dd className={cx('mt-1 text-[15.5px]', (v as string).startsWith('Configured') ? 'text-stone italic' : 'font-medium text-forest-950')}>
                        {href ? <a href={href as string} className="link-underline">{v as string}</a> : (v as string)}
                      </dd>
                    </div>
                  </div>
                )
              })}
            </dl>
            <p className="mt-4 flex items-start gap-2 text-[12.5px] text-stone">
              <Info className="mt-0.5 size-3.5 shrink-0" /> Address and email as printed on the society’s receipts. Phone and hours are editable in the administration portal and shown once confirmed.
            </p>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <h2 className="display text-[40px] leading-none text-forest-950">Write to the office</h2>
            <p className="mt-3 text-[14.5px] text-stone">For archive contributions, rental enquiries and general questions. Residents should use the portal for bills and maintenance.</p>
            {sent ? (
              <div className="mt-8">
                <Alert tone="success" title="Message sent">Thank you. The society office will reply by email. Reference KHE-C-1042 (sample).</Alert>
                <Button variant="outline" className="mt-4" onClick={() => setSent(false)}>Send another</Button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="mt-8 flex flex-col gap-5">
                <Field label="Your name" name="name" autoComplete="name" error={errors.name} />
                <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
                <Select label="Topic" name="topic" options={['General enquiry', 'Rental vacancy', 'Archive contribution', 'Accessibility']} />
                <TextArea label="Message" name="message" error={errors.message} />
                <Button type="submit" size="lg" loading={loading} arrow>
                  Send message
                </Button>
              </form>
            )}
          </div>
        </Shell>
      </section>
    </>
  )
}

/* ============================== LEGAL ============================== */

const LEGAL: Record<string, { title: string; italic: string; sections: [string, string][] }> = {
  privacy: {
    title: 'Privacy',
    italic: 'policy',
    sections: [
      ['What we collect', 'Residents provide their name, contact details, building and flat number, and verification documents when registering. Visitors to the public website are not asked for personal information unless they contact the office.'],
      ['What we never publish', 'Resident identities, occupancy, phone numbers and payment records are never shown on public pages, including the 3D explorer and rental listings.'],
      ['How it is used', 'Information is used only by the society office to verify residence, manage accounts, issue bills and notices, and respond to requests.'],
      ['Retention', 'Verification documents are kept only as long as needed to confirm residence. Residents may request a copy or correction of their data from the office.'],
      ['Contact', `Questions about privacy can be sent to ${SOCIETY.email} or raised at ${SOCIETY.office}.`],
    ],
  },
  terms: {
    title: 'Terms',
    italic: 'of use',
    sections: [
      ['Using this website', 'The public website shares information about Kallyanpur Housing Estate. Content may change as the society office updates notices, events and listings.'],
      ['Resident accounts', 'One active primary account is allowed per residential flat. Accounts are approved by the society office after verification. The society office flat (B-06, Flat 01) cannot be registered as a residence.'],
      ['Payments', 'Online payment providers have not yet been confirmed. Until then, dues continue to be paid at the society office and the portal shows records for reference.'],
      ['Rental listings', 'Listings show approved availability only. No bookings or rental payments are taken online.'],
      ['Conduct', 'Please be respectful in requests, lost and found posts and messages to the office.'],
    ],
  },
  accessibility: {
    title: 'Accessibility',
    italic: 'statement',
    sections: [
      ['Our goal', 'KHE aims to meet WCAG 2.2 level AA so that every resident — including elderly residents and people with limited technical experience — can use the website and portal.'],
      ['Motion', 'All cinematic animation respects your device’s reduced-motion setting. Scroll-driven scenes become simple, still frames.'],
      ['The 3D explorer', 'Every building, floor and flat in the 3D explorer can also be reached with the keyboard through lists, and through the 2D map alternative.'],
      ['Reading comfort', 'The resident portal offers larger text sizes and high-contrast focus outlines. Forms explain errors in plain language.'],
      ['Feedback', `If something is hard to use, please tell the office at ${SOCIETY.email}.`],
    ],
  },
}

export function Legal({ kind }: { kind: string }) {
  const d = LEGAL[kind]
  return (
    <>
      <PageHero tone="paper" eyebrow="Information" title={d.title} italic={d.italic} crumbs={[{ label: 'Home', to: '/' }, { label: `${d.title} ${d.italic}` }]} />
      <section data-nav="light" className="bg-ivory py-16 md:py-24">
        <Shell className="grid gap-12 lg:grid-cols-12">
          <nav aria-label="On this page" className="lg:col-span-3">
            <ul className="sticky top-24 flex flex-col gap-2 text-[14px]">
              {d.sections.map(([t], i) => (
                <li key={t}>
                  <a href={`#/${kind}`} onClick={(e) => { e.preventDefault(); document.getElementById(`s-${i}`)?.scrollIntoView({ behavior: 'smooth' }) }} className="text-stone hover:text-forest-950">
                    <span className="num mr-2 font-mono text-[11px]">{pad2(i + 1)}</span>
                    {t}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="max-w-2xl lg:col-span-7 lg:col-start-5">
            {d.sections.map(([t, body], i) => (
              <div key={t} id={`s-${i}`} className="border-t border-forest-900/12 py-8">
                <h2 className="display text-[32px] text-forest-950">{t}</h2>
                <p className="mt-3 text-[17px] leading-[1.75] text-ink/80">{body}</p>
              </div>
            ))}
            <p className="mt-4 text-[13px] text-stone">Draft for review by the society office. Last updated {fmtDate(new Date(), { month: 'long', year: 'numeric' })}.</p>
          </div>
        </Shell>
      </section>
    </>
  )
}

