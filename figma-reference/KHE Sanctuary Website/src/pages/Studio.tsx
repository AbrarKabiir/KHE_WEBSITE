import { useState, type ReactNode } from 'react'
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Copy, ExternalLink, Minus, Plus, RotateCcw, Expand, Box, Map as MapIcon, Menu as MenuIcon } from 'lucide-react'
import EstatePlan from '@/components/EstatePlan'
import { LM_STAGES } from '@/components/LivingMap'
import { LogoMark, Lockup, Wordmark } from '@/components/brand'
import { Alert, Badge, BarChart, Breadcrumbs, Button, Checkbox, Donut, Drawer, EmptyState, Field, IconButton, LineChart, Modal, MonthCalendar, Pagination, Progress, Radio, SampleTag, SearchInput, Segmented, Select, Skeleton, Sparkline, Spinner, Table, Tabs, Toggle, Tooltip, cx } from '@/components/ui'
import { FlatPicker } from '@/pages/Auth'
import { ErrorState } from '@/pages/System'
import { BILL_HEADS, BILL_TOTAL, IMG, NOTICES, bdt } from '@/lib/content'
import { pad2 } from '@/lib/estate'
import { Link } from '@/lib/router'

/* ------------------------------ helpers ------------------------------ */

function lum(hex: string) {
  const c = hex.replace('#', '').match(/.{2}/g)!.map((x) => parseInt(x, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)))
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}

const PAGES = [
  ['overview', '00', 'Project Overview'],
  ['direction', '01', 'Moodboard & Creative Direction'],
  ['brand', '02', 'Brand Identity'],
  ['tokens', '03', 'Design System & Variables'],
  ['components', '04', 'Component Library'],
  ['desktop', '05', 'Public Website Desktop'],
  ['responsive', '06', 'Public Website Mobile & Tablet'],
  ['storyboard', '07', 'Cinematic Homepage Storyboard'],
  ['explorer', '08', 'Interactive 3D Estate Explorer'],
  ['auth', '09', 'Resident Authentication'],
  ['portal', '10', 'Resident Portal Desktop'],
  ['portal-mobile', '11', 'Resident Portal Mobile'],
  ['admin', '12', 'Administration Portal'],
  ['flows', '13', 'User Flows'],
  ['prototypes', '14', 'Interactive Prototypes'],
  ['motion', '15', 'Motion & Animation Specifications'],
  ['a11y', '16', 'Accessibility & Responsive Guidelines'],
  ['handoff', '17', 'Developer Handoff'],
  ['review', '18', 'Jury Review'],
] as const

function Section({ n, title, intro, children }: { n: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <div>
      <p className="eyebrow text-gold-ink">Page {n}</p>
      <h1 className="display mt-3 text-[48px] leading-[0.95] text-forest-950 md:text-[72px]">{title}</h1>
      {intro && <p className="mt-4 max-w-2xl text-[16.5px] leading-relaxed text-ink/75">{intro}</p>}
      <div className="mt-12 flex flex-col gap-14">{children}</div>
    </div>
  )
}
function Block({ title, note, children, className }: { title: string; note?: string; children: ReactNode; className?: string }) {
  return (
    <section className={className}>
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3 border-b border-forest-900/12 pb-3">
        <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-forest-950">{title}</h2>
        {note && <p className="text-[12.5px] text-stone">{note}</p>}
      </div>
      {children}
    </section>
  )
}
const Spec = ({ rows }: { rows: [string, ReactNode][] }) => (
  <dl className="grid gap-x-6 gap-y-2 text-[13px] sm:grid-cols-[180px_1fr]">
    {rows.map(([k, v]) => (
      <div key={k} className="contents">
        <dt className="font-mono text-[11.5px] tracking-wide text-stone uppercase">{k}</dt>
        <dd className="text-ink">{v}</dd>
      </div>
    ))}
  </dl>
)
const Frame = ({ label, children, className, dark }: { label: string; children: ReactNode; className?: string; dark?: boolean }) => (
  <figure className={cx('flex flex-col gap-2', className)}>
    <div className={cx('overflow-hidden rounded-[6px] border', dark ? 'border-ivory/10 bg-forest-950' : 'border-forest-900/10 bg-white')}>{children}</div>
    <figcaption className="font-mono text-[10.5px] tracking-[0.12em] text-stone uppercase">{label}</figcaption>
  </figure>
)

/* ------------------------------ 00 overview ------------------------------ */

const SCREENS = {
  'Public website': [['/', 'Home — 9 cinematic chapters'], ['/explore', 'Explore — 3D estate explorer'], ['/about', 'About KHE'], ['/community', 'Community'], ['/events', 'Events'], ['/events/badminton', 'Event detail'], ['/memories', 'Memories exhibition'], ['/notices', 'Notice board'], ['/notices/water-interruption', 'Notice detail'], ['/find-a-home', 'Find a Home'], ['/contact', 'Contact & Office'], ['/privacy', 'Privacy policy'], ['/terms', 'Terms of use'], ['/accessibility', 'Accessibility'], ['/nowhere', 'Branded 404'], ['/maintenance', 'Maintenance']],
  'Resident authentication': [['/portal/login', 'Login'], ['/portal/register', 'Registration (building → flat → details → verification → review)'], ['/portal/status/pending', 'Approval pending'], ['/portal/status/approved', 'Approved'], ['/portal/status/rejected', 'Rejected'], ['/portal/forgot', 'Forgot password + code'], ['/portal/reset', 'Reset password'], ['/portal/status/suspended', 'Account suspended'], ['/portal/status/logged-out', 'Secure logout']],
  'Resident portal': [['/portal', 'Dashboard'], ['/portal/flat', 'My flat'], ['/portal/bills', 'Bills & outstanding'], ['/portal/bills/' + 'INV', 'Invoice detail'], ['/portal/pay/INV', 'Payment method → confirm → success / failure'], ['/portal/history', 'Payment history'], ['/portal/receipt/INV', 'Receipt preview'], ['/portal/maintenance', 'Maintenance requests'], ['/portal/maintenance/new', 'Submit request'], ['/portal/maintenance/MR-118', 'Tracking'], ['/portal/notices', 'Resident notices'], ['/portal/notifications', 'Notifications'], ['/portal/events', 'Events'], ['/portal/passes', 'Visitor passes'], ['/portal/lost-found', 'Lost & found'], ['/portal/emergency', 'Emergency contacts'], ['/portal/id', 'Digital resident ID'], ['/portal/profile', 'Profile'], ['/portal/settings', 'Settings']],
  Administration: [['/admin/login', 'Admin login + 2-step'], ['/admin', 'Dashboard'], ['/admin/buildings', 'Buildings'], ['/admin/flats', 'Flats'], ['/admin/residents', 'Residents'], ['/admin/approvals', 'Pending registrations'], ['/admin/approvals/R-0612', 'Verification detail'], ['/admin/vacancies', 'Rental vacancies'], ['/admin/invoices', 'Invoice generation'], ['/admin/billing', 'Billing'], ['/admin/payments', 'Payment records'], ['/admin/reconciliation', 'Reconciliation'], ['/admin/reports', 'Reports'], ['/admin/maintenance', 'Maintenance board'], ['/admin/notices', 'Notices'], ['/admin/events', 'Events'], ['/admin/gallery', 'Gallery'], ['/admin/media', 'Media uploads'], ['/admin/passes', 'Visitor passes'], ['/admin/staff', 'Staff'], ['/admin/roles', 'Roles & permissions'], ['/admin/audit', 'Audit log'], ['/admin/settings', 'System settings']],
} as const
const fixInv = (p: string) => p.replace('/INV', `/INV-${new Date().getFullYear()}-2266`)

