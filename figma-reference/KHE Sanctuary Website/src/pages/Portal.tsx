import { useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  AlertTriangle, ArrowLeft, Bell, CalendarDays, Check, CheckCircle2, ChevronRight, CircleHelp, Clock, CreditCard, Download, FileText, Home, IdCard, LayoutGrid, LogOut, Menu, MessageSquare, Phone, Plus, Printer, Receipt, Search, Settings, ShieldCheck, Smartphone, Store, Ticket, User, Users, Wallet, Wrench, X, XCircle, Zap, Droplets, Lightbulb, Sparkles, Building2,
} from 'lucide-react'
import { LogoMark, Wordmark } from '@/components/brand'
import { Alert, Badge, BarChart, Button, Checkbox, EmptyState, Field, Modal, Radio, SampleTag, Segmented, Select, Skeleton, Tabs, TextArea, Toggle, cx } from '@/components/ui'
import { BILL_HEADS, BILL_TOTAL, EVENTS, INVOICES, NOTICES, OPTIONAL_HEADS, bdt, fmtDate, addDays, monthName, today } from '@/lib/content'
import { SOCIETY, flatCode, flatInfo, floorFlats, pad2 } from '@/lib/estate'
import { Link, match, navigate } from '@/lib/router'

/* ------------------------------ sample data ------------------------------ */

const ME = { name: 'Nusrat Jahan', first: 'Nusrat', b: 4, flat: 7, role: 'Owner', since: 2009, phone: '01•••••••42', email: 'nusrat@example.com', members: ['Nusrat Jahan (primary)', 'Family member 1', 'Family member 2'] }
const MY = flatInfo(ME.b, ME.flat)

type MR = { id: string; title: string; cat: string; where: string; status: 'Submitted' | 'Assigned' | 'In progress' | 'Resolved'; opened: Date; updated: Date; staff?: string }
const REQUESTS: MR[] = [
  { id: 'MR-118', title: 'Stairwell light not working', cat: 'Electrical', where: 'Right staircase, 4th floor landing', status: 'In progress', opened: addDays(-3), updated: addDays(-1), staff: 'Society electrician' },
  { id: 'MR-112', title: 'Low water pressure in kitchen', cat: 'Water supply', where: 'My flat', status: 'Assigned', opened: addDays(-6), updated: addDays(-4), staff: 'Society plumber' },
  { id: 'MR-097', title: 'Drain blocked near staircase', cat: 'Cleaning', where: 'Ground floor, right portion', status: 'Resolved', opened: addDays(-30), updated: addDays(-27), staff: 'Cleaning team' },
  { id: 'MR-081', title: 'Loose railing', cat: 'Common area', where: 'Right staircase, 2nd floor', status: 'Resolved', opened: addDays(-58), updated: addDays(-52), staff: 'Society maintenance' },
]
const STEPS_MR = ['Submitted', 'Assigned', 'In progress', 'Resolved'] as const

type Pass = { id: string; name: string; date: Date; window: string; gate: string; vehicle?: string; status: 'Active' | 'Upcoming' | 'Used' | 'Expired' }
const PASSES: Pass[] = [
  { id: 'VP-4821', name: 'Guest — family visit', date: today, window: '4:00 – 9:00 pm', gate: 'Gate 1', status: 'Active' },
  { id: 'VP-4830', name: 'Electrician (private)', date: addDays(2), window: '10:00 am – 1:00 pm', gate: 'Gate 2', vehicle: 'Motorcycle', status: 'Upcoming' },
  { id: 'VP-4790', name: 'Courier delivery', date: addDays(-4), window: '2:00 – 3:00 pm', gate: 'Gate 1', status: 'Used' },
  { id: 'VP-4772', name: 'Guest — dinner', date: addDays(-9), window: '7:00 – 11:00 pm', gate: 'Gate 1', status: 'Expired' },
]
const LOST = [
  { id: 'LF-31', kind: 'Found', item: 'Child’s blue water bottle', where: 'Playground, near the north goal', when: addDays(-1), contact: 'Collect from the society office' },
  { id: 'LF-30', kind: 'Lost', item: 'Bunch of three keys with a red tag', where: 'Between Building 04 and Gate 1', when: addDays(-2), contact: 'Message via portal' },
  { id: 'LF-27', kind: 'Found', item: 'Grey umbrella', where: 'Mosque entrance', when: addDays(-6), contact: 'Collect from the society office' },
]
const NOTIFS = [
  { t: 'bill', title: 'This month’s bill is ready', text: `${monthName(0)} · ${bdt(BILL_TOTAL)} due`, when: 'Today, 9:12 am', unread: true },
  { t: 'mr', title: 'MR-118 is in progress', text: 'The society electrician is working on the stairwell light.', when: 'Yesterday, 5:40 pm', unread: true },
  { t: 'notice', title: 'Urgent notice: water supply interruption', text: 'Buildings 07 – 12. Please store water.', when: 'Yesterday, 11:02 am', unread: false },
  { t: 'pass', title: 'Visitor pass VP-4790 was used', text: 'Checked in at Gate 1, 2:14 pm.', when: '4 days ago', unread: false },
  { t: 'event', title: 'Reminder: KHE Badminton Tournament', text: 'Evenings on the badminton court.', when: '5 days ago', unread: false },
]

const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

/* ------------------------------ shell ------------------------------ */

type NavItem = readonly [string, string, typeof Home]
const NAV: { group: string; items: NavItem[] }[] = [
  { group: 'Home', items: [['', 'Dashboard', LayoutGrid], ['flat', 'My flat', Home]] },
  { group: 'Money', items: [['bills', 'Bills & dues', Receipt], ['history', 'Payment history', Wallet]] },
  { group: 'Services', items: [['maintenance', 'Maintenance', Wrench], ['passes', 'Visitor passes', Ticket], ['lost-found', 'Lost & found', Search]] },
  { group: 'Community', items: [['notices', 'Notices', FileText], ['events', 'Events', CalendarDays], ['notifications', 'Notifications', Bell]] },
  { group: 'You', items: [['id', 'Resident ID', IdCard], ['emergency', 'Emergency contacts', Phone], ['profile', 'Profile', User], ['settings', 'Settings', Settings]] },
]

const TABS: NavItem[] = [
  ['', 'Home', LayoutGrid],
  ['bills', 'Bills', Receipt],
  ['maintenance', 'Requests', Wrench],
  ['passes', 'Passes', Ticket],
]

