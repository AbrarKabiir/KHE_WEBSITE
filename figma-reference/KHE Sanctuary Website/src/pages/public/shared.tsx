import { useRef, type CSSProperties, type ReactNode } from 'react'
import { Breadcrumbs, cx } from '@/components/ui'
import { SplitText, useScrollProgress } from '@/lib/motion'

export function PageHero({ eyebrow, title, italic, lead, img, alt, crumbs, children, tone = 'image', align = 'bottom' }: { eyebrow: string; title: string; italic?: string; lead?: string; img?: string; alt?: string; crumbs: { label: string; to?: string }[]; children?: ReactNode; tone?: 'image' | 'paper' | 'forest'; align?: 'bottom' | 'center' }) {
  const ref = useRef<HTMLElement>(null)
  useScrollProgress(ref, undefined, 'exit')
  const dark = tone !== 'paper'
  return (
    <section ref={ref} data-nav={dark ? 'dark' : 'light'} className={cx('relative overflow-hidden', tone === 'image' ? 'min-h-[88svh] bg-forest-950 text-ivory' : tone === 'forest' ? 'bg-forest-900 pt-40 pb-20 text-ivory md:pt-48' : 'paper-texture pt-40 pb-16 text-forest-950 md:pt-48')} style={{ '--p': 0 } as CSSProperties}>
      {tone === 'image' && img && (
        <>
          <img src={img} alt={alt ?? ''} className="absolute inset-0 h-full w-full object-cover" style={{ transform: 'translate3d(0, calc(var(--p) * 18vh), 0) scale(1.08)', filter: 'saturate(.85) brightness(.82)' }} />
          <div className="absolute inset-0 bg-gradient-to-b from-forest-950/70 via-forest-950/20 to-forest-950/85" />
          <div className="grain" />
        </>
      )}
      {tone === 'forest' && <div className="blueprint-grid absolute inset-0 opacity-70" />}
      <div className={cx('relative mx-auto flex max-w-[1560px] flex-col px-5 md:px-10', tone === 'image' && 'min-h-[88svh] pt-36 pb-14', align === 'bottom' ? 'justify-end' : 'justify-center')}>
        <Breadcrumbs tone={dark ? 'light' : 'dark'} items={crumbs} />
        <p className={cx('eyebrow mt-8', dark ? 'text-gold' : 'text-gold-ink')}>{eyebrow}</p>
        <h1 className="display mt-4 max-w-6xl text-[15vw] leading-[0.86] md:text-[8.4vw] xl:text-[132px]">
          <SplitText text={title} trigger />
          {italic && (
            <>
              <br />
              <em className={dark ? 'text-gold-soft' : 'text-botanical'}>
                <SplitText text={italic} delay={180} trigger />
              </em>
            </>
          )}
        </h1>
        {lead && <p className={cx('mt-8 max-w-xl text-[17px] leading-relaxed', dark ? 'text-ivory/75' : 'text-ink/75')}>{lead}</p>}
        {children}
      </div>
    </section>
  )
}

export function SectionHead({ n, eyebrow, title, text, tone = 'light', className }: { n?: string; eyebrow: string; title: ReactNode; text?: string; tone?: 'light' | 'dark'; className?: string }) {
  return (
    <div className={cx('grid gap-6 md:grid-cols-12', className)}>
      <div className="md:col-span-7">
        <p className={cx('eyebrow', tone === 'dark' ? 'text-gold' : 'text-gold-ink')}>
          {n && <span className="num mr-3">{n}</span>}
          {eyebrow}
        </p>
        <h2 className={cx('display mt-4 text-[44px] leading-[0.95] md:text-[68px]', tone === 'dark' ? 'text-ivory' : 'text-forest-950')}>{title}</h2>
      </div>
      {text && <p className={cx('self-end text-[16px] leading-relaxed md:col-span-4 md:col-start-9', tone === 'dark' ? 'text-ivory/70' : 'text-ink/75')}>{text}</p>}
    </div>
  )
}

export function Shell({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('mx-auto max-w-[1560px] px-5 md:px-10', className)}>{children}</div>
}
