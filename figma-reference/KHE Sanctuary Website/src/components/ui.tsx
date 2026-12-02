import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { AlertTriangle, ArrowRight, Check, CheckCircle2, ChevronLeft, ChevronRight, Info, Loader2, Search, X, XCircle } from 'lucide-react'
import { Link } from '@/lib/router'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

/* ------------------------------ Button ------------------------------ */

type BtnVariant = 'primary' | 'gold' | 'outline' | 'ghost' | 'light' | 'outline-light' | 'danger' | 'subtle'
type BtnSize = 'sm' | 'md' | 'lg'

const btnBase =
  'group/btn relative inline-flex items-center justify-center gap-2 font-medium tracking-[-0.005em] whitespace-nowrap transition-[background,color,box-shadow,transform,border-color] duration-300 ease-[var(--ease-sanctuary)] disabled:cursor-not-allowed disabled:opacity-45 active:translate-y-px select-none'
const btnVariants: Record<BtnVariant, string> = {
  primary: 'bg-forest-900 text-ivory hover:bg-forest-700 shadow-[var(--shadow-e1)]',
  gold: 'bg-gold text-forest-950 hover:bg-gold-soft',
  outline: 'border border-forest-900/25 text-forest-900 hover:border-forest-900 hover:bg-forest-900/[0.04]',
  ghost: 'text-forest-900 hover:bg-forest-900/[0.06]',
  light: 'bg-ivory text-forest-950 hover:bg-white',
  'outline-light': 'border border-ivory/35 text-ivory hover:border-ivory hover:bg-ivory/10',
  danger: 'bg-brick-ink text-white hover:bg-brick',
  subtle: 'bg-forest-900/[0.06] text-forest-900 hover:bg-forest-900/[0.1]',
}
const btnSizes: Record<BtnSize, string> = {
  sm: 'h-9 px-3.5 text-[13px] rounded-[var(--radius-sm)]',
  md: 'h-11 px-5 text-[14px] rounded-[var(--radius-sm)]',
  lg: 'h-14 px-7 text-[15px] rounded-[var(--radius-sm)]',
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: BtnVariant
  size?: BtnSize
  loading?: boolean
  arrow?: boolean
  icon?: ReactNode
  to?: string
  block?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading, arrow, icon, to, block, className, children, disabled, ...rest },
  ref,
) {
  const cls = cx(btnBase, btnVariants[variant], btnSizes[size], block && 'w-full', className)
  const inner = (
    <>
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : icon}
      <span>{children}</span>
      {arrow && !loading && (
        <span className="relative inline-flex size-4 overflow-hidden" aria-hidden>
          <ArrowRight className="absolute size-4 transition-transform duration-500 ease-[var(--ease-sanctuary)] group-hover/btn:translate-x-5" />
          <ArrowRight className="absolute size-4 -translate-x-5 transition-transform duration-500 ease-[var(--ease-sanctuary)] group-hover/btn:translate-x-0" />
        </span>
      )}
    </>
  )
  if (to)
    return (
      <Link to={to} className={cls} aria-disabled={disabled || undefined}>
        {inner}
      </Link>
    )
  return (
    <button ref={ref} className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {inner}
    </button>
  )
})

export function IconButton({ label, children, className, tone = 'dark', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; tone?: 'dark' | 'light' | 'glass' }) {
  const tones = {
    dark: 'text-forest-900 hover:bg-forest-900/[0.07] border border-forest-900/15',
    light: 'text-ivory hover:bg-ivory/10 border border-ivory/25',
    glass: 'bg-forest-950/55 text-ivory backdrop-blur-md border border-ivory/15 hover:bg-forest-950/75',
  }
  return (
    <button aria-label={label} title={label} className={cx('inline-flex size-11 items-center justify-center rounded-[var(--radius-sm)] transition-colors disabled:opacity-40', tones[tone], className)} {...rest}>
      {children}
    </button>
  )
}

