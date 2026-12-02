import { useMemo, useState, type ReactNode } from 'react'
import {
  AlertTriangle, ArrowLeft, Building2, CalendarDays, Check, CheckCircle2, ClipboardCheck, Cog, Download, Eye, FileText, Filter, Home, Image, KeyRound, LayoutGrid, LogOut, Menu, Plus, Receipt, Scale, Search, Send, Shield, Ticket, Upload, UserCheck, Users, Wallet, Wrench, XCircle, BarChart3, FolderOpen, History,
} from 'lucide-react'
import EstatePlan from '@/components/EstatePlan'
import { LogoMark } from '@/components/brand'
import { Alert, Badge, BarChart, Button, Checkbox, Donut, Drawer, EmptyState, Field, LineChart, Modal, Pagination, Progress, SampleTag, SearchInput, Segmented, Select, Sparkline, Table, Tabs, TextArea, Toggle, cx, type Column } from '@/components/ui'
import { BILL_HEADS, BILL_TOTAL, EVENTS, IMG, MEMORIES, NOTICES, ROOMS, bdt, fmtDate, addDays, monthName, today } from '@/lib/content'
import { BUILDINGS, OFFICE, SOCIETY, VACANCIES, flatCode, flatInfo, isOffice, pad2 } from '@/lib/estate'
import { Link, match, navigate } from '@/lib/router'

/* ------------------------------ sample data ------------------------------ */

const FIRST = ['Nusrat', 'Rafiq', 'Shirin', 'Tanvir', 'Farhana', 'Kamal', 'Sadia', 'Imran', 'Rumana', 'Habib', 'Lubna', 'Arif', 'Tahmina', 'Sohel', 'Nasrin', 'Mahbub', 'Rehana', 'Jamil', 'Sharmin', 'Anwar']
const LAST = ['Jahan', 'Ahmed', 'Rahman', 'Hossain', 'Khan', 'Chowdhury', 'Islam', 'Akter', 'Sarker', 'Uddin', 'Begum', 'Karim']
type FlatRow = { b: number; n: number; code: string; floor: number; portion: string; status: 'Verified' | 'Unregistered' | 'Office' | 'Suspended'; name: string; dues: number; vacancy: boolean }
const FLATS: FlatRow[] = (() => {
  let s = 84
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  const out: FlatRow[] = []
  for (const b of BUILDINGS)
    for (let n = 1; n <= 20; n++) {
      const fi = flatInfo(b.id, n)
      const office = isOffice(b.id, n)
      const x = r()
      const status = office ? 'Office' : x < 0.165 ? 'Unregistered' : x < 0.175 ? 'Suspended' : 'Verified'
      const dues = office || status === 'Unregistered' ? 0 : r() < 0.62 ? 0 : r() < 0.7 ? BILL_TOTAL : BILL_TOTAL * 2 + 150
      out.push({ b: b.id, n, code: flatCode(b.id, n), floor: fi.floor, portion: fi.portion, status, name: status === 'Verified' || status === 'Suspended' ? `${FIRST[Math.floor(r() * FIRST.length)]} ${LAST[Math.floor(r() * LAST.length)]}` : '—', dues, vacancy: VACANCIES.some((v) => v.building === b.id && v.flat === n) })
    }
  return out
})()
const VERIFIED = FLATS.filter((f) => f.status === 'Verified').length
const OUTSTANDING = FLATS.reduce((s, f) => s + f.dues, 0)
const COLLECT = [612, 640, 655, 631, 668, 690, 702, 684, 711, 725, 698, 0].map((v, i) => ({ label: monthName(i - 11).slice(0, 3), value: i === 11 ? 0 : v * 1000 }))
COLLECT[11].value = 540500
const PENDING = [
  { id: 'R-0612', b: 6, n: 12, name: 'Sample applicant A', rel: 'Tenant', doc: 'Tenancy agreement.pdf', when: addDays(-1), checks: [true, true, false] },
  { id: 'R-0611', b: 2, n: 15, name: 'Sample applicant B', rel: 'Owner', doc: 'Ownership deed.pdf', when: addDays(-2), checks: [true, true, true] },
  { id: 'R-0609', b: 9, n: 4, name: 'Sample applicant C', rel: 'Owner’s family', doc: 'In-person verification', when: addDays(-3), checks: [true, true, true] },
  { id: 'R-0607', b: 11, n: 20, name: 'Sample applicant D', rel: 'Tenant', doc: 'Society receipt.jpg', when: addDays(-4), checks: [true, false, true] },
  { id: 'R-0604', b: 3, n: 8, name: 'Sample applicant E', rel: 'Owner', doc: 'Ownership deed.pdf', when: addDays(-6), checks: [true, true, true] },
  { id: 'R-0601', b: 5, n: 1, name: 'Sample applicant F', rel: 'Tenant', doc: 'Tenancy agreement.pdf', when: addDays(-8), checks: [true, true, true] },
  { id: 'R-0598', b: 12, n: 9, name: 'Sample applicant G', rel: 'Owner', doc: 'Utility bill.pdf', when: addDays(-9), checks: [true, true, false] },
]
const MRS = [
  { id: 'MR-118', t: 'Stairwell light not working', b: 4, cat: 'Electrical', st: 'In progress', who: 'Electrician', age: 3, pri: 'Normal' },
  { id: 'MR-117', t: 'Water leak from ceiling', b: 8, cat: 'Plumbing', st: 'Submitted', who: '—', age: 0, pri: 'Urgent' },
  { id: 'MR-116', t: 'Gate 2 light flickering', b: 0, cat: 'Electrical', st: 'Assigned', who: 'Electrician', age: 1, pri: 'Normal' },
  { id: 'MR-115', t: 'Drain blocked', b: 10, cat: 'Cleaning', st: 'Submitted', who: '—', age: 1, pri: 'Normal' },
  { id: 'MR-112', t: 'Low water pressure', b: 4, cat: 'Water supply', st: 'Assigned', who: 'Plumber', age: 6, pri: 'Normal' },
  { id: 'MR-110', t: 'Broken step tile', b: 1, cat: 'Common area', st: 'In progress', who: 'Maintenance', age: 7, pri: 'Normal' },
  { id: 'MR-108', t: 'Playground net torn', b: 0, cat: 'Common area', st: 'Resolved', who: 'Maintenance', age: 12, pri: 'Normal' },
  { id: 'MR-104', t: 'Pump noise at night', b: 9, cat: 'Water supply', st: 'Resolved', who: 'Plumber', age: 16, pri: 'Urgent' },
]
const PAYMENTS = Array.from({ length: 36 }, (_, i) => {
  const f = FLATS.filter((x) => x.status === 'Verified')[(i * 7) % VERIFIED]
  return { id: `R-${4920 - i}`, flat: f.code, amount: i % 9 === 0 ? BILL_TOTAL + 150 : BILL_TOTAL, method: i % 4 === 0 ? 'Wallet slot A (test)' : 'Office counter', date: addDays(-Math.floor(i / 3)), by: i % 4 === 0 ? 'System' : 'Accountant', matched: i % 11 !== 3 }
})
const STAFF = [
  ['Office secretary', 'Administrator', 'Active'],
  ['Accountant', 'Finance', 'Active'],
  ['Committee treasurer', 'Finance approver', 'Active'],
  ['Gate security — Gate 1', 'Gate', 'Active'],
  ['Gate security — Gate 2', 'Gate', 'Active'],
  ['Society electrician', 'Maintenance', 'Active'],
  ['Society plumber', 'Maintenance', 'On leave'],
  ['Cleaning supervisor', 'Maintenance', 'Active'],
  ['Content editor', 'Communications', 'Active'],
]
const AUDIT = [
  ['09:42', 'Office secretary', 'Approved registration', 'R-0603 · B-07 / 06'],
  ['09:18', 'Accountant', 'Recorded payment', 'R-4920 · B-04 / 07 · ৳ 3,500'],
  ['08:55', 'Content editor', 'Published notice', 'Scheduled water supply interruption'],
  ['Yesterday', 'Office secretary', 'Suspended account', 'B-10 / 11 (requested by owner)'],
  ['Yesterday', 'Committee treasurer', 'Generated invoices', `${monthName(0)} · 239 flats`],
  ['Yesterday', 'Accountant', 'Edited bill head', 'Water: ৳ 1,500 → ৳ 1,600'],
  ['2 days ago', 'Office secretary', 'Approved vacancy', 'V-1205 · B-12 / 05'],
  ['2 days ago', 'System', 'Failed sign-in (3 attempts)', 'Staff ID KHE-ADM-004'],
]

/* ------------------------------ shell ------------------------------ */

type NavItem = readonly [string, string, typeof Home, number?]
const NAV: { g: string; items: NavItem[] }[] = [
  { g: 'Overview', items: [['', 'Dashboard', LayoutGrid]] },
  { g: 'Estate', items: [['buildings', 'Buildings', Building2], ['flats', 'Flats', Home], ['residents', 'Residents', Users], ['approvals', 'Registrations', UserCheck, PENDING.length], ['vacancies', 'Rental vacancies', KeyRound]] },
  { g: 'Finance', items: [['invoices', 'Invoice generation', Receipt], ['billing', 'Billing', FileText], ['payments', 'Payment records', Wallet], ['reconciliation', 'Reconciliation', Scale], ['reports', 'Reports', BarChart3]] },
  { g: 'Operations', items: [['maintenance', 'Maintenance', Wrench, MRS.filter((m) => m.st === 'Submitted').length], ['passes', 'Visitor passes', Ticket]] },
  { g: 'Content', items: [['notices', 'Notices', FileText], ['events', 'Events', CalendarDays], ['gallery', 'Gallery', Image], ['media', 'Media library', FolderOpen]] },
  { g: 'System', items: [['staff', 'Staff', Users], ['roles', 'Roles & permissions', Shield], ['audit', 'Audit log', History], ['settings', 'Settings', Cog]] },
]

