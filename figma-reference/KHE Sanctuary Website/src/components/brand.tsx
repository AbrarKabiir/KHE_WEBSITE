import { useEffect, useState, type CSSProperties } from 'react'
import { cx } from './ui'

/**
 * KHE mark — a gable roof (home) over two upright strokes (each building's
 * two independent staircases) on a ground line, with a new leaf at the apex
 * and the 1984 sun rising behind it.
 */
export function LogoMark({ className = 'size-9', tone = 'forest', animate = false, leaf = true }: { className?: string; tone?: 'forest' | 'ivory' | 'gold' | 'ink'; animate?: boolean; leaf?: boolean }) {
  const [on, setOn] = useState(!animate)
  useEffect(() => {
    if (!animate) return
    const t = setTimeout(() => setOn(true), 60)
    return () => clearTimeout(t)
  }, [animate])
  const stroke = { forest: '#102c21', ivory: '#f5f2e9', gold: '#c5a46d', ink: '#14211a' }[tone]
  const leafFill = tone === 'ivory' ? '#a4b89a' : tone === 'gold' ? '#c5a46d' : '#426b45'
  const draw = (d: number): CSSProperties =>
    animate ? { strokeDasharray: 1, strokeDashoffset: on ? 0 : 1, transition: `stroke-dashoffset 1400ms cubic-bezier(.22,1,.36,1) ${d}ms` } : {}
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden>
      <circle
        cx="35.5"
        cy="12.5"
        r="4.2"
        fill="#c5a46d"
        style={animate ? { transform: on ? 'none' : 'translateY(8px)', opacity: on ? 1 : 0, transition: 'all 1200ms cubic-bezier(.22,1,.36,1) 700ms' } : undefined}
      />
      <path d="M5 28 24 10.5 43 28" stroke={stroke} strokeWidth="2.6" strokeLinecap="square" pathLength={1} style={draw(0)} />
      <path d="M18.5 28v13M29.5 28v13" stroke={stroke} strokeWidth="2.6" pathLength={1} style={draw(250)} />
      <path d="M3.5 41.5h41" stroke={stroke} strokeWidth="2.6" pathLength={1} style={draw(450)} />
      {leaf && (
        <path
          d="M24 10.2c-1.2-4.4 1.4-7.8 6.4-8.4.3 4.6-2.2 7.6-6.4 8.4Z"
          fill={leafFill}
          style={animate ? { transformOrigin: '24px 10px', transform: on ? 'none' : 'scale(0)', transition: 'transform 900ms cubic-bezier(.22,1,.36,1) 900ms' } : undefined}
        />
      )}
    </svg>
  )
}

export function Wordmark({ tone = 'forest', compact = false, className }: { tone?: 'forest' | 'ivory'; compact?: boolean; className?: string }) {
  const color = tone === 'ivory' ? 'text-ivory' : 'text-forest-950'
  return (
    <span className={cx('group/wm inline-flex items-center gap-2.5', color, className)}>
      <LogoMark className="size-9 shrink-0" tone={tone === 'ivory' ? 'ivory' : 'forest'} />
      <span className="flex flex-col leading-none">
        <span className="display text-[27px] tracking-[0.02em]">KHE</span>
        <span
          className={cx(
            'eyebrow mt-0.5 overflow-hidden !text-[8.5px] whitespace-nowrap opacity-70 transition-all duration-700 ease-[var(--ease-sanctuary)]',
            compact ? 'max-h-0 max-w-0 opacity-0 group-hover/wm:max-h-4 group-hover/wm:max-w-[220px] group-hover/wm:opacity-70' : 'max-h-4 max-w-[220px]',
          )}
        >
          Kallyanpur Housing Estate
        </span>
      </span>
    </span>
  )
}

/** Stacked lockup for the brand page and closing scenes. */
export function Lockup({ tone = 'forest' }: { tone?: 'forest' | 'ivory' }) {
  const c = tone === 'ivory' ? 'text-ivory' : 'text-forest-950'
  return (
    <div className={cx('flex flex-col items-center text-center', c)}>
      <LogoMark className="size-20" tone={tone === 'ivory' ? 'ivory' : 'forest'} />
      <span className="display mt-3 text-[64px] leading-none tracking-[0.04em]">KHE</span>
      <span className="eyebrow mt-2 opacity-70">Kallyanpur Housing Estate · Est. 1984</span>
    </div>
  )
}