function Overview() {
  return (
    <Section n="00" title="Project overview" intro="KHE — The Living Sanctuary. A complete digital experience for Kallyanpur Housing Estate: a cinematic public website, a signature Living Map, a 3D estate explorer, a resident portal and a society administration portal — built as a working, responsive prototype.">
      <div className="grid gap-4 md:grid-cols-4">
        {[
          ['Concept', 'A Living Sanctuary Since 1984'],
          ['Tagline', 'A little heaven in the heart of Dhaka.'],
          ['Estate', '12 buildings · 240 flats · 2 gates · 1 mosque'],
          ['Screens', `${Object.values(SCREENS).reduce((s, l) => s + l.length, 0)} live screens + states`],
        ].map(([k, v]) => (
          <div key={k} className="rounded-[8px] border border-forest-900/10 bg-white p-5">
            <p className="eyebrow text-stone">{k}</p>
            <p className="display mt-3 text-[26px] leading-[1.05] text-forest-950">{v}</p>
          </div>
        ))}
      </div>
      <Block title="Sources & honesty" note="What is real, sample or conceptual">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-[8px] bg-botanical/10 p-5 text-[14px]"><p className="font-semibold">Supplied & accurate</p><p className="mt-2 text-ink/75">All 80 community photographs, the estate plaque map (translated), the society name, registration 234/84, address and email from the printed receipt, bill heads from the receipt, the confirmed building and flat arrangement.</p></div>
          <div className="rounded-[8px] bg-gold/15 p-5 text-[14px]"><p className="font-semibold">Sample data (labelled)</p><p className="mt-2 text-ink/75">Residents, notices, events dates, vacancies, rents, invoices, payments, maintenance, passes and analytics. Every screen marks these with a dashed “Sample” tag.</p></div>
          <div className="rounded-[8px] bg-brick/10 p-5 text-[14px]"><p className="font-semibold">Conceptual (labelled)</p><p className="mt-2 text-ink/75">One generated image of a Dhaka street in Chapter 02, marked “Conceptual image · Not KHE”. Payment providers are generic slots. Phone and hours are configurable placeholders.</p></div>
        </div>
      </Block>
      <Block title="Screen inventory" note="Every item opens the live screen">
        <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-4">
          {Object.entries(SCREENS).map(([g, list]) => (
            <div key={g}>
              <p className="mb-3 text-[13px] font-semibold text-forest-950">{g} <span className="num font-normal text-stone">· {list.length}</span></p>
              <ul className="flex flex-col gap-1.5 text-[13px]">
                {list.map(([to, l]) => (
                  <li key={to}><Link to={fixInv(to)} className="group flex items-start gap-2 text-ink/80 hover:text-forest-950"><ArrowRight className="mt-0.5 size-3.5 shrink-0 text-stone transition-transform group-hover:translate-x-0.5" />{l}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Block>
    </Section>
  )
}

/* ------------------------------ 01 direction ------------------------------ */

function Direction() {
  return (
    <Section n="01" title="Moodboard & creative direction" intro="Nature, architecture, light and memory are the materials. The interface is futuristic through behaviour — depth, line, motion — never through neon.">
      <Block title="Moodboard" note="All photographs supplied by the KHE community">
        <div className="grid grid-cols-6 gap-2 md:grid-rows-[200px_200px_160px]">
          {[[IMG.hero, 'col-span-3 row-span-2', 'Foreground green, architecture behind'], [IMG.reflection, 'col-span-3 md:col-span-2', 'Blue hour, reflection'], [IMG.raincoat, 'col-span-2 md:col-span-1 md:row-span-2', 'Childhood, monsoon'], [IMG.festiveNight, 'col-span-2', 'Warm light, night'], [IMG.alpona, 'col-span-3', 'Craft & colour'], [IMG.eid, 'col-span-2', 'Faith & togetherness'], [IMG.shiuli, 'col-span-1', 'Texture']].map(([src, c, l]) => (
            <figure key={src} className={cx('group relative overflow-hidden rounded-[4px]', c)}>
              <img src={src} alt={l} className="h-full w-full object-cover" />
              <figcaption className="absolute bottom-2 left-2 rounded-[2px] bg-forest-950/70 px-2 py-0.5 font-mono text-[10px] tracking-wide text-ivory">{l}</figcaption>
            </figure>
          ))}
        </div>
      </Block>
      <Block title="Four pillars">
        <div className="grid gap-4 md:grid-cols-4">
          {[['Nature as material', 'Photography and greenery carry the brand. UI recedes so the canopy can lead.'], ['Architecture as rhythm', 'The building typology — five floors, two stairs, twenty flats — becomes grids, numerals and line drawings.'], ['Light as time', 'Day and evening states, golden accents, film grain and blue-hour palettes mark the passing of years.'], ['Memory as warmth', 'Archival textures, serif italics and dated captions make the site feel remembered, not manufactured.']].map(([t, d], i) => (
            <div key={t} className="border-t-2 border-forest-900 pt-4">
              <p className="num font-mono text-[11px] text-gold-ink">{pad2(i + 1)}</p>
              <p className="display mt-2 text-[28px] leading-[1.02] text-forest-950">{t}</p>
              <p className="mt-2 text-[14px] leading-relaxed text-ink/75">{d}</p>
            </div>
          ))}
        </div>
      </Block>
      <div className="grid gap-6 md:grid-cols-2">
        <Block title="Emotional targets">
          <div className="flex flex-wrap gap-2">{['Peace', 'Nostalgia', 'Happiness', 'Belonging', 'Curiosity', 'Trust', 'Warmth', 'Home'].map((e) => <span key={e} className="display rounded-full border border-forest-900/15 px-4 py-1.5 text-[20px] text-forest-950 italic">{e}</span>)}</div>
        </Block>
        <Block title="Deliberately avoided">
          <ul className="grid grid-cols-2 gap-2 text-[13.5px] text-ink/75">{['SaaS layouts on public pages', 'Heavy glassmorphism', 'Repeating card grids', 'Random gradients', 'Pill-shaped everything', 'Stock photography', 'Purple “AI” palettes', 'Decoration without meaning'].map((a) => <li key={a} className="flex items-center gap-2"><Minus className="size-3.5 text-brick-ink" />{a}</li>)}</ul>
        </Block>
      </div>
    </Section>
  )
}

/* ------------------------------ 02 brand ------------------------------ */

function Brand() {
  return (
    <Section n="02" title="Brand identity" intro="An original mark drawn from the estate itself: a gable roof for home, two upright strokes for each building’s two independent staircases, a ground line, a new leaf at the apex and the 1984 sun.">
      <Block title="Primary mark & construction">
        <div className="grid gap-6 md:grid-cols-[1.1fr_1fr]">
          <div className="relative flex aspect-[4/3] items-center justify-center rounded-[8px] bg-ivory [background-image:linear-gradient(rgba(16,44,33,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(16,44,33,.06)_1px,transparent_1px)] [background-size:24px_24px]">
            <LogoMark className="size-64" />
            {[['Gable — home', 'top-[22%] left-[8%]'], ['Two staircases', 'bottom-[30%] left-[6%]'], ['Ground line', 'bottom-[14%] right-[10%]'], ['Leaf — growth', 'top-[8%] left-[44%]'], ['Sun — 1984', 'top-[16%] right-[10%]']].map(([l, p]) => (
              <span key={l} className={cx('absolute rounded-[2px] bg-forest-950 px-2 py-1 font-mono text-[10px] tracking-wide text-ivory', p)}>{l}</span>
            ))}
          </div>
          <div className="flex flex-col gap-4">
            <Spec rows={[['Grid', '48 × 48 units, 2.6u stroke'], ['Clear space', 'Height of the sun (8.4u) on all sides'], ['Minimum size', 'Mark 16 px · lockup 96 px wide'], ['Wordmark', 'Instrument Serif, +2% tracking'], ['Descriptor', 'Geist Mono, 18% tracking, uppercase']]} />
            <div className="mt-2 flex items-center gap-4 rounded-[8px] border border-dashed border-forest-900/20 p-4">
              <img src={IMG.logoOriginal} alt="The community’s existing KHE logo" className="size-20 rounded-[4px] object-contain" />
              <p className="text-[13px] leading-relaxed text-stone">The community’s existing logo (tree, home and swing) inspired the mark’s themes. The new mark distils it into a geometry that works at 16 px and in a single colour.</p>
            </div>
          </div>
        </div>
      </Block>
      <Block title="Variations">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Frame label="Primary — on ivory"><div className="flex h-40 items-center justify-center bg-ivory"><Wordmark /></div></Frame>
          <Frame label="Reversed — on forest" dark><div className="flex h-40 items-center justify-center"><Wordmark tone="ivory" /></div></Frame>
          <Frame label="Gold — ceremonial"><div className="flex h-40 items-center justify-center bg-charcoal"><LogoMark tone="gold" className="size-16" /></div></Frame>
          <Frame label="Mono — print & stamps"><div className="flex h-40 items-center justify-center bg-paper"><LogoMark tone="ink" leaf={false} className="size-16" /></div></Frame>
          <Frame label="Stacked lockup" className="col-span-2"><div className="flex h-56 items-center justify-center bg-ivory"><Lockup /></div></Frame>
          <Frame label="Stacked — reversed" className="col-span-2" dark><div className="flex h-56 items-center justify-center"><Lockup tone="ivory" /></div></Frame>
        </div>
      </Block>
      <Block title="Favicon & app icon concept">
        <div className="flex flex-wrap items-end gap-6">
          {[16, 32, 64, 180].map((s) => (
            <div key={s} className="flex flex-col items-center gap-2">
              <div className="flex items-center justify-center rounded-[22%] bg-forest-900" style={{ width: Math.max(s, 24), height: Math.max(s, 24) }}>
                <LogoMark tone="ivory" className="size-[72%]" leaf={s >= 32} />
              </div>
              <span className="num font-mono text-[11px] text-stone">{s}px</span>
            </div>
          ))}
          <p className="max-w-sm text-[13px] text-stone">Below 32 px the leaf is removed and strokes are snapped to whole pixels. The favicon uses the forest tile so it reads in light and dark browser chrome.</p>
        </div>
      </Block>
      <Block title="Photography & illustration guidelines">
        <div className="grid gap-4 md:grid-cols-2">
          <ul className="flex flex-col gap-2 text-[14px] text-ink/80">
            {['Real residents and places only; credit photographers (e.g. © Sohan Islam).', 'Grade toward warm highlights and deep greens: saturation −10–25%, slight sepia.', 'Prefer layered depth: foliage in the foreground, architecture behind.', 'People shown at community scale; never caption private identities.', 'Strip location metadata on upload; export 1680 px long edge, quality 74.'].map((t) => <li key={t} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-botanical" />{t}</li>)}
          </ul>
          <ul className="flex flex-col gap-2 text-[14px] text-ink/80">
            {['Line illustration only: 1–2 px ivory or forest strokes that draw on.', 'Derive every drawing from real geometry — the plan, the elevation.', 'Gold reserved for selection, vacancies and moments of ceremony.', 'Brick for the society office and urgent states only.', 'No mascots, clip-art or generic icons in storytelling surfaces.'].map((t) => <li key={t} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-botanical" />{t}</li>)}
          </ul>
        </div>
      </Block>
    </Section>
  )
}

/* ------------------------------ 03 tokens ------------------------------ */

const COLORS = [
  ['forest-950', '#0a1c14', 'Night ink — cinematic backgrounds'],
  ['forest-900', '#102c21', 'Deep Forest — primary brand'],
  ['forest-700', '#214a36', 'Hover, depth'],
  ['botanical', '#426b45', 'Botanical Green — success, italics'],
  ['sage', '#a4b89a', 'Soft Sage — on-dark secondary'],
  ['mist', '#dbe3d3', 'Info surfaces'],
  ['ivory', '#f5f2e9', 'Warm Ivory — page'],
  ['paper', '#ece6d6', 'Archival surfaces'],
  ['gold', '#c5a46d', 'Heritage Gold — selection, accents'],
  ['gold-ink', '#7d5f2c', 'Gold for text on ivory (AA)'],
  ['brick', '#b5573b', 'Building trim — office, alerts'],
  ['brick-ink', '#9a4630', 'Errors & destructive (AA)'],
  ['charcoal', '#18221d', 'Architectural Charcoal'],
  ['stone', '#5d6a62', 'Secondary text'],
] as const

function Tokens() {
  const [copied, setCopied] = useState(false)
  const json = JSON.stringify({ color: Object.fromEntries(COLORS.map(([k, v]) => [k, v])), font: { display: 'Instrument Serif', sans: 'Geist', mono: 'Geist Mono' }, space: [4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192], radius: { xs: 2, sm: 4, md: 8, lg: 14 }, ease: { sanctuary: 'cubic-bezier(0.22,1,0.36,1)', cinema: 'cubic-bezier(0.83,0,0.17,1)', outExpo: 'cubic-bezier(0.16,1,0.3,1)' } }, null, 2)
  return (
    <Section n="03" title="Design system & variables" intro="One token set drives the public site, the portal and the administration app. Semantic names map to the palette so light and dark treatments stay consistent.">
      <Block title="Colour" note="Contrast ratios computed live against ivory and forest-950">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
          {COLORS.map(([k, v, r]) => {
            const ci = contrast(v, '#f5f2e9')
            const cd = contrast(v, '#0a1c14')
            return (
              <div key={k} className="overflow-hidden rounded-[6px] border border-forest-900/10 bg-white">
                <div className="h-24" style={{ background: v }} />
                <div className="p-3">
                  <p className="text-[13px] font-semibold">{k}</p>
                  <p className="num font-mono text-[11.5px] text-stone uppercase">{v}</p>
                  <p className="mt-1 text-[11.5px] leading-snug text-stone">{r}</p>
                  <p className="num mt-2 flex gap-2 font-mono text-[10.5px]">
                    <span className={ci >= 4.5 ? 'text-botanical' : 'text-stone'}>Iv {ci.toFixed(1)}</span>
                    <span className={cd >= 4.5 ? 'text-botanical' : 'text-stone'}>Fo {cd.toFixed(1)}</span>
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </Block>
      <Block title="Typography" note="Instrument Serif · Geist · Geist Mono">
        <div className="flex flex-col divide-y divide-forest-900/10">
          {[['Display XL', 'display text-[96px] leading-[0.9]', 'clamp(64px, 9.4vw, 140px) / 0.86 / −2%', 'KHE.'], ['Display L', 'display text-[64px] leading-[0.95]', '64 / 0.95 / −2%', 'A world of its own.'], ['Display M', 'display text-[40px] leading-[1]', '40 / 1.0', 'Twelve buildings, one plan.'], ['Title', 'text-[20px] font-semibold tracking-[-0.01em]', 'Geist 20 / 600', 'Outstanding dues'], ['Body L', 'text-[17px] leading-[1.7]', 'Geist 17 / 1.7', 'Generations of children have learned to ride on the same patch of grass.'], ['Body', 'text-[14.5px] leading-relaxed', 'Geist 14.5 / 1.6', 'Payments continue to be accepted at the society office.'], ['Eyebrow', 'eyebrow', 'Geist Mono 11 / 18% / caps', 'Chapter 03 · The Living Map'], ['Numerals', 'num text-[44px] font-medium tracking-[-0.02em]', 'Geist 500 · tabular lining', '৳ 3,500']].map(([n, c, spec, s]) => (
            <div key={n} className="grid items-baseline gap-2 py-5 md:grid-cols-[160px_1fr_220px]">
              <span className="text-[12.5px] font-medium text-stone">{n}</span>
              <span className={cx(c, 'text-forest-950')}>{s}</span>
              <span className="font-mono text-[11px] text-stone">{spec}</span>
            </div>
          ))}
        </div>
      </Block>
      <div className="grid gap-10 md:grid-cols-2">
        <Block title="Spacing (4 px base)">
          <div className="flex flex-col gap-2">
            {[4, 8, 12, 16, 24, 32, 48, 64, 96, 128].map((s, i) => (
              <div key={s} className="flex items-center gap-3 text-[12px]">
                <span className="num w-14 font-mono text-stone">space-{i + 1}</span>
                <span className="h-3 rounded-[1px] bg-forest-900" style={{ width: s * 2 }} />
                <span className="num font-mono">{s}px</span>
              </div>
            ))}
          </div>
        </Block>
        <Block title="Grid, radius & elevation">
          <Spec rows={[['Desktop 1440', '12 col · 40 px margin · 24 px gutter · max 1560'], ['Large 1920', '12 col · centred 1680 container'], ['Laptop 1280', '12 col · 40 px margin · 20 px gutter'], ['Tablet 768', '8 col · 24 px margin · 16 px gutter'], ['Mobile 390/360', '4 col · 20 px margin · 12 px gutter'], ['Radius', 'xs 2 · sm 4 (controls) · md 8 (panels) · lg 14 (portal cards)'], ['Elevation', 'e1 hairline · e2 hover/raised · e3 dialogs & 3D panels']]} />
          <div className="mt-5 flex gap-4">
            {['var(--shadow-e1)', 'var(--shadow-e2)', 'var(--shadow-e3)'].map((s, i) => <div key={s} className="flex h-20 flex-1 items-center justify-center rounded-[8px] bg-white font-mono text-[11px]" style={{ boxShadow: s }}>e{i + 1}</div>)}
          </div>
        </Block>
      </div>
      <Block title="Light & dark treatments">
        <div className="grid gap-3 md:grid-cols-3">
          {[['Ivory — public & portal', 'bg-ivory text-forest-950 border border-forest-900/10'], ['Forest — cinematic & blueprint', 'bg-forest-950 text-ivory'], ['Charcoal — exhibition & admin chrome', 'bg-charcoal text-ivory']].map(([l, c]) => (
            <div key={l} className={cx('rounded-[8px] p-6', c)}>
              <p className="eyebrow opacity-60">{l}</p>
              <p className="display mt-4 text-[34px] leading-none">Others become <em>home.</em></p>
              <div className="mt-5 flex gap-2"><span className="h-9 rounded-[4px] bg-gold px-3 text-[13px] leading-9 font-medium text-forest-950">Primary</span><span className="h-9 rounded-[4px] border border-current/30 px-3 text-[13px] leading-9">Secondary</span></div>
            </div>
          ))}
        </div>
      </Block>
      <Block title="Token export" note="Paste into Figma variables, Tailwind @theme or Spring/Next config">
        <div className="relative">
          <pre className="thin-scrollbar max-h-80 overflow-auto rounded-[8px] bg-forest-950 p-5 font-mono text-[12px] leading-relaxed text-sage">{json}</pre>
          <Button size="sm" variant="light" className="absolute top-3 right-3" icon={copied ? <Check className="size-4" /> : <Copy className="size-4" />} onClick={() => { navigator.clipboard?.writeText(json); setCopied(true) }}>{copied ? 'Copied' : 'Copy'}</Button>
        </div>
      </Block>
    </Section>
  )
}

/* ------------------------------ 04 components ------------------------------ */

function Components() {
  const [modal, setModal] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [flat, setFlat] = useState<number | null>(7)
  const [chk, setChk] = useState(true)
  const [tg, setTg] = useState(true)
  const [seg, setSeg] = useState('day')
  const [tab, setTab] = useState('a')
  const [page, setPage] = useState(2)
  const [q, setQ] = useState('B-06')
  const [r, setR] = useState('owner')
  const [day, setDay] = useState<Date | null>(new Date())
  return (
    <Section n="04" title="Component library" intro="Every component below is the production component, rendered live with its variants and states. Names follow Category / Component / Variant / State.">
      <Block title="Buttons" note="Default · hover · focus (Tab) · disabled · loading">
        <div className="flex flex-col gap-4">
          {(['primary', 'gold', 'outline', 'ghost', 'subtle', 'danger'] as const).map((v) => (
            <div key={v} className="flex flex-wrap items-center gap-3">
              <span className="w-24 font-mono text-[11px] text-stone">{v}</span>
              <Button variant={v} size="sm">Small</Button>
              <Button variant={v}>Medium</Button>
              <Button variant={v} size="lg" arrow>With arrow</Button>
              <Button variant={v} disabled>Disabled</Button>
              <Button variant={v} loading>Loading</Button>
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-3 rounded-[8px] bg-forest-950 p-4">
            <span className="w-24 font-mono text-[11px] text-ivory/50">on dark</span>
            <Button variant="light" arrow>Explore KHE</Button>
            <Button variant="outline-light">Resident Portal</Button>
            <IconButton label="Zoom in" tone="glass"><Plus className="size-4" /></IconButton>
            <IconButton label="Rotate" tone="glass"><RotateCcw className="size-4" /></IconButton>
          </div>
        </div>
      </Block>
      <Block title="Form fields" note="Default · focus · error · success · disabled · optional">
        <div className="grid gap-5 md:grid-cols-3">
          <Field label="Full name" placeholder="As on your national ID" hint="Helper text explains the field." />
          <Field label="Mobile number" defaultValue="0170000" error="Enter an 11-digit number starting with 01." />
          <Field label="Password" type="password" defaultValue="sanctuary84" success="Strong enough" />
          <Field label="Flat" value="B-04 / 07" disabled hint="Contact the office to change." />
          <Field label="Email" optional placeholder="name@example.com" />
          <Select label="Dropdown" options={['General enquiry', 'Rental vacancy', 'Archive contribution']} />
          <SearchInput value={q} onChange={setQ} placeholder="Search flats" />
          <div className="flex flex-col gap-2"><Checkbox label="Checkbox — checked" checked={chk} onChange={setChk} /><Checkbox label="Checkbox — disabled" checked={false} onChange={() => {}} disabled /><Toggle label="Toggle" checked={tg} onChange={setTg} /></div>
          <div className="flex flex-col gap-2"><Radio name="r" label="Owner" description="Radio — selected" checked={r === 'owner'} onChange={() => setR('owner')} /><Radio name="r" label="Tenant" checked={r === 'tenant'} onChange={() => setR('tenant')} /></div>
        </div>
      </Block>
      <div className="grid gap-10 md:grid-cols-2">
        <Block title="Date picker">
          <div className="max-w-sm rounded-[8px] border border-forest-900/10 bg-white p-4"><MonthCalendar month={new Date()} marks={[new Date(new Date().setDate(16))]} selected={day} onSelect={setDay} /></div>
        </Block>
        <Block title="Navigation">
          <div className="flex flex-col gap-5">
            <Tabs value={tab} onChange={setTab} tabs={[{ value: 'a', label: 'Outstanding', count: 2 }, { value: 'b', label: 'All bills', count: 8 }, { value: 'c', label: 'Receipts' }]} />
            <Segmented label="Environment" value={seg} onChange={setSeg} options={[{ value: 'day', label: 'Day' }, { value: 'evening', label: 'Evening' }]} />
            <Breadcrumbs items={[{ label: 'Estate', to: '/studio/components' }, { label: 'B-06', to: '/studio/components' }, { label: 'Floor 3' }]} />
            <Pagination page={page} pages={6} onChange={setPage} />
          </div>
        </Block>
      </div>
      <Block title="Feedback" note="Badges · alerts · tooltips · progress">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2"><Badge tone="forest" dot>Verified</Badge><Badge tone="gold" dot>Due</Badge><Badge tone="brick" dot>Overdue</Badge><Badge tone="sage">Assigned</Badge><Badge>Neutral</Badge><SampleTag /></div>
          <div className="grid gap-3 md:grid-cols-2"><Alert tone="info" title="Information">Neutral guidance.</Alert><Alert tone="success" title="Payment received">Receipt sent by SMS.</Alert><Alert tone="warning" title="Urgent notice">Water supply interruption.</Alert><Alert tone="error" title="We couldn’t sign you in">Check the password and try again.</Alert></div>
          <div className="flex items-center gap-6"><Tooltip label="Approved rental vacancy"><Button variant="outline" size="sm">Hover or focus me</Button></Tooltip><div className="w-64"><Progress value={64} /></div><Spinner /></div>
        </div>
      </Block>
      <Block title="Overlays">
        <div className="flex gap-3"><Button variant="outline" onClick={() => setModal(true)}>Open modal</Button><Button variant="outline" onClick={() => setDrawer(true)}>Open drawer</Button></div>
        <Modal open={modal} onClose={() => setModal(false)} title="Confirm invoice generation" footer={<><Button variant="ghost" onClick={() => setModal(false)}>Cancel</Button><Button onClick={() => setModal(false)}>Generate</Button></>}>Financially sensitive actions always confirm with a summary and, when large, a typed confirmation.</Modal>
        <Drawer open={drawer} onClose={() => setDrawer(false)} title="B-02 / 07">Drawers hold contextual detail without leaving the page.</Drawer>
      </Block>
      <Block title="Data display" note="Table · charts">
        <div className="grid gap-6 xl:grid-cols-2">
          <div className="rounded-[8px] border border-forest-900/10 bg-white"><Table dense rows={BILL_HEADS} rowKey={(h) => h.key} columns={[{ key: 'l', header: 'Head', render: (h) => h.label }, { key: 'a', header: 'Amount', align: 'right', render: (h) => <span className="num">{bdt(h.amount)}</span> }]} /></div>
          <div className="rounded-[8px] border border-forest-900/10 bg-white p-5"><BarChart data={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((l, i) => ({ label: l, value: [3500, 3500, 3650, 3500, 3500, 3500][i] }))} format={bdt} /></div>
          <div className="rounded-[8px] border border-forest-900/10 bg-white p-5"><LineChart labels={['W1', 'W2', 'W3', 'W4']} series={[{ label: 'Collected', color: '#102c21', fill: true, values: [120, 260, 410, 540] }, { label: 'Expected', color: '#c5a46d', values: [180, 360, 540, 720] }]} /></div>
          <div className="flex items-center justify-around rounded-[8px] border border-forest-900/10 bg-white p-5"><Donut label="82%" sub="verified" parts={[{ value: 82, color: '#102c21', label: 'Verified' }, { value: 18, color: '#c5a46d', label: 'Unregistered' }]} /><Sparkline values={[3, 5, 4, 7, 6, 8, 9]} color="#426b45" className="h-12 w-40" /></div>
        </div>
      </Block>
      <Block title="Domain components" note="Notice · invoice · map controls · building & flat selection">
        <div className="grid gap-6 xl:grid-cols-2">
          <div className="flex flex-col gap-4">
            <article className="rounded-[8px] bg-forest-900 p-6 text-ivory"><p className="eyebrow text-gold">Pinned · {NOTICES[0].category}</p><p className="display mt-3 text-[30px] leading-[1.05]">{NOTICES[0].title}</p><p className="mt-2 text-[14px] text-ivory/70">{NOTICES[0].excerpt}</p></article>
            <div className="rounded-[14px] bg-forest-900 p-6 text-ivory"><p className="eyebrow text-sage">Invoice summary</p><p className="num mt-2 text-[44px] font-medium">{bdt(BILL_TOTAL)}</p><div className="mt-3 flex h-2 overflow-hidden rounded-full">{BILL_HEADS.map((h, i) => <span key={h.key} style={{ width: `${(h.amount / BILL_TOTAL) * 100}%`, background: ['#c5a46d', '#a4b89a', '#6a8f60', '#e3cf9f', '#dbe3d3'][i] }} />)}</div></div>
            <div className="flex flex-wrap items-center gap-2 rounded-[8px] bg-forest-950 p-3">
              {[Plus, Minus, RotateCcw, Box, Expand].map((I, i) => <span key={i} className="flex size-10 items-center justify-center rounded-[4px] border border-ivory/15 bg-forest-950 text-ivory"><I className="size-4" /></span>)}
              <span className="ml-2 inline-flex h-8 items-center gap-1.5 rounded-[3px] bg-gold px-2.5 text-[12px] font-medium text-forest-950"><MapIcon className="size-3.5" /> 2D map</span>
            </div>
          </div>
          <div className="flex flex-col gap-4">
            <div className="rounded-[8px] border border-forest-900/10 bg-paper/60 p-3"><EstatePlan theme="paper" selected={4} onSelect={() => {}} showOuter={false} showCompass={false} /></div>
            <FlatPicker b={6} value={flat} onChange={setFlat} />
          </div>
        </div>
      </Block>
      <Block title="Loading, empty & error states">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="flex flex-col gap-3 rounded-[8px] border border-forest-900/10 bg-white p-5"><Skeleton className="h-6 w-1/2" /><Skeleton className="h-24" /><Skeleton className="h-4 w-3/4" /><Skeleton className="h-4 w-2/3" /></div>
          <div className="rounded-[8px] border border-forest-900/10 bg-white"><EmptyState title="No approved vacancies" text="New listings appear once the society office approves them." /></div>
          <div className="rounded-[8px] border border-forest-900/10 bg-white"><ErrorState onRetry={() => {}} /></div>
        </div>
      </Block>
    </Section>
  )
}

/* ------------------------------ 05/06 responsive frames ------------------------------ */

function DeviceFrames({ routes, sizes }: { routes: [string, string][]; sizes: [string, number, number][] }) {
  const [route, setRoute] = useState(routes[0][0])
  const [load, setLoad] = useState(false)
  const base = window.location.href.split('#')[0]
  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {routes.map(([to, l]) => <button key={to} onClick={() => setRoute(to)} aria-pressed={route === to} className={cx('rounded-full px-3.5 py-1.5 text-[13px]', route === to ? 'bg-forest-900 text-ivory' : 'bg-forest-900/[0.06] hover:bg-forest-900/10')}>{l}</button>)}
        {!load && <Button size="sm" className="ml-auto" onClick={() => setLoad(true)}>Load live frames</Button>}
      </div>
      <div className="flex flex-wrap items-start gap-6">
        {sizes.map(([l, w, h]) => {
          const scale = Math.min(1, 300 / w)
          return (
            <figure key={l} className="flex flex-col gap-2">
              <div className="overflow-hidden rounded-[10px] border-4 border-forest-950 bg-ivory shadow-[var(--shadow-e2)]" style={{ width: w * scale + 8, height: h * scale + 8 }}>
                {load ? <iframe title={`${l} preview of ${route}`} src={`${base}#${route}`} style={{ width: w, height: h, transform: `scale(${scale})`, transformOrigin: '0 0', border: 0 }} loading="lazy" /> : <div className="flex h-full items-center justify-center p-4 text-center text-[12px] text-stone">Live {w}px frame — press “Load live frames”</div>}
              </div>
              <figcaption className="num font-mono text-[10.5px] tracking-[0.12em] text-stone uppercase">{l} · {w}×{h}</figcaption>
            </figure>
          )
        })}
      </div>
    </div>
  )
}

function Desktop() {
  return (
    <Section n="05" title="Public website — desktop" intro="Live desktop frames of every public page. Each composition is art-directed independently: full-bleed cinema on Home, archival paper on Notices, exhibition charcoal on Memories, blueprint forest on Events and Contact.">
      <DeviceFrames routes={[['/', 'Home'], ['/about', 'About'], ['/community', 'Community'], ['/events', 'Events'], ['/memories', 'Memories'], ['/notices', 'Notices'], ['/find-a-home', 'Find a Home'], ['/contact', 'Contact'], ['/nowhere', '404']]} sizes={[['Large desktop', 1920, 1080], ['Desktop', 1440, 900], ['Laptop', 1280, 800]]} />
      <Block title="Page compositions">
        <div className="grid gap-3 md:grid-cols-3">
          {[['Home', 'Nine chapters on a continuous scroll, connected by colour temperature: forest → charcoal → blueprint → ivory → forest → paper → charcoal → ivory → night.'], ['About', 'Typology table as an architectural drawing; the translated plaque map; values as large serif statements.'], ['Community', 'Five strands alternate light and dark; each has its own four-image collage rhythm.'], ['Memories', 'Five exhibition rooms, each with a distinct grid; fullscreen viewer with keyboard navigation.'], ['Notices', 'Pinned announcements as editorial covers; a sticky filter rail; rows designed for scanning.'], ['Find a Home', 'List and estate map side by side; map selection filters the list; details in a drawer.']].map(([t, d]) => <div key={t} className="rounded-[8px] border border-forest-900/10 bg-white p-5"><p className="display text-[26px] text-forest-950">{t}</p><p className="mt-2 text-[13.5px] leading-relaxed text-ink/75">{d}</p></div>)}
        </div>
      </Block>
    </Section>
  )
}
function Responsive() {
  return (
    <Section n="06" title="Public website — mobile & tablet" intro="Not shrunk — recomposed. Mobile uses larger display type relative to width, a fullscreen menu, stacked chapters, swipeable galleries, a bottom-sheet explorer with reduced shadows and pixel ratio, and the 2D map as a first-class alternative.">
      <DeviceFrames routes={[['/', 'Home'], ['/explore', 'Explorer'], ['/memories', 'Memories'], ['/notices', 'Notices'], ['/find-a-home', 'Find a Home'], ['/portal/register', 'Register']]} sizes={[['Tablet', 768, 1024], ['Mobile', 390, 844], ['Small mobile', 360, 740]]} />
      <Block title="Mobile-specific decisions">
        <Spec rows={[['Navigation', 'Fullscreen menu with numbered serif links, staggered reveal, portal CTA pinned at bottom'], ['Hero', 'KHE letters at 44vw; tagline above; grass mask raised to keep letters legible'], ['Living Map', 'Same 5 stages; stage copy compressed; facts move into the final card'], ['Galleries', 'Horizontal track remains scroll-linked; Memories becomes a 2-column rhythm'], ['Explorer', 'Bottom sheet (collapsed 132 px), building chips scroll horizontally, DPR 1, no shadows'], ['Portal', 'Bottom tab bar (Home, Bills, Requests, Passes, More) · 64 px targets · text size A / A+ / A++']]} />
      </Block>
    </Section>
  )
}

/* ------------------------------ 07 storyboard ------------------------------ */

function Storyboard() {
  const chapters = [
    ['01', 'The Arrival', IMG.hero, 'Loader counts 1984 → today. Photograph pushes in from 1.18 to 1.04 with blur 6→0. K-H-E rise from masks (1.7 s, 120 ms stagger); letters sit between the photo and its masked foreground grass. Pointer parallax ±14 px.'],
    ['02', 'Beyond the Noise', IMG.dhaka, 'Sticky 300vh. City image desaturated, zooming 1.05→1.35. Noise words drift and fade. An arched gateway mask opens from 300×400 px to full-bleed, revealing the KHE field (counter-zoom 1.45→1).'],
    ['03', 'A World of Its Own', IMG.aerial, 'The Living Map: photograph → elevation drawing → blueprint → 3D miniature → explorer (see frames below). Counters for 12 / 240 / 1 / 1 / 2.'],
    ['04', 'Where Childhood Grows', IMG.raincoat, 'Editorial collage with three parallax speeds (−160 → +60 px). Image masks reveal upward. A serif marquee of childhood rituals closes the chapter.'],
    ['05', 'One Community', IMG.reflection, 'Twelve mini elevations draw on with 70 ms stagger; hover lifts one and dims the rest. Photography in a staggered grid.'],
    ['06', 'Rooted in Time', IMG.dance, 'Sticky year numeral updates as entries cross the viewport centre; photos move from sepia to colour. Archive gaps are stated, not invented.'],
    ['07', 'Moments That Stay', IMG.festiveNight, 'Sticky 340vh. Horizontal track eased with cubic-out; each image counter-pans −60 px for depth. Progress line in gold.'],
    ['08', 'A Community Connected', IMG.goldenField, 'Ivory light returns. Six service rows; focus or hover swaps the live phone preview with a 500 ms fade.'],
    ['09', 'Home', IMG.festiveNight, 'Night photograph slow-zooms 1.25→1.05 across the section. Headline in two lines (400 ms offset). Magnetic CTAs.'],
  ]
  return (
    <Section n="07" title="Cinematic homepage storyboard" intro="The homepage is directed as a short film. Each chapter hands its colour temperature and motion to the next, so the scroll reads as one continuous camera move from the city into home.">
      <Block title="Chapter sequence">
        <div className="grid gap-4 md:grid-cols-3">
          {chapters.map(([n, t, img, d]) => (
            <figure key={n} className="overflow-hidden rounded-[8px] border border-forest-900/10 bg-white">
              <div className="relative aspect-video overflow-hidden bg-forest-950"><img src={img} alt="" className="h-full w-full object-cover opacity-85" /><span className="absolute top-3 left-3 rounded-[2px] bg-forest-950/80 px-2 py-0.5 font-mono text-[10.5px] text-gold">CH {n}</span></div>
              <figcaption className="p-4"><p className="display text-[24px] text-forest-950">{t}</p><p className="mt-1.5 text-[13px] leading-relaxed text-ink/75">{d}</p></figcaption>
            </figure>
          ))}
        </div>
      </Block>
      <Block title="The Living Map — storyboard frames" note="Scroll progress p across a 640vh sticky section">
        <div className="grid gap-3 md:grid-cols-5">
          {LM_STAGES.map((s, i) => (
            <figure key={s.key} className="flex flex-col gap-2">
              <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[6px] bg-forest-950 p-3">
                {i === 0 && <img src={IMG.aerial} alt="" className="absolute inset-0 h-full w-full object-cover" />}
                {i === 1 && (
                  <svg viewBox="0 0 120 70" className="w-full" fill="none" stroke="#f5f2e9" strokeWidth=".8"><rect x="6" y="10" width="108" height="50" /><path d="M6 20h108M6 30h108M6 40h108M6 50h108" strokeOpacity=".4" /><path d="M32 10v50M88 10v50" stroke="#c5a46d" /><path d="M60 10v50" strokeDasharray="2 2" stroke="#c5a46d" /></svg>
                )}
                {i === 2 && <EstatePlan theme="blueprint" showLabels={false} showCompass={false} showOuter={false} />}
                {i >= 3 && <div className="w-full [perspective:600px]"><div style={{ transform: i === 3 ? 'rotateX(50deg) rotateZ(-18deg)' : 'rotateX(54deg) rotateZ(-14deg) scale(1.05)' }}><EstatePlan theme="color" showLabels={false} showCompass={false} showOuter={false} highlight={i === 4 ? [6] : []} /></div></div>}
              </div>
              <figcaption>
                <p className="num font-mono text-[10.5px] text-gold-ink">{s.n} · {s.key} · p {['0.00–0.20', '0.10–0.40', '0.36–0.60', '0.58–0.85', '0.85–1.00'][i]}</p>
                <p className="mt-1 text-[12.5px] leading-snug text-ink/75">{['Photo 1.18→1.02 scale, desaturates as it fades.', 'Elevation strokes draw on (pathLength); flat numbers appear at 70%.', 'Plan draws: boundary, roads, buildings; trees and labels fade in.', 'Board tilts 0→54° X, 0→−20° Z; buildings rise via scaleZ; wireframe → solid.', 'Pointer steers ±9°; buildings become buttons; card links to explorer.'][i]}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </Block>
    </Section>
  )
}

/* ------------------------------ 08 explorer ------------------------------ */

function Explorer() {
  const states = [
    ['Full-estate aerial overview', 'Camera (6, 92, 22) → target (6, 0, −1). Labels on, vacancy beacons visible.', '/explore'],
    ['Isometric architectural view', 'Default. Camera (−48, 44, 58), fov 32°, as a model on a table.', '/explore'],
    ['Ground-level exploration', 'Eye height 1.7 at Gate 1, looking into the estate. Orbit limited above ground.', '/explore'],
    ['Selected building', 'Camera (x+10, 9.5, z+19). Others fade to 28%; trees within the clearing are hidden.', '/explore?b=6'],
    ['Selected floor', 'Floors above are removed (cutaway); four flat volumes and two stair cores sit on the slab.', '/explore?b=6'],
    ['Individual flat', 'Selected volume turns gold; panel shows floor, portion, staircase side, status.', '/explore?b=6'],
    ['Rental vacancy highlights', 'Gold façade panels at the exact flat bay and floor; beacons above buildings.', '/explore'],
    ['Society office location', 'Brick pin at B-06 Flat 01 with a projected label.', '/explore?b=6'],
    ['Daylight environment', 'Sun (55, 80, 40) 2.4 warm, 2048² shadows, hemisphere sky/grass.', '/explore'],
    ['Evening environment', 'Low dusk sun, cool hemisphere, emissive lit windows, two warm point lights, fog.', '/explore'],
    ['Mobile exploration', 'Bottom sheet, building chips, DPR 1, no shadows, camera pulled back 1.35×.', '/explore'],
    ['Accessible 2D map', 'SVG plan where each building is a keyboard button; full panel parity.', '/explore'],
  ]
  return (
    <Section n="08" title="Interactive 3D estate explorer" intro="A React Three Fiber miniature built from the plaque map: 1 world unit = 10 plan units; building 8.4 × 2.2 × 3.3 (five 0.66 floors). All 12 buildings, 240 trees placed deterministically, roads, playground, mosque, gates and water pumps.">
      <Block title="States">
        <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-4">
          {states.map(([t, d, to], i) => (
            <Link key={t} to={to} className="group rounded-[8px] border border-forest-900/10 bg-white p-5 hover:border-forest-900/30">
              <p className="num font-mono text-[11px] text-gold-ink">{pad2(i + 1)}</p>
              <p className="mt-2 text-[15px] font-semibold text-forest-950">{t}</p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-ink/70">{d}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-medium text-forest-900">Open <ArrowUpRight className="size-3.5" /></span>
            </Link>
          ))}
        </div>
      </Block>
      <Block title="Camera transitions · Estate → Building → Floor → Flat">
        <div className="grid gap-4 md:grid-cols-4">
          {[['Estate', 'iso preset', 'dist ≈ 90'], ['Building', 'setLookAt, smoothTime 0.6 s', 'dist ≈ 21'], ['Floor', 'target y = floor centre', 'dist ≈ 15'], ['Flat', 'target = bay centre', 'dist ≈ 10']].map(([a, b, c], i) => (
            <div key={a} className="relative rounded-[8px] bg-forest-950 p-5 text-ivory">
              <p className="display text-[30px]">{a}</p>
              <p className="mt-2 font-mono text-[11.5px] text-sage">{b}</p>
              <p className="font-mono text-[11.5px] text-ivory/50">{c}</p>
              {i < 3 && <ArrowRight className="absolute top-1/2 -right-3 z-10 hidden size-6 -translate-y-1/2 rounded-full bg-gold p-1 text-forest-950 md:block" />}
            </div>
          ))}
        </div>
        <p className="mt-4 text-[13px] text-stone">Esc or Back ascends one level. Reduced motion: transitions jump without easing. Privacy: panels never show occupancy or names — only “Private residence”, “Society office” or an approved vacancy.</p>
      </Block>
      <Block title="Controls">
        <Spec rows={[['Orbit / pan / zoom', 'Drag · right-drag · wheel or pinch (camera-controls); buttons for zoom ±10, rotate ±22.5°'], ['Search', '“6/05”, “B-9”, “office”, “mosque”, “gate 2”, “vacancy”'], ['Building navigation', '12-button grid (desktop) · chip row (mobile)'], ['Reset / fullscreen', 'Returns to current view preset · Fullscreen API on the explorer container'], ['Layers', 'Vacancies · Office · Labels — labels are a projected DOM layer, constant size']]} />
      </Block>
    </Section>
  )
}

/* ------------------------------ 09–12 indexes ------------------------------ */

function ScreenIndex({ n, title, intro, group, notes }: { n: string; title: string; intro: string; group: keyof typeof SCREENS; notes: [string, string][] }) {
  return (
    <Section n={n} title={title} intro={intro}>
      <Block title="Screens" note="Open any screen live">
        <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
          {SCREENS[group].map(([to, l], i) => (
            <Link key={to} to={fixInv(to)} className="group flex items-center gap-4 rounded-[8px] border border-forest-900/10 bg-white p-4 hover:border-forest-900/30">
              <span className="num font-mono text-[11px] text-stone">{pad2(i + 1)}</span>
              <span className="flex-1 text-[14px] font-medium text-forest-950">{l}</span>
              <ExternalLink className="size-4 text-stone group-hover:text-forest-950" />
            </Link>
          ))}
        </div>
      </Block>
      <Block title="Design notes"><Spec rows={notes} /></Block>
    </Section>
  )
}

/* ------------------------------ 13 flows ------------------------------ */

function Flow({ title, steps }: { title: string; steps: [string, string, ('ok' | 'branch' | 'end')?][] }) {
  return (
    <Block title={title}>
      <ol className="flex flex-wrap items-stretch gap-2">
        {steps.map(([t, d, k], i) => (
          <li key={t} className="flex items-center gap-2">
            <div className={cx('w-44 rounded-[6px] border p-3', k === 'branch' ? 'border-dashed border-gold-ink/50 bg-gold/10' : k === 'end' ? 'border-forest-900 bg-forest-900 text-ivory' : 'border-forest-900/15 bg-white')}>
              <p className="text-[13px] font-semibold">{t}</p>
              <p className={cx('mt-1 text-[11.5px] leading-snug', k === 'end' ? 'text-ivory/70' : 'text-stone')}>{d}</p>
            </div>
            {i < steps.length - 1 && <ArrowRight className="size-4 shrink-0 text-stone" />}
          </li>
        ))}
      </ol>
    </Block>
  )
}
function Flows() {
  return (
    <Section n="13" title="User flows" intro="Primary journeys with their decision points. Dashed nodes are branches or error paths.">
      <Flow title="Resident registration & verification" steps={[['Register', 'From login or the website'], ['Building', 'Plan or number grid'], ['Flat', 'Elevation picker; office & taken flats disabled'], ['Details', 'Name, mobile (OTP), password'], ['Evidence', 'Upload or verify in person'], ['Review', 'Edit any step'], ['Pending', 'SMS on decision'], ['Rejected', 'Reason + register again', 'branch'], ['Approved', 'Sign in', 'end']]} />
      <Flow title="Pay a bill" steps={[['Dashboard', 'Outstanding card'], ['Invoice', 'Itemised heads'], ['Method', 'Provider slots or office slip'], ['Confirm', 'Amount, fee, flat'], ['Processing', 'Do not close'], ['Failure', 'No money taken · retry', 'branch'], ['Success', 'Receipt + SMS', 'end']]} />
      <Flow title="Maintenance request" steps={[['Report', 'Category tiles'], ['Where', 'Flat · stair · estate'], ['Describe', 'Text + optional photo'], ['Submitted', 'Reference number'], ['Assigned', 'Admin board'], ['In progress', 'Messages thread'], ['Resolved', 'Notification', 'end']]} />
      <Flow title="Administrator approval" steps={[['Admin login', 'Staff ID + 2-step'], ['Queue', 'Pending registrations'], ['Verification', 'Automatic checks + evidence'], ['Reject', 'Reason sent', 'branch'], ['Approve', 'Account active; audit logged', 'end']]} />
      <Flow title="Explore → enquire" steps={[['Home Ch.03', 'Living Map'], ['Explorer', 'Building → floor → flat'], ['Vacancy', 'Approved listing'], ['Find a Home', 'Drawer details'], ['Contact', 'Office enquiry', 'end']]} />
      <Block title="Navigation structure">
        <div className="grid gap-4 text-[13px] md:grid-cols-4">
          {[['Primary', 'Home · Explore · Community (Events) · Notices · Memories · Find a Home · About · Resident Portal'], ['Footer', 'Contact & Office · Privacy · Terms · Accessibility · Design system · Administration'], ['Portal', 'Home · Money · Services · Community · You'], ['Admin', 'Overview · Estate · Finance · Operations · Content · System']].map(([t, d]) => <div key={t} className="rounded-[8px] border border-forest-900/10 bg-white p-4"><p className="font-semibold">{t}</p><p className="mt-1.5 text-stone">{d}</p></div>)}
        </div>
      </Block>
    </Section>
  )
}

/* ------------------------------ 14 prototypes ------------------------------ */

function Prototypes() {
  const list = [
    ['/', 'Cinematic homepage', 'Scroll slowly through all nine chapters; move the pointer over the hero; hover the twelve elevations.'],
    ['/explore', '3D explorer', 'Select B-06 → Floor 1 → Flat 01; switch to Evening; toggle 2D map; search “9/03”.'],
    ['/portal/register', 'Registration', 'Pick Building 06 and notice Flat 01 is locked as the society office.'],
    ['/portal/pay/INV', 'Payment', 'Choose a wallet slot, then tick “Simulate a failed payment”.'],
    ['/portal/settings', 'Text size', 'Switch to Extra large and browse the portal.'],
    ['/admin/invoices', 'Invoice generation', 'Change a bill head, then type GENERATE to confirm.'],
    ['/admin/approvals/R-0612', 'Verification', 'Review the failed check and reject with a reason.'],
    ['/memories', 'Exhibition', 'Open a photograph and use ← → and Esc.'],
  ]
  return (
    <Section n="14" title="Interactive prototypes" intro="Every prototype is the working product. Suggested walkthroughs for presentation to the estate management:">
      <ol className="grid gap-3 md:grid-cols-2">
        {list.map(([to, t, d], i) => (
          <li key={to}>
            <Link to={fixInv(to)} className="group flex gap-5 rounded-[8px] border border-forest-900/10 bg-white p-5 hover:border-forest-900/30">
              <span className="display num text-[40px] leading-none text-gold-ink">{pad2(i + 1)}</span>
              <span className="flex-1"><span className="block text-[16px] font-semibold text-forest-950">{t}</span><span className="mt-1 block text-[13.5px] leading-relaxed text-ink/70">{d}</span></span>
              <ArrowUpRight className="size-5 text-stone group-hover:text-forest-950" />
            </Link>
          </li>
        ))}
      </ol>
    </Section>
  )
}

/* ------------------------------ 15 motion ------------------------------ */

const MOTION = [
  ['Intro loader', 'First visit (session)', 'Year 1984, mark undrawn', 'Current year; curtain lifts', '2.1 s count + 1.1 s clip', 'cubic-out / cinema', '—', 'Same', '0.3 s, no clip'],
  ['Hero push-in', 'Loader complete', 'scale 1.18, blur 6, sat .6', 'scale 1.04, blur 0', '3.2 s', 'sanctuary', 'Exit: image +24vh, letters −14vh', 'Same, lighter blur', 'Static frame'],
  ['Letter rise', 'Hero ready', 'translateY 105%', '0', '1.7 s · 120 ms stagger', 'out-expo', '—', 'Same', 'Visible'],
  ['Mouse parallax', 'Pointer move', '--mx/--my 0', '±1, lerp 0.06', 'Continuous', 'Lerp', 'Image ±14 px, text ±30 px, light ±40 px', 'Disabled on touch', 'Disabled'],
  ['Gateway mask', 'Scroll 0.24–0.76', 'Arch 300×400', 'Full-bleed, radius 0', 'Scroll-scrubbed', 'easeInOut', 'City 1.05→1.35; field 1.45→1', 'Smaller arch', 'Two still frames'],
  ['Line drawing', 'Scroll or view', 'dashoffset 1', '0', '2.2 s / scrubbed', 'sanctuary', 'pathLength = 1 on every stroke', 'Same', 'Drawn'],
  ['Plan → miniature', 'Scroll 0.58–0.84', 'rotateX 0, scaleZ 0', 'rotateX 54°, rotateZ −20°, scaleZ 1', 'Scrubbed', 'easeInOut / cubic-out', 'Board, boxes, tree discs', '60 trees', 'Snaps to stages'],
  ['Text reveal', 'In view (−12%)', 'Word masks 108%', '0', '1.1 s · 55 ms per word', 'out-expo', '—', 'Same', 'Visible'],
  ['Image mask reveal', 'In view', 'clip inset 100% 0 0 0, img 1.18', 'inset 0, img 1', '1.3 s / 1.8 s', 'cinema / sanctuary', '—', 'Same', 'Visible'],
  ['Horizontal gallery', 'Scroll in 340vh', 'x 0', 'x −(track − vw)', 'Scrubbed', 'cubic-out', 'Images counter-pan −60 px', 'Shorter track', 'Native horizontal scroll'],
  ['Counters', 'In view', '0', 'Target', '1.8 s', 'cubic-out', '—', 'Same', 'Final value'],
  ['Page curtain', 'Route change (public)', 'translateY 100%', '0 → −100%', '650 ms + 650 ms', 'cinema', 'Destination name in serif', 'Same', 'Instant swap'],
  ['Magnetic CTA', 'Pointer over', '0', '35% of offset', '500 ms return', 'sanctuary', '—', 'Off on touch', 'Off'],
  ['3D camera', 'Selection change', 'Previous look-at', 'Preset for level', 'smoothTime 0.6 s', 'Critically damped', 'camera-controls', 'Pulled back 1.15–1.35×', 'No transition'],
  ['Context nav', 'Scroll', 'Transparent', 'Blurred bar, theme from [data-nav]', '700 ms', 'sanctuary', 'Hides on scroll down > 480 px', 'Same', 'No transform'],
  ['Portal micro', 'Interaction', '—', '—', '200–400 ms', 'sanctuary', 'Fades only; no parallax', 'Same', 'Instant'],
]
function Motion() {
  return (
    <Section n="15" title="Motion & animation specifications" intro="Every animation explains something: entering a place, revealing structure, or confirming an action. Tokens: sanctuary (0.22, 1, 0.36, 1) · cinema (0.83, 0, 0.17, 1) · out-expo (0.16, 1, 0.3, 1).">
      <div className="thin-scrollbar overflow-x-auto rounded-[8px] border border-forest-900/10 bg-white">
        <table className="w-full min-w-[1200px] text-left text-[12.5px]">
          <thead><tr className="border-b border-forest-900/12">{['Animation', 'Trigger', 'Start', 'End', 'Duration', 'Easing', 'Scroll / layers', 'Mobile', 'Reduced motion'].map((h) => <th key={h} className="eyebrow px-3 py-3 font-normal text-stone">{h}</th>)}</tr></thead>
          <tbody>{MOTION.map((r) => <tr key={r[0]} className="border-b border-forest-900/[0.06] align-top">{r.map((c, i) => <td key={i} className={cx('px-3 py-3', i === 0 && 'font-semibold text-forest-950')}>{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <Block title="Implementation notes">
        <Spec rows={[['Scroll engine', 'Lenis (lerp 0.085) on storytelling pages only; one shared rAF loop writes CSS variables (--p, --tilt, --rise) — no React re-render per frame.'], ['Production swap', 'Equivalent to GSAP ScrollTrigger scrub timelines; values above map 1:1 to tween start/end.'], ['3D', 'React Three Fiber + drei CameraControls; labels projected to a DOM layer each frame.'], ['Budget', '60 fps target; CSS 3D miniature ≤ 140 transformed nodes; WebGL DPR ≤ 1.75 (1 on mobile).']]} />
      </Block>
    </Section>
  )
}

/* ------------------------------ 16 a11y ------------------------------ */

function A11y() {
  const pairs: [string, string, string][] = [['Body text on ivory', '#14211a', '#f5f2e9'], ['Secondary text on ivory', '#5d6a62', '#f5f2e9'], ['Gold-ink on ivory', '#7d5f2c', '#f5f2e9'], ['Error text on ivory', '#9a4630', '#f5f2e9'], ['Ivory on forest', '#f5f2e9', '#102c21'], ['Gold on forest-950', '#c5a46d', '#0a1c14'], ['Sage on forest-950', '#a4b89a', '#0a1c14'], ['Forest on gold (buttons)', '#0a1c14', '#c5a46d']]
  return (
    <Section n="16" title="Accessibility & responsive guidelines" intro="Target: WCAG 2.2 AA. Creative effects never replace a usable path.">
      <Block title="Contrast" note="Computed">
        <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-4">
          {pairs.map(([l, f, b]) => {
            const c = contrast(f, b)
            return (
              <div key={l} className="flex items-center gap-4 rounded-[8px] border border-forest-900/10 bg-white p-3">
                <span className="flex size-12 items-center justify-center rounded-[4px] text-[18px] font-semibold" style={{ background: b, color: f }}>Aa</span>
                <span className="flex-1 text-[12.5px]">{l}<span className="num block font-mono text-[11px] text-stone">{c.toFixed(2)} : 1</span></span>
                <Badge tone={c >= 4.5 ? 'forest' : c >= 3 ? 'gold' : 'brick'}>{c >= 4.5 ? 'AA' : c >= 3 ? 'AA large' : 'Fail'}</Badge>
              </div>
            )
          })}
        </div>
      </Block>
      <div className="grid gap-10 md:grid-cols-2">
        <Block title="Checklist">
          <ul className="flex flex-col gap-2 text-[13.5px]">
            {['Visible 2 px gold focus ring with 3 px offset on every control', 'Touch targets ≥ 44 px; portal primary actions 48–56 px', 'Portal text size A / A+ / A++ (zoom 1, 1.12, 1.25) persisted', 'prefers-reduced-motion: all scroll scenes become still frames', 'Every 3D action reachable via lists, buttons and the 2D map', 'Forms: labels, hints, inline errors in plain language with role=alert', 'Modals trap focus start, close with Esc and restore focus', 'Images have descriptive alt text; decorative images are empty-alt', 'Status changes announced with aria-live (explorer panel, results)', 'Colour is never the only signal: badges include text and dots'].map((t) => <li key={t} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-botanical" />{t}</li>)}
          </ul>
        </Block>
        <Block title="Breakpoints">
          <Spec rows={[['≥ 1920', 'Large desktop — 1680 container, display type capped'], ['1440', 'Design reference — 12 col'], ['1280', 'Laptop — nav collapses link gaps'], ['1024', 'Primary nav → fullscreen menu below lg'], ['768', 'Tablet — 8 col, explorer side panel retained'], ['390 / 360', 'Mobile — 4 col, bottom sheets, tab bar']]} />
        </Block>
      </div>
    </Section>
  )
}

/* ------------------------------ 17 handoff ------------------------------ */

function Handoff() {
  return (
    <Section n="17" title="Developer handoff" intro="This prototype is implemented in React + TypeScript + Tailwind v4 + React Three Fiber, so components, tokens and specs transfer directly to the planned Next.js front end and Java/Spring Boot back end.">
      <Block title="Architecture">
        <div className="grid gap-3 md:grid-cols-3">
          {[['Front end', 'Next.js (App Router) · TypeScript · Tailwind v4 tokens · R3F + drei · GSAP ScrollTrigger (or the included rAF/CSS-variable engine) · Lenis'], ['Back end', 'Spring Boot REST · Spring Security (resident JWT, staff + TOTP) · PostgreSQL · object storage for media (EXIF stripped)'], ['Integrations', 'SMS gateway (OTP, notices) · payment provider adapter interface with slots A/B/card · PDF receipts']].map(([t, d]) => <div key={t} className="rounded-[8px] bg-forest-950 p-5 text-ivory"><p className="display text-[26px]">{t}</p><p className="mt-2 text-[13px] leading-relaxed text-ivory/70">{d}</p></div>)}
        </div>
      </Block>
      <Block title="Data model">
        <div className="grid gap-3 font-mono text-[11.5px] md:grid-cols-3 xl:grid-cols-4">
          {[['Building', 'id 1–12, code, planX, planY'], ['Flat', 'buildingId, number 1–20, floor, portion, side, isOffice'], ['Resident', 'id, flatId, name, mobile, relationship, status'], ['Registration', 'id, flatId, applicant, evidence, checks[], decision, reason'], ['Invoice', 'id, flatId, period, heads[], surcharge, total, status'], ['Payment', 'id, invoiceId, amount, method, providerRef, recordedBy'], ['MaintenanceRequest', 'id, flatId, category, location, status, assignee, messages[]'], ['VisitorPass', 'id, hostFlatId, name, window, gate, token'], ['Vacancy', 'id, flatId, rent, availableFrom, status'], ['Notice / Event', 'id, title, category, priority, audience, body, schedule'], ['MediaItem', 'id, room, src, alt, credit, status'], ['AuditEvent', 'at, actor, action, target, ip']].map(([e, f]) => <div key={e} className="rounded-[6px] border border-forest-900/10 bg-white p-3"><p className="text-[12.5px] font-semibold text-forest-950">{e}</p><p className="mt-1 text-stone">{f}</p></div>)}
        </div>
        <p className="mt-3 text-[13px] text-stone">Business rules: one active primary account per flat · B-06 / 01 is non-residential · invoices are void-only, never deleted · financial period close requires the finance-approver role.</p>
      </Block>
      <Block title="Key component dimensions">
        <Spec rows={[['Button', 'sm 36 · md 44 · lg 56 px high; radius 4; padding 14/20/28'], ['Field', '48 px high; label 13.5/500; message 12.5'], ['Public nav', '96 px → 64 px scrolled; container 1680'], ['Portal sidebar', '276 px; header 64; cards radius 14, padding 20–24'], ['Admin sidebar', '248 px; header 56; tables 13.5 px, rows 40/52'], ['Explorer panels', 'Info 360 px; left column 300 px; toolbar 44 px; controls 40 px'], ['Modal', 'sm 448 · md 512 · lg 768; mobile bottom sheet']]} />
      </Block>
      <Block title="Asset export">
        <Spec rows={[['Photography', 'JPEG progressive, 1680 px long edge, q74, sRGB, EXIF/GPS stripped (done for all supplied images)'], ['Logo', 'SVG (mark, wordmark, lockups); PNG favicons 16/32/180/512 from the forest tile'], ['3D', 'Procedural geometry; facade texture generated from the elevation spec (840×340 units) — no external models required'], ['Icons', 'Lucide, 1.5–2 px stroke, 16/18/20 px']]} />
      </Block>
      <Block title="API sketch">
        <pre className="thin-scrollbar overflow-auto rounded-[8px] bg-forest-950 p-5 font-mono text-[12px] leading-relaxed text-sage">{`GET  /api/estate/buildings                 → Building[] (public)
GET  /api/estate/vacancies?building=&floor= → approved Vacancy[] (public)
POST /api/auth/register                     → Registration (pending)
POST /api/auth/login | /otp | /reset
GET  /api/me/flat | /invoices | /payments
POST /api/payments/intents {invoiceId, method} → provider redirect or office slip
POST /api/maintenance  ·  GET /api/maintenance/{id}
POST /api/passes       ·  GET /api/passes
— admin (role-guarded, audit-logged) —
POST /api/admin/registrations/{id}/approve|reject {reason}
POST /api/admin/invoices/generate {period, heads[], confirm:"GENERATE"}
POST /api/admin/periods/{period}/close`}</pre>
      </Block>
    </Section>
  )
}

/* ------------------------------ 18 review ------------------------------ */

function Review() {
  const scores = [['Originality', 9], ['Art direction', 9], ['Typography', 8.5], ['Colour harmony', 9], ['Storytelling', 9.5], ['Interaction & 3D', 9], ['Motion', 8.5], ['Brand consistency', 9], ['User experience', 8.5], ['Responsive', 8], ['Accessibility', 8.5], ['Developer readiness', 9]] as const
  const changes = [
    ['Hero', 'First pass placed KHE flat over the photo — read as a template. Redesigned so the letters stand inside the field, occluded by the photograph’s own foreground grass.'],
    ['Living Map', 'Stage copy collided with the plan on short laptops. Copy now compresses below 700 px height and estate facts move into the final card.'],
    ['Chapter rail', 'A left rail overlapped editorial margins. Moved to the right edge as ticks with hover labels and difference blending.'],
    ['Explorer labels', 'Distance-scaled labels became huge close up and covered panels. Replaced with a projected label layer of constant size beneath the UI.'],
    ['Explorer clarity', 'Canopy hid the selected building. Trees in front of a selection now clear away like a model maker lifting them off.'],
    ['Evening mode', 'Initial dusk was nearly black. Re-lit as blue hour: cool sky, warm windows, two street-light pools.'],
    ['Childhood collage', 'Two photographs overlapped their captions. Re-gridded so the quote anchors the left of the second row.'],
    ['Portal', 'A banking-style dashboard risked feeling cold. Serif greeting, the resident’s own building diagram and text-size control keep it warm and legible.'],
  ]
  return (
    <Section n="18" title="Jury review" intro="A critical pass across the whole product, with the redesigns it triggered. Scores are the team’s own assessment for discussion with the estate management.">
      <div className="grid gap-3 md:grid-cols-4 xl:grid-cols-6">
        {scores.map(([k, v]) => (
          <div key={k} className="rounded-[8px] border border-forest-900/10 bg-white p-4">
            <p className="text-[12px] text-stone">{k}</p>
            <p className="display num mt-2 text-[40px] leading-none text-forest-950">{v}</p>
            <Progress value={v * 10} className="mt-3" />
          </div>
        ))}
      </div>
      <Block title="Redesigned after review">
        <ol className="flex flex-col divide-y divide-forest-900/10">
          {changes.map(([t, d], i) => (
            <li key={t} className="grid gap-2 py-4 md:grid-cols-[40px_200px_1fr]">
              <span className="num font-mono text-[11px] text-gold-ink">{pad2(i + 1)}</span>
              <span className="text-[14.5px] font-semibold text-forest-950">{t}</span>
              <span className="text-[14px] leading-relaxed text-ink/75">{d}</span>
            </li>
          ))}
        </ol>
      </Block>
      <Block title="Open questions for the society">
        <ul className="grid gap-2 text-[14px] md:grid-cols-2">
          {['Confirm the office phone number and opening hours.', 'Choose authorised payment providers (bKash, Nagad, card).', 'Supply archive photographs and dated milestones for 1984–2014.', 'Confirm whether the security post near Building 12 should appear on the map.', 'Approve the new mark alongside the existing community logo.', 'Decide on a Bangla language release.'].map((q) => <li key={q} className="flex gap-2 rounded-[6px] bg-paper/70 p-3"><ChevronDown className="mt-0.5 size-4 shrink-0 -rotate-90 text-gold-ink" />{q}</li>)}
        </ul>
      </Block>
    </Section>
  )
}

/* ------------------------------ shell ------------------------------ */

export default function Studio({ path }: { path: string }) {
  const key = path.split('/')[2] ?? 'overview'
  const [open, setOpen] = useState(false)
  const body = (() => {
    switch (key) {
      case 'direction': return <Direction />
      case 'brand': return <Brand />
      case 'tokens': return <Tokens />
      case 'components': return <Components />
      case 'desktop': return <Desktop />
      case 'responsive': return <Responsive />
      case 'storyboard': return <Storyboard />
      case 'explorer': return <Explorer />
      case 'auth': return <ScreenIndex n="09" title="Resident authentication" intro="Calm, step-by-step flows on a split layout: community photography on the left, one task at a time on the right." group="Resident authentication" notes={[['Principle', 'One primary account per flat, verified by the society office'], ['Flat selection', 'Front elevation, floor by floor; odd numbers right of each stair; B-06 / 01 locked as office; flats with accounts marked “In use”'], ['Errors', 'Plain-language, specific, with the next step'], ['Security', 'OTP on mobile, lockout after 5 attempts, secure logout clears local data']]} />
      case 'portal': return <ScreenIndex n="10" title="Resident portal — desktop" intro="A quiet, banking-grade application with the warmth of the brand: serif greetings, the resident’s own building, and large, honest numbers." group="Resident portal" notes={[['Shell', '276 px sidebar grouped Home · Money · Services · Community · You'], ['Financial type', 'Geist 500 tabular lining numerals; currency symbol at 60% opacity'], ['Payments', 'Generic provider slots; failure path guarantees “no money was taken”'], ['Comfort', 'Text size control in the header and Settings']]} />
      case 'portal-mobile': return <ScreenIndex n="11" title="Resident portal — mobile" intro="The same portal on a phone: bottom tab bar, 64 px targets, sheets instead of sidebars." group="Resident portal" notes={[['Tab bar', 'Home · Bills · Requests · Passes · More (sheet with every section)'], ['Passes & ID', 'Full-screen card designs for showing at the gate'], ['Forms', 'Single column, numeric keyboards for phone and amounts']]} />
      case 'admin': return <ScreenIndex n="12" title="Administration portal" intro="Dense, efficient and trustworthy: dark chrome, white work surfaces, every sensitive action confirmed and logged." group="Administration" notes={[['Dashboard', 'Buildings, flats, verified residents, pending registrations, vacancies, outstanding dues, collections, open maintenance, upcoming events'], ['Confirmations', 'Suspension needs a reason; invoice generation needs a typed GENERATE; period close needs treasurer role'], ['Tables', 'Search, filters, pagination, bulk selection, CSV export'], ['Audit', 'Immutable log with actor, action, target and masked source']]} />
      case 'flows': return <Flows />
      case 'prototypes': return <Prototypes />
      case 'motion': return <Motion />
      case 'a11y': return <A11y />
      case 'handoff': return <Handoff />
      case 'review': return <Review />
      default: return <Overview />
    }
  })()
  const nav = (
    <nav aria-label="Design system pages" className="flex flex-col gap-0.5">
      {PAGES.map(([k, n, t]) => (
        <Link key={k} to={`/studio/${k}`} onClick={() => setOpen(false)} aria-current={key === k ? 'page' : undefined} className={cx('flex items-baseline gap-3 rounded-[4px] px-3 py-2 text-[13px] transition-colors', key === k ? 'bg-forest-900 text-ivory' : 'text-ink/75 hover:bg-forest-900/[0.05]')}>
          <span className={cx('num font-mono text-[10.5px]', key === k ? 'text-gold' : 'text-stone')}>{n}</span>
          {t}
        </Link>
      ))}
    </nav>
  )
  return (
    <div className="min-h-[100svh] bg-ivory">
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-forest-900/10 bg-ivory/90 px-4 backdrop-blur md:px-6">
        <Link to="/" className="flex items-center gap-3"><LogoMark className="size-7" /><span className="text-[13.5px] font-medium">KHE Design System</span></Link>
        <div className="flex items-center gap-2">
          <span className="hidden text-[12px] text-stone md:inline">Studio · v1.0</span>
          <Button size="sm" variant="outline" to="/" icon={<ArrowUpRight className="size-3.5" />}>Live site</Button>
          <button onClick={() => setOpen(!open)} className="rounded p-2 lg:hidden" aria-label="Pages" aria-expanded={open}><MenuIcon className="size-5" /></button>
        </div>
      </header>
      <div className="mx-auto flex max-w-[1680px]">
        <aside className="thin-scrollbar sticky top-14 hidden h-[calc(100svh-56px)] w-[290px] shrink-0 overflow-y-auto border-r border-forest-900/10 p-4 lg:block">{nav}</aside>
        {open && <div className="fixed inset-x-0 top-14 z-30 max-h-[70svh] overflow-y-auto border-b border-forest-900/10 bg-ivory p-4 shadow-[var(--shadow-e2)] lg:hidden">{nav}</div>}
        <main id="main" className="min-w-0 flex-1 px-5 py-10 md:px-12 md:py-14">
          <div key={key} className="[animation:fade-in_400ms]">{body}</div>
          <div className="mt-20 flex justify-between border-t border-forest-900/10 pt-6 text-[13px]">
            {(() => {
              const i = PAGES.findIndex((p) => p[0] === key)
              const prev = PAGES[i - 1]
              const next = PAGES[i + 1] ?? (i === -1 ? PAGES[1] : undefined)
              return (
                <>
                  {prev ? <Link to={`/studio/${prev[0]}`} className="text-stone hover:text-forest-950">← {prev[1]} {prev[2]}</Link> : <span />}
                  {next && <Link to={`/studio/${next[0]}`} className="font-medium text-forest-950">{next[1]} {next[2]} →</Link>}
                </>
              )
            })()}
          </div>
        </main>
      </div>
    </div>
  )
}

