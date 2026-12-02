import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight, Expand, X } from 'lucide-react'
import EstatePlan from '@/components/EstatePlan'
import { Button, cx } from '@/components/ui'
import { LogoMark } from '@/components/brand'
import { IMG, MEMORIES, ROOMS } from '@/lib/content'
import { SOCIETY, floorFlats, pad2 } from '@/lib/estate'
import { Counter, Reveal, SplitText } from '@/lib/motion'
import { Link } from '@/lib/router'
import { PageHero, SectionHead, Shell } from './shared'

/* ============================== ABOUT ============================== */

export function About() {
  const values = [
    ['Peace', 'A green pause in the middle of Dhaka. Quiet is something we protect together.'],
    ['Neighbourliness', 'Two hundred and forty households who know each other’s names, festivals and children.'],
    ['Greenery', 'Trees older than many residents. The canopy is part of the estate’s architecture.'],
    ['Care', 'From flood relief to Eid greetings, the estate looks after its own and beyond.'],
  ]
  return (
    <>
      <PageHero eyebrow="About KHE" title="Since 1984," italic="a living sanctuary." lead="Kallyanpur Housing Estate is a residential community of twelve buildings, gathered around a central field, a mosque and an old green canopy — managed by its own cooperative society." img={IMG.buildingsOvercast} alt="KHE residential buildings beside the central field under a cloudy sky" crumbs={[{ label: 'Home', to: '/' }, { label: 'About' }]} />

      <section data-nav="light" className="bg-ivory py-24 md:py-36">
        <Shell>
          <div className="grid gap-10 md:grid-cols-12">
            <Reveal className="md:col-span-5">
              <p className="eyebrow text-gold-ink">Identity</p>
              <p className="display mt-5 text-[40px] leading-[1.02] text-forest-950 md:text-[56px]">A little heaven in the heart of Dhaka.</p>
            </Reveal>
            <Reveal delay={150} className="flex flex-col gap-5 text-[17px] leading-[1.75] text-ink/80 md:col-span-5 md:col-start-8">
              <p>Beyond the gates on Kallyanpur Notun Bazar Road, the city softens. Children cross the field to school, elders walk the estate road at dusk, and the call to prayer carries over the trees from the estate mosque.</p>
              <p>The estate has been home to families since 1984. Many residents grew up here; some now raise their own children in the same buildings. That continuity is the quiet heart of KHE.</p>
            </Reveal>
          </div>
          <div className="mt-20 grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-sm)] bg-forest-900/12 md:grid-cols-6">
            {[
              [12, 'Buildings', 2],
              [240, 'Numbered flats', 0],
              [5, 'Floors each', 2],
              [2, 'Staircases each', 2],
              [2, 'Entrance gates', 2],
              [1984, 'Established', 0],
            ].map(([v, l, p]) => (
              <div key={l as string} className="bg-ivory p-6">
                <Counter to={v as number} pad={p as number} className="display text-[56px] leading-none text-forest-950" />
                <p className="mt-2 text-[13px] text-stone">{l}</p>
              </div>
            ))}
          </div>
        </Shell>
      </section>

      <section data-nav="dark" className="relative overflow-hidden bg-forest-950 py-24 text-ivory md:py-36">
        <div className="blueprint-grid absolute inset-0 opacity-70" />
        <Shell className="relative">
          <SectionHead tone="dark" n="01" eyebrow="The architecture" title={<>One building, <em className="text-sage">twelve times.</em></>} text="Every KHE building follows the same typology: five floors, split into a left and a right portion, each served by its own independent staircase. Flats are numbered 01 to 20." />
          <div className="mt-16 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] border-collapse text-center">
                  <caption className="sr-only">Flat arrangement viewed from the front</caption>
                  <thead>
                    <tr className="eyebrow text-ivory/50">
                      <th className="py-3 text-left font-normal">Floor</th>
                      <th className="font-normal" colSpan={2}>Left portion</th>
                      <th className="font-normal" colSpan={2}>Right portion</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[5, 4, 3, 2, 1].map((f) => (
                      <tr key={f} className="border-t border-ivory/10">
                        <th scope="row" className="num py-4 text-left font-mono text-[13px] font-normal text-ivory/60">F{f}</th>
                        {floorFlats(f).map((n, i) => (
                          <td key={n} className={cx('py-3', i === 1 && 'border-r border-dashed border-ivory/20')}>
                            <span className={cx('num display inline-flex h-12 w-16 items-center justify-center rounded-[3px] text-[26px]', n % 2 ? 'bg-gold/15 text-gold-soft' : 'bg-ivory/[0.06]')}>{pad2(n)}</span>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-5 flex items-center gap-3 text-[13.5px] text-ivory/60">
                <span className="inline-block size-3 rounded-[2px] bg-gold/40" /> Odd-numbered flats are always to the right of their staircase. Even-numbered flats are to the left.
              </p>
            </div>
            <div className="flex flex-col gap-4 lg:col-span-4 lg:col-start-9">
              <img src={IMG.reflection} alt="Two KHE buildings at blue hour, showing their stair cores and balconies" className="aspect-[4/3] w-full object-cover" />
              <p className="text-[12.5px] text-ivory/50">Photograph © Sohan Islam</p>
            </div>
          </div>
        </Shell>
      </section>

      <section data-nav="light" className="paper-texture py-24 md:py-36">
        <Shell>
          <SectionHead n="02" eyebrow="The plan" title={<>Drawn from the <em className="text-botanical">estate’s own map.</em></>} text="Translated from the plaque at the estate. Twelve buildings, two gates on Kallyanpur Notun Bazar Road, the playground and mosque, with Darus Salam Road to the west." />
          <Reveal className="mt-14 rounded-[var(--radius-md)] border border-forest-900/10 bg-ivory p-4 md:p-8">
            <EstatePlan theme="color" showOffice title="Estate plan with all twelve buildings, gates, playground and mosque" />
          </Reveal>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div className="flex items-center gap-4 text-[14px] text-ink/75">
              <img src={IMG.mapOriginal} alt="Photograph of the original estate plaque map" className="h-20 w-28 rounded-[3px] object-cover" />
              Original plaque map, translated from Bangla.
            </div>
            <p className="text-[14px] text-ink/75">The plaque places North at the bottom; this orientation has been kept so residents recognise it.</p>
            <Link to="/explore" className="group inline-flex items-center gap-2 self-center text-[15px] font-medium text-forest-950">
              Walk through it in 3D <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </Shell>
      </section>

      <section data-nav="light" className="bg-ivory py-24 md:py-36">
        <Shell>
          <SectionHead n="03" eyebrow="What we keep" title="Community values" />
          <ol className="mt-14 border-t border-forest-900/12">
            {values.map(([t, d], i) => (
              <Reveal as="li" key={t} delay={i * 80} className="grid gap-4 border-b border-forest-900/12 py-10 md:grid-cols-12 md:items-baseline">
                <span className="num eyebrow text-stone md:col-span-1">{pad2(i + 1)}</span>
                <span className="display text-[48px] leading-none text-forest-950 md:col-span-5 md:text-[72px]">{t}</span>
                <span className="max-w-md text-[16px] leading-relaxed text-ink/75 md:col-span-5 md:col-start-8">{d}</span>
              </Reveal>
            ))}
          </ol>
        </Shell>
      </section>

      <section data-nav="dark" className="bg-forest-900 py-24 text-ivory md:py-32">
        <Shell className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-6">
            <LogoMark tone="ivory" className="size-14" />
            <p className="eyebrow mt-8 text-gold">The society</p>
            <p className="display mt-4 text-[40px] leading-[1.02] md:text-[56px]">{SOCIETY.name}</p>
          </div>
          <dl className="grid grid-cols-2 gap-6 self-end md:col-span-5 md:col-start-8">
            {[
              ['Registration', SOCIETY.registration],
              ['Society office', SOCIETY.office],
              ['Address', SOCIETY.address],
              ['Established', '1984'],
            ].map(([k, v]) => (
              <div key={k} className="border-t border-ivory/15 pt-4">
                <dt className="eyebrow text-ivory/50">{k}</dt>
                <dd className="mt-2 text-[15px]">{v}</dd>
              </div>
            ))}
          </dl>
        </Shell>
      </section>
    </>
  )
}

/* ============================== COMMUNITY ============================== */

const STRANDS = [
  { id: 'sports', n: '01', title: 'Sports', italic: 'on our own field', text: 'Football finals, cricket cups, volleyball and badminton under floodlights. Tournaments are organised by the KHE Sports Club and watched from every balcony.', imgs: [IMG.footballCup, IMG.turfNight, IMG.volleyNight, IMG.badmintonPoster], tags: ['Football', 'Cricket — KHE CC', 'Badminton', 'Volleyball', 'Table tennis'] },
  { id: 'children', n: '02', title: 'Children', italic: 'at play', text: 'Sack races, musical chairs, the biscuit race, drawing exhibitions on the field — the games every KHE child remembers.', imgs: [IMG.sackRace, IMG.chairs, IMG.artWall, IMG.kidsMedals], tags: ['Sack race', 'Musical chairs', 'Art exhibitions', 'Prize-giving'] },
  { id: 'culture', n: '03', title: 'Culture', italic: 'and celebration', text: 'Pohela Boishakh mornings, Basanta Utsab in spring, painted alpona on the estate road, music nights and the year’s end on the field.', imgs: [IMG.dance, IMG.alpona, IMG.concert, IMG.kidsTradition], tags: ['Borsho Boron', 'Basanta Utsab', 'Alpona', 'Music nights'] },
  { id: 'faith', n: '04', title: 'Eid', italic: 'and faith', text: 'The estate mosque anchors daily life. On Eid, residents gather on the central field for Jamaat beneath the shamiana.', imgs: [IMG.eid, IMG.mosqueGate, IMG.mosqueDusk, IMG.mosqueHall], tags: ['Eid Jamaat', 'Estate mosque', 'Jummah'] },
  { id: 'care', n: '05', title: 'Care', italic: 'for one another', text: 'When floodwater rose, residents waded in with relief. National days are marked together, and tributes are laid with quiet respect.', imgs: [IMG.flood, IMG.minar, IMG.rally50, IMG.pressGate], tags: ['Flood relief', 'Ekushey tribute', 'Independence 50'] },
]

export function Community() {
  return (
    <>
      <PageHero eyebrow="Community" title="Life between" italic="the buildings." lead="Sport, childhood, culture, faith and care — the five strands that hold KHE together." img={IMG.groupGreen} alt="A large group of KHE residents gathered on the grass" crumbs={[{ label: 'Home', to: '/' }, { label: 'Community' }]}>
        <nav aria-label="Community sections" className="mt-10 flex flex-wrap gap-2">
          {STRANDS.map((s) => (
            <a key={s.id} href={`#/community`} onClick={(e) => { e.preventDefault(); document.getElementById(`c-${s.id}`)?.scrollIntoView({ behavior: 'smooth' }) }} className="rounded-full border border-ivory/30 px-4 py-2 text-[13px] text-ivory/85 transition-colors hover:border-ivory hover:bg-ivory/10">
              <span className="num mr-2 text-gold">{s.n}</span>
              {s.title}
            </a>
          ))}
          <Link to="/events" className="rounded-full bg-ivory px-4 py-2 text-[13px] font-medium text-forest-950 hover:bg-gold">
            Events calendar →
          </Link>
        </nav>
      </PageHero>
      {STRANDS.map((s, i) => {
        const dark = i % 2 === 1
        return (
          <section key={s.id} id={`c-${s.id}`} data-nav={dark ? 'dark' : 'light'} className={cx('py-24 md:py-36', dark ? 'bg-forest-900 text-ivory' : i === 4 ? 'paper-texture' : 'bg-ivory')}>
            <Shell>
              <div className="grid gap-10 md:grid-cols-12">
                <div className={cx('md:col-span-5', i % 2 === 1 && 'md:order-2 md:col-start-8')}>
                  <p className={cx('eyebrow', dark ? 'text-gold' : 'text-gold-ink')}>
                    <span className="num mr-3">{s.n}</span>Community
                  </p>
                  <h2 className={cx('display mt-4 text-[64px] leading-[0.88] md:text-[96px]', !dark && 'text-forest-950')}>
                    <SplitText text={s.title} />
                    <br />
                    <em className={dark ? 'text-sage' : 'text-botanical'}>
                      <SplitText text={s.italic} delay={120} />
                    </em>
                  </h2>
                  <p className={cx('mt-8 max-w-md text-[17px] leading-relaxed', dark ? 'text-ivory/70' : 'text-ink/75')}>{s.text}</p>
                  <div className="mt-8 flex flex-wrap gap-2">
                    {s.tags.map((t) => (
                      <span key={t} className={cx('rounded-full border px-3 py-1.5 text-[12.5px]', dark ? 'border-ivory/20 text-ivory/80' : 'border-forest-900/15 text-forest-900')}>
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <div className={cx('grid grid-cols-6 gap-3 md:col-span-7 md:gap-4', i % 2 === 1 && 'md:order-1')}>
                  {s.imgs.map((src, k) => (
                    <Reveal key={src} variant="mask" delay={k * 100} className={cx('overflow-hidden', ['col-span-6 aspect-[16/10] md:col-span-4', 'col-span-3 aspect-[3/4] md:col-span-2 md:mt-16', 'col-span-3 aspect-[3/4] md:col-span-2 md:-mt-10', 'col-span-6 aspect-[16/9] md:col-span-4'][k])}>
                      <img src={src} alt={`${s.title} at KHE`} loading="lazy" className="h-full w-full object-cover" />
                    </Reveal>
                  ))}
                </div>
              </div>
            </Shell>
          </section>
        )
      })}
      <section data-nav="dark" className="bg-forest-950 py-24 text-center text-ivory">
        <Shell>
          <p className="display text-[44px] leading-[1] md:text-[72px]">
            What’s happening <em className="text-gold-soft">next.</em>
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Button to="/events" variant="light" size="lg" arrow>
              See upcoming events
            </Button>
            <Button to="/memories" variant="outline-light" size="lg">
              Visit the Memories
            </Button>
          </div>
        </Shell>
      </section>
    </>
  )
}

/* ============================== MEMORIES ============================== */

function Lightbox({ items, index, onClose, onIndex }: { items: typeof MEMORIES; index: number; onClose: () => void; onIndex: (i: number) => void }) {
  const m = items[index]
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onIndex((index + 1) % items.length)
      if (e.key === 'ArrowLeft') onIndex((index - 1 + items.length) % items.length)
    }
    window.addEventListener('keydown', key)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', key)
      document.documentElement.style.overflow = ''
    }
  }, [index, items.length, onClose, onIndex])
  return (
    <div role="dialog" aria-modal="true" aria-label={`Photograph: ${m.title}`} className="fixed inset-0 z-[95] flex flex-col bg-charcoal text-ivory [animation:fade-in_400ms]" data-lenis-prevent>
      <div className="flex items-center justify-between px-5 py-4 md:px-10">
        <p className="num eyebrow text-ivory/60">
          {pad2(index + 1)} / {pad2(items.length)} · {ROOMS.find((r) => r.id === m.room)?.title}
        </p>
        <button onClick={onClose} autoFocus aria-label="Close gallery" className="flex size-11 items-center justify-center rounded-full border border-ivory/20 hover:border-ivory">
          <X className="size-5" />
        </button>
      </div>
      <div className="relative flex flex-1 items-center justify-center px-4 md:px-24">
        <img key={m.src + index} src={m.src} alt={m.title} className="max-h-[72svh] max-w-full object-contain [animation:fade-in_600ms]" />
        <button onClick={() => onIndex((index - 1 + items.length) % items.length)} aria-label="Previous photograph" className="absolute left-3 flex size-12 items-center justify-center rounded-full bg-ivory/10 hover:bg-ivory/20 md:left-8">
          <ChevronLeft className="size-5" />
        </button>
        <button onClick={() => onIndex((index + 1) % items.length)} aria-label="Next photograph" className="absolute right-3 flex size-12 items-center justify-center rounded-full bg-ivory/10 hover:bg-ivory/20 md:right-8">
          <ChevronRight className="size-5" />
        </button>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-4 px-5 py-6 md:px-10">
        <div>
          <p className="display text-[34px] leading-none">{m.title}</p>
          {m.caption && <p className="mt-2 text-[14px] text-ivory/60">{m.caption}</p>}
        </div>
        <p className="text-[12.5px] text-ivory/45">{m.credit ? `Photograph © ${m.credit}` : 'KHE community archive'}</p>
      </div>
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 pb-5 md:px-10">
        {items.map((it, i) => (
          <button key={it.src + i} onClick={() => onIndex(i)} aria-label={`Show ${it.title}`} className={cx('h-14 w-20 shrink-0 overflow-hidden rounded-[2px] transition-opacity', i === index ? 'opacity-100 ring-2 ring-gold' : 'opacity-40 hover:opacity-80')}>
            <img src={it.src} alt="" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  )
}

export function Memories() {
  const [room, setRoom] = useState<string>('all')
  const [open, setOpen] = useState<number | null>(null)
  const items = useMemo(() => (room === 'all' ? MEMORIES : MEMORIES.filter((m) => m.room === room)), [room])
  const rooms = room === 'all' ? ROOMS : ROOMS.filter((r) => r.id === room)
  // Each room has its own layout rhythm so the exhibition never repeats itself.
  const layouts = [
    ['md:col-span-5 md:row-span-2 aspect-[4/5]', 'md:col-span-4 aspect-[4/5] md:mt-24', 'md:col-span-3 aspect-[3/4]', 'md:col-span-7 aspect-[16/9]', 'md:col-span-5 aspect-[4/3] md:-mt-16', 'md:col-span-6 md:col-start-4 aspect-[16/10]'],
    ['md:col-span-8 aspect-[16/9]', 'md:col-span-4 aspect-[3/4] md:mt-20', 'md:col-span-4 aspect-[4/3]', 'md:col-span-4 aspect-[4/3] md:mt-12', 'md:col-span-4 aspect-[4/3]', 'md:col-span-6 md:col-start-7 aspect-[16/10]'],
    ['md:col-span-6 aspect-[4/3]', 'md:col-span-6 aspect-[4/3] md:mt-28', 'md:col-span-12 aspect-[21/9]', 'md:col-span-5 aspect-[4/3]', 'md:col-span-4 md:col-start-8 aspect-[4/5]'],
    ['md:col-span-12 aspect-[21/9]', 'md:col-span-4 aspect-square', 'md:col-span-4 aspect-square md:mt-16', 'md:col-span-4 aspect-square', 'md:col-span-6 md:col-start-4 aspect-[16/10]'],
    ['md:col-span-4 aspect-[4/5]', 'md:col-span-5 aspect-[3/4] md:mt-24', 'md:col-span-3 aspect-[4/5]', 'md:col-span-6 aspect-[16/10]', 'md:col-span-6 aspect-[16/10] md:mt-16', 'md:col-span-8 md:col-start-3 aspect-[16/9]'],
  ]
  return (
    <>
      <section data-nav="dark" className="relative overflow-hidden bg-charcoal pt-40 pb-16 text-ivory md:pt-48">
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
            <p className="max-w-md text-[16px] leading-relaxed text-ivory/65">Five rooms of photographs made by residents. Select any photograph to view it fullscreen; use the arrow keys to move through the exhibition.</p>
            <p className="num font-mono text-[12px] tracking-[0.14em] text-ivory/45">{pad2(MEMORIES.length)} PHOTOGRAPHS · 05 ROOMS</p>
          </div>
        </Shell>
        <div className="mt-14 border-y border-ivory/10">
          <Shell className="no-scrollbar flex gap-1 overflow-x-auto py-3" >
            {[{ id: 'all', title: 'All rooms' }, ...ROOMS].map((r) => (
              <button key={r.id} onClick={() => setRoom(r.id)} aria-pressed={room === r.id} className={cx('shrink-0 rounded-full px-4 py-2 text-[13px] transition-colors', room === r.id ? 'bg-ivory text-forest-950' : 'text-ivory/70 hover:bg-ivory/10 hover:text-ivory')}>
                {r.title}
              </button>
            ))}
          </Shell>
        </div>
      </section>
      <div data-nav="dark" className="bg-charcoal pb-24 text-ivory">
        {rooms.map((r) => {
          const ri = ROOMS.findIndex((x) => x.id === r.id)
          const list = items.filter((m) => m.room === r.id)
          return (
            <section key={r.id} aria-label={r.title} className="py-16 md:py-24">
              <Shell>
                <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-ivory/10 pb-6">
                  <div className="flex items-baseline gap-5">
                    <span className="num font-mono text-[12px] text-gold">ROOM {pad2(ri + 1)}</span>
                    <h2 className="display text-[44px] leading-none md:text-[64px]">{r.title}</h2>
                  </div>
                  <p className="max-w-sm text-[14.5px] text-ivory/55">{r.line}</p>
                </div>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-12 md:gap-5">
                  {list.map((m, k) => {
                    const gi = items.indexOf(m)
                    return (
                      <Reveal key={m.src + k} delay={(k % 3) * 90} className={cx('group', k % 3 === 0 ? 'col-span-2' : 'col-span-1', layouts[ri][k % layouts[ri].length].replace(/aspect-\S+/, ''))}>
                        <button onClick={() => setOpen(gi)} className="relative block w-full overflow-hidden text-left" aria-label={`Open ${m.title} fullscreen`}>
                          <img src={m.src} alt={m.title} loading="lazy" className={cx('w-full object-cover transition-transform duration-[1.4s] ease-[var(--ease-sanctuary)] group-hover:scale-[1.04]', layouts[ri][k % layouts[ri].length].match(/aspect-\S+/)?.[0])} />
                          <span className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-full bg-forest-950/60 opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
                            <Expand className="size-4" />
                          </span>
                        </button>
                        <p className="mt-3 flex items-baseline gap-3">
                          <span className="num font-mono text-[10px] text-gold">{pad2(gi + 1)}</span>
                          <span className="display text-[20px] md:text-[22px]">{m.title}</span>
                        </p>
                      </Reveal>
                    )
                  })}
                </div>
              </Shell>
            </section>
          )
        })}
        <Shell>
          <div className="mt-8 grid gap-6 rounded-[var(--radius-md)] border border-dashed border-ivory/20 p-8 md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <p className="display text-[32px]">Have a photograph from the early years?</p>
              <p className="mt-2 text-[14.5px] text-ivory/60">Albums are curated by the society office. Contributions are credited and verified before publication.</p>
            </div>
            <Button to="/contact" variant="light" arrow>
              Share with the office
            </Button>
          </div>
        </Shell>
      </div>
      {open !== null && <Lightbox items={items} index={open} onClose={() => setOpen(null)} onIndex={setOpen} />}
    </>
  )
}