/* ------------------------------ Badge ------------------------------ */

type Tone = 'neutral' | 'forest' | 'gold' | 'brick' | 'sage' | 'outline' | 'dark'
const badgeTones: Record<Tone, string> = {
  neutral: 'bg-forest-900/[0.07] text-forest-900',
  forest: 'bg-botanical/15 text-forest-800',
  gold: 'bg-gold/25 text-gold-ink',
  brick: 'bg-brick/12 text-brick-ink',
  sage: 'bg-sage/35 text-forest-900',
  outline: 'border border-current/25 text-current',
  dark: 'bg-forest-950/70 text-ivory backdrop-blur',
}
export function Badge({ tone = 'neutral', dot, children, className }: { tone?: Tone; dot?: boolean; children: ReactNode; className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-1.5 rounded-[var(--radius-xs)] px-2 py-0.5 text-[11.5px] font-medium tracking-[0.01em]', badgeTones[tone], className)}>
      {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden />}
      {children}
    </span>
  )
}

export function SampleTag({ children = 'Sample data', className }: { children?: ReactNode; className?: string }) {
  return (
    <span className={cx('eyebrow inline-flex items-center gap-1.5 rounded-[var(--radius-xs)] border border-dashed border-gold-ink/50 px-1.5 py-0.5 !text-[9.5px] text-gold-ink', className)}>
      {children}
    </span>
  )
}

/* ------------------------------ Form fields ------------------------------ */

type FieldShell = { label: string; hint?: string; error?: string; success?: string; optional?: boolean; className?: string }