function Shell({ section, children }: { section: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const side = (
    <>
      <div className="flex items-center gap-3 px-5 pt-5 pb-6">
        <LogoMark tone="ivory" className="size-8" />
        <div className="leading-tight">
          <p className="display text-[20px]">KHE</p>
          <p className="eyebrow !text-[8.5px] text-ivory/50">Society administration</p>
        </div>
      </div>
      <nav aria-label="Administration" className="thin-scrollbar flex-1 overflow-y-auto px-3 pb-4 [scrollbar-color:rgba(245,242,233,.2)_transparent]">
        {NAV.map((g) => (
          <div key={g.g} className="mb-4">
            <p className="eyebrow mb-1 px-2.5 !text-[9.5px] text-ivory/40">{g.g}</p>
            {g.items.map(([k, l, I, n]) => {
              const active = section === k
              return (
                <Link key={k} to={`/admin${k ? '/' + k : ''}`} aria-current={active ? 'page' : undefined} onClick={() => setOpen(false)} className={cx('flex h-9 items-center gap-2.5 rounded-[5px] px-2.5 text-[13.5px] transition-colors', active ? 'bg-ivory/12 text-ivory' : 'text-ivory/65 hover:bg-ivory/[0.06] hover:text-ivory')}>
                  <I className={cx('size-4', active && 'text-gold')} />
                  <span className="flex-1">{l}</span>
                  {!!n && <span className="num rounded-full bg-gold px-1.5 text-[10.5px] font-semibold text-forest-950">{n}</span>}
                </Link>
              )
            })}
          </div>
        ))}
      </nav>
      <div className="border-t border-ivory/10 p-3">
        <div className="flex items-center gap-3 rounded-[6px] p-2">
          <span className="flex size-8 items-center justify-center rounded-full bg-gold text-[12px] font-semibold text-forest-950">OS</span>
          <div className="min-w-0 flex-1 text-[12.5px]">
            <p className="truncate text-ivory">Office secretary</p>
            <p className="text-ivory/45">Administrator</p>
          </div>
          <button onClick={() => navigate('/admin/login')} aria-label="Sign out" className="rounded p-1.5 text-ivory/60 hover:bg-ivory/10 hover:text-ivory"><LogOut className="size-4" /></button>
        </div>
      </div>
    </>
  )
  return (
    <div className="min-h-[100svh] bg-[#f2f0ea] text-ink">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col bg-forest-950 text-ivory lg:flex">{side}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-[280px] flex-col bg-forest-950 text-ivory">{side}</aside>
        </div>
      )}
      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-forest-900/10 bg-white/85 px-4 backdrop-blur md:px-6">
          <button onClick={() => setOpen(true)} className="rounded p-2 lg:hidden" aria-label="Open navigation"><Menu className="size-5" /></button>
          <SearchInput value={q} onChange={setQ} placeholder="Search flats, residents, receipts…" className="max-w-md flex-1 [&_input]:h-9" />
          <div className="ml-auto flex items-center gap-3">
            <SampleTag className="hidden sm:inline-flex">Prototype · sample data</SampleTag>
            <Link to="/" className="hidden text-[12.5px] text-stone hover:text-forest-950 md:block">View website ↗</Link>
          </div>
        </header>
        <main id="main" className="px-4 py-6 md:px-6 md:py-8">
          <div className="mx-auto max-w-[1400px] [animation:fade-in_300ms]" key={section}>{children}</div>
        </main>
      </div>
    </div>
  )
}

