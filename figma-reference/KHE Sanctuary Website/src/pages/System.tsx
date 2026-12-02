import { RefreshCw, WifiOff } from 'lucide-react'
import EstatePlan from '@/components/EstatePlan'
import { LogoMark, Wordmark } from '@/components/brand'
import { Button } from '@/components/ui'
import { SOCIETY } from '@/lib/estate'
import { IMG } from '@/lib/content'

export function NotFound() {
  return (
    <section data-nav="dark" className="relative flex min-h-[100svh] items-center overflow-hidden bg-forest-950 text-ivory">
      <div className="blueprint-grid absolute inset-0" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 opacity-30">
        <EstatePlan theme="blueprint" showLabels={false} showCompass={false} />
      </div>
      <div className="relative mx-auto w-full max-w-[1560px] px-5 py-40 md:px-10">
        <p className="eyebrow text-gold">Error 404 · Path not found</p>
        <h1 className="display mt-6 text-[18vw] leading-[0.82] md:text-[12vw]">
          Lost between <em className="text-gold-soft">buildings?</em>
        </h1>
        <p className="mt-8 max-w-md text-[17px] leading-relaxed text-ivory/70">Even residents of forty years take a wrong turn sometimes. This page doesn’t exist — but every path here leads back to the field.</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button to="/" variant="light" size="lg" arrow>
            Back to the field
          </Button>
          <Button to="/explore" variant="outline-light" size="lg">
            Open the Living Map
          </Button>
        </div>
      </div>
    </section>
  )
}

export function Maintenance() {
  return (
    <div className="relative flex min-h-[100svh] flex-col bg-forest-950 text-ivory">
      <img src={IMG.moonField} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
      <div className="absolute inset-0 bg-gradient-to-b from-forest-950/80 to-forest-950" />
      <header className="relative px-5 py-6 md:px-10">
        <Wordmark tone="ivory" />
      </header>
      <main className="relative mx-auto flex w-full max-w-[1560px] flex-1 flex-col justify-center px-5 md:px-10">
        <p className="eyebrow text-gold">Scheduled maintenance</p>
        <h1 className="display mt-6 max-w-4xl text-[15vw] leading-[0.86] md:text-[8vw]">
          The estate is resting. <em className="text-gold-soft">Back shortly.</em>
        </h1>
        <p className="mt-8 max-w-md text-[17px] leading-relaxed text-ivory/70">We’re making improvements to the website and resident portal. Urgent matters can be raised in person at the society office, {SOCIETY.office}.</p>
        <div className="mt-10 flex items-center gap-4">
          <Button variant="light" size="lg" icon={<RefreshCw className="size-4" />} onClick={() => location.reload()}>
            Try again
          </Button>
          <span className="text-[13px] text-ivory/50">Expected window: configured by the administrator</span>
        </div>
      </main>
      <footer className="relative px-5 py-6 text-[12.5px] text-ivory/45 md:px-10">{SOCIETY.name}</footer>
    </div>
  )
}

/** Generic recoverable error (used across portal and admin screens). */
export function ErrorState({ title = 'Something didn’t load', text = 'Check your connection and try again. Nothing you entered has been lost.', onRetry }: { title?: string; text?: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center px-6 py-14 text-center">
      <div className="mb-5 flex size-16 items-center justify-center rounded-full bg-brick/10 text-brick-ink">
        <WifiOff className="size-6" />
      </div>
      <p className="display text-[30px] text-forest-950">{title}</p>
      <p className="mt-2 max-w-sm text-[14.5px] leading-relaxed text-stone">{text}</p>
      {onRetry && (
        <Button variant="outline" className="mt-6" icon={<RefreshCw className="size-4" />} onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}

export function BrandLoader() {
  return (
    <div className="flex flex-col items-center gap-4 py-16" role="status" aria-label="Loading">
      <LogoMark className="size-12 animate-pulse" />
      <span className="eyebrow text-stone">Loading</span>
    </div>
  )
}