function Shell({ id, label, hint, error, success, optional, className, children }: FieldShell & { id: string; children: ReactNode }) {
  return (
    <div className={cx('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="flex items-baseline justify-between text-[13.5px] font-medium text-forest-900">
        {label}
        {optional && <span className="text-[12px] font-normal text-stone">Optional</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-msg`} className="flex items-center gap-1.5 text-[12.5px] text-brick-ink" role="alert">
          <XCircle className="size-3.5 shrink-0" aria-hidden /> {error}
        </p>
      ) : success ? (
        <p id={`${id}-msg`} className="flex items-center gap-1.5 text-[12.5px] text-botanical">
          <CheckCircle2 className="size-3.5 shrink-0" aria-hidden /> {success}
        </p>
      ) : hint ? (
        <p id={`${id}-msg`} className="text-[12.5px] text-stone">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

const inputCls = (error?: string, success?: string) =>
  cx(
    'w-full rounded-[var(--radius-sm)] border bg-white/70 px-3.5 text-[15px] text-ink placeholder:text-stone/70 transition-[border-color,box-shadow] duration-200 outline-none focus:bg-white disabled:cursor-not-allowed disabled:bg-forest-900/[0.04] disabled:text-stone',
    error
      ? 'border-brick-ink/70 focus:shadow-[0_0_0_3px_rgb(154_70_48/0.18)]'
      : success
        ? 'border-botanical/70 focus:shadow-[0_0_0_3px_rgb(66_107_69/0.18)]'
        : 'border-forest-900/20 hover:border-forest-900/40 focus:border-forest-900 focus:shadow-[0_0_0_3px_rgb(197_164_109/0.35)]',
  )

export function Field({ label, hint, error, success, optional, className, icon, ...rest }: FieldShell & InputHTMLAttributes<HTMLInputElement> & { icon?: ReactNode }) {
  const id = useId()
  return (
    <Shell id={id} label={label} hint={hint} error={error} success={success} optional={optional} className={className}>
      <div className="relative">
        {icon && <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-stone">{icon}</span>}
        <input id={id} aria-invalid={!!error || undefined} aria-describedby={hint || error || success ? `${id}-msg` : undefined} className={cx(inputCls(error, success), 'h-12', !!icon && 'pl-10')} {...rest} />
      </div>
    </Shell>
  )
}

export function TextArea({ label, hint, error, optional, className, ...rest }: FieldShell & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId()
  return (
    <Shell id={id} label={label} hint={hint} error={error} optional={optional} className={className}>
      <textarea id={id} aria-invalid={!!error || undefined} className={cx(inputCls(error), 'min-h-28 py-3 leading-relaxed')} {...rest} />
    </Shell>
  )
}

export function Select({ label, hint, error, optional, className, options, ...rest }: FieldShell & SelectHTMLAttributes<HTMLSelectElement> & { options: (string | { value: string; label: string })[] }) {
  const id = useId()
  return (
    <Shell id={id} label={label} hint={hint} error={error} optional={optional} className={className}>
      <div className="relative">
        <select id={id} className={cx(inputCls(error), 'h-12 appearance-none pr-10')} {...rest}>
          {options.map((o) => {
            const v = typeof o === 'string' ? { value: o, label: o } : o
            return (
              <option key={v.value} value={v.value}>
                {v.label}
              </option>
            )
          })}
        </select>
        <ChevronRight className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 rotate-90 text-stone" aria-hidden />
      </div>
    </Shell>
  )
}

export function Checkbox({ label, description, checked, onChange, disabled }: { label: string; description?: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <label className={cx('flex cursor-pointer items-start gap-3 py-1', disabled && 'cursor-not-allowed opacity-50')}>
      <input type="checkbox" className="peer sr-only" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-[3px] border border-forest-900/35 bg-white transition-colors peer-checked:border-forest-900 peer-checked:bg-forest-900 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold">
        {checked && <Check className="size-3.5 text-ivory" strokeWidth={3} aria-hidden />}
      </span>
      <span className="flex flex-col">
        <span className="text-[14.5px] text-ink">{label}</span>
        {description && <span className="text-[13px] text-stone">{description}</span>}
      </span>
    </label>
  )
}

export function Radio({ name, label, description, checked, onChange }: { name: string; label: string; description?: string; checked: boolean; onChange: () => void }) {
  return (
    <label className={cx('flex cursor-pointer items-start gap-3 rounded-[var(--radius-sm)] border p-4 transition-colors', checked ? 'border-forest-900 bg-forest-900/[0.035]' : 'border-forest-900/15 hover:border-forest-900/35')}>
      <input type="radio" name={name} className="peer sr-only" checked={checked} onChange={onChange} />
      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-forest-900/40 bg-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold">
        {checked && <span className="size-2.5 rounded-full bg-forest-900" />}
      </span>
      <span className="flex flex-col">
        <span className="text-[14.5px] font-medium text-ink">{label}</span>
        {description && <span className="text-[13px] text-stone">{description}</span>}
      </span>
    </label>
  )
}

export function Toggle({ label, checked, onChange, tone = 'dark' }: { label: string; checked: boolean; onChange: (v: boolean) => void; tone?: 'dark' | 'light' }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cx('inline-flex items-center gap-3 text-[13.5px]', tone === 'light' ? 'text-ivory' : 'text-ink')}
    >
      <span className={cx('relative h-6 w-10 rounded-full transition-colors', checked ? 'bg-gold' : tone === 'light' ? 'bg-ivory/25' : 'bg-forest-900/20')}>
        <span className={cx('absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform duration-300 ease-[var(--ease-sanctuary)]', checked && 'translate-x-4')} />
      </span>
      {label}
    </button>
  )
}

export function SearchInput({ value, onChange, placeholder = 'Search', className, tone = 'dark' }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string; tone?: 'dark' | 'light' }) {
  return (
    <div className={cx('relative', className)}>
      <Search className={cx('pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2', tone === 'light' ? 'text-ivory/60' : 'text-stone')} aria-hidden />
      <input
        type="search"
        aria-label={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cx(
          'h-11 w-full rounded-[var(--radius-sm)] border pr-9 pl-10 text-[14px] outline-none transition-[border-color,box-shadow]',
          tone === 'light'
            ? 'border-ivory/20 bg-forest-950/50 text-ivory placeholder:text-ivory/50 focus:border-gold'
            : 'border-forest-900/18 bg-white/70 text-ink placeholder:text-stone/80 focus:border-forest-900 focus:shadow-[0_0_0_3px_rgb(197_164_109/0.3)]',
        )}
      />
      {value && (
        <button aria-label="Clear search" onClick={() => onChange('')} className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-stone hover:text-ink">
          <X className="size-4" />
        </button>
      )}
    </div>
  )
}

/* ------------------------------ Tabs / segmented ------------------------------ */

export function Segmented<T extends string>({ options, value, onChange, tone = 'dark', size = 'md', label }: { options: readonly T[] | { value: T; label: ReactNode }[]; value: T; onChange: (v: T) => void; tone?: 'dark' | 'light'; size?: 'sm' | 'md'; label: string }) {
  const opts = (options as (T | { value: T; label: ReactNode })[]).map((o) => (typeof o === 'string' ? { value: o, label: o } : o))
  return (
    <div role="tablist" aria-label={label} className={cx('inline-flex rounded-[var(--radius-sm)] p-1', tone === 'light' ? 'bg-forest-950/55 backdrop-blur-md border border-ivory/12' : 'bg-forest-900/[0.06]')}>
      {opts.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cx(
            'inline-flex items-center gap-1.5 rounded-[3px] font-medium transition-all duration-300',
            size === 'sm' ? 'h-8 px-2.5 text-[12px]' : 'h-9 px-3.5 text-[13px]',
            value === o.value
              ? tone === 'light'
                ? 'bg-ivory text-forest-950'
                : 'bg-white text-forest-950 shadow-[var(--shadow-e1)]'
              : tone === 'light'
                ? 'text-ivory/75 hover:text-ivory'
                : 'text-stone hover:text-forest-900',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { value: T; label: string; count?: number }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="tablist" className="flex gap-6 overflow-x-auto border-b border-forest-900/12 no-scrollbar">
      {tabs.map((t) => (
        <button
          key={t.value}
          role="tab"
          aria-selected={value === t.value}
          onClick={() => onChange(t.value)}
          className={cx('relative flex shrink-0 items-center gap-2 pb-3 text-[14px] font-medium transition-colors', value === t.value ? 'text-forest-950' : 'text-stone hover:text-forest-900')}
        >
          {t.label}
          {t.count !== undefined && <span className="num rounded-full bg-forest-900/[0.07] px-1.5 text-[11px]">{t.count}</span>}
          <span className={cx('absolute right-0 -bottom-px left-0 h-[2px] origin-left bg-forest-900 transition-transform duration-500 ease-[var(--ease-sanctuary)]', value === t.value ? 'scale-x-100' : 'scale-x-0')} />
        </button>
      ))}
    </div>
  )
}

/* ------------------------------ Alerts & states ------------------------------ */

export function Alert({ tone = 'info', title, children, onClose }: { tone?: 'info' | 'success' | 'warning' | 'error'; title: string; children?: ReactNode; onClose?: () => void }) {
  const map = {
    info: { cls: 'border-forest-900/15 bg-mist/60 text-forest-900', icon: Info },
    success: { cls: 'border-botanical/30 bg-botanical/10 text-forest-900', icon: CheckCircle2 },
    warning: { cls: 'border-gold/50 bg-gold/15 text-forest-950', icon: AlertTriangle },
    error: { cls: 'border-brick/35 bg-brick/8 text-brick-ink', icon: XCircle },
  }[tone]
  const Icon = map.icon
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cx('flex gap-3 rounded-[var(--radius-sm)] border p-4', map.cls)}>
      <Icon className="mt-0.5 size-[18px] shrink-0" aria-hidden />
      <div className="flex-1 text-[14px] leading-relaxed">
        <p className="font-medium">{title}</p>
        {children && <div className="mt-0.5 opacity-85">{children}</div>}
      </div>
      {onClose && (
        <button aria-label="Dismiss" onClick={onClose} className="self-start rounded p-0.5 opacity-60 hover:opacity-100">
          <X className="size-4" />
        </button>
      )}
    </div>
  )
}

export function EmptyState({ title, text, action, icon }: { title: string; text: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-5 flex size-16 items-center justify-center rounded-full border border-dashed border-forest-900/25 text-botanical">{icon ?? <LeafGlyph />}</div>
      <p className="display text-[30px] text-forest-950">{title}</p>
      <p className="mt-2 max-w-sm text-[14.5px] leading-relaxed text-stone">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

export function LeafGlyph({ className = 'size-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <path d="M6 26C6 14 14 6 26 6c0 12-8 20-20 20Z" />
      <path d="M6 26 18 14" />
    </svg>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx('skeleton rounded-[var(--radius-sm)]', className)} aria-hidden />
}

export function Spinner({ className = 'size-5' }: { className?: string }) {
  return <Loader2 className={cx('animate-spin', className)} aria-label="Loading" />
}

/* ------------------------------ Overlays ------------------------------ */

export function Modal({ open, onClose, title, children, footer, size = 'md', tone = 'light' }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; size?: 'sm' | 'md' | 'lg'; tone?: 'light' | 'danger' }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    const t = setTimeout(() => ref.current?.querySelector<HTMLElement>('button, [href], input, select, textarea')?.focus(), 40)
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', key)
    return () => {
      clearTimeout(t)
      window.removeEventListener('keydown', key)
      prev?.focus?.()
    }
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center p-0 sm:items-center sm:p-6" role="presentation">
      <div className="absolute inset-0 bg-forest-950/55 backdrop-blur-[2px] [animation:fade-in_300ms]" onClick={onClose} />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cx(
          'relative w-full overflow-hidden rounded-t-[var(--radius-lg)] bg-ivory shadow-[var(--shadow-e3)] [animation:fade-in_300ms] sm:rounded-[var(--radius-md)]',
          { sm: 'sm:max-w-md', md: 'sm:max-w-lg', lg: 'sm:max-w-3xl' }[size],
        )}
      >
        <div className={cx('flex items-start justify-between gap-4 border-b px-6 py-5', tone === 'danger' ? 'border-brick/20' : 'border-forest-900/10')}>
          <h2 className="display text-[28px] text-forest-950">{title}</h2>
          <button aria-label="Close dialog" onClick={onClose} className="-mr-2 rounded p-2 text-stone hover:bg-forest-900/5 hover:text-ink">
            <X className="size-5" />
          </button>
        </div>
        <div className="max-h-[70vh] overflow-y-auto px-6 py-5 text-[14.5px] leading-relaxed text-ink">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-3 border-t border-forest-900/10 bg-paper/50 px-6 py-4">{footer}</div>}
      </div>
    </div>
  )
}

export function Drawer({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode }) {
  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [open, onClose])
  return (
    <div className={cx('fixed inset-0 z-[85]', open ? 'pointer-events-auto' : 'pointer-events-none')} aria-hidden={!open}>
      <div className={cx('absolute inset-0 bg-forest-950/45 transition-opacity duration-500', open ? 'opacity-100' : 'opacity-0')} onClick={onClose} />
      <aside
        role="dialog"
        aria-label={title}
        className={cx('absolute top-0 right-0 flex h-full w-full max-w-md flex-col bg-ivory shadow-[var(--shadow-e3)] transition-transform duration-700 ease-[var(--ease-sanctuary)]', open ? 'translate-x-0' : 'translate-x-full')}
      >
        <div className="flex items-center justify-between border-b border-forest-900/10 px-6 py-5">
          <h2 className="display text-[28px] text-forest-950">{title}</h2>
          <button aria-label="Close panel" onClick={onClose} className="rounded p-2 text-stone hover:bg-forest-900/5">
            <X className="size-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="border-t border-forest-900/10 px-6 py-4">{footer}</div>}
      </aside>
    </div>
  )
}

export function Tooltip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <span className="group/tt relative inline-flex">
      {children}
      <span role="tooltip" className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2 translate-y-1 rounded-[3px] bg-forest-950 px-2.5 py-1.5 text-[12px] whitespace-nowrap text-ivory opacity-0 shadow-[var(--shadow-e2)] transition-all duration-200 group-focus-within/tt:translate-y-0 group-focus-within/tt:opacity-100 group-hover/tt:translate-y-0 group-hover/tt:opacity-100">
        {label}
      </span>
    </span>
  )
}

/* ------------------------------ Navigation bits ------------------------------ */

export function Breadcrumbs({ items, tone = 'dark' }: { items: { label: string; to?: string }[]; tone?: 'dark' | 'light' }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className={cx('flex flex-wrap items-center gap-2 text-[12.5px]', tone === 'light' ? 'text-ivory/70' : 'text-stone')}>
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-2">
            {it.to ? (
              <Link to={it.to} className={cx('link-underline', tone === 'light' ? 'hover:text-ivory' : 'hover:text-forest-900')}>
                {it.label}
              </Link>
            ) : (
              <span aria-current="page" className={tone === 'light' ? 'text-ivory' : 'text-forest-900'}>
                {it.label}
              </span>
            )}
            {i < items.length - 1 && <span aria-hidden>/</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}

export function Pagination({ page, pages, onChange }: { page: number; pages: number; onChange: (p: number) => void }) {
  return (
    <nav aria-label="Pagination" className="flex items-center gap-1">
      <button aria-label="Previous page" disabled={page <= 1} onClick={() => onChange(page - 1)} className="flex size-9 items-center justify-center rounded-[var(--radius-sm)] text-stone hover:bg-forest-900/5 disabled:opacity-35">
        <ChevronLeft className="size-4" />
      </button>
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
        <button key={p} aria-current={p === page ? 'page' : undefined} onClick={() => onChange(p)} className={cx('num size-9 rounded-[var(--radius-sm)] text-[13px] transition-colors', p === page ? 'bg-forest-900 text-ivory' : 'text-forest-900 hover:bg-forest-900/5')}>
          {p}
        </button>
      ))}
      <button aria-label="Next page" disabled={page >= pages} onClick={() => onChange(page + 1)} className="flex size-9 items-center justify-center rounded-[var(--radius-sm)] text-stone hover:bg-forest-900/5 disabled:opacity-35">
        <ChevronRight className="size-4" />
      </button>
    </nav>
  )
}

/* ------------------------------ Table ------------------------------ */

export type Column<T> = { key: string; header: string; render: (row: T) => ReactNode; align?: 'left' | 'right' | 'center'; className?: string }

export function Table<T>({ columns, rows, rowKey, onRowClick, dense, caption }: { columns: Column<T>[]; rows: T[]; rowKey: (r: T) => string; onRowClick?: (r: T) => void; dense?: boolean; caption?: string }) {
  return (
    <div className="overflow-x-auto thin-scrollbar">
      <table className="w-full border-collapse text-left text-[13.5px]">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className="border-b border-forest-900/12">
            {columns.map((c) => (
              <th key={c.key} scope="col" className={cx('eyebrow px-4 pb-3 font-normal whitespace-nowrap text-stone', c.align === 'right' && 'text-right', c.align === 'center' && 'text-center', c.className)}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr
              key={rowKey(r)}
              onClick={onRowClick ? () => onRowClick(r) : undefined}
              tabIndex={onRowClick ? 0 : undefined}
              onKeyDown={onRowClick ? (e) => e.key === 'Enter' && onRowClick(r) : undefined}
              className={cx('border-b border-forest-900/[0.07] transition-colors', onRowClick && 'cursor-pointer hover:bg-forest-900/[0.025] focus-visible:bg-gold/10')}
            >
              {columns.map((c) => (
                <td key={c.key} className={cx('px-4 align-middle', dense ? 'py-2.5' : 'py-3.5', c.align === 'right' && 'text-right', c.align === 'center' && 'text-center', c.className)}>
                  {c.render(r)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ------------------------------ Charts (SVG) ------------------------------ */

export function BarChart({ data, height = 180, format = (n: number) => String(n), highlight, tone = 'dark' }: { data: { label: string; value: number; value2?: number }[]; height?: number; format?: (n: number) => string; highlight?: number; tone?: 'dark' | 'light' }) {
  const max = Math.max(...data.map((d) => Math.max(d.value, d.value2 ?? 0))) * 1.12 || 1
  const [hover, setHover] = useState<number | null>(null)
  const active = hover ?? highlight ?? data.length - 1
  return (
    <div className="relative" style={{ height }}>
      <div className="absolute inset-0 flex items-end gap-[3%] pb-6">
        {data.map((d, i) => (
          <button
            key={d.label}
            className="group relative flex h-full flex-1 flex-col items-center justify-end gap-1 outline-none"
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
            aria-label={`${d.label}: ${format(d.value)}`}
          >
            {active === i && (
              <span className={cx('num absolute -top-1 -translate-y-full rounded-[3px] px-1.5 py-0.5 text-[11px] whitespace-nowrap', tone === 'light' ? 'bg-ivory text-forest-950' : 'bg-forest-950 text-ivory')}>{format(d.value)}</span>
            )}
            <span className="flex h-full w-full items-end justify-center gap-[10%]">
              <span
                className={cx('w-full max-w-7 rounded-t-[2px] transition-all duration-500', active === i ? 'bg-gold' : tone === 'light' ? 'bg-ivory/30' : 'bg-forest-900/80')}
                style={{ height: `${(d.value / max) * 100}%` }}
              />
              {d.value2 !== undefined && <span className={cx('w-full max-w-7 rounded-t-[2px]', tone === 'light' ? 'bg-ivory/12' : 'bg-sage/70')} style={{ height: `${(d.value2 / max) * 100}%` }} />}
            </span>
          </button>
        ))}
      </div>
      <div className="absolute right-0 bottom-0 left-0 flex gap-[3%]">
        {data.map((d) => (
          <span key={d.label} className={cx('num flex-1 text-center text-[10.5px]', tone === 'light' ? 'text-ivory/55' : 'text-stone')}>
            {d.label}
          </span>
        ))}
      </div>
    </div>
  )
}

export function LineChart({ series, height = 160, labels }: { series: { values: number[]; color: string; label: string; fill?: boolean }[]; height?: number; labels: string[] }) {
  const w = 600
  const h = height
  const all = series.flatMap((s) => s.values)
  const max = Math.max(...all) * 1.1
  const min = Math.min(0, Math.min(...all))
  const x = (i: number) => (i / (labels.length - 1)) * w
  const y = (v: number) => h - 20 - ((v - min) / (max - min)) * (h - 30)
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ height }} role="img" aria-label={series.map((s) => s.label).join(', ')}>
      {[0.25, 0.5, 0.75].map((g) => (
        <line key={g} x1="0" x2={w} y1={(h - 20) * g} y2={(h - 20) * g} stroke="currentColor" strokeOpacity="0.08" />
      ))}
      {series.map((s) => {
        const d = s.values.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(' ')
        return (
          <g key={s.label}>
            {s.fill && <path d={`${d} L${w},${h - 20} L0,${h - 20} Z`} fill={s.color} opacity="0.12" />}
            <path d={d} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" />
            {s.values.map((v, i) => (i === s.values.length - 1 ? <circle key={i} cx={x(i)} cy={y(v)} r="4" fill={s.color} /> : null))}
          </g>
        )
      })}
      {labels.map((l, i) => (
        <text key={l + i} x={x(i)} y={h - 4} textAnchor={i === 0 ? 'start' : i === labels.length - 1 ? 'end' : 'middle'} className="num fill-current text-[11px] opacity-50">
          {l}
        </text>
      ))}
    </svg>
  )
}

export function Donut({ parts, size = 140, label, sub }: { parts: { value: number; color: string; label: string }[]; size?: number; label: string; sub?: string }) {
  const total = parts.reduce((s, p) => s + p.value, 0)
  let acc = 0
  const r = 42
  const c = 2 * Math.PI * r
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="-rotate-90" role="img" aria-label={parts.map((p) => `${p.label} ${p.value}`).join(', ')}>
        <circle cx="50" cy="50" r={r} fill="none" stroke="currentColor" strokeOpacity="0.08" strokeWidth="10" />
        {parts.map((p) => {
          const len = (p.value / total) * c
          const el = <circle key={p.label} cx="50" cy="50" r={r} fill="none" stroke={p.color} strokeWidth="10" strokeDasharray={`${len - 1.2} ${c}`} strokeDashoffset={-acc} />
          acc += len
          return el
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="num text-[22px] font-medium tracking-tight">{label}</span>
        {sub && <span className="text-[11px] text-stone">{sub}</span>}
      </div>
    </div>
  )
}

export function Sparkline({ values, color = 'currentColor', className = 'h-8 w-24' }: { values: number[]; color?: string; className?: string }) {
  const max = Math.max(...values)
  const min = Math.min(...values)
  const d = values.map((v, i) => `${i ? 'L' : 'M'}${(i / (values.length - 1)) * 100},${30 - ((v - min) / (max - min || 1)) * 26}`).join(' ')
  return (
    <svg viewBox="0 0 100 32" className={className} preserveAspectRatio="none" aria-hidden>
      <path d={d} fill="none" stroke={color} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export function Progress({ value, className, tone = 'dark' }: { value: number; className?: string; tone?: 'dark' | 'light' }) {
  return (
    <div className={cx('h-1.5 overflow-hidden rounded-full', tone === 'light' ? 'bg-ivory/15' : 'bg-forest-900/10', className)} role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-gold transition-[width] duration-700 ease-[var(--ease-sanctuary)]" style={{ width: `${value}%` }} />
    </div>
  )
}

/* Simple month calendar used by date pickers and the events calendar. */
export function MonthCalendar({ month, marks = [], selected, onSelect, compact }: { month: Date; marks?: Date[]; selected?: Date | null; onSelect?: (d: Date) => void; compact?: boolean }) {
  const y = month.getFullYear()
  const m = month.getMonth()
  const first = new Date(y, m, 1)
  const startPad = (first.getDay() + 6) % 7
  const days = new Date(y, m + 1, 0).getDate()
  const same = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
  const now = new Date()
  return (
    <div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => (
          <span key={d} className="eyebrow py-1 !text-[10px] text-stone">
            {d}
          </span>
        ))}
        {Array.from({ length: startPad }).map((_, i) => (
          <span key={`p${i}`} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const d = new Date(y, m, i + 1)
          const marked = marks.some((k) => same(k, d))
          const sel = selected && same(selected, d)
          const isToday = same(now, d)
          return (
            <button
              key={i}
              onClick={() => onSelect?.(d)}
              aria-label={d.toDateString()}
              aria-pressed={!!sel}
              className={cx(
                'num relative flex items-center justify-center rounded-[3px] text-[13px] transition-colors',
                compact ? 'h-8' : 'h-11',
                sel ? 'bg-forest-900 text-ivory' : isToday ? 'border border-forest-900/40 text-forest-950' : 'text-ink hover:bg-forest-900/[0.06]',
              )}
            >
              {i + 1}
              {marked && <span className={cx('absolute bottom-1 size-1 rounded-full', sel ? 'bg-gold' : 'bg-gold-ink')} />}
            </button>
          )
        })}
      </div>
    </div>
  )
}