function Head({ title, text, actions, back }: { title: string; text?: string; actions?: ReactNode; back?: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {back && <Link to={back} className="mb-2 inline-flex items-center gap-1.5 text-[13px] text-stone hover:text-forest-950"><ArrowLeft className="size-3.5" /> Back</Link>}
        <h1 className="text-[26px] font-semibold tracking-[-0.02em] text-forest-950">{title}</h1>
        {text && <p className="mt-1 text-[13.5px] text-stone">{text}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}
function Panel({ title, children, className, action, pad = true }: { title?: string; children: ReactNode; className?: string; action?: ReactNode; pad?: boolean }) {
  return (
    <section className={cx('rounded-[8px] border border-forest-900/10 bg-white', className)}>
      {title && (
        <div className="flex items-center justify-between gap-3 border-b border-forest-900/8 px-5 py-3.5">
          <h2 className="text-[14px] font-semibold text-forest-950">{title}</h2>
          {action}
        </div>
      )}
      <div className={pad ? 'p-5' : ''}>{children}</div>
    </section>
  )
}
const tone = (s: string) => (({ Verified: 'forest', Active: 'forest', Approved: 'forest', Paid: 'forest', Resolved: 'forest', Matched: 'forest', Published: 'forest', Unregistered: 'neutral', Office: 'brick', Suspended: 'brick', Overdue: 'brick', Unmatched: 'brick', Urgent: 'brick', 'In progress': 'gold', Submitted: 'gold', Pending: 'gold', Due: 'gold', Assigned: 'sage', 'On leave': 'neutral', Draft: 'neutral', Withdrawn: 'neutral', Scheduled: 'sage' }) as Record<string, string>)[s] as 'forest' ?? 'neutral'
const Money = ({ n, className }: { n: number; className?: string }) => <span className={cx('num', className)}>{bdt(n)}</span>

/* ------------------------------ dashboard ------------------------------ */

function Dashboard() {
  const metrics = [
    ['Buildings', '12', null, Building2],
    ['Total flat units', '240', null, Home],
    ['Verified residents', String(VERIFIED), `${Math.round((VERIFIED / 239) * 100)}% of 239 residential flats`, UserCheck],
    ['Pending registrations', String(PENDING.length), 'Oldest waiting 9 days', ClipboardCheck],
    ['Approved vacancies', String(VACANCIES.length), 'Across 5 buildings', KeyRound],
    ['Outstanding dues', bdt(OUTSTANDING), `${FLATS.filter((f) => f.dues).length} flats`, AlertTriangle],
    ['Collections this month', bdt(COLLECT[11].value), '64% of expected', Wallet],
    ['Open maintenance', String(MRS.filter((m) => m.st !== 'Resolved').length), `${MRS.filter((m) => m.pri === 'Urgent' && m.st !== 'Resolved').length} urgent`, Wrench],
    ['Upcoming events', String(EVENTS.length), `Next: ${EVENTS[0].title}`, CalendarDays],
  ] as const
  const byB = BUILDINGS.map((b) => {
    const fl = FLATS.filter((f) => f.b === b.id && f.status === 'Verified')
    return { b: b.id, rate: Math.round((fl.filter((f) => !f.dues).length / Math.max(1, fl.length)) * 100) }
  })
  return (
    <>
      <Head title="Good morning" text={`${fmtDate(today, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · ${monthName(0)} billing cycle open`} actions={<><Button variant="outline" size="sm" icon={<Download className="size-4" />}>Export</Button><Button size="sm" to="/admin/invoices" icon={<Receipt className="size-4" />}>Generate invoices</Button></>} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-9">
        {metrics.map(([l, v, s, I], i) => (
          <div key={l} className={cx('flex flex-col justify-between gap-3 rounded-[8px] border border-forest-900/10 bg-white p-4', i >= 5 && i <= 6 && 'xl:col-span-2', i === 5 && 'bg-forest-950 text-ivory')}>
            <div className="flex items-center justify-between">
              <span className={cx('text-[12px]', i === 5 ? 'text-ivory/60' : 'text-stone')}>{l}</span>
              <I className={cx('size-4', i === 5 ? 'text-gold' : 'text-forest-900/40')} />
            </div>
            <p className={cx('num text-[24px] leading-none font-semibold tracking-[-0.02em]', i === 5 ? 'text-gold-soft' : 'text-forest-950')}>{v}</p>
            {s && <p className={cx('text-[11.5px]', i === 5 ? 'text-ivory/55' : 'text-stone')}>{s}</p>}
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-12">
        <Panel title="Monthly collections" className="xl:col-span-8" action={<Segmented size="sm" label="Range" value="12m" onChange={() => {}} options={[{ value: '12m', label: '12 months' }, { value: 'ytd', label: 'Year to date' }]} />}>
          <BarChart data={COLLECT} height={220} format={(n) => bdt(n)} />
          <div className="mt-3 flex gap-5 text-[12px] text-stone">
            <span className="flex items-center gap-2"><span className="size-2.5 rounded-[2px] bg-forest-900/80" /> Collected</span>
            <span className="flex items-center gap-2"><span className="size-2.5 rounded-[2px] bg-gold" /> Selected month</span>
            <span>Expected per month ≈ {bdt(BILL_TOTAL * VERIFIED)}</span>
          </div>
        </Panel>
        <Panel title="Collection rate by building" className="xl:col-span-4">
          <ul className="flex flex-col gap-2.5">
            {byB.map((x) => (
              <li key={x.b} className="flex items-center gap-3 text-[12.5px]">
                <span className="num w-10 font-mono text-stone">B-{pad2(x.b)}</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-forest-900/8">
                  <span className={cx('block h-full rounded-full', x.rate < 55 ? 'bg-brick' : x.rate < 70 ? 'bg-gold' : 'bg-botanical')} style={{ width: `${x.rate}%` }} />
                </span>
                <span className="num w-9 text-right font-medium">{x.rate}%</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Pending registrations" className="xl:col-span-5" action={<Link to="/admin/approvals" className="text-[12.5px] font-medium text-forest-900 hover:underline">Review all</Link>} pad={false}>
          <ul className="divide-y divide-forest-900/8">
            {PENDING.slice(0, 5).map((p) => (
              <li key={p.id}>
                <Link to={`/admin/approvals/${p.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-forest-900/[0.02]">
                  <span className="num w-20 font-mono text-[12.5px] font-medium">{flatCode(p.b, p.n)}</span>
                  <span className="flex-1 text-[13px] text-stone">{p.rel} · {p.doc}</span>
                  {p.checks.every(Boolean) ? <Badge tone="forest">Checks passed</Badge> : <Badge tone="gold">Needs review</Badge>}
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Maintenance by category" className="xl:col-span-3">
          <div className="flex flex-col items-center gap-4">
            <Donut label={String(MRS.filter((m) => m.st !== 'Resolved').length)} sub="open" parts={[{ value: 3, color: '#c5a46d', label: 'Electrical' }, { value: 2, color: '#426b45', label: 'Water' }, { value: 1, color: '#a4b89a', label: 'Cleaning' }, { value: 1, color: '#b5573b', label: 'Plumbing' }, { value: 1, color: '#14211a', label: 'Common area' }]} />
            <ul className="grid w-full grid-cols-2 gap-1.5 text-[11.5px] text-stone">
              {[['#c5a46d', 'Electrical'], ['#426b45', 'Water'], ['#a4b89a', 'Cleaning'], ['#b5573b', 'Plumbing'], ['#14211a', 'Common area']].map(([c, l]) => (
                <li key={l} className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: c }} />{l}</li>
              ))}
            </ul>
          </div>
        </Panel>
        <Panel title="Recent activity" className="xl:col-span-4" action={<Link to="/admin/audit" className="text-[12.5px] font-medium text-forest-900 hover:underline">Audit log</Link>}>
          <ol className="flex flex-col gap-3.5">
            {AUDIT.slice(0, 5).map(([t, who, what, target]) => (
              <li key={t + what} className="flex gap-3 text-[13px]">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-gold" />
                <span className="flex-1"><span className="font-medium text-forest-950">{who}</span> {what.toLowerCase()} <span className="text-stone">· {target}</span></span>
                <span className="num shrink-0 text-[11.5px] text-stone">{t}</span>
              </li>
            ))}
          </ol>
        </Panel>
      </div>
    </>
  )
}

/* ------------------------------ estate ------------------------------ */

function Buildings() {
  const [sel, setSel] = useState<number | null>(null)
  const stats = BUILDINGS.map((b) => {
    const fl = FLATS.filter((f) => f.b === b.id)
    return { ...b, verified: fl.filter((f) => f.status === 'Verified').length, unreg: fl.filter((f) => f.status === 'Unregistered').length, dues: fl.reduce((s, f) => s + f.dues, 0), vac: fl.filter((f) => f.vacancy).length, mr: MRS.filter((m) => m.b === b.id && m.st !== 'Resolved').length }
  })
  const s = stats.find((x) => x.id === sel)
  return (
    <>
      <Head title="Buildings" text="Twelve buildings · five floors · twenty flats each" />
      <div className="grid gap-4 xl:grid-cols-12">
        <Panel className="xl:col-span-5" title="Estate plan">
          <EstatePlan theme="paper" selected={sel} onSelect={setSel} showVacancies showOffice title="Select a building" />
        </Panel>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:col-span-7 xl:grid-cols-4">
          {stats.map((b) => (
            <button key={b.id} onClick={() => setSel(b.id)} className={cx('rounded-[8px] border bg-white p-4 text-left transition-colors', sel === b.id ? 'border-forest-900 ring-1 ring-forest-900' : 'border-forest-900/10 hover:border-forest-900/30')}>
              <div className="flex items-center justify-between">
                <span className="num font-mono text-[15px] font-semibold">{b.code}</span>
                {b.id === OFFICE.building && <Badge tone="brick">Office</Badge>}
              </div>
              <Progress value={(b.verified / 20) * 100} className="mt-4" />
              <p className="num mt-2 text-[12px] text-stone">{b.verified}/20 verified</p>
              <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11.5px] text-stone">
                <span className="num">{bdt(b.dues)} due</span>
                {b.vac > 0 && <span className="text-gold-ink">{b.vac} vacancy</span>}
                {b.mr > 0 && <span>{b.mr} open req.</span>}
              </div>
            </button>
          ))}
        </div>
      </div>
      <Drawer open={!!s} onClose={() => setSel(null)} title={s ? `Building ${pad2(s.id)}` : ''} footer={<Button block to={`/admin/flats?b=${s?.id}`}>Manage flats</Button>}>
        {s && (
          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-2 gap-3">
              {[['Verified', s.verified], ['Unregistered', s.unreg], ['Open requests', s.mr], ['Vacancies', s.vac]].map(([k, v]) => (
                <div key={k as string} className="rounded-[6px] bg-paper/70 p-3"><p className="text-[12px] text-stone">{k}</p><p className="num text-[22px] font-semibold">{v}</p></div>
              ))}
            </div>
            <div>
              <p className="mb-2 text-[12px] text-stone">Flats (front view)</p>
              <div className="flex flex-col gap-1">
                {[5, 4, 3, 2, 1].map((f) => (
                  <div key={f} className="flex gap-1">
                    {[10 + 2 * f, 9 + 2 * f, 2 * f, 2 * f - 1].map((n, i) => {
                      const fl = FLATS.find((x) => x.b === s.id && x.n === n)!
                      return (
                        <span key={n} title={`${fl.code} · ${fl.status}`} className={cx('num flex h-9 flex-1 items-center justify-center rounded-[3px] font-mono text-[11.5px]', i === 2 && 'ml-2', fl.status === 'Office' ? 'bg-brick/20 text-brick-ink' : fl.status === 'Unregistered' ? 'border border-dashed border-forest-900/25 text-stone' : fl.dues ? 'bg-gold/30' : 'bg-botanical/15')}>
                          {pad2(n)}
                        </span>
                      )
                    })}
                  </div>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-stone">
                <span className="flex items-center gap-1"><span className="size-2.5 rounded-[2px] bg-botanical/30" /> Paid up</span>
                <span className="flex items-center gap-1"><span className="size-2.5 rounded-[2px] bg-gold/40" /> Dues</span>
                <span className="flex items-center gap-1"><span className="size-2.5 rounded-[2px] border border-dashed border-forest-900/30" /> Unregistered</span>
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </>
  )
}

function Flats() {
  const initB = new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('b') ?? 'All'
  const [b, setB] = useState(initB)
  const [st, setSt] = useState('All')
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const rows = FLATS.filter((f) => (b === 'All' || f.b === +b) && (st === 'All' || f.status === st) && (!q || f.code.toLowerCase().includes(q.toLowerCase())))
  const per = 20
  const pages = Math.max(1, Math.ceil(rows.length / per))
  const cols: Column<FlatRow>[] = [
    { key: 'code', header: 'Flat', render: (r) => <span className="num font-mono font-medium">{r.code}</span> },
    { key: 'floor', header: 'Floor', render: (r) => <span className="num">{r.floor}</span> },
    { key: 'portion', header: 'Portion', render: (r) => r.portion },
    { key: 'status', header: 'Account', render: (r) => <Badge tone={tone(r.status)} dot>{r.status}</Badge> },
    { key: 'vac', header: 'Vacancy', render: (r) => (r.vacancy ? <Badge tone="gold">Listed</Badge> : <span className="text-stone">—</span>) },
    { key: 'dues', header: 'Dues', align: 'right', render: (r) => (r.dues ? <Money n={r.dues} className="font-medium text-brick-ink" /> : <span className="text-stone">—</span>) },
  ]
  return (
    <>
      <Head title="Flats" text="240 numbered units · one primary account per residential flat" actions={<Button variant="outline" size="sm" icon={<Download className="size-4" />}>Export CSV</Button>} />
      <Panel pad={false}>
        <div className="flex flex-wrap items-end gap-3 border-b border-forest-900/8 p-4">
          <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1) }} placeholder="Find flat, e.g. B-06" className="w-60" />
          <select aria-label="Building" value={b} onChange={(e) => { setB(e.target.value); setPage(1) }} className="h-11 rounded-[4px] border border-forest-900/18 bg-white px-3 text-[13.5px]">
            <option value="All">All buildings</option>
            {BUILDINGS.map((k) => <option key={k.id} value={k.id}>{k.code}</option>)}
          </select>
          <select aria-label="Account status" value={st} onChange={(e) => { setSt(e.target.value); setPage(1) }} className="h-11 rounded-[4px] border border-forest-900/18 bg-white px-3 text-[13.5px]">
            {['All', 'Verified', 'Unregistered', 'Suspended', 'Office'].map((x) => <option key={x}>{x}</option>)}
          </select>
          <span className="ml-auto text-[12.5px] text-stone"><span className="num font-medium text-forest-950">{rows.length}</span> flats</span>
        </div>
        {rows.length ? <Table dense columns={cols} rows={rows.slice((page - 1) * per, page * per)} rowKey={(r) => r.code} caption="Flats" /> : <EmptyState title="No flats match" text="Adjust the filters to see flats." />}
        <div className="flex items-center justify-between border-t border-forest-900/8 p-3">
          <span className="num text-[12px] text-stone">Page {page} of {pages}</span>
          <Pagination page={page} pages={Math.min(pages, 12)} onChange={setPage} />
        </div>
      </Panel>
    </>
  )
}

function Residents() {
  const [q, setQ] = useState('')
  const [confirm, setConfirm] = useState<FlatRow | null>(null)
  const [reason, setReason] = useState('')
  const [suspended, setSuspended] = useState<Set<string>>(new Set())
  const [page, setPage] = useState(1)
  const rows = FLATS.filter((f) => (f.status === 'Verified' || f.status === 'Suspended') && (!q || (f.name + f.code).toLowerCase().includes(q.toLowerCase())))
  const cols: Column<FlatRow>[] = [
    { key: 'n', header: 'Resident', render: (r) => <span className="flex items-center gap-2.5"><span className="flex size-7 items-center justify-center rounded-full bg-mist text-[11px] font-semibold">{r.name[0]}</span><span className="font-medium">{r.name}</span></span> },
    { key: 'c', header: 'Flat', render: (r) => <span className="num font-mono">{r.code}</span> },
    { key: 's', header: 'Status', render: (r) => <Badge tone={tone(suspended.has(r.code) ? 'Suspended' : r.status)} dot>{suspended.has(r.code) ? 'Suspended' : r.status}</Badge> },
    { key: 'd', header: 'Dues', align: 'right', render: (r) => (r.dues ? <Money n={r.dues} className="text-brick-ink" /> : '—') },
    { key: 'a', header: '', align: 'right', render: (r) => <span className="flex justify-end gap-1"><Button variant="ghost" size="sm" icon={<Eye className="size-3.5" />}>View</Button>{r.status === 'Verified' && !suspended.has(r.code) && <Button variant="ghost" size="sm" className="text-brick-ink" onClick={() => setConfirm(r)}>Suspend</Button>}</span> },
  ]
  return (
    <>
      <Head title="Residents" text={`${VERIFIED} verified primary accounts`} actions={<SampleTag>Sample names</SampleTag>} />
      <Panel pad={false}>
        <div className="flex flex-wrap items-center gap-3 border-b border-forest-900/8 p-4">
          <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1) }} placeholder="Search name or flat" className="w-72" />
          <Button variant="outline" size="sm" icon={<Filter className="size-4" />}>Filters</Button>
        </div>
        <Table dense columns={cols} rows={rows.slice((page - 1) * 15, page * 15)} rowKey={(r) => r.code} />
        <div className="flex justify-end border-t border-forest-900/8 p-3"><Pagination page={page} pages={Math.min(8, Math.ceil(rows.length / 15))} onChange={setPage} /></div>
      </Panel>
      <Modal open={!!confirm} onClose={() => setConfirm(null)} title="Suspend this account?" tone="danger" footer={<><Button variant="ghost" onClick={() => setConfirm(null)}>Cancel</Button><Button variant="danger" disabled={reason.trim().length < 5} onClick={() => { setSuspended(new Set([...suspended, confirm!.code])); setConfirm(null); setReason('') }}>Suspend account</Button></>}>
        <p><strong>{confirm?.name}</strong> ({confirm?.code}) will be signed out and unable to use the portal. Bills and records are kept. This action is recorded in the audit log.</p>
        <div className="mt-4"><TextArea label="Reason (shown to the resident)" value={reason} onChange={(e) => setReason(e.target.value)} hint="At least 5 characters." /></div>
      </Modal>
    </>
  )
}

function Approvals() {
  return (
    <>
      <Head title="Pending registrations" text="Every resident account is verified by the society office before access is granted." />
      <Panel pad={false}>
        <Table
          columns={[
            { key: 'id', header: 'Ref.', render: (p) => <span className="num font-mono">{p.id}</span> },
            { key: 'f', header: 'Flat', render: (p) => <span className="num font-mono font-medium">{flatCode(p.b, p.n)}</span> },
            { key: 'r', header: 'Relationship', render: (p) => p.rel },
            { key: 'd', header: 'Evidence', render: (p) => <span className="text-stone">{p.doc}</span> },
            { key: 'w', header: 'Submitted', render: (p) => <span className="num">{fmtDate(p.when, { day: 'numeric', month: 'short' })}</span> },
            { key: 'c', header: 'Checks', render: (p) => (p.checks.every(Boolean) ? <Badge tone="forest" dot>Passed</Badge> : <Badge tone="gold" dot>Review</Badge>) },
            { key: 'a', header: '', align: 'right', render: () => <span className="text-[12.5px] font-medium text-forest-900">Review →</span> },
          ]}
          rows={PENDING}
          rowKey={(p) => p.id}
          onRowClick={(p) => navigate(`/admin/approvals/${p.id}`)}
        />
      </Panel>
    </>
  )
}

function Verify({ id }: { id: string }) {
  const p = PENDING.find((x) => x.id === id) ?? PENDING[0]
  const [modal, setModal] = useState<'approve' | 'reject' | null>(null)
  const [done, setDone] = useState<'approved' | 'rejected' | null>(null)
  const [reason, setReason] = useState('Document expired')
  const checks = ['Flat is residential (not the society office)', 'No other active primary account for this flat', 'Document is current and matches the flat']
  return (
    <>
      <Head back="/admin/approvals" title={`Verification · ${p.id}`} text={`Submitted ${fmtDate(p.when, { day: 'numeric', month: 'long' })}`} actions={!done && <><Button variant="outline" icon={<XCircle className="size-4" />} onClick={() => setModal('reject')}>Reject</Button><Button icon={<CheckCircle2 className="size-4" />} onClick={() => setModal('approve')}>Approve</Button></>} />
      {done && <div className="mb-4"><Alert tone={done === 'approved' ? 'success' : 'error'} title={done === 'approved' ? 'Registration approved' : 'Registration rejected'}>{done === 'approved' ? 'The resident has been notified by SMS and can now sign in.' : `The applicant was notified with the reason: “${reason}”.`}</Alert></div>}
      <div className="grid gap-4 xl:grid-cols-12">
        <div className="flex flex-col gap-4 xl:col-span-5">
          <Panel title="Applicant">
            <dl className="grid grid-cols-2 gap-4 text-[13.5px]">
              {[['Name', p.name], ['Relationship', p.rel], ['Flat', flatCode(p.b, p.n)], ['Floor / portion', `${flatInfo(p.b, p.n).floor} · ${flatInfo(p.b, p.n).portion}`], ['Mobile', '01•••••••• (verified by OTP)'], ['Email', 'Not provided']].map(([k, v]) => (
                <div key={k}><dt className="text-[12px] text-stone">{k}</dt><dd className="num mt-0.5 font-medium">{v}</dd></div>
              ))}
            </dl>
          </Panel>
          <Panel title="Automatic checks">
            <ul className="flex flex-col gap-3">
              {checks.map((c, i) => (
                <li key={c} className="flex items-start gap-3 text-[13.5px]">
                  {p.checks[i] ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-botanical" /> : <AlertTriangle className="mt-0.5 size-4 shrink-0 text-gold-ink" />}
                  <span>{c}{!p.checks[i] && <span className="block text-[12px] text-gold-ink">{i === 1 ? 'Flat already has an active account — confirm replacement with the current holder.' : 'Needs manual confirmation.'}</span>}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
        <Panel title="Evidence" className="xl:col-span-7" action={<Button variant="ghost" size="sm" icon={<Download className="size-3.5" />}>Download</Button>}>
          <div className="flex aspect-[4/3] flex-col items-center justify-center gap-3 rounded-[6px] border border-dashed border-forest-900/20 bg-paper/50 text-center">
            <FileText className="size-10 text-forest-900/40" />
            <p className="text-[14px] font-medium">{p.doc}</p>
            <p className="max-w-xs text-[12.5px] text-stone">Placeholder preview. Documents open in a secure viewer and are deleted after the retention period.</p>
          </div>
        </Panel>
      </div>
      <Modal open={modal === 'approve'} onClose={() => setModal(null)} title="Approve registration?" footer={<><Button variant="ghost" onClick={() => setModal(null)}>Cancel</Button><Button onClick={() => { setDone('approved'); setModal(null) }}>Approve and notify</Button></>}>
        {flatCode(p.b, p.n)} will get an active primary account. {!p.checks[1] && 'The existing account for this flat will be deactivated.'}
      </Modal>
      <Modal open={modal === 'reject'} onClose={() => setModal(null)} title="Reject registration?" tone="danger" footer={<><Button variant="ghost" onClick={() => setModal(null)}>Cancel</Button><Button variant="danger" onClick={() => { setDone('rejected'); setModal(null) }}>Reject and notify</Button></>}>
        <Select label="Reason" value={reason} onChange={(e) => setReason(e.target.value)} options={['Document expired', 'Document does not match the flat', 'Could not verify identity', 'Duplicate registration', 'Other']} />
        <p className="mt-3 text-[13px] text-stone">The applicant can register again with new evidence.</p>
      </Modal>
    </>
  )
}

function Vacancies() {
  const [list, setList] = useState(VACANCIES.map((v, i) => ({ ...v, status: i === 4 ? 'Pending' : 'Approved' })))
  const [add, setAdd] = useState(false)
  const [withdraw, setWithdraw] = useState<string | null>(null)
  return (
    <>
      <Head title="Rental vacancies" text="Only approved listings appear on the public Find a Home page." actions={<Button size="sm" icon={<Plus className="size-4" />} onClick={() => setAdd(true)}>Add listing</Button>} />
      <Panel pad={false}>
        <Table
          columns={[
            { key: 'id', header: 'Listing', render: (v) => <span className="num font-mono">{v.id}</span> },
            { key: 'f', header: 'Flat', render: (v) => <span className="num font-mono font-medium">{flatCode(v.building, v.flat)}</span> },
            { key: 'r', header: 'Rent', align: 'right', render: (v) => <Money n={v.rent} /> },
            { key: 'a', header: 'Available', render: (v) => v.availableFrom },
            { key: 's', header: 'Status', render: (v) => <Badge tone={tone(v.status)} dot>{v.status}</Badge> },
            { key: 'x', header: '', align: 'right', render: (v) => <span className="flex justify-end gap-1">{v.status === 'Pending' && <Button size="sm" onClick={() => setList(list.map((x) => (x.id === v.id ? { ...x, status: 'Approved' } : x)))}>Approve</Button>}{v.status !== 'Withdrawn' && <Button size="sm" variant="ghost" onClick={() => setWithdraw(v.id)}>Withdraw</Button>}</span> },
          ]}
          rows={list}
          rowKey={(v) => v.id}
        />
      </Panel>
      <Modal open={add} onClose={() => setAdd(false)} title="New vacancy listing" footer={<><Button variant="ghost" onClick={() => setAdd(false)}>Cancel</Button><Button onClick={() => setAdd(false)}>Submit for approval</Button></>}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Building" options={BUILDINGS.map((b) => b.code)} />
          <Select label="Flat" options={Array.from({ length: 20 }, (_, i) => pad2(i + 1))} />
          <Field label="Monthly rent (BDT)" inputMode="numeric" placeholder="22000" />
          <Field label="Available from" type="date" />
          <TextArea label="Public description" className="sm:col-span-2" hint="Do not include the owner’s name or phone number." />
        </div>
      </Modal>
      <Modal open={!!withdraw} onClose={() => setWithdraw(null)} title="Withdraw listing?" tone="danger" footer={<><Button variant="ghost" onClick={() => setWithdraw(null)}>Keep listing</Button><Button variant="danger" onClick={() => { setList(list.map((x) => (x.id === withdraw ? { ...x, status: 'Withdrawn' } : x))); setWithdraw(null) }}>Withdraw</Button></>}>
        The listing will be removed from the public website immediately.
      </Modal>
    </>
  )
}

/* ------------------------------ finance ------------------------------ */

function Invoices() {
  const [month, setMonth] = useState(monthName(1))
  const [heads, setHeads] = useState(BILL_HEADS.map((h) => ({ ...h })))
  const [confirm, setConfirm] = useState(false)
  const [typed, setTyped] = useState('')
  const [done, setDone] = useState(false)
  const total = heads.reduce((s, h) => s + h.amount, 0)
  const flats = 239
  return (
    <>
      <Head title="Monthly invoice generation" text="Creates one invoice per residential flat. The society office flat (B-06 / 01) is excluded." />
      {done && <div className="mb-4"><Alert tone="success" title={`${flats} invoices generated for ${month}`}>Residents will be notified by SMS at 9:00 am. Logged by Office secretary.</Alert></div>}
      <div className="grid gap-4 xl:grid-cols-12">
        <Panel title="1 · Period and rules" className="xl:col-span-4">
          <div className="flex flex-col gap-4">
            <Select label="Billing month" value={month} onChange={(e) => setMonth(e.target.value)} options={[monthName(0), monthName(1), monthName(2)]} />
            <Field label="Due day of month" defaultValue="10" inputMode="numeric" />
            <Field label="Late surcharge (BDT)" defaultValue="150" inputMode="numeric" hint="Added automatically after the due day." />
            <Checkbox label="Carry forward unpaid balances" checked onChange={() => {}} />
          </div>
        </Panel>
        <Panel title="2 · Bill heads" className="xl:col-span-5" action={<Button variant="ghost" size="sm" icon={<Plus className="size-3.5" />}>Add head</Button>}>
          <table className="w-full text-[13.5px]">
            <tbody>
              {heads.map((h, i) => (
                <tr key={h.key} className="border-b border-forest-900/8">
                  <td className="py-2.5">{h.label}</td>
                  <td className="w-36 py-2">
                    <label className="sr-only" htmlFor={`h-${h.key}`}>{h.label} amount</label>
                    <input id={`h-${h.key}`} inputMode="numeric" value={h.amount} onChange={(e) => { const n = [...heads]; n[i] = { ...h, amount: Number(e.target.value.replace(/\D/g, '')) || 0 }; setHeads(n) }} className="num h-9 w-full rounded-[4px] border border-forest-900/18 px-2.5 text-right outline-none focus:border-forest-900" />
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr><td className="pt-3 font-semibold">Per flat</td><td className="pt-3 text-right text-[18px] font-semibold"><Money n={total} /></td></tr>
            </tfoot>
          </table>
          {total !== BILL_TOTAL && <p className="mt-3 flex items-center gap-2 text-[12.5px] text-gold-ink"><AlertTriangle className="size-3.5" /> Amounts differ from last month ({bdt(BILL_TOTAL)}). Changes need treasurer approval.</p>}
        </Panel>
        <Panel title="3 · Preview" className="xl:col-span-3">
          <dl className="flex flex-col gap-3 text-[13.5px]">
            <div className="flex justify-between"><dt className="text-stone">Invoices</dt><dd className="num font-semibold">{flats}</dd></div>
            <div className="flex justify-between"><dt className="text-stone">Per flat</dt><dd><Money n={total} className="font-semibold" /></dd></div>
            <div className="flex justify-between border-t border-forest-900/8 pt-3"><dt className="text-stone">Expected total</dt><dd><Money n={total * flats} className="text-[18px] font-semibold" /></dd></div>
          </dl>
          <Button block className="mt-5" onClick={() => setConfirm(true)} disabled={done} icon={<Receipt className="size-4" />}>Generate invoices</Button>
        </Panel>
      </div>
      <Modal open={confirm} onClose={() => setConfirm(false)} title="Confirm invoice generation" footer={<><Button variant="ghost" onClick={() => setConfirm(false)}>Cancel</Button><Button disabled={typed !== 'GENERATE'} onClick={() => { setDone(true); setConfirm(false); setTyped('') }}>Generate {flats} invoices</Button></>}>
        <Alert tone="warning" title="This is a financial action">{flats} invoices totalling {bdt(total * flats)} will be issued for {month}. Invoices can be voided individually but not deleted.</Alert>
        <div className="mt-4"><Field label="Type GENERATE to confirm" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" /></div>
      </Modal>
    </>
  )
}

function Billing() {
  const [st, setSt] = useState<'all' | 'due' | 'overdue' | 'paid'>('all')
  const [sel, setSel] = useState<Set<string>>(new Set())
  const rows = FLATS.filter((f) => f.status === 'Verified').map((f) => ({ ...f, bill: f.dues === 0 ? 'Paid' : f.dues > BILL_TOTAL ? 'Overdue' : 'Due' }))
  const shown = rows.filter((r) => st === 'all' || r.bill.toLowerCase() === st).slice(0, 18)
  return (
    <>
      <Head title="Billing" text={`${monthName(0)} · ${rows.length} invoices`} actions={<Button size="sm" variant="outline" disabled={!sel.size} icon={<Send className="size-4" />}>Send reminder ({sel.size})</Button>} />
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[['Paid', rows.filter((r) => r.bill === 'Paid').length, 'forest'], ['Due', rows.filter((r) => r.bill === 'Due').length, 'gold'], ['Overdue', rows.filter((r) => r.bill === 'Overdue').length, 'brick'], ['Collection rate', `${Math.round((rows.filter((r) => r.bill === 'Paid').length / rows.length) * 100)}%`, 'neutral']].map(([l, v]) => (
          <div key={l as string} className="rounded-[8px] border border-forest-900/10 bg-white p-4"><p className="text-[12px] text-stone">{l}</p><p className="num mt-1 text-[24px] font-semibold">{v}</p></div>
        ))}
      </div>
      <Panel pad={false}>
        <div className="border-b border-forest-900/8 px-4 pt-3"><Tabs value={st} onChange={setSt} tabs={[{ value: 'all', label: 'All' }, { value: 'due', label: 'Due' }, { value: 'overdue', label: 'Overdue' }, { value: 'paid', label: 'Paid' }]} /></div>
        <Table dense rows={shown} rowKey={(r) => r.code} columns={[
          { key: 'c', header: '', render: (r) => <input type="checkbox" aria-label={`Select ${r.code}`} checked={sel.has(r.code)} onChange={(e) => { const n = new Set(sel); if (e.target.checked) n.add(r.code); else n.delete(r.code); setSel(n) }} className="size-4 accent-forest-900" /> },
          { key: 'f', header: 'Flat', render: (r) => <span className="num font-mono font-medium">{r.code}</span> },
          { key: 'n', header: 'Resident', render: (r) => r.name },
          { key: 'i', header: 'Invoice', render: (r) => <span className="num font-mono text-stone">INV-{r.b}{pad2(r.n)}</span> },
          { key: 's', header: 'Status', render: (r) => <Badge tone={tone(r.bill)} dot>{r.bill}</Badge> },
          { key: 'a', header: 'Amount', align: 'right', render: (r) => <Money n={r.dues || BILL_TOTAL} /> },
        ]} />
      </Panel>
    </>
  )
}

function Payments() {
  const [q, setQ] = useState('')
  const [rec, setRec] = useState(false)
  const rows = PAYMENTS.filter((p) => !q || (p.id + p.flat).toLowerCase().includes(q.toLowerCase()))
  return (
    <>
      <Head title="Payment records" text="All collections, at the counter and online." actions={<><Button size="sm" variant="outline" icon={<Download className="size-4" />}>Export</Button><Button size="sm" icon={<Plus className="size-4" />} onClick={() => setRec(true)}>Record counter payment</Button></>} />
      <Panel pad={false}>
        <div className="border-b border-forest-900/8 p-4"><SearchInput value={q} onChange={setQ} placeholder="Receipt or flat" className="w-72" /></div>
        <Table dense rows={rows.slice(0, 16)} rowKey={(p) => p.id} columns={[
          { key: 'r', header: 'Receipt', render: (p) => <span className="num font-mono">{p.id}</span> },
          { key: 'f', header: 'Flat', render: (p) => <span className="num font-mono font-medium">{p.flat}</span> },
          { key: 'd', header: 'Date', render: (p) => <span className="num">{fmtDate(p.date, { day: 'numeric', month: 'short' })}</span> },
          { key: 'm', header: 'Method', render: (p) => p.method },
          { key: 'b', header: 'Recorded by', render: (p) => <span className="text-stone">{p.by}</span> },
          { key: 'a', header: 'Amount', align: 'right', render: (p) => <Money n={p.amount} className="font-medium" /> },
        ]} />
      </Panel>
      <Modal open={rec} onClose={() => setRec(false)} title="Record counter payment" footer={<><Button variant="ghost" onClick={() => setRec(false)}>Cancel</Button><Button onClick={() => setRec(false)}>Save and print receipt</Button></>}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Flat" placeholder="B-04 / 07" />
          <Field label="Amount received (BDT)" inputMode="numeric" defaultValue={String(BILL_TOTAL)} />
          <Select label="For month" options={[monthName(0), monthName(-1)]} className="sm:col-span-2" />
        </div>
        <p className="mt-3 text-[12.5px] text-stone">Receipts cannot be deleted. Corrections are recorded as reversals.</p>
      </Modal>
    </>
  )
}

function Reconciliation() {
  const [matched, setMatched] = useState<Set<string>>(new Set())
  const [close, setClose] = useState(false)
  const un = PAYMENTS.filter((p) => !p.matched && !matched.has(p.id))
  return (
    <>
      <Head title="Financial reconciliation" text={`${monthName(0)} · compare expected collections with received funds`} actions={<Button size="sm" onClick={() => setClose(true)} disabled={un.length > 0}>Close period</Button>} />
      <div className="grid gap-4 md:grid-cols-3">
        {[['Office counter', 418000, 418000], ['Wallet slot A (test)', 122500, 119000], ['Bank deposits', 540500, 537000]].map(([l, e, r]) => (
          <Panel key={l as string} title={l as string}>
            <dl className="flex flex-col gap-2 text-[13.5px]">
              <div className="flex justify-between"><dt className="text-stone">Recorded</dt><dd><Money n={e as number} /></dd></div>
              <div className="flex justify-between"><dt className="text-stone">Received</dt><dd><Money n={r as number} /></dd></div>
              <div className="flex justify-between border-t border-forest-900/8 pt-2 font-semibold"><dt>Difference</dt><dd className={(e as number) - (r as number) ? 'text-brick-ink' : 'text-botanical'}><Money n={(e as number) - (r as number)} /></dd></div>
            </dl>
          </Panel>
        ))}
      </div>
      <Panel title={`Unmatched items (${un.length})`} className="mt-4" pad={false}>
        {un.length ? (
          <Table dense rows={un} rowKey={(p) => p.id} columns={[
            { key: 'r', header: 'Receipt', render: (p) => <span className="num font-mono">{p.id}</span> },
            { key: 'f', header: 'Flat', render: (p) => <span className="num font-mono">{p.flat}</span> },
            { key: 'm', header: 'Method', render: (p) => p.method },
            { key: 'a', header: 'Amount', align: 'right', render: (p) => <Money n={p.amount} /> },
            { key: 'x', header: '', align: 'right', render: (p) => <Button size="sm" variant="outline" onClick={() => setMatched(new Set([...matched, p.id]))}>Mark matched</Button> },
          ]} />
        ) : (
          <EmptyState title="Everything reconciles" text="All recorded payments match received funds. You can close the period." icon={<CheckCircle2 className="size-6" />} />
        )}
      </Panel>
      <Modal open={close} onClose={() => setClose(false)} title="Close the period?" footer={<><Button variant="ghost" onClick={() => setClose(false)}>Cancel</Button><Button onClick={() => setClose(false)}>Close {monthName(0)}</Button></>}>
        Closing locks all payments and invoices for {monthName(0)}. Later corrections must be posted to the next period. Requires treasurer approval.
      </Modal>
    </>
  )
}

function Reports() {
  const ageing = [['0 – 30 days', 312000], ['31 – 60 days', 126000], ['61 – 90 days', 58000], ['Over 90 days', 41000]] as const
  return (
    <>
      <Head title="Financial reports" text="Sample figures for presentation" actions={<><Select label="Period" options={['Last 12 months', 'This year', 'Last year']} className="w-48" /><Button size="sm" variant="outline" icon={<Download className="size-4" />} className="self-end">Download PDF</Button></>} />
      <div className="grid gap-4 xl:grid-cols-12">
        <Panel title="Collections vs expected" className="xl:col-span-8">
          <LineChart height={220} labels={COLLECT.map((c) => c.label)} series={[{ label: 'Collected', color: '#102c21', fill: true, values: COLLECT.map((c) => c.value / 1000) }, { label: 'Expected', color: '#c5a46d', values: COLLECT.map(() => (BILL_TOTAL * VERIFIED) / 1000) }]} />
          <p className="mt-2 text-[12px] text-stone">Thousands of BDT</p>
        </Panel>
        <Panel title="Income by head (monthly)" className="xl:col-span-4">
          <ul className="flex flex-col gap-3">
            {BILL_HEADS.map((h) => (
              <li key={h.key} className="text-[13px]">
                <div className="flex justify-between"><span>{h.label}</span><Money n={h.amount * VERIFIED} /></div>
                <div className="mt-1.5 h-1.5 rounded-full bg-forest-900/8"><div className="h-full rounded-full bg-forest-900" style={{ width: `${(h.amount / 1600) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Arrears ageing" className="xl:col-span-6">
          <BarChart height={170} data={ageing.map(([l, v]) => ({ label: l.replace(' days', 'd'), value: v }))} format={(n) => bdt(n)} />
        </Panel>
        <Panel title="Key figures" className="xl:col-span-6">
          <dl className="grid grid-cols-2 gap-4">
            {[['Collection rate (12m)', '91%', [86, 88, 87, 90, 89, 92, 91]], ['Average days to pay', '7.4', [9, 8, 8, 7, 7, 8, 7]], ['Outstanding', bdt(OUTSTANDING), [60, 58, 63, 55, 52, 50, 49]], ['Online share', '23%', [4, 7, 10, 14, 17, 20, 23]]].map(([l, v, sp]) => (
              <div key={l as string} className="rounded-[6px] bg-paper/60 p-4">
                <dt className="text-[12px] text-stone">{l as string}</dt>
                <dd className="mt-1 flex items-end justify-between"><span className="num text-[22px] font-semibold">{v as string}</span><Sparkline values={sp as number[]} color="#426b45" /></dd>
              </div>
            ))}
          </dl>
        </Panel>
      </div>
    </>
  )
}

/* ------------------------------ operations ------------------------------ */

function MaintenanceBoard() {
  const [items, setItems] = useState(MRS)
  const cols = ['Submitted', 'Assigned', 'In progress', 'Resolved']
  return (
    <>
      <Head title="Maintenance requests" text="Assign, update and close resident requests." actions={<Segmented size="sm" label="View" value="board" onChange={() => {}} options={[{ value: 'board', label: 'Board' }, { value: 'list', label: 'List' }]} />} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cols.map((c) => (
          <section key={c} className="rounded-[8px] bg-forest-900/[0.04] p-3" aria-label={c}>
            <h2 className="mb-3 flex items-center justify-between px-1 text-[13px] font-semibold">{c}<span className="num rounded-full bg-white px-2 text-[11px]">{items.filter((m) => m.st === c).length}</span></h2>
            <ul className="flex flex-col gap-2">
              {items.filter((m) => m.st === c).map((m) => (
                <li key={m.id} className="rounded-[6px] border border-forest-900/10 bg-white p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="num font-mono text-[11.5px] text-stone">{m.id}</span>
                    {m.pri === 'Urgent' && <Badge tone="brick">Urgent</Badge>}
                  </div>
                  <p className="mt-1.5 text-[13.5px] font-medium text-forest-950">{m.t}</p>
                  <p className="text-[12px] text-stone">{m.b ? `B-${pad2(m.b)}` : 'Common area'} · {m.cat} · {m.age}d</p>
                  {c !== 'Resolved' && (
                    <div className="mt-3 flex items-center gap-2">
                      <select aria-label={`Assign ${m.id}`} defaultValue={m.who} className="h-8 flex-1 rounded-[4px] border border-forest-900/15 bg-white px-2 text-[12px]">
                        {['—', 'Electrician', 'Plumber', 'Maintenance', 'Cleaning team'].map((x) => <option key={x}>{x}</option>)}
                      </select>
                      <Button size="sm" variant="subtle" onClick={() => setItems(items.map((x) => (x.id === m.id ? { ...x, st: cols[cols.indexOf(c) + 1] } : x)))} aria-label={`Move ${m.id} to ${cols[cols.indexOf(c) + 1]}`}>→</Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}

function PassesAdmin() {
  const [gate, setGate] = useState('All')
  const rows = [
    ['VP-4821', 'B-04 / 07', 'Guest — family visit', 'Gate 1', '4:00 – 9:00 pm', 'Active'],
    ['VP-4826', 'B-10 / 03', 'Courier', 'Gate 2', '11:00 am – 12:00 pm', 'Used'],
    ['VP-4827', 'B-02 / 14', 'Tutor', 'Gate 1', '5:00 – 7:00 pm', 'Scheduled'],
    ['VP-4829', 'B-08 / 19', 'Plumber (private)', 'Gate 2', '10:00 am – 1:00 pm', 'Active'],
    ['VP-4830', 'B-04 / 07', 'Electrician (private)', 'Gate 2', '10:00 am – 1:00 pm', 'Scheduled'],
  ].filter((r) => gate === 'All' || r[3] === gate)
  return (
    <>
      <Head title="Visitor passes" text={`Today · ${fmtDate(today, { day: 'numeric', month: 'long' })}`} actions={<Segmented size="sm" label="Gate" value={gate} onChange={setGate} options={['All', 'Gate 1', 'Gate 2'] as const} />} />
      <Panel pad={false}>
        <Table rows={rows} rowKey={(r) => r[0]} columns={[
          { key: 'i', header: 'Pass', render: (r) => <span className="num font-mono">{r[0]}</span> },
          { key: 'h', header: 'Host flat', render: (r) => <span className="num font-mono font-medium">{r[1]}</span> },
          { key: 'v', header: 'Visitor', render: (r) => r[2] },
          { key: 'g', header: 'Gate', render: (r) => r[3] },
          { key: 'w', header: 'Window', render: (r) => r[4] },
          { key: 's', header: 'Status', render: (r) => <Badge tone={tone(r[5])} dot>{r[5]}</Badge> },
          { key: 'a', header: '', align: 'right', render: (r) => (r[5] === 'Active' ? <Button size="sm" variant="outline" icon={<Check className="size-3.5" />}>Check in</Button> : null) },
        ]} />
      </Panel>
    </>
  )
}

/* ------------------------------ content ------------------------------ */

function NoticesAdmin() {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState({ title: '', cat: 'General', pri: 'Information', aud: 'All residents', body: '', pin: false })
  const [del, setDel] = useState<string | null>(null)
  return (
    <>
      <Head title="Notices" text="Publish to the public board, the portal, and optionally by SMS." actions={<Button size="sm" icon={<Plus className="size-4" />} onClick={() => setEditing(true)}>New notice</Button>} />
      {editing ? (
        <div className="grid gap-4 xl:grid-cols-12">
          <Panel title="Compose" className="xl:col-span-7">
            <div className="flex flex-col gap-4">
              <Field label="Title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
              <div className="grid gap-4 sm:grid-cols-3">
                <Select label="Category" value={draft.cat} onChange={(e) => setDraft({ ...draft, cat: e.target.value })} options={['General', 'Utilities', 'Finance', 'Maintenance', 'Events', 'Security']} />
                <Select label="Priority" value={draft.pri} onChange={(e) => setDraft({ ...draft, pri: e.target.value })} options={['Information', 'Important', 'Urgent']} />
                <Select label="Audience" value={draft.aud} onChange={(e) => setDraft({ ...draft, aud: e.target.value })} options={['All residents', 'Buildings 01 – 06', 'Buildings 07 – 12', 'Members', 'Public']} />
              </div>
              <TextArea label="Message" value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} className="[&_textarea]:min-h-40" />
              <div className="flex flex-wrap gap-6">
                <Toggle label="Pin to top" checked={draft.pin} onChange={(v) => setDraft({ ...draft, pin: v })} />
                <Toggle label="Also send by SMS" checked={draft.pri === 'Urgent'} onChange={() => {}} />
              </div>
              <div className="flex gap-2">
                <Button onClick={() => setEditing(false)} disabled={!draft.title.trim()}>Publish</Button>
                <Button variant="outline" onClick={() => setEditing(false)}>Save draft</Button>
                <Button variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
              </div>
            </div>
          </Panel>
          <Panel title="Preview" className="xl:col-span-5">
            <div className="rounded-[6px] bg-paper/60 p-5">
              <div className="flex gap-2"><Badge tone={draft.pri === 'Urgent' ? 'brick' : draft.pri === 'Important' ? 'gold' : 'neutral'} dot>{draft.pri}</Badge><Badge>{draft.cat}</Badge></div>
              <p className="display mt-3 text-[30px] leading-[1.05] text-forest-950">{draft.title || 'Notice title'}</p>
              <p className="mt-2 text-[14px] whitespace-pre-line text-ink/75">{draft.body || 'The message appears here exactly as residents will read it.'}</p>
              <p className="mt-4 text-[12px] text-stone">For: {draft.aud}</p>
            </div>
          </Panel>
        </div>
      ) : (
        <Panel pad={false}>
          <Table rows={NOTICES} rowKey={(n) => n.id} columns={[
            { key: 't', header: 'Title', render: (n) => <span className="font-medium">{n.title}</span> },
            { key: 'c', header: 'Category', render: (n) => n.category },
            { key: 'p', header: 'Priority', render: (n) => <Badge tone={tone(n.priority === 'Information' ? 'Draft' : n.priority === 'Urgent' ? 'Urgent' : 'Pending')}>{n.priority}</Badge> },
            { key: 'd', header: 'Published', render: (n) => <span className="num">{fmtDate(n.date, { day: 'numeric', month: 'short' })}</span> },
            { key: 's', header: 'Status', render: () => <Badge tone="forest" dot>Published</Badge> },
            { key: 'a', header: '', align: 'right', render: (n) => <span className="flex justify-end gap-1"><Button size="sm" variant="ghost">Edit</Button><Button size="sm" variant="ghost" className="text-brick-ink" onClick={() => setDel(n.id)}>Delete</Button></span> },
          ]} />
        </Panel>
      )}
      <Modal open={!!del} onClose={() => setDel(null)} title="Delete this notice?" tone="danger" footer={<><Button variant="ghost" onClick={() => setDel(null)}>Cancel</Button><Button variant="danger" onClick={() => setDel(null)}>Delete permanently</Button></>}>
        The notice will be removed from the website and portal. Residents who already received an SMS will not be notified. Consider archiving instead.
      </Modal>
    </>
  )
}

function EventsAdmin() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Head title="Events" actions={<Button size="sm" icon={<Plus className="size-4" />} onClick={() => setOpen(true)}>New event</Button>} />
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {EVENTS.map((e, i) => (
          <article key={e.id} className="overflow-hidden rounded-[8px] border border-forest-900/10 bg-white">
            <img src={e.img} alt="" className="aspect-[16/8] w-full object-cover" />
            <div className="p-4">
              <div className="flex items-center justify-between"><span className="text-[12px] text-stone">{e.kind}</span><Badge tone={i < 5 ? 'forest' : 'neutral'} dot>{i < 5 ? 'Published' : 'Draft'}</Badge></div>
              <p className="mt-1 text-[15px] font-semibold">{e.title}</p>
              <p className="num text-[12.5px] text-stone">{e.date ? fmtDate(e.date) : e.dateNote} · {e.place}</p>
              <div className="mt-3 flex items-center justify-between text-[12px] text-stone"><span className="num">{18 + i * 7} residents attending</span><Button size="sm" variant="ghost">Edit</Button></div>
            </div>
          </article>
        ))}
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="New event" size="lg" footer={<><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={() => setOpen(false)}>Publish event</Button></>}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Title" className="sm:col-span-2" />
          <Field label="Date" type="date" />
          <Field label="Time" placeholder="e.g. 4:30 pm" />
          <Select label="Place" options={['Central field', 'KHE badminton court', 'Mosque', 'Society office']} />
          <Select label="Type" options={['Culture', 'Sports', 'National day', 'Faith', 'Meeting']} />
          <TextArea label="Description" className="sm:col-span-2" />
        </div>
      </Modal>
    </>
  )
}

function Gallery() {
  return (
    <>
      <Head title="Gallery" text="Curate the Memories exhibition rooms and review contributions." actions={<Button size="sm" to="/admin/media" icon={<Upload className="size-4" />}>Upload photos</Button>} />
      <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-5">
        {ROOMS.map((r) => {
          const ph = MEMORIES.filter((m) => m.room === r.id)
          return (
            <article key={r.id} className="overflow-hidden rounded-[8px] border border-forest-900/10 bg-white">
              <div className="grid aspect-[4/3] grid-cols-2 grid-rows-2 gap-0.5">
                {ph.slice(0, 4).map((m) => <img key={m.src} src={m.src} alt="" className="h-full w-full object-cover" />)}
              </div>
              <div className="p-3.5">
                <p className="text-[14px] font-semibold">{r.title}</p>
                <p className="num text-[12px] text-stone">{ph.length} photographs · Published</p>
              </div>
            </article>
          )
        })}
      </div>
      <Panel title="Contributions awaiting review (3)" className="mt-4" pad={false}>
        <ul className="divide-y divide-forest-900/8">
          {[IMG.sunsetField, IMG.bird, IMG.rainbow].map((src, i) => (
            <li key={src} className="flex items-center gap-4 p-4">
              <img src={src} alt="" className="size-16 rounded-[4px] object-cover" />
              <div className="flex-1 text-[13px]"><p className="font-medium">Contribution from {['B-03 / 11', 'B-09 / 06', 'B-12 / 18'][i]}</p><p className="text-stone">Credit requested · alt text required before publishing</p></div>
              <Select label="Room" options={ROOMS.map((r) => r.title)} className="w-48 [&_label]:sr-only" />
              <Button size="sm">Approve</Button>
              <Button size="sm" variant="ghost">Decline</Button>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  )
}

function Media() {
  const [queue] = useState([['eid-jamaat-02.jpg', 100, 'Uploaded'], ['basanta-stage.jpg', 64, 'Uploading'], ['archive-1990s-scan.tif', 0, 'Unsupported format']] as const)
  return (
    <>
      <Head title="Media library" text={`${MEMORIES.length + 12} files · images are resized and stripped of location data on upload`} />
      <label className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-[8px] border-2 border-dashed border-forest-900/20 bg-white p-10 text-center hover:border-forest-900/40">
        <input type="file" multiple accept="image/*" className="sr-only" />
        <Upload className="size-8 text-forest-900/50" />
        <span className="text-[15px] font-medium">Drop photographs here, or browse</span>
        <span className="text-[12.5px] text-stone">JPG, PNG or WebP · up to 20 MB each · alt text and credit required</span>
      </label>
      <Panel title="Upload queue" className="mt-4">
        <ul className="flex flex-col gap-4">
          {queue.map(([n, p, s]) => (
            <li key={n} className="flex items-center gap-4 text-[13px]">
              <Image className="size-5 text-stone" />
              <span className="w-56 truncate font-medium">{n}</span>
              <span className="flex-1"><Progress value={p} /></span>
              <span className={cx('w-40 text-right', s === 'Unsupported format' ? 'text-brick-ink' : s === 'Uploaded' ? 'text-botanical' : 'text-stone')}>{s}</span>
            </li>
          ))}
        </ul>
      </Panel>
      <div className="mt-4 grid grid-cols-3 gap-2 md:grid-cols-6 xl:grid-cols-8">
        {MEMORIES.slice(0, 16).map((m) => (
          <figure key={m.src + m.title} className="group relative overflow-hidden rounded-[4px] bg-white">
            <img src={m.src} alt={m.title} className="aspect-square w-full object-cover" />
            <figcaption className="absolute inset-x-0 bottom-0 truncate bg-forest-950/70 px-2 py-1 text-[10.5px] text-ivory opacity-0 transition-opacity group-hover:opacity-100">{m.title}</figcaption>
          </figure>
        ))}
      </div>
    </>
  )
}

/* ------------------------------ system ------------------------------ */

function Staff() {
  return (
    <>
      <Head title="Staff" actions={<Button size="sm" icon={<Plus className="size-4" />}>Invite staff</Button>} />
      <Panel pad={false}>
        <Table rows={STAFF} rowKey={(r) => r[0]} columns={[
          { key: 'n', header: 'Position', render: (r) => <span className="font-medium">{r[0]}</span> },
          { key: 'r', header: 'Role', render: (r) => r[1] },
          { key: 'm', header: '2-step', render: (r) => (r[1].includes('Finance') || r[1] === 'Administrator' ? <Badge tone="forest">Required</Badge> : <Badge>Optional</Badge>) },
          { key: 's', header: 'Status', render: (r) => <Badge tone={tone(r[2])} dot>{r[2]}</Badge> },
          { key: 'a', header: '', align: 'right', render: () => <Button size="sm" variant="ghost">Manage</Button> },
        ]} />
      </Panel>
    </>
  )
}

function Roles() {
  const roles = ['Administrator', 'Finance', 'Finance approver', 'Maintenance', 'Gate', 'Communications']
  const perms = ['Approve registrations', 'Suspend accounts', 'Generate invoices', 'Record payments', 'Close financial period', 'Manage maintenance', 'Check in visitors', 'Publish notices & events', 'Manage gallery', 'Edit system settings']
  const grant: Record<string, number[]> = { Administrator: [0, 1, 5, 6, 7, 8, 9], Finance: [3], 'Finance approver': [2, 3, 4], Maintenance: [5], Gate: [6], Communications: [7, 8] }
  return (
    <>
      <Head title="Roles & permissions" text="Financially sensitive permissions require two-step verification." />
      <Panel pad={false}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-[13px]">
            <thead>
              <tr className="border-b border-forest-900/10">
                <th className="px-4 py-3 text-left font-medium text-stone">Permission</th>
                {roles.map((r) => <th key={r} className="px-3 py-3 text-center font-medium">{r}</th>)}
              </tr>
            </thead>
            <tbody>
              {perms.map((p, i) => (
                <tr key={p} className="border-b border-forest-900/[0.06]">
                  <th scope="row" className="px-4 py-2.5 text-left font-normal">{p}{[2, 4].includes(i) && <Badge tone="gold" className="ml-2">Sensitive</Badge>}</th>
                  {roles.map((r) => (
                    <td key={r} className="px-3 py-2.5 text-center">
                      <input type="checkbox" defaultChecked={grant[r].includes(i)} aria-label={`${r}: ${p}`} className="size-4 accent-forest-900" />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  )
}

function Audit() {
  return (
    <>
      <Head title="Audit log" text="Every sign-in, approval and financial action is recorded and cannot be edited." actions={<Button size="sm" variant="outline" icon={<Download className="size-4" />}>Export</Button>} />
      <Panel pad={false}>
        <Table dense rows={AUDIT} rowKey={(r) => r.join()} columns={[
          { key: 't', header: 'Time', render: (r) => <span className="num font-mono text-stone">{r[0]}</span> },
          { key: 'w', header: 'Actor', render: (r) => <span className="font-medium">{r[1]}</span> },
          { key: 'a', header: 'Action', render: (r) => <span className={cx(r[2].startsWith('Failed') && 'text-brick-ink')}>{r[2]}</span> },
          { key: 'g', header: 'Target', render: (r) => <span className="num text-stone">{r[3]}</span> },
          { key: 'i', header: 'Source', render: () => <span className="num font-mono text-[12px] text-stone">10.0.•.•</span> },
        ]} />
      </Panel>
    </>
  )
}

function SettingsAdmin() {
  const [maint, setMaint] = useState(false)
  const [confirm, setConfirm] = useState(false)
  return (
    <>
      <Head title="System settings" />
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Society details">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Society name" defaultValue={SOCIETY.name} className="sm:col-span-2" />
            <Field label="Registration no." defaultValue={SOCIETY.registration} />
            <Field label="Office location" defaultValue={SOCIETY.office} />
            <Field label="Address" defaultValue={SOCIETY.address} className="sm:col-span-2" />
            <Field label="Public email" defaultValue={SOCIETY.email} hint="From the society receipt." />
            <Field label="Office phone" placeholder="Not set" hint="Shown on Contact once entered." />
            <Field label="Office hours" placeholder="Not set" className="sm:col-span-2" />
          </div>
        </Panel>
        <div className="flex flex-col gap-4">
          <Panel title="Payment providers">
            <ul className="flex flex-col gap-3">
              {['Mobile wallet — slot A', 'Mobile wallet — slot B', 'Card gateway'].map((p) => (
                <li key={p} className="flex items-center justify-between rounded-[6px] border border-forest-900/10 p-3.5 text-[13.5px]">
                  <span><span className="block font-medium">{p}</span><span className="text-[12px] text-stone">No provider confirmed</span></span>
                  <Button size="sm" variant="outline">Configure</Button>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Website status">
            <div className="flex items-center justify-between gap-4">
              <div><p className="text-[14px] font-medium">Maintenance mode</p><p className="text-[12.5px] text-stone">Shows the maintenance page to visitors and residents.</p></div>
              <Toggle label={maint ? 'On' : 'Off'} checked={maint} onChange={(v) => (v ? setConfirm(true) : setMaint(false))} />
            </div>
            <Link to="/maintenance" className="mt-3 inline-block text-[12.5px] text-forest-900 underline">Preview maintenance page</Link>
          </Panel>
        </div>
      </div>
      <Modal open={confirm} onClose={() => setConfirm(false)} title="Turn on maintenance mode?" tone="danger" footer={<><Button variant="ghost" onClick={() => setConfirm(false)}>Cancel</Button><Button variant="danger" onClick={() => { setMaint(true); setConfirm(false) }}>Turn on</Button></>}>
        Residents will not be able to sign in, pay or submit requests until you turn it off.
      </Modal>
    </>
  )
}

export default function Admin({ path }: { path: string }) {
  const section = path.replace(/^\/admin\/?/, '').split('/')[0].split('?')[0] ?? ''
  const v = match('/admin/approvals/:id', path)
  const view = useMemo(() => {
    if (v) return <Verify id={v.id} />
    switch (section) {
      case 'buildings': return <Buildings />
      case 'flats': return <Flats />
      case 'residents': return <Residents />
      case 'approvals': return <Approvals />
      case 'vacancies': return <Vacancies />
      case 'invoices': return <Invoices />
      case 'billing': return <Billing />
      case 'payments': return <Payments />
      case 'reconciliation': return <Reconciliation />
      case 'reports': return <Reports />
      case 'maintenance': return <MaintenanceBoard />
      case 'passes': return <PassesAdmin />
      case 'notices': return <NoticesAdmin />
      case 'events': return <EventsAdmin />
      case 'gallery': return <Gallery />
      case 'media': return <Media />
      case 'staff': return <Staff />
      case 'roles': return <Roles />
      case 'audit': return <Audit />
      case 'settings': return <SettingsAdmin />
      default: return <Dashboard />
    }
  }, [section, v?.id])
  return <Shell section={v ? 'approvals' : section}>{view}</Shell>
}