function PortalShell({ section, children, scale, setScale }: { section: string; children: ReactNode; scale: number; setScale: (n: number) => void }) {
  const [more, setMore] = useState(false)
  const [logout, setLogout] = useState(false)
  const unread = NOTIFS.filter((n) => n.unread).length
  useEffect(() => setMore(false), [section])
  const link = (key: string, label: string, Icon: typeof Home) => {
    const active = section === key || (key !== '' && section.startsWith(key))
    return (
      <Link key={key} to={`/portal${key ? '/' + key : ''}`} aria-current={active ? 'page' : undefined} className={cx('flex h-11 items-center gap-3 rounded-[6px] px-3 text-[14.5px] transition-colors', active ? 'bg-forest-900 text-ivory' : 'text-forest-900/80 hover:bg-forest-900/[0.06] hover:text-forest-950')}>
        <Icon className="size-[18px] shrink-0" />
        <span className="flex-1">{label}</span>
        {key === 'notifications' && unread > 0 && <span className={cx('num rounded-full px-1.5 text-[11px] font-medium', active ? 'bg-gold text-forest-950' : 'bg-brick-ink text-white')}>{unread}</span>}
      </Link>
    )
  }
  return (
    <div className="min-h-[100svh] bg-[#f3efe4] text-ink">
      <aside className="fixed inset-y-0 left-0 hidden w-[276px] flex-col border-r border-forest-900/10 bg-paper/70 lg:flex">
        <div className="px-6 pt-6 pb-5">
          <Link to="/portal" aria-label="Portal home">
            <Wordmark />
          </Link>
        </div>
        <Link to="/portal/flat" className="mx-4 mb-4 flex items-center gap-3 rounded-[8px] border border-forest-900/10 bg-ivory p-3 hover:border-forest-900/30">
          <span className="flex size-10 items-center justify-center rounded-full bg-forest-900 font-medium text-gold">{ME.name[0]}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[14px] font-medium text-forest-950">{ME.name}</span>
            <span className="num block text-[12.5px] text-stone">{flatCode(ME.b, ME.flat)} · {ME.role}</span>
          </span>
        </Link>
        <nav aria-label="Portal" className="thin-scrollbar flex-1 overflow-y-auto px-4 pb-4">
          {NAV.map((g) => (
            <div key={g.group} className="mb-4">
              <p className="eyebrow mb-1.5 px-3 !text-[10px] text-stone">{g.group}</p>
              <div className="flex flex-col gap-0.5">{g.items.map(([k, l, I]) => link(k, l, I))}</div>
            </div>
          ))}
        </nav>
        <div className="border-t border-forest-900/10 p-4">
          <button onClick={() => setLogout(true)} className="flex h-11 w-full items-center gap-3 rounded-[6px] px-3 text-[14.5px] text-forest-900/80 hover:bg-forest-900/[0.06]">
            <LogOut className="size-[18px]" /> Sign out
          </button>
        </div>
      </aside>

      <div className="lg:pl-[276px]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-forest-900/10 bg-[#f3efe4]/90 px-4 backdrop-blur md:px-8">
          <Link to="/portal" className="lg:hidden" aria-label="Portal home">
            <LogoMark className="size-8" />
          </Link>
          <p className="hidden text-[13px] text-stone lg:block">
            <SampleTag>Sample resident data</SampleTag>
          </p>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 sm:flex" role="group" aria-label="Text size">
              <span className="text-[12px] text-stone">Text size</span>
              <Segmented size="sm" label="Text size" value={String(scale)} onChange={(v) => setScale(Number(v))} options={[{ value: '1', label: 'A' }, { value: '1.12', label: <span className="text-[14px]">A</span> }, { value: '1.25', label: <span className="text-[16px]">A</span> }]} />
            </div>
            <Link to="/portal/notifications" aria-label={`Notifications, ${unread} unread`} className="relative flex size-11 items-center justify-center rounded-full hover:bg-forest-900/[0.06]">
              <Bell className="size-5" />
              {unread > 0 && <span className="absolute top-2 right-2 size-2.5 rounded-full border-2 border-[#f3efe4] bg-brick-ink" />}
            </Link>
            <Link to="/portal/help" aria-label="Help" className="hidden size-11 items-center justify-center rounded-full hover:bg-forest-900/[0.06] sm:flex">
              <CircleHelp className="size-5" />
            </Link>
            <Link to="/portal/profile" aria-label="Your profile" className="flex size-10 items-center justify-center rounded-full bg-forest-900 text-[14px] font-medium text-gold">
              {ME.name[0]}
            </Link>
          </div>
        </header>
        <main id="main" className="mx-auto max-w-[1240px] px-4 pt-6 pb-32 md:px-8 md:pt-10 lg:pb-16" style={{ zoom: scale }}>
          {children}
        </main>
      </div>

      {/* Mobile tab bar */}
      <nav aria-label="Portal tabs" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-forest-900/10 bg-ivory/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        {TABS.map(([k, l, I]) => {
          const active = section === k || (k !== '' && section.startsWith(k))
          return (
            <Link key={k} to={`/portal${k ? '/' + k : ''}`} aria-current={active ? 'page' : undefined} className={cx('flex h-16 flex-col items-center justify-center gap-1 text-[11.5px] font-medium', active ? 'text-forest-950' : 'text-stone')}>
              <span className={cx('flex h-7 w-12 items-center justify-center rounded-full transition-colors', active && 'bg-forest-900 text-gold')}>
                <I className="size-[19px]" />
              </span>
              {l}
            </Link>
          )
        })}
        <button onClick={() => setMore(true)} className="flex h-16 flex-col items-center justify-center gap-1 text-[11.5px] font-medium text-stone" aria-haspopup="dialog">
          <span className="flex h-7 w-12 items-center justify-center rounded-full"><Menu className="size-[19px]" /></span>
          More
        </button>
      </nav>
      {more && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="All portal sections">
          <div className="absolute inset-0 bg-forest-950/50" onClick={() => setMore(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[85svh] overflow-y-auto rounded-t-[18px] bg-ivory p-5 pb-8 [animation:fade-in_300ms]">
            <div className="mb-4 flex items-center justify-between">
              <p className="display text-[28px]">All sections</p>
              <button onClick={() => setMore(false)} aria-label="Close" className="flex size-11 items-center justify-center rounded-full hover:bg-forest-900/5"><X className="size-5" /></button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {NAV.flatMap((g) => g.items).map(([k, l, I]) => (
                <Link key={k} to={`/portal${k ? '/' + k : ''}`} className="flex flex-col items-center gap-2 rounded-[10px] border border-forest-900/10 bg-white p-3 text-center text-[12.5px] font-medium">
                  <I className="size-5 text-botanical" /> {l}
                </Link>
              ))}
            </div>
            <div className="mt-5 flex items-center justify-between">
              <Segmented size="sm" label="Text size" value={String(scale)} onChange={(v) => setScale(Number(v))} options={[{ value: '1', label: 'A' }, { value: '1.12', label: 'A+' }, { value: '1.25', label: 'A++' }]} />
              <Button variant="outline" size="sm" icon={<LogOut className="size-4" />} onClick={() => setLogout(true)}>Sign out</Button>
            </div>
          </div>
        </div>
      )}
      <Modal open={logout} onClose={() => setLogout(false)} title="Sign out?" size="sm" footer={<><Button variant="ghost" onClick={() => setLogout(false)}>Stay signed in</Button><Button onClick={() => navigate('/portal/status/logged-out')} icon={<LogOut className="size-4" />}>Sign out</Button></>}>
        You’ll need your password to sign in again. On a shared phone or computer, we recommend signing out every time.
      </Modal>
    </div>
  )
}

/* ------------------------------ primitives ------------------------------ */

function Head({ title, text, back, action, eyebrow }: { title: string; text?: string; back?: string; action?: ReactNode; eyebrow?: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {back && (
          <Link to={back} className="mb-4 inline-flex h-10 items-center gap-2 rounded-full pr-3 text-[14px] text-stone hover:text-forest-950">
            <ArrowLeft className="size-4" /> Back
          </Link>
        )}
        {eyebrow && <p className="eyebrow text-gold-ink">{eyebrow}</p>}
        <h1 className="display mt-1 text-[40px] leading-[1] text-forest-950 md:text-[52px]">{title}</h1>
        {text && <p className="mt-2 max-w-xl text-[15.5px] leading-relaxed text-stone">{text}</p>}
      </div>
      {action}
    </div>
  )
}
function Card({ children, className, title, action }: { children: ReactNode; className?: string; title?: string; action?: ReactNode }) {
  return (
    <section className={cx('rounded-[14px] border border-forest-900/10 bg-ivory p-5 shadow-[var(--shadow-e1)] md:p-6', className)}>
      {title && (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-forest-950">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}
const statusTone = (s: string) => ({ Paid: 'forest', Due: 'gold', Overdue: 'brick', Resolved: 'forest', 'In progress': 'gold', Assigned: 'sage', Submitted: 'neutral', Active: 'forest', Upcoming: 'gold', Used: 'neutral', Expired: 'neutral', Lost: 'brick', Found: 'forest' })[s] as 'forest'
const Amount = ({ n, className }: { n: number; className?: string }) => (
  <span className={cx('num tracking-[-0.02em]', className)}>
    <span className="mr-1 font-normal opacity-60">৳</span>
    {n.toLocaleString('en-IN')}
  </span>
)

function QR({ seed, size = 132, dark = '#102c21' }: { seed: string; size?: number; dark?: string }) {
  // Deterministic placeholder matrix — the real pass encodes a signed token.
  const n = 21
  let h = 0
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0
  const cells: boolean[] = []
  for (let i = 0; i < n * n; i++) {
    h = (h * 1103515245 + 12345) >>> 0
    cells.push((h >>> 16) % 2 === 0)
  }
  const finder = (x: number, y: number) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7)
  return (
    <svg viewBox={`0 0 ${n} ${n}`} width={size} height={size} role="img" aria-label="Pass code (placeholder pattern)" shapeRendering="crispEdges">
      <rect width={n} height={n} fill="#fff" />
      {cells.map((on, i) => {
        const x = i % n
        const y = Math.floor(i / n)
        return on && !finder(x, y) ? <rect key={i} x={x} y={y} width="1" height="1" fill={dark} /> : null
      })}
      {[[0, 0], [n - 7, 0], [0, n - 7]].map(([x, y]) => (
        <g key={`${x}${y}`}>
          <rect x={x} y={y} width="7" height="7" fill={dark} />
          <rect x={x + 1} y={y + 1} width="5" height="5" fill="#fff" />
          <rect x={x + 2} y={y + 2} width="3" height="3" fill={dark} />
        </g>
      ))}
    </svg>
  )
}

function Tracker({ status }: { status: MR['status'] }) {
  const idx = STEPS_MR.indexOf(status)
  return (
    <ol className="flex items-center gap-1.5" aria-label={`Status: ${status}`}>
      {STEPS_MR.map((s, i) => (
        <li key={s} className="flex flex-1 flex-col gap-1.5">
          <span className={cx('h-1.5 rounded-full', i <= idx ? (status === 'Resolved' ? 'bg-botanical' : 'bg-gold') : 'bg-forest-900/12')} />
          <span className={cx('hidden text-[11.5px] sm:block', i === idx ? 'font-medium text-forest-950' : 'text-stone')}>{s}</span>
        </li>
      ))}
    </ol>
  )
}

/** The resident’s building elevation, with their flat marked. */
function MyFlatDiagram({ compact }: { compact?: boolean }) {
  return (
    <div className="flex flex-col gap-1" aria-label={`Your flat ${pad2(ME.flat)} on floor ${MY.floor}`}>
      {[5, 4, 3, 2, 1].map((f) => (
        <div key={f} className="flex items-center gap-1">
          <span className="num w-6 font-mono text-[10px] text-stone">F{f}</span>
          {floorFlats(f).map((n, i) => (
            <span key={n} className={cx('num flex flex-1 items-center justify-center rounded-[2px] font-mono', compact ? 'h-6 text-[10px]' : 'h-9 text-[12px]', i === 2 && 'ml-2', n === ME.flat ? 'bg-gold font-medium text-forest-950' : 'bg-forest-900/[0.06] text-forest-900/55')}>
              {pad2(n)}
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}

/* ------------------------------ screens ------------------------------ */

function Dashboard() {
  const due = INVOICES.filter((i) => i.status !== 'Paid')
  const total = due.reduce((s, i) => s + i.amount, 0)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 500)
    return () => clearTimeout(t)
  }, [])
  const hist = INVOICES.slice(0, 6).reverse().map((i) => ({ label: i.month.slice(0, 3), value: i.amount }))
  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[14px] text-stone">{fmtDate(new Date(), { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <h1 className="display mt-1 text-[44px] leading-[1] text-forest-950 md:text-[56px]">
            {greeting()}, <em className="text-botanical">{ME.first}.</em>
          </h1>
        </div>
        <SampleTag className="lg:hidden">Sample data</SampleTag>
      </div>
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="relative overflow-hidden rounded-[16px] bg-forest-900 p-6 text-ivory shadow-[var(--shadow-e2)] md:p-8 lg:col-span-7" aria-label="Outstanding dues">
          <div className="pointer-events-none absolute -right-20 -bottom-24 size-72 rounded-full border border-ivory/10" />
          <div className="pointer-events-none absolute -right-8 -bottom-10 size-44 rounded-full border border-ivory/10" />
          <div className="relative">
            <div className="flex items-center justify-between">
              <p className="eyebrow text-sage">Outstanding dues</p>
              <Badge tone="dark">{due.length} bills</Badge>
            </div>
            <p className="mt-4 text-[54px] leading-none font-medium md:text-[68px]">
              <Amount n={total} />
            </p>
            <p className="mt-3 text-[14.5px] text-ivory/70">
              Includes <span className="text-gold-soft">{bdt(due[1].amount)}</span> overdue from {due[1].month}. This month is due on the 10th.
            </p>
            <div className="mt-6 flex h-2 overflow-hidden rounded-full" aria-hidden>
              {BILL_HEADS.map((h, i) => (
                <span key={h.key} style={{ width: `${(h.amount / BILL_TOTAL) * 100}%`, background: ['#c5a46d', '#a4b89a', '#6a8f60', '#e3cf9f', '#dbe3d3'][i] }} />
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-ivory/60">
              {BILL_HEADS.map((h, i) => (
                <span key={h.key} className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full" style={{ background: ['#c5a46d', '#a4b89a', '#6a8f60', '#e3cf9f', '#dbe3d3'][i] }} /> {h.label}
                </span>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button to={`/portal/pay/${due[1].id}`} variant="gold" size="lg" arrow>
                Pay overdue bill
              </Button>
              <Button to="/portal/bills" variant="outline-light" size="lg">
                View bills
              </Button>
            </div>
          </div>
        </section>
        <div className="grid grid-cols-2 gap-3 lg:col-span-5">
          {[
            ['/portal/bills', 'Pay dues', Receipt, 'Bills & receipts'],
            ['/portal/maintenance/new', 'Report a problem', Wrench, 'Repairs & cleaning'],
            ['/portal/passes', 'Visitor pass', Ticket, 'For your guests'],
            ['/portal/id', 'Resident ID', IdCard, 'Show at the gate'],
          ].map(([to, l, I, s]) => {
            const Icon = I as typeof Receipt
            return (
              <Link key={to as string} to={to as string} className="group flex flex-col justify-between gap-6 rounded-[14px] border border-forest-900/10 bg-ivory p-5 transition-all hover:-translate-y-0.5 hover:border-forest-900/30 hover:shadow-[var(--shadow-e2)]">
                <span className="flex size-11 items-center justify-center rounded-full bg-mist text-forest-900 transition-colors group-hover:bg-forest-900 group-hover:text-gold">
                  <Icon className="size-5" />
                </span>
                <span>
                  <span className="block text-[16px] font-semibold text-forest-950">{l as string}</span>
                  <span className="block text-[13px] text-stone">{s as string}</span>
                </span>
              </Link>
            )
          })}
        </div>

        <Card title="Payments, last 6 months" className="lg:col-span-7" action={<Link to="/portal/history" className="text-[13.5px] font-medium text-forest-900 hover:underline">History</Link>}>
          {loading ? <Skeleton className="h-[180px]" /> : <BarChart data={hist} format={(n) => bdt(n)} />}
        </Card>
        <Card title="Repair in progress" className="lg:col-span-5" action={<Link to="/portal/maintenance" className="text-[13.5px] font-medium text-forest-900 hover:underline">All requests</Link>}>
          <Link to={`/portal/maintenance/${REQUESTS[0].id}`} className="block">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="num font-mono text-[12px] text-stone">{REQUESTS[0].id}</p>
                <p className="mt-1 text-[16px] font-semibold text-forest-950">{REQUESTS[0].title}</p>
                <p className="text-[13.5px] text-stone">{REQUESTS[0].where}</p>
              </div>
              <Badge tone="gold" dot>{REQUESTS[0].status}</Badge>
            </div>
            <div className="mt-5">
              <Tracker status={REQUESTS[0].status} />
            </div>
          </Link>
        </Card>

        <Card title="Latest notices" className="lg:col-span-7" action={<Link to="/portal/notices" className="text-[13.5px] font-medium text-forest-900 hover:underline">All notices</Link>}>
          <ul className="flex flex-col divide-y divide-forest-900/8">
            {NOTICES.slice(0, 3).map((n) => (
              <li key={n.id}>
                <Link to={`/notices/${n.id}`} className="flex items-center gap-4 py-3.5">
                  <span className={cx('size-2.5 shrink-0 rounded-full', n.priority === 'Urgent' ? 'bg-brick-ink' : n.priority === 'Important' ? 'bg-gold' : 'bg-sage')} aria-label={n.priority} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium text-forest-950">{n.title}</span>
                    <span className="block text-[13px] text-stone">{n.category} · {fmtDate(n.date, { day: 'numeric', month: 'short' })}</span>
                  </span>
                  <ChevronRight className="size-4 text-stone" />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="My flat" className="lg:col-span-5" action={<Link to="/portal/flat" className="text-[13.5px] font-medium text-forest-900 hover:underline">Details</Link>}>
          <div className="flex items-center gap-5">
            <div className="flex-1">
              <MyFlatDiagram compact />
            </div>
            <div className="text-right">
              <p className="display num text-[44px] leading-none text-forest-950">{pad2(ME.flat)}</p>
              <p className="text-[13px] text-stone">Building {pad2(ME.b)} · Floor {MY.floor}</p>
            </div>
          </div>
        </Card>
      </div>
    </>
  )
}

function MyFlat() {
  return (
    <>
      <Head eyebrow="Home" title="My flat" text="Your registered flat and household. Changes are verified by the society office." />
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <p className="eyebrow text-stone">Registered flat</p>
              <p className="display num mt-2 text-[72px] leading-none text-forest-950">{flatCode(ME.b, ME.flat)}</p>
              <Badge tone="forest" dot className="mt-3">Verified by society office</Badge>
            </div>
            <div className="w-full max-w-[280px]">
              <MyFlatDiagram />
              <p className="mt-2 text-center text-[11px] text-stone">Building {pad2(ME.b)}, front view</p>
            </div>
          </div>
          <dl className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              ['Floor', String(MY.floor)],
              ['Portion', MY.portion],
              ['Staircase', `${MY.portion} stair · ${MY.side} side`],
              ['Nearest gate', 'Gate 1'],
            ].map(([k, v]) => (
              <div key={k} className="rounded-[10px] bg-paper/70 p-3.5">
                <dt className="text-[12.5px] text-stone">{k}</dt>
                <dd className="mt-1 text-[15px] font-medium text-forest-950">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <div className="flex flex-col gap-5 lg:col-span-5">
          <Card title="Household" action={<Button size="sm" variant="outline" icon={<Plus className="size-4" />}>Add member</Button>}>
            <ul className="flex flex-col divide-y divide-forest-900/8">
              {ME.members.map((m, i) => (
                <li key={m} className="flex items-center gap-3 py-3">
                  <span className="flex size-9 items-center justify-center rounded-full bg-mist text-[13px] font-medium text-forest-900">{i === 0 ? ME.name[0] : <Users className="size-4" />}</span>
                  <span className="flex-1 text-[15px]">{m}</span>
                  {i === 0 && <Badge tone="gold">Primary</Badge>}
                </li>
              ))}
            </ul>
          </Card>
          <Card title="Account">
            <dl className="flex flex-col gap-3 text-[14.5px]">
              {[
                ['Relationship', ME.role],
                ['Resident since', String(ME.since)],
                ['Primary account', 'One per flat — this account'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <dt className="text-stone">{k}</dt>
                  <dd className="text-right font-medium text-forest-950">{v}</dd>
                </div>
              ))}
            </dl>
            <Button variant="ghost" size="sm" className="mt-4 -ml-3" to="/contact">Request a correction</Button>
          </Card>
        </div>
      </div>
    </>
  )
}

function Bills() {
  const [tab, setTab] = useState<'outstanding' | 'all'>('outstanding')
  const list = tab === 'outstanding' ? INVOICES.filter((i) => i.status !== 'Paid') : INVOICES
  const due = INVOICES.filter((i) => i.status !== 'Paid').reduce((s, i) => s + i.amount, 0)
  return (
    <>
      <Head eyebrow="Money" title="Bills & dues" text="Monthly society bills, itemised exactly as on your office receipt." action={<SampleTag>Sample amounts</SampleTag>} />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {[
          ['Outstanding', due, 'text-brick-ink'],
          ['This month', BILL_TOTAL, 'text-forest-950'],
          ['Paid this year', INVOICES.filter((i) => i.status === 'Paid').reduce((s, i) => s + i.amount, 0), 'text-botanical'],
        ].map(([l, v, c]) => (
          <div key={l as string} className="rounded-[14px] border border-forest-900/10 bg-ivory p-5">
            <p className="text-[13px] text-stone">{l as string}</p>
            <p className={cx('mt-2 text-[32px] font-medium', c as string)}>
              <Amount n={v as number} />
            </p>
          </div>
        ))}
      </div>
      <Tabs value={tab} onChange={setTab} tabs={[{ value: 'outstanding', label: 'Outstanding', count: INVOICES.filter((i) => i.status !== 'Paid').length }, { value: 'all', label: 'All bills', count: INVOICES.length }]} />
      <ul className="mt-4 flex flex-col gap-3">
        {list.map((i) => (
          <li key={i.id} className="flex flex-wrap items-center gap-4 rounded-[14px] border border-forest-900/10 bg-ivory p-4 md:p-5">
            <span className={cx('flex size-12 items-center justify-center rounded-full', i.status === 'Paid' ? 'bg-botanical/12 text-botanical' : i.status === 'Overdue' ? 'bg-brick/10 text-brick-ink' : 'bg-gold/20 text-gold-ink')}>
              {i.status === 'Paid' ? <CheckCircle2 className="size-5" /> : i.status === 'Overdue' ? <AlertTriangle className="size-5" /> : <Clock className="size-5" />}
            </span>
            <div className="min-w-[160px] flex-1">
              <p className="text-[16px] font-semibold text-forest-950">{i.month}</p>
              <p className="num text-[13px] text-stone">{i.id} · {i.status === 'Paid' ? `Paid ${i.paidOn}` : i.status === 'Overdue' ? 'Overdue — surcharge applied' : 'Due by the 10th'}</p>
            </div>
            <p className="text-[20px] font-medium text-forest-950"><Amount n={i.amount} /></p>
            <div className="flex gap-2">
              <Button to={`/portal/bills/${i.id}`} variant="outline" size="md">Details</Button>
              {i.status !== 'Paid' ? <Button to={`/portal/pay/${i.id}`} size="md">Pay</Button> : <Button to={`/portal/receipt/${i.id}`} variant="ghost" size="md" icon={<Receipt className="size-4" />}>Receipt</Button>}
            </div>
          </li>
        ))}
      </ul>
      {list.length === 0 && <EmptyState title="All settled" text="You have no outstanding bills. Thank you." />}
    </>
  )
}

function Invoice({ id }: { id: string }) {
  const inv = INVOICES.find((i) => i.id === id) ?? INVOICES[0]
  const sur = inv.status === 'Overdue' ? 150 : 0
  return (
    <>
      <Head back="/portal/bills" eyebrow={`Invoice · ${inv.id}`} title={inv.month} action={<Badge tone={statusTone(inv.status)} dot>{inv.status}</Badge>} />
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-6 border-b border-dashed border-forest-900/20 pb-6">
            <div className="flex items-center gap-3">
              <LogoMark className="size-10" />
              <div>
                <p className="text-[14px] font-semibold text-forest-950">{SOCIETY.name}</p>
                <p className="text-[12.5px] text-stone">Reg. {SOCIETY.registration} · {SOCIETY.address}</p>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-1 text-[13px]">
              <dt className="text-stone">Flat</dt>
              <dd className="num font-medium">{flatCode(ME.b, ME.flat)}</dd>
              <dt className="text-stone">Period</dt>
              <dd className="font-medium">{inv.month}</dd>
              <dt className="text-stone">Due date</dt>
              <dd className="font-medium">10th of the month</dd>
            </dl>
          </div>
          <table className="mt-4 w-full text-[15px]">
            <caption className="sr-only">Bill items</caption>
            <thead>
              <tr className="eyebrow text-stone">
                <th className="py-3 text-left font-normal">Item</th>
                <th className="py-3 text-right font-normal">Amount</th>
              </tr>
            </thead>
            <tbody>
              {BILL_HEADS.map((h) => (
                <tr key={h.key} className="border-t border-forest-900/8">
                  <td className="py-3.5">{h.label}</td>
                  <td className="py-3.5 text-right"><Amount n={h.amount} /></td>
                </tr>
              ))}
              {sur > 0 && (
                <tr className="border-t border-forest-900/8 text-brick-ink">
                  <td className="py-3.5">Surcharge (late payment)</td>
                  <td className="py-3.5 text-right"><Amount n={sur} /></td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-forest-900">
                <td className="pt-5 text-[16px] font-semibold">Total</td>
                <td className="pt-5 text-right text-[32px] font-medium text-forest-950"><Amount n={inv.amount} /></td>
              </tr>
            </tfoot>
          </table>
          <p className="mt-6 text-[12.5px] text-stone">Other heads that may appear when applicable: {OPTIONAL_HEADS.join(', ')}.</p>
        </Card>
        <div className="flex flex-col gap-3 lg:col-span-4">
          {inv.status !== 'Paid' ? (
            <Button to={`/portal/pay/${inv.id}`} size="lg" block arrow>
              Pay {bdt(inv.amount)}
            </Button>
          ) : (
            <Button to={`/portal/receipt/${inv.id}`} size="lg" block icon={<Receipt className="size-4" />}>View receipt</Button>
          )}
          <Button variant="outline" size="lg" block icon={<Download className="size-4" />} onClick={() => window.print()}>
            Download PDF
          </Button>
          <Alert tone="info" title="Questions about this bill?">Visit the society office at {SOCIETY.office} or send a message from Help.</Alert>
        </div>
      </div>
    </>
  )
}

function Pay({ id }: { id: string }) {
  const inv = INVOICES.find((i) => i.id === id) ?? INVOICES[0]
  const [step, setStep] = useState<'method' | 'confirm' | 'processing' | 'success' | 'failure'>('method')
  const [method, setMethod] = useState('wallet-a')
  const [simulateFail, setSimulateFail] = useState(false)
  const methods = [
    { id: 'wallet-a', icon: Smartphone, label: 'Mobile wallet', sub: 'Provider slot A — e.g. bKash · awaiting approval', soon: false },
    { id: 'wallet-b', icon: Smartphone, label: 'Mobile wallet', sub: 'Provider slot B — e.g. Nagad · awaiting approval', soon: false },
    { id: 'card', icon: CreditCard, label: 'Debit or credit card', sub: 'Authorised gateway to be confirmed', soon: true },
    { id: 'office', icon: Store, label: 'Pay at the society office', sub: 'Get a payment slip to show at the counter', soon: false },
  ]
  const m = methods.find((x) => x.id === method)!
  const run = () => {
    setStep('processing')
    setTimeout(() => setStep(simulateFail ? 'failure' : 'success'), 1600)
  }
  return (
    <>
      <Head back={step === 'method' ? `/portal/bills/${inv.id}` : undefined} eyebrow={`Payment · ${inv.id}`} title={step === 'success' ? 'Payment received' : step === 'failure' ? 'Payment didn’t go through' : 'Pay your bill'} action={<SampleTag>No provider confirmed · prototype</SampleTag>} />
      <ol className="mb-8 flex max-w-lg gap-2" aria-label="Payment steps">
        {['Method', 'Confirm', 'Done'].map((s, i) => {
          const at = step === 'method' ? 0 : step === 'confirm' ? 1 : 2
          return (
            <li key={s} className="flex-1">
              <span className={cx('block h-1 rounded-full', i <= at ? 'bg-forest-900' : 'bg-forest-900/12')} />
              <span className={cx('mt-2 block text-[12.5px]', i === at ? 'font-medium text-forest-950' : 'text-stone')}>{s}</span>
            </li>
          )
        })}
      </ol>
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {step === 'method' && (
            <Card title="How would you like to pay?">
              <div className="flex flex-col gap-3" role="radiogroup">
                {methods.map((x) => (
                  <label key={x.id} className={cx('flex cursor-pointer items-center gap-4 rounded-[12px] border p-4 transition-colors', x.soon && 'cursor-not-allowed opacity-55', method === x.id ? 'border-forest-900 bg-forest-900/[0.03]' : 'border-forest-900/12 hover:border-forest-900/40')}>
                    <input type="radio" name="method" className="peer sr-only" disabled={x.soon} checked={method === x.id} onChange={() => setMethod(x.id)} />
                    <span className="flex size-11 items-center justify-center rounded-full bg-mist text-forest-900">
                      <x.icon className="size-5" />
                    </span>
                    <span className="flex-1">
                      <span className="block text-[15.5px] font-semibold text-forest-950">{x.label}</span>
                      <span className="block text-[13px] text-stone">{x.sub}</span>
                    </span>
                    {x.soon ? <Badge>Coming soon</Badge> : <span className={cx('flex size-6 items-center justify-center rounded-full border-2', method === x.id ? 'border-forest-900 bg-forest-900' : 'border-forest-900/25')}>{method === x.id && <Check className="size-3.5 text-ivory" />}</span>}
                  </label>
                ))}
              </div>
              <Button size="lg" block className="mt-6" onClick={() => setStep('confirm')} arrow>
                Continue
              </Button>
            </Card>
          )}
          {step === 'confirm' && (
            <Card title="Check and confirm">
              <dl className="flex flex-col divide-y divide-forest-900/8 text-[15px]">
                {[
                  ['Bill', `${inv.month} · ${inv.id}`],
                  ['Flat', flatCode(ME.b, ME.flat)],
                  ['Method', `${m.label} — ${m.id === 'office' ? 'office counter' : m.sub.split('—')[0].trim()}`],
                  ['Processing fee', bdt(0)],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 py-3.5">
                    <dt className="text-stone">{k}</dt>
                    <dd className="num text-right font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4 flex items-end justify-between rounded-[12px] bg-paper/80 p-5">
                <span className="text-[14px] text-stone">You will pay</span>
                <span className="text-[40px] leading-none font-medium text-forest-950"><Amount n={inv.amount} /></span>
              </div>
              <div className="mt-4">
                <Checkbox label="Simulate a failed payment (prototype)" checked={simulateFail} onChange={setSimulateFail} />
              </div>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Button variant="outline" size="lg" onClick={() => setStep('method')}>Change method</Button>
                <Button size="lg" className="flex-1" onClick={run} icon={<ShieldCheck className="size-4" />}>
                  {m.id === 'office' ? 'Create payment slip' : `Confirm and pay ${bdt(inv.amount)}`}
                </Button>
              </div>
            </Card>
          )}
          {step === 'processing' && (
            <Card>
              <div className="flex flex-col items-center py-14 text-center" role="status">
                <span className="relative flex size-16 items-center justify-center">
                  <span className="absolute inset-0 rounded-full border-4 border-forest-900/10" />
                  <span className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-gold" />
                  <LogoMark className="size-7" />
                </span>
                <p className="display mt-6 text-[30px] text-forest-950">Processing securely…</p>
                <p className="mt-2 text-[14.5px] text-stone">Please don’t close this page or press back.</p>
              </div>
            </Card>
          )}
          {step === 'success' && (
            <Card>
              <div className="flex flex-col items-center py-8 text-center">
                <span className="flex size-20 items-center justify-center rounded-full bg-botanical/15 text-botanical [animation:fade-in_500ms]">
                  <CheckCircle2 className="size-10" />
                </span>
                <p className="mt-6 text-[44px] leading-none font-medium text-forest-950"><Amount n={inv.amount} /></p>
                <p className="mt-3 text-[15.5px] text-stone">{m.id === 'office' ? 'Payment slip created. Show it at the office counter.' : `Paid for ${inv.month}. A receipt has been sent by SMS.`}</p>
                <p className="num mt-4 rounded-full bg-paper px-4 py-1.5 font-mono text-[12.5px]">Receipt no. R-{inv.id.slice(-4)}-{today.getDate()}</p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <Button to={`/portal/receipt/${inv.id}`} size="lg" icon={<Receipt className="size-4" />}>View receipt</Button>
                  <Button to="/portal" variant="outline" size="lg">Back to home</Button>
                </div>
              </div>
            </Card>
          )}
          {step === 'failure' && (
            <Card>
              <div className="flex flex-col items-center py-8 text-center">
                <span className="flex size-20 items-center justify-center rounded-full bg-brick/12 text-brick-ink">
                  <XCircle className="size-10" />
                </span>
                <p className="display mt-6 text-[34px] text-forest-950">No money was taken</p>
                <p className="mt-2 max-w-sm text-[15px] text-stone">The provider declined the payment (sample reason: session timed out). Your bill is still open.</p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <Button size="lg" onClick={() => { setSimulateFail(false); setStep('confirm') }}>Try again</Button>
                  <Button variant="outline" size="lg" onClick={() => setStep('method')}>Use another method</Button>
                </div>
              </div>
            </Card>
          )}
        </div>
        <aside className="lg:col-span-5">
          <Card title="Bill summary">
            <ul className="flex flex-col gap-2.5 text-[14.5px]">
              {BILL_HEADS.map((h) => (
                <li key={h.key} className="flex justify-between">
                  <span className="text-stone">{h.label}</span>
                  <Amount n={h.amount} />
                </li>
              ))}
              {inv.amount > BILL_TOTAL && (
                <li className="flex justify-between text-brick-ink">
                  <span>Surcharge</span>
                  <Amount n={inv.amount - BILL_TOTAL} />
                </li>
              )}
            </ul>
            <div className="mt-4 flex justify-between border-t border-forest-900/12 pt-4 text-[17px] font-semibold">
              <span>Total</span>
              <Amount n={inv.amount} />
            </div>
          </Card>
          <p className="mt-4 flex items-start gap-2 px-1 text-[12.5px] leading-relaxed text-stone">
            <ShieldCheck className="mt-0.5 size-4 shrink-0" /> Payments will be handled by an authorised provider once the society confirms one. KHE never stores wallet PINs or card numbers.
          </p>
        </aside>
      </div>
    </>
  )
}

function History() {
  const [year, setYear] = useState(String(today.getFullYear()))
  const paid = INVOICES.filter((i) => i.status === 'Paid')
  return (
    <>
      <Head eyebrow="Money" title="Payment history" action={<Select label="Year" value={year} onChange={(e) => setYear(e.target.value)} options={[String(today.getFullYear()), String(today.getFullYear() - 1)]} className="w-36" />} />
      <Card className="mb-5" title="Monthly payments">
        <BarChart data={INVOICES.slice().reverse().map((i) => ({ label: i.month.slice(0, 3), value: i.status === 'Paid' ? i.amount : 0 }))} format={(n) => (n ? bdt(n) : 'Not paid')} />
      </Card>
      <Card>
        <ul className="flex flex-col divide-y divide-forest-900/8">
          {paid.map((i) => (
            <li key={i.id} className="flex flex-wrap items-center gap-4 py-4">
              <span className="flex size-10 items-center justify-center rounded-full bg-botanical/12 text-botanical"><Check className="size-5" /></span>
              <div className="flex-1">
                <p className="text-[15.5px] font-medium text-forest-950">{i.month}</p>
                <p className="num text-[13px] text-stone">{i.paidOn} · {i.method}</p>
              </div>
              <Amount n={i.amount} className="text-[17px] font-medium" />
              <Button to={`/portal/receipt/${i.id}`} variant="ghost" size="sm" icon={<Receipt className="size-4" />}>Receipt</Button>
            </li>
          ))}
        </ul>
      </Card>
    </>
  )
}

function ReceiptView({ id }: { id: string }) {
  const inv = INVOICES.find((i) => i.id === id) ?? INVOICES[2]
  return (
    <>
      <Head back="/portal/history" eyebrow="Receipt preview" title={`Receipt · ${inv.month}`} action={<Button icon={<Printer className="size-4" />} onClick={() => window.print()}>Print or save PDF</Button>} />
      <div className="mx-auto max-w-2xl rounded-[4px] border border-forest-900/15 bg-white p-8 shadow-[var(--shadow-e2)] md:p-12">
        <div className="flex items-start justify-between gap-6 border-b-2 border-forest-900 pb-6">
          <div className="flex items-center gap-3">
            <LogoMark className="size-12" />
            <div>
              <p className="text-[15px] font-semibold">{SOCIETY.name}</p>
              <p className="text-[12px] text-stone">Registration no. {SOCIETY.registration}</p>
              <p className="text-[12px] text-stone">{SOCIETY.address}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="eyebrow text-stone">Monthly collection receipt</p>
            <p className="num mt-1 font-mono text-[13px]">No. R-{inv.id.slice(-4)}</p>
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-y-2 py-5 text-[14px]">
          <dt className="text-stone">Member flat</dt>
          <dd className="num text-right font-medium">{flatCode(ME.b, ME.flat)}</dd>
          <dt className="text-stone">For the month of</dt>
          <dd className="text-right font-medium">{inv.month}</dd>
          <dt className="text-stone">Date received</dt>
          <dd className="num text-right font-medium">{inv.paidOn ?? fmtDate(today)}</dd>
        </dl>
        <table className="w-full text-[14px]">
          <tbody>
            {BILL_HEADS.map((h, i) => (
              <tr key={h.key} className="border-t border-forest-900/10">
                <td className="num w-8 py-2.5 text-stone">{i + 1}.</td>
                <td className="py-2.5">{h.label}</td>
                <td className="py-2.5 text-right"><Amount n={h.amount} /></td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-forest-900">
              <td />
              <td className="pt-4 font-semibold">Total received</td>
              <td className="pt-4 text-right text-[22px] font-semibold"><Amount n={inv.amount} /></td>
            </tr>
          </tfoot>
        </table>
        <div className="mt-12 flex items-end justify-between text-[12px] text-stone">
          <span>Received via: {inv.method ?? 'Office counter'}</span>
          <span className="w-40 border-t border-forest-900/40 pt-2 text-center">Collected by</span>
        </div>
        <p className="mt-8 text-center font-mono text-[10px] tracking-[0.14em] text-stone uppercase">Sample receipt · modelled on the society’s printed receipt</p>
      </div>
    </>
  )
}

function Maintenance() {
  const [tab, setTab] = useState<'open' | 'resolved'>('open')
  const list = REQUESTS.filter((r) => (tab === 'open' ? r.status !== 'Resolved' : r.status === 'Resolved'))
  return (
    <>
      <Head eyebrow="Services" title="Maintenance" text="Report a problem in your flat or a shared space, then follow it until it’s fixed." action={<Button to="/portal/maintenance/new" size="lg" icon={<Plus className="size-4" />}>New request</Button>} />
      <Tabs value={tab} onChange={setTab} tabs={[{ value: 'open', label: 'Open', count: REQUESTS.filter((r) => r.status !== 'Resolved').length }, { value: 'resolved', label: 'Resolved', count: REQUESTS.filter((r) => r.status === 'Resolved').length }]} />
      <ul className="mt-4 grid gap-3 md:grid-cols-2">
        {list.map((r) => (
          <li key={r.id}>
            <Link to={`/portal/maintenance/${r.id}`} className="block rounded-[14px] border border-forest-900/10 bg-ivory p-5 transition-all hover:border-forest-900/30 hover:shadow-[var(--shadow-e2)]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="num font-mono text-[12px] text-stone">{r.id} · {r.cat}</p>
                  <p className="mt-1 text-[16.5px] font-semibold text-forest-950">{r.title}</p>
                  <p className="text-[13.5px] text-stone">{r.where}</p>
                </div>
                <Badge tone={statusTone(r.status)} dot>{r.status}</Badge>
              </div>
              <div className="mt-5">
                <Tracker status={r.status} />
              </div>
              <p className="mt-3 text-[12.5px] text-stone">Updated {fmtDate(r.updated, { day: 'numeric', month: 'short' })}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}

function NewRequest() {
  const [cat, setCat] = useState<string | null>(null)
  const [where, setWhere] = useState('flat')
  const [desc, setDesc] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const cats = [
    ['Plumbing', Droplets],
    ['Electrical', Zap],
    ['Water supply', Droplets],
    ['Stairwell lights', Lightbulb],
    ['Cleaning', Sparkles],
    ['Building & common areas', Building2],
  ] as const
  if (sent)
    return (
      <Card className="mx-auto max-w-xl">
        <div className="flex flex-col items-center py-8 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-botanical/15 text-botanical"><CheckCircle2 className="size-8" /></span>
          <p className="display mt-6 text-[34px] text-forest-950">Request sent</p>
          <p className="mt-2 text-[15px] text-stone">Reference MR-119 (sample). The society office will assign it and keep you updated here and by SMS.</p>
          <div className="mt-8 flex gap-3">
            <Button to="/portal/maintenance/MR-118">Track request</Button>
            <Button to="/portal" variant="outline">Home</Button>
          </div>
        </div>
      </Card>
    )
  return (
    <>
      <Head back="/portal/maintenance" eyebrow="Services" title="Report a problem" text="Three simple steps. You can add a photo if it helps." />
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="flex flex-col gap-5 lg:col-span-8">
          <Card title="1. What kind of problem?">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3" role="radiogroup">
              {cats.map(([l, I]) => (
                <button key={l} role="radio" aria-checked={cat === l} onClick={() => setCat(l)} className={cx('flex min-h-24 flex-col items-start justify-between gap-3 rounded-[12px] border p-4 text-left transition-colors', cat === l ? 'border-forest-900 bg-forest-900 text-ivory' : 'border-forest-900/12 hover:border-forest-900/40')}>
                  <I className={cx('size-5', cat === l ? 'text-gold' : 'text-botanical')} />
                  <span className="text-[14.5px] font-medium">{l}</span>
                </button>
              ))}
            </div>
            {err && !cat && <p className="mt-3 text-[13px] text-brick-ink" role="alert">{err}</p>}
          </Card>
          <Card title="2. Where is it?">
            <div className="grid gap-3 sm:grid-cols-3">
              <Radio name="where" label="Inside my flat" description={flatCode(ME.b, ME.flat)} checked={where === 'flat'} onChange={() => setWhere('flat')} />
              <Radio name="where" label="My staircase" description={`${MY.portion} stair, B-${pad2(ME.b)}`} checked={where === 'stair'} onChange={() => setWhere('stair')} />
              <Radio name="where" label="Elsewhere on the estate" description="Field, roads, gates…" checked={where === 'estate'} onChange={() => setWhere('estate')} />
            </div>
          </Card>
          <Card title="3. Tell us more">
            <div className="flex flex-col gap-5">
              <TextArea label="Describe the problem" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="For example: the light on the 4th floor landing has not worked since Monday." error={err && desc.trim().length < 10 ? 'Please add a short description (at least 10 characters).' : undefined} />
              <div className="grid gap-5 sm:grid-cols-2">
                <Select label="Best time to visit" options={['Any time', 'Morning (9 am – 12 pm)', 'Afternoon (12 – 4 pm)', 'Evening (4 – 7 pm)']} />
                <Select label="How urgent?" options={['Normal', 'Urgent — safety or water']} />
              </div>
              <label className="flex cursor-pointer items-center gap-3 rounded-[10px] border border-dashed border-forest-900/25 p-4 text-[14px] text-stone hover:border-forest-900/50">
                <input type="file" accept="image/*" className="sr-only" />
                <Plus className="size-5" /> Add a photo (optional)
              </label>
            </div>
          </Card>
        </div>
        <aside className="lg:col-span-4">
          <div className="sticky top-24 flex flex-col gap-3">
            <Button size="lg" block onClick={() => { if (!cat || desc.trim().length < 10) setErr('Choose a type of problem.'); else setSent(true) }} arrow>
              Send request
            </Button>
            <Alert tone="warning" title="Emergency?">For fire, gas or serious injury call the national emergency service on 999, then inform the gate.</Alert>
          </div>
        </aside>
      </div>
    </>
  )
}

function Track({ id }: { id: string }) {
  const r = REQUESTS.find((x) => x.id === id) ?? REQUESTS[0]
  const idx = STEPS_MR.indexOf(r.status)
  const [msg, setMsg] = useState('')
  const [thread, setThread] = useState([{ me: false, t: 'Thank you. We have assigned the society electrician.', when: fmtDate(addDays(-2), { day: 'numeric', month: 'short' }) }])
  return (
    <>
      <Head back="/portal/maintenance" eyebrow={`${r.id} · ${r.cat}`} title={r.title} action={<Badge tone={statusTone(r.status)} dot>{r.status}</Badge>} />
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-5" title="Progress">
          <ol className="flex flex-col">
            {STEPS_MR.map((s, i) => (
              <li key={s} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <span className={cx('flex size-8 items-center justify-center rounded-full border-2', i < idx || r.status === 'Resolved' ? 'border-botanical bg-botanical text-white' : i === idx ? 'border-gold bg-gold/20 text-gold-ink' : 'border-forest-900/20 text-stone')}>
                    {i < idx || r.status === 'Resolved' ? <Check className="size-4" /> : <span className="num text-[12px]">{i + 1}</span>}
                  </span>
                  {i < 3 && <span className={cx('h-12 w-0.5', i < idx ? 'bg-botanical' : 'bg-forest-900/12')} />}
                </div>
                <div className="pb-6">
                  <p className={cx('text-[15.5px] font-medium', i <= idx ? 'text-forest-950' : 'text-stone')}>{s}</p>
                  <p className="text-[13px] text-stone">
                    {i === 0 ? fmtDate(r.opened, { day: 'numeric', month: 'short' }) : i <= idx ? `${r.staff} · ${fmtDate(r.updated, { day: 'numeric', month: 'short' })}` : 'Waiting'}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <dl className="mt-2 flex flex-col gap-2 rounded-[10px] bg-paper/70 p-4 text-[14px]">
            <div className="flex justify-between"><dt className="text-stone">Location</dt><dd className="text-right font-medium">{r.where}</dd></div>
            <div className="flex justify-between"><dt className="text-stone">Handled by</dt><dd className="font-medium">{r.staff}</dd></div>
          </dl>
        </Card>
        <Card className="flex flex-col lg:col-span-7" title="Messages">
          <ul className="flex flex-1 flex-col gap-3">
            <li className="max-w-[80%] self-end rounded-[14px] rounded-br-[4px] bg-forest-900 px-4 py-3 text-[14.5px] text-ivory">The light on our landing has been off for two nights. Please check. <span className="mt-1 block text-[11px] text-ivory/55">{fmtDate(r.opened, { day: 'numeric', month: 'short' })}</span></li>
            {thread.map((m, i) => (
              <li key={i} className={cx('max-w-[80%] rounded-[14px] px-4 py-3 text-[14.5px]', m.me ? 'self-end rounded-br-[4px] bg-forest-900 text-ivory' : 'self-start rounded-bl-[4px] bg-paper')}>
                {!m.me && <span className="mb-1 block text-[11.5px] font-medium text-botanical">Society office</span>}
                {m.t}
                <span className={cx('mt-1 block text-[11px]', m.me ? 'text-ivory/55' : 'text-stone')}>{m.when}</span>
              </li>
            ))}
          </ul>
          <form onSubmit={(e) => { e.preventDefault(); if (msg.trim()) { setThread([...thread, { me: true, t: msg, when: 'Just now' }]); setMsg('') } }} className="mt-5 flex gap-2">
            <label className="sr-only" htmlFor="mr-msg">Message</label>
            <input id="mr-msg" value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Write a message" className="h-12 flex-1 rounded-[10px] border border-forest-900/18 bg-white px-4 text-[15px] outline-none focus:border-forest-900" />
            <Button type="submit" size="lg" icon={<MessageSquare className="size-4" />}>Send</Button>
          </form>
        </Card>
      </div>
    </>
  )
}

function Passes() {
  const [open, setOpen] = useState(false)
  const [show, setShow] = useState<Pass | null>(null)
  const [list, setList] = useState(PASSES)
  const [form, setForm] = useState({ name: '', gate: 'Gate 1', window: 'Afternoon (12 – 6 pm)' })
  return (
    <>
      <Head eyebrow="Services" title="Visitor passes" text="Create a pass for guests and workers. The gate team scans it on arrival." action={<Button size="lg" icon={<Plus className="size-4" />} onClick={() => setOpen(true)}>New pass</Button>} />
      <div className="grid gap-3 md:grid-cols-2">
        {list.map((p) => (
          <button key={p.id} onClick={() => setShow(p)} className={cx('flex items-center gap-4 rounded-[14px] border bg-ivory p-4 text-left transition-all hover:shadow-[var(--shadow-e2)]', p.status === 'Active' ? 'border-forest-900' : 'border-forest-900/10', (p.status === 'Used' || p.status === 'Expired') && 'opacity-70')}>
            <div className="rounded-[6px] border border-forest-900/10 bg-white p-1.5"><QR seed={p.id} size={64} /></div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <p className="text-[16px] font-semibold text-forest-950">{p.name}</p>
              </div>
              <p className="text-[13.5px] text-stone">{fmtDate(p.date, { weekday: 'short', day: 'numeric', month: 'short' })} · {p.window}</p>
              <p className="num mt-1 font-mono text-[12px] text-stone">{p.id} · {p.gate}{p.vehicle ? ` · ${p.vehicle}` : ''}</p>
            </div>
            <Badge tone={statusTone(p.status)} dot>{p.status}</Badge>
          </button>
        ))}
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="New visitor pass" footer={<><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button disabled={!form.name.trim()} onClick={() => { const p: Pass = { id: `VP-${4840 + list.length}`, name: form.name, date: today, window: form.window, gate: form.gate, status: 'Active' }; setList([p, ...list]); setOpen(false); setShow(p) }}>Create pass</Button></>}>
        <div className="flex flex-col gap-4">
          <Field label="Visitor’s name or purpose" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Guest — family visit" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Date" type="date" defaultValue={today.toISOString().slice(0, 10)} />
            <Select label="Time window" value={form.window} onChange={(e) => setForm({ ...form, window: e.target.value })} options={['Morning (8 am – 12 pm)', 'Afternoon (12 – 6 pm)', 'Evening (6 – 11 pm)', 'All day']} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Arriving at" value={form.gate} onChange={(e) => setForm({ ...form, gate: e.target.value })} options={['Gate 1', 'Gate 2']} />
            <Field label="Vehicle" optional placeholder="e.g. car, motorcycle" />
          </div>
        </div>
      </Modal>
      <Modal open={!!show} onClose={() => setShow(null)} title="Visitor pass" size="sm">
        {show && (
          <div className="flex flex-col items-center text-center">
            <div className="w-full rounded-[16px] bg-forest-900 p-6 text-ivory">
              <div className="flex items-center justify-between">
                <LogoMark tone="ivory" className="size-7" />
                <Badge tone="dark">{show.status}</Badge>
              </div>
              <div className="mx-auto mt-5 w-fit rounded-[8px] bg-white p-3"><QR seed={show.id} size={168} /></div>
              <p className="display mt-5 text-[26px]">{show.name}</p>
              <p className="mt-1 text-[13.5px] text-ivory/70">{fmtDate(show.date, { weekday: 'long', day: 'numeric', month: 'long' })} · {show.window}</p>
              <p className="num mt-3 font-mono text-[13px] text-gold">{show.id} · {show.gate}</p>
              <p className="mt-1 text-[12px] text-ivory/55">Host: {flatCode(ME.b, ME.flat)}</p>
            </div>
            <div className="mt-4 flex w-full gap-2">
              <Button block variant="outline" icon={<Download className="size-4" />}>Save</Button>
              <Button block icon={<Smartphone className="size-4" />}>Share</Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}

function LostFound() {
  const [filter, setFilter] = useState<'All' | 'Lost' | 'Found'>('All')
  const [post, setPost] = useState(false)
  const list = LOST.filter((l) => filter === 'All' || l.kind === filter)
  return (
    <>
      <Head eyebrow="Services" title="Lost & found" text="Neighbours helping neighbours. Found items are kept at the society office." action={<Button size="lg" icon={<Plus className="size-4" />} onClick={() => setPost(true)}>Post an item</Button>} />
      <div className="mb-5"><Segmented label="Filter" value={filter} onChange={setFilter} options={['All', 'Lost', 'Found'] as const} /></div>
      <ul className="grid gap-3 md:grid-cols-3">
        {list.map((l) => (
          <li key={l.id} className="flex flex-col gap-4 rounded-[14px] border border-forest-900/10 bg-ivory p-5">
            <div className="flex items-center justify-between">
              <Badge tone={statusTone(l.kind)} dot>{l.kind}</Badge>
              <span className="num font-mono text-[12px] text-stone">{l.id}</span>
            </div>
            <p className="display text-[26px] leading-[1.05] text-forest-950">{l.item}</p>
            <p className="text-[13.5px] text-stone">{l.where} · {fmtDate(l.when, { day: 'numeric', month: 'short' })}</p>
            <p className="mt-auto rounded-[8px] bg-paper/70 px-3 py-2 text-[13px]">{l.contact}</p>
          </li>
        ))}
      </ul>
      {list.length === 0 && <EmptyState title="Nothing here" text="No items in this category right now." />}
      <Modal open={post} onClose={() => setPost(false)} title="Post an item" footer={<><Button variant="ghost" onClick={() => setPost(false)}>Cancel</Button><Button onClick={() => setPost(false)}>Post</Button></>}>
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <Radio name="lf" label="I lost something" checked onChange={() => {}} />
            <Radio name="lf" label="I found something" checked={false} onChange={() => {}} />
          </div>
          <Field label="What is it?" placeholder="e.g. black umbrella" />
          <Field label="Where?" placeholder="e.g. near Gate 2" />
          <p className="text-[12.5px] text-stone">Posts show your flat code only, never your name or phone number.</p>
        </div>
      </Modal>
    </>
  )
}

function Notices() {
  const [read, setRead] = useState<Set<string>>(new Set(['agm', 'fogging', 'field-lights']))
  const [ack, setAck] = useState(false)
  return (
    <>
      <Head eyebrow="Community" title="Notices" text="Notices for your building and the whole estate." />
      {!ack && (
        <div className="mb-5">
          <Alert tone="warning" title="Urgent: scheduled water supply interruption">
            Buildings 07 – 12 are affected. <button onClick={() => setAck(true)} className="ml-1 font-medium underline">Mark as read</button>
          </Alert>
        </div>
      )}
      <Card>
        <ul className="flex flex-col divide-y divide-forest-900/8">
          {NOTICES.map((n) => {
            const unread = !read.has(n.id)
            return (
              <li key={n.id}>
                <Link to={`/notices/${n.id}`} onClick={() => setRead(new Set([...read, n.id]))} className="flex items-start gap-4 py-4">
                  <span className={cx('mt-2 size-2 shrink-0 rounded-full', unread ? 'bg-brick-ink' : 'bg-transparent')} aria-label={unread ? 'Unread' : undefined} />
                  <span className="flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <Badge tone={n.priority === 'Urgent' ? 'brick' : n.priority === 'Important' ? 'gold' : 'neutral'}>{n.priority}</Badge>
                      <span className="text-[12.5px] text-stone">{n.category} · {fmtDate(n.date, { day: 'numeric', month: 'short' })}</span>
                    </span>
                    <span className={cx('mt-1.5 block text-[16px] text-forest-950', unread ? 'font-semibold' : 'font-medium')}>{n.title}</span>
                    <span className="block text-[14px] text-stone">{n.excerpt}</span>
                  </span>
                  <ChevronRight className="mt-2 size-4 text-stone" />
                </Link>
              </li>
            )
          })}
        </ul>
      </Card>
    </>
  )
}

function Notifications() {
  const [items, setItems] = useState(NOTIFS)
  const icon = { bill: Receipt, mr: Wrench, notice: FileText, pass: Ticket, event: CalendarDays } as const
  return (
    <>
      <Head eyebrow="Community" title="Notifications" action={<Button variant="outline" icon={<Check className="size-4" />} onClick={() => setItems(items.map((n) => ({ ...n, unread: false })))}>Mark all as read</Button>} />
      {(['Recent', 'Earlier'] as const).map((g, gi) => (
        <div key={g} className="mb-6">
          <p className="eyebrow mb-3 text-stone">{g}</p>
          <ul className="flex flex-col gap-2">
            {items.slice(gi === 0 ? 0 : 3, gi === 0 ? 3 : undefined).map((n) => {
              const I = icon[n.t as keyof typeof icon]
              return (
                <li key={n.title} className={cx('flex items-start gap-4 rounded-[14px] border p-4', n.unread ? 'border-forest-900/20 bg-ivory' : 'border-transparent bg-ivory/50')}>
                  <span className={cx('flex size-11 shrink-0 items-center justify-center rounded-full', n.unread ? 'bg-forest-900 text-gold' : 'bg-mist text-forest-900')}><I className="size-5" /></span>
                  <div className="flex-1">
                    <p className={cx('text-[15.5px] text-forest-950', n.unread ? 'font-semibold' : 'font-medium')}>{n.title}</p>
                    <p className="text-[14px] text-stone">{n.text}</p>
                    <p className="mt-1 text-[12.5px] text-stone">{n.when}</p>
                  </div>
                  {n.unread && <span className="mt-2 size-2.5 rounded-full bg-brick-ink" aria-label="Unread" />}
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </>
  )
}

function Events() {
  const [going, setGoing] = useState<Set<string>>(new Set(['badminton']))
  return (
    <>
      <Head eyebrow="Community" title="Events" text="Let the organisers know you’re coming. Reminders arrive by SMS." action={<SampleTag>Sample schedule</SampleTag>} />
      <div className="grid gap-4 md:grid-cols-2">
        {EVENTS.map((e) => (
          <article key={e.id} className="flex overflow-hidden rounded-[14px] border border-forest-900/10 bg-ivory">
            <img src={e.img} alt="" className="w-32 shrink-0 object-cover md:w-40" />
            <div className="flex flex-1 flex-col p-5">
              <p className="eyebrow !text-[10px] text-gold-ink">{e.kind}</p>
              <p className="mt-1 text-[17px] font-semibold text-forest-950">{e.title}</p>
              <p className="mt-1 text-[13.5px] text-stone">{e.date ? fmtDate(e.date, { weekday: 'short', day: 'numeric', month: 'short' }) : e.dateNote} · {e.place}</p>
              <div className="mt-auto pt-4">
                <Toggle label={going.has(e.id) ? 'I’ll be there' : 'I’ll attend'} checked={going.has(e.id)} onChange={(v) => { const n = new Set(going); if (v) n.add(e.id); else n.delete(e.id); setGoing(n) }} />
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  )
}

function ResidentID() {
  const [flip, setFlip] = useState(false)
  return (
    <>
      <Head eyebrow="You" title="Digital resident ID" text="Show this at either gate. Tap the card to see the scan code." />
      <div className="mx-auto max-w-md [perspective:1400px]">
        <button onClick={() => setFlip(!flip)} aria-label={flip ? 'Show card front' : 'Show scan code'} className="relative block aspect-[1.586] w-full text-left transition-transform duration-700 [transform-style:preserve-3d]" style={{ transform: flip ? 'rotateY(180deg)' : 'none' }}>
          <div className="absolute inset-0 overflow-hidden rounded-[20px] bg-forest-900 p-6 text-ivory shadow-[var(--shadow-e3)] [backface-visibility:hidden]">
            <div className="blueprint-grid absolute inset-0 opacity-60" />
            <div className="absolute -right-10 -bottom-16 size-56 rounded-full bg-gold/10" />
            <div className="relative flex h-full flex-col justify-between">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <LogoMark tone="ivory" className="size-8" />
                  <span className="display text-[22px]">KHE</span>
                </div>
                <span className="flex items-center gap-1.5 rounded-full bg-gold px-2.5 py-1 text-[11px] font-semibold text-forest-950"><ShieldCheck className="size-3.5" /> Verified resident</span>
              </div>
              <div>
                <p className="display text-[34px] leading-none">{ME.name}</p>
                <p className="num mt-2 font-mono text-[13px] tracking-wider text-gold-soft">{flatCode(ME.b, ME.flat)} · {ME.role.toUpperCase()}</p>
              </div>
              <div className="flex items-end justify-between text-[11px] text-ivory/60">
                <span>Kallyanpur Housing Estate · Est. 1984</span>
                <span className="num">Valid to Dec {today.getFullYear()}</span>
              </div>
            </div>
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-[20px] bg-ivory p-6 shadow-[var(--shadow-e3)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <QR seed={`${ME.b}-${ME.flat}`} size={150} />
            <p className="num font-mono text-[12px] text-stone">KHE-ID-{pad2(ME.b)}{pad2(ME.flat)}-0091</p>
          </div>
        </button>
        <p className="mt-5 text-center text-[13px] text-stone">The code refreshes daily. Screenshots are not accepted at the gate.</p>
      </div>
    </>
  )
}

function Emergency() {
  const rows = [
    ['National emergency service', 'Police · Fire · Ambulance', '999', true],
    ['Society office', SOCIETY.office, 'Configured by the office', false],
    ['Gate security — Gate 1', 'Kallyanpur Notun Bazar Road', 'Configured by the office', false],
    ['Gate security — Gate 2', 'Kallyanpur Notun Bazar Road', 'Configured by the office', false],
    ['Society electrician', 'Staff', 'Configured by the office', false],
    ['Society plumber', 'Staff', 'Configured by the office', false],
  ] as const
  return (
    <>
      <Head eyebrow="You" title="Emergency contacts" text="In a life-threatening emergency, call 999 first." />
      <div className="grid gap-3 md:grid-cols-2">
        {rows.map(([t, s, n, real]) => (
          <div key={t} className={cx('flex items-center gap-4 rounded-[14px] border p-5', real ? 'border-brick/30 bg-brick/[0.06]' : 'border-forest-900/10 bg-ivory')}>
            <span className={cx('flex size-12 items-center justify-center rounded-full', real ? 'bg-brick-ink text-white' : 'bg-mist text-forest-900')}><Phone className="size-5" /></span>
            <div className="flex-1">
              <p className="text-[16px] font-semibold text-forest-950">{t}</p>
              <p className="text-[13.5px] text-stone">{s}</p>
            </div>
            {real ? (
              <a href={`tel:${n}`} className="num flex h-12 items-center rounded-full bg-brick-ink px-5 text-[18px] font-semibold text-white">{n}</a>
            ) : (
              <span className="max-w-[120px] text-right text-[12.5px] text-stone italic">{n}</span>
            )}
          </div>
        ))}
      </div>
    </>
  )
}

function Profile() {
  const [saved, setSaved] = useState(false)
  return (
    <>
      <Head eyebrow="You" title="Profile" text="Keep your contact details current so the office can reach you." />
      {saved && <div className="mb-5"><Alert tone="success" title="Profile updated" onClose={() => setSaved(false)}>Changes to your name are reviewed by the office before they appear.</Alert></div>}
      <Card className="max-w-3xl">
        <div className="mb-6 flex items-center gap-4">
          <span className="flex size-16 items-center justify-center rounded-full bg-forest-900 text-[24px] font-medium text-gold">{ME.name[0]}</span>
          <div>
            <p className="text-[18px] font-semibold text-forest-950">{ME.name}</p>
            <p className="num text-[13.5px] text-stone">{flatCode(ME.b, ME.flat)} · {ME.role} since {ME.since}</p>
          </div>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); setSaved(true) }} className="grid gap-5 sm:grid-cols-2">
          <Field label="Full name" defaultValue={ME.name} hint="Changes are verified by the office." className="sm:col-span-2" />
          <Field label="Mobile number" defaultValue="01700000042" inputMode="tel" />
          <Field label="Email" optional defaultValue={ME.email} type="email" />
          <Field label="Flat" value={flatCode(ME.b, ME.flat)} disabled hint="Contact the office to change your flat." />
          <Select label="Preferred contact" options={['SMS', 'Email', 'Phone call']} />
          <div className="flex gap-3 sm:col-span-2">
            <Button type="submit" size="lg">Save changes</Button>
            <Button type="reset" variant="ghost" size="lg">Cancel</Button>
          </div>
        </form>
      </Card>
    </>
  )
}

function SettingsView({ scale, setScale }: { scale: number; setScale: (n: number) => void }) {
  const [p, setP] = useState({ sms: true, email: false, bills: true, notices: true, events: false, contrast: false })
  const [pw, setPw] = useState(false)
  return (
    <>
      <Head eyebrow="You" title="Settings" />
      <div className="grid max-w-4xl gap-5">
        <Card title="Reading comfort">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[15px] font-medium">Text size</p>
              <p className="text-[13.5px] text-stone">Makes every page in the portal larger.</p>
            </div>
            <Segmented label="Text size" value={String(scale)} onChange={(v) => setScale(Number(v))} options={[{ value: '1', label: 'Standard' }, { value: '1.12', label: 'Large' }, { value: '1.25', label: 'Extra large' }]} />
          </div>
          <div className="mt-5 flex items-center justify-between gap-4 border-t border-forest-900/8 pt-5">
            <div>
              <p className="text-[15px] font-medium">Language</p>
              <p className="text-[13.5px] text-stone">English. Bangla is planned for a later release.</p>
            </div>
            <Badge>English</Badge>
          </div>
        </Card>
        <Card title="Notifications">
          <div className="grid gap-4 sm:grid-cols-2">
            <Toggle label="SMS messages" checked={p.sms} onChange={(v) => setP({ ...p, sms: v })} />
            <Toggle label="Email" checked={p.email} onChange={(v) => setP({ ...p, email: v })} />
            <Toggle label="New bills and reminders" checked={p.bills} onChange={(v) => setP({ ...p, bills: v })} />
            <Toggle label="Urgent notices" checked={p.notices} onChange={(v) => setP({ ...p, notices: v })} />
            <Toggle label="Community events" checked={p.events} onChange={(v) => setP({ ...p, events: v })} />
          </div>
        </Card>
        <Card title="Security">
          <ul className="flex flex-col divide-y divide-forest-900/8">
            <li className="flex items-center justify-between gap-4 py-3.5">
              <span><span className="block text-[15px] font-medium">Password</span><span className="text-[13.5px] text-stone">Last changed 3 months ago (sample)</span></span>
              <Button variant="outline" onClick={() => setPw(true)}>Change</Button>
            </li>
            <li className="flex items-center justify-between gap-4 py-3.5">
              <span><span className="block text-[15px] font-medium">Signed-in devices</span><span className="text-[13.5px] text-stone">This phone · Chrome on a laptop</span></span>
              <Button variant="outline" onClick={() => navigate('/portal/status/logged-out')}>Sign out everywhere</Button>
            </li>
          </ul>
        </Card>
      </div>
      <Modal open={pw} onClose={() => setPw(false)} title="Change password" footer={<><Button variant="ghost" onClick={() => setPw(false)}>Cancel</Button><Button onClick={() => setPw(false)}>Update</Button></>}>
        <div className="flex flex-col gap-4">
          <Field label="Current password" type="password" />
          <Field label="New password" type="password" hint="At least 8 characters, including a number." />
        </div>
      </Modal>
    </>
  )
}

function Help() {
  return (
    <>
      <Head eyebrow="Help" title="How can we help?" />
      <div className="grid gap-3 md:grid-cols-3">
        {[
          ['How do I pay my bill?', 'Open Bills & dues, choose the bill and press Pay. You can still pay at the office.'],
          ['Who can see my details?', 'Only the society office. Your name and phone are never shown publicly.'],
          ['I can’t sign in', 'Use “Forgot password” on the sign-in page, or visit the office with your national ID.'],
        ].map(([q, a]) => (
          <Card key={q}><p className="text-[16px] font-semibold text-forest-950">{q}</p><p className="mt-2 text-[14.5px] text-stone">{a}</p></Card>
        ))}
      </div>
    </>
  )
}

export default function Portal({ path }: { path: string }) {
  const [scale, setScaleRaw] = useState(() => Number(localStorage.getItem('khe-text') ?? 1) || 1)
  const setScale = (n: number) => {
    localStorage.setItem('khe-text', String(n))
    setScaleRaw(n)
  }
  const section = path.replace(/^\/portal\/?/, '').split('/')[0] ?? ''
  const id = path.split('/')[3]
  const view = useMemo(() => {
    if (match('/portal/bills/:id', path)) return <Invoice id={id} />
    if (match('/portal/pay/:id', path)) return <Pay id={id} />
    if (match('/portal/receipt/:id', path)) return <ReceiptView id={id} />
    if (path === '/portal/maintenance/new') return <NewRequest />
    if (match('/portal/maintenance/:id', path)) return <Track id={id} />
    switch (section) {
      case 'flat': return <MyFlat />
      case 'bills': return <Bills />
      case 'history': return <History />
      case 'maintenance': return <Maintenance />
      case 'passes': return <Passes />
      case 'lost-found': return <LostFound />
      case 'notices': return <Notices />
      case 'events': return <Events />
      case 'notifications': return <Notifications />
      case 'id': return <ResidentID />
      case 'emergency': return <Emergency />
      case 'profile': return <Profile />
      case 'settings': return <SettingsView scale={scale} setScale={setScale} />
      case 'help': return <Help />
      default: return <Dashboard />
    }
  }, [path, section, id, scale])
  return (
    <PortalShell section={section === 'pay' || section === 'receipt' ? 'bills' : section} scale={scale} setScale={setScale}>
      <div key={path} className="[animation:fade-in_400ms]">{view}</div>
    </PortalShell>
  )
}
