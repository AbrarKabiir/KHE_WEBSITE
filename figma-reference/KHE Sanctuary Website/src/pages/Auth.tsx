import { useState, type FormEvent, type ReactNode } from 'react'
import { ArrowLeft, Check, CheckCircle2, Clock, FileUp, KeyRound, LockKeyhole, LogOut, ShieldAlert, ShieldCheck, Upload, XCircle } from 'lucide-react'
import EstatePlan from '@/components/EstatePlan'
import { LogoMark, Wordmark } from '@/components/brand'
import { Alert, Button, Checkbox, Field, Radio, cx } from '@/components/ui'
import { IMG } from '@/lib/content'
import { BUILDINGS, REGISTERED, SOCIETY, flatCode, flatInfo, floorFlats, isOffice, pad2 } from '@/lib/estate'
import { Link, match, navigate } from '@/lib/router'

function AuthLayout({ children, img = IMG.avenue, quote, dark }: { children: ReactNode; img?: string; quote: string; dark?: boolean }) {
  return (
    <div className={cx('grid min-h-[100svh] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]', dark ? 'bg-charcoal text-ivory' : 'bg-ivory')}>
      <aside className="relative hidden overflow-hidden bg-forest-950 text-ivory lg:block">
        <img src={img} alt="" className="absolute inset-0 h-full w-full object-cover opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-b from-forest-950/70 via-forest-950/20 to-forest-950/90" />
        <div className="relative flex h-full flex-col justify-between p-10">
          <Link to="/" aria-label="KHE home">
            <Wordmark tone="ivory" />
          </Link>
          <div>
            <p className="display max-w-md text-[48px] leading-[1.02]">{quote}</p>
            <p className="eyebrow mt-6 text-ivory/60">{SOCIETY.name}</p>
          </div>
        </div>
      </aside>
      <main id="main" className="flex flex-col">
        <header className="flex items-center justify-between px-5 py-5 md:px-10">
          <Link to="/" className="lg:hidden" aria-label="KHE home">
            <Wordmark tone={dark ? 'ivory' : 'forest'} />
          </Link>
          <Link to="/" className={cx('ml-auto inline-flex items-center gap-2 text-[13.5px]', dark ? 'text-ivory/60 hover:text-ivory' : 'text-stone hover:text-forest-950')}>
            <ArrowLeft className="size-4" /> Back to website
          </Link>
        </header>
        <div className="flex flex-1 items-start justify-center px-5 pt-6 pb-16 md:items-center md:px-10">{children}</div>
      </main>
    </div>
  )
}

function Title({ eyebrow, title, text, dark }: { eyebrow: string; title: string; text?: string; dark?: boolean }) {
  return (
    <div className="mb-8">
      <p className={cx('eyebrow', dark ? 'text-gold' : 'text-gold-ink')}>{eyebrow}</p>
      <h1 className={cx('display mt-3 text-[44px] leading-[0.98] md:text-[56px]', !dark && 'text-forest-950')}>{title}</h1>
      {text && <p className={cx('mt-3 text-[15.5px] leading-relaxed', dark ? 'text-ivory/65' : 'text-stone')}>{text}</p>}
    </div>
  )
}

/* ------------------------------ Login ------------------------------ */

function Login() {
  const [err, setErr] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [show, setShow] = useState(false)
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    if (!String(f.get('id')).trim() || !String(f.get('pw')).trim()) return setErr('Enter your mobile number or email, and your password.')
    if (String(f.get('pw')) === 'wrong') return setErr('That password doesn’t match our records. You have 4 attempts left before the account is locked for 15 minutes.')
    setErr(null)
    setLoading(true)
    setTimeout(() => navigate('/portal'), 800)
  }
  return (
    <AuthLayout quote="Welcome home. Your estate, one calm place.">
      <div className="w-full max-w-md">
        <Title eyebrow="Resident portal" title="Sign in" text="For verified residents of Kallyanpur Housing Estate. One account per flat." />
        {err && (
          <div className="mb-6">
            <Alert tone="error" title="We couldn’t sign you in">{err}</Alert>
          </div>
        )}
        <form onSubmit={submit} noValidate className="flex flex-col gap-5">
          <Field label="Mobile number or email" name="id" autoComplete="username" inputMode="email" placeholder="01XXXXXXXXX" />
          <div className="relative">
            <Field label="Password" name="pw" type={show ? 'text' : 'password'} autoComplete="current-password" />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute top-[38px] right-3 rounded px-2 py-1 text-[12.5px] font-medium text-forest-900 hover:bg-forest-900/5" aria-pressed={show}>
              {show ? 'Hide' : 'Show'}
            </button>
          </div>
          <div className="flex items-center justify-between">
            <Checkbox label="Keep me signed in on this device" checked={false} onChange={() => {}} />
          </div>
          <Button type="submit" size="lg" loading={loading} arrow>
            Sign in
          </Button>
          <div className="flex flex-wrap justify-between gap-3 text-[14px]">
            <Link to="/portal/forgot" className="link-underline text-forest-900">Forgot password?</Link>
            <span className="text-stone">
              New resident? <Link to="/portal/register" className="link-underline font-medium text-forest-950">Register your flat</Link>
            </span>
          </div>
        </form>
        <div className="mt-10 rounded-[var(--radius-sm)] border border-dashed border-forest-900/25 p-4 text-[13px] leading-relaxed text-stone">
          <p className="font-medium text-forest-950">Prototype</p>
          Any details sign you in. Type the password “wrong” to see the error state. Status screens:{' '}
          {['pending', 'approved', 'rejected', 'suspended', 'logged-out'].map((s, i) => (
            <span key={s}>
              <Link to={`/portal/status/${s}`} className="underline">{s}</Link>
              {i < 4 ? ', ' : '.'}
            </span>
          ))}
        </div>
      </div>
    </AuthLayout>
  )
}

/* ------------------------------ Registration ------------------------------ */

const STEPS = ['Building', 'Flat', 'Your details', 'Verification', 'Review']

function Stepper({ step }: { step: number }) {
  return (
    <ol className="mb-10 flex gap-2" aria-label="Registration progress">
      {STEPS.map((s, i) => (
        <li key={s} className="flex-1" aria-current={i === step ? 'step' : undefined}>
          <div className={cx('h-1 rounded-full transition-colors duration-500', i <= step ? 'bg-forest-900' : 'bg-forest-900/12')} />
          <p className={cx('mt-2 hidden text-[12px] sm:block', i === step ? 'font-medium text-forest-950' : 'text-stone')}>
            <span className="num mr-1">{pad2(i + 1)}</span>
            {s}
          </p>
        </li>
      ))}
    </ol>
  )
}

/** Visual flat picker: the building’s front elevation, floor by floor. */
export function FlatPicker({ b, value, onChange }: { b: number; value: number | null; onChange: (n: number) => void }) {
  return (
    <div className="rounded-[var(--radius-md)] border border-forest-900/12 bg-white/60 p-4 md:p-6">
      <div className="mb-3 flex items-center justify-between text-[11px] font-medium tracking-[0.14em] text-stone uppercase">
        <span className="w-10" />
        <span className="flex-1 text-center">Left portion</span>
        <span className="flex-1 text-center">Right portion</span>
      </div>
      <div className="flex flex-col gap-2" role="radiogroup" aria-label={`Flats in building ${b}`}>
        {[5, 4, 3, 2, 1].map((f) => (
          <div key={f} className="flex items-stretch gap-2">
            <span className="num flex w-10 items-center font-mono text-[12px] text-stone">F{f}</span>
            {[0, 1].map((side) => (
              <div key={side} className="flex flex-1 gap-1.5">
                {floorFlats(f)
                  .slice(side * 2, side * 2 + 2)
                  .map((n, k) => {
                    const office = isOffice(b, n)
                    const taken = REGISTERED.has(`${b}-${n}`)
                    const disabled = office || taken
                    const on = value === n
                    return (
                      <div key={n} className="contents">
                        {k === 1 && <span className="w-2 shrink-0 rounded-[1px] bg-[repeating-linear-gradient(0deg,#c26a4c_0_3px,transparent_3px_6px)] opacity-60" title="Staircase" />}
                        <button
                          type="button"
                          role="radio"
                          aria-checked={on}
                          disabled={disabled}
                          onClick={() => onChange(n)}
                          aria-label={`Flat ${pad2(n)}, floor ${f}${office ? ', society office, cannot be registered' : taken ? ', already has an account' : ''}`}
                          className={cx(
                            'num relative flex h-14 flex-1 flex-col items-center justify-center rounded-[4px] border text-[17px] font-medium transition-all',
                            on ? 'border-forest-900 bg-forest-900 text-ivory shadow-[var(--shadow-e2)]' : office ? 'cursor-not-allowed border-brick/40 bg-brick/8 text-brick-ink' : taken ? 'cursor-not-allowed border-forest-900/10 bg-forest-900/[0.04] text-stone/70 line-through' : 'border-forest-900/18 bg-ivory hover:border-forest-900 hover:bg-white',
                          )}
                        >
                          {pad2(n)}
                          {office && <span className="text-[9px] font-normal tracking-wide no-underline">OFFICE</span>}
                          {taken && <span className="text-[9px] font-normal tracking-wide">IN USE</span>}
                          {on && <Check className="absolute top-1 right-1 size-3.5 text-gold" />}
                        </button>
                      </div>
                    )
                  })}
              </div>
            ))}
          </div>
        ))}
        <div className="mt-1 ml-12 h-1.5 rounded-full bg-forest-900/15" aria-hidden />
      </div>
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] text-stone">
        <span className="flex items-center gap-2"><span className="size-3 rounded-[2px] border border-forest-900/25 bg-ivory" /> Available</span>
        <span className="flex items-center gap-2"><span className="size-3 rounded-[2px] bg-forest-900/10" /> Already has an account</span>
        <span className="flex items-center gap-2"><span className="size-3 rounded-[2px] border border-brick/40 bg-brick/10" /> Society office</span>
        <span className="flex items-center gap-2"><span className="h-3 w-1.5 bg-[repeating-linear-gradient(0deg,#c26a4c_0_2px,transparent_2px_4px)]" /> Staircase</span>
      </div>
    </div>
  )
}

function Register() {
  const [step, setStep] = useState(0)
  const [b, setB] = useState<number | null>(null)
  const [flat, setFlat] = useState<number | null>(null)
  const [rel, setRel] = useState('owner')
  const [doc, setDoc] = useState<string | null>(null)
  const [inPerson, setInPerson] = useState(false)
  const [consent, setConsent] = useState(false)
  const [info, setInfo] = useState({ name: '', phone: '', email: '', pw: '', pw2: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  const next = () => {
    if (step === 2) {
      const e: Record<string, string> = {}
      if (info.name.trim().length < 3) e.name = 'Enter your full name as on your national ID.'
      if (!/^01\d{9}$/.test(info.phone.replace(/\D/g, ''))) e.phone = 'Enter an 11-digit Bangladeshi mobile number starting with 01.'
      if (info.email && !/^\S+@\S+\.\S+$/.test(info.email)) e.email = 'This email address doesn’t look right.'
      if (info.pw.length < 8) e.pw = 'Use at least 8 characters.'
      if (info.pw2 !== info.pw) e.pw2 = 'The two passwords don’t match.'
      setErrors(e)
      if (Object.keys(e).length) return
    }
    setStep((s) => s + 1)
  }
  const canNext = [b !== null, flat !== null, true, (doc || inPerson) && consent, true][step]
  const fi = b && flat ? flatInfo(b, flat) : null

  return (
    <AuthLayout quote="One flat. One account. Verified by the society office." img={IMG.wallTrees}>
      <div className="w-full max-w-2xl">
        <Stepper step={step} />
        {step === 0 && (
          <>
            <Title eyebrow="Step 01 of 05" title="Which building do you live in?" text="Tap your building on the estate map, or choose its number below." />
            <div className="rounded-[var(--radius-md)] border border-forest-900/12 bg-paper/60 p-3">
              <EstatePlan theme="paper" selected={b} onSelect={(id) => { setB(id); setFlat(null) }} showTrees showOuter={false} showCompass={false} title="Estate map — select your building" />
            </div>
            <div className="mt-4 grid grid-cols-6 gap-2" role="radiogroup" aria-label="Building number">
              {BUILDINGS.map((k) => (
                <button key={k.id} role="radio" aria-checked={b === k.id} onClick={() => { setB(k.id); setFlat(null) }} className={cx('num h-12 rounded-[4px] border text-[15px] font-medium', b === k.id ? 'border-forest-900 bg-forest-900 text-ivory' : 'border-forest-900/18 hover:border-forest-900')}>
                  {pad2(k.id)}
                </button>
              ))}
            </div>
          </>
        )}
        {step === 1 && b && (
          <>
            <Title eyebrow={`Step 02 of 05 · Building ${pad2(b)}`} title="Now, your flat." text="This is your building seen from the front. Odd numbers sit to the right of each staircase." />
            <FlatPicker b={b} value={flat} onChange={setFlat} />
            {b === 6 && <p className="mt-3 flex items-center gap-2 text-[13px] text-brick-ink"><ShieldAlert className="size-4" /> Flat 01 in Building 06 is the society office and cannot be registered.</p>}
          </>
        )}
        {step === 2 && (
          <>
            <Title eyebrow={`Step 03 of 05 · ${b && flat ? flatCode(b, flat) : ''}`} title="About you" text="This is the primary account for the flat. Other family members can be added later." />
            <div className="flex flex-col gap-5">
              <fieldset className="grid gap-3 sm:grid-cols-3">
                <legend className="mb-2 text-[13.5px] font-medium text-forest-900">Your relationship to the flat</legend>
                <Radio name="rel" label="Owner" checked={rel === 'owner'} onChange={() => setRel('owner')} />
                <Radio name="rel" label="Tenant" checked={rel === 'tenant'} onChange={() => setRel('tenant')} />
                <Radio name="rel" label="Owner’s family" checked={rel === 'family'} onChange={() => setRel('family')} />
              </fieldset>
              <Field label="Full name" value={info.name} onChange={(e) => setInfo({ ...info, name: e.target.value })} error={errors.name} autoComplete="name" />
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Mobile number" value={info.phone} onChange={(e) => setInfo({ ...info, phone: e.target.value })} error={errors.phone} inputMode="tel" placeholder="01XXXXXXXXX" hint="We’ll send a verification code." autoComplete="tel" />
                <Field label="Email" optional value={info.email} onChange={(e) => setInfo({ ...info, email: e.target.value })} error={errors.email} type="email" autoComplete="email" />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Create a password" type="password" value={info.pw} onChange={(e) => setInfo({ ...info, pw: e.target.value })} error={errors.pw} hint="At least 8 characters." autoComplete="new-password" success={info.pw.length >= 8 && !errors.pw ? 'Strong enough' : undefined} />
                <Field label="Repeat password" type="password" value={info.pw2} onChange={(e) => setInfo({ ...info, pw2: e.target.value })} error={errors.pw2} autoComplete="new-password" />
              </div>
            </div>
          </>
        )}
        {step === 3 && (
          <>
            <Title eyebrow="Step 04 of 05" title="Verify your residence" text="The society office checks every registration. Upload one document, or verify in person." />
            <div className="flex flex-col gap-4">
              <label className={cx('flex cursor-pointer flex-col items-center justify-center gap-3 rounded-[var(--radius-md)] border-2 border-dashed p-8 text-center transition-colors', doc ? 'border-botanical bg-botanical/5' : 'border-forest-900/20 hover:border-forest-900/50')}>
                <input type="file" className="sr-only" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setDoc(e.target.files?.[0]?.name ?? null)} />
                {doc ? <CheckCircle2 className="size-8 text-botanical" /> : <FileUp className="size-8 text-forest-900/50" />}
                <span className="text-[15px] font-medium text-forest-950">{doc ?? (rel === 'tenant' ? 'Upload your tenancy agreement' : 'Upload proof of ownership')}</span>
                <span className="text-[13px] text-stone">PDF, JPG or PNG · up to 10 MB · a recent society receipt is also accepted</span>
                {!doc && (
                  <button type="button" onClick={(e) => { e.preventDefault(); setDoc('society-receipt.jpg') }} className="mt-1 text-[12.5px] text-forest-900 underline">
                    Use a sample file (prototype)
                  </button>
                )}
              </label>
              <Checkbox label="I’ll verify in person at the society office instead" description={`Bring your national ID to ${SOCIETY.office}.`} checked={inPerson} onChange={setInPerson} />
              <Checkbox label="I confirm I live in this flat and the details are correct" description="False registrations are removed and may be reported to the society committee." checked={consent} onChange={setConsent} />
            </div>
          </>
        )}
        {step === 4 && b && flat && fi && (
          <>
            <Title eyebrow="Step 05 of 05" title="Review and submit" />
            <dl className="divide-y divide-forest-900/10 rounded-[var(--radius-md)] border border-forest-900/12 bg-white/60">
              {[
                ['Flat', `${flatCode(b, flat)} · Floor ${fi.floor}, ${fi.portion} portion`, 0],
                ['Relationship', rel === 'owner' ? 'Owner' : rel === 'tenant' ? 'Tenant' : 'Owner’s family', 2],
                ['Name', info.name || '—', 2],
                ['Mobile', info.phone || '—', 2],
                ['Verification', doc ? `Document: ${doc}` : 'In person at the office', 3],
              ].map(([k, v, s]) => (
                <div key={k as string} className="flex items-center justify-between gap-4 px-5 py-4">
                  <dt className="text-[13px] text-stone">{k}</dt>
                  <dd className="flex items-center gap-4 text-right text-[15px] font-medium text-forest-950">
                    {v}
                    <button onClick={() => setStep(s as number)} className="text-[12.5px] font-normal text-forest-900 underline">Edit</button>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-[13.5px] leading-relaxed text-stone">The office usually reviews registrations within a few working days. You’ll receive an SMS when your account is approved.</p>
          </>
        )}
        <div className="mt-10 flex items-center justify-between gap-3">
          {step > 0 ? (
            <Button variant="ghost" onClick={() => setStep((s) => s - 1)} icon={<ArrowLeft className="size-4" />}>
              Back
            </Button>
          ) : (
            <Link to="/portal/login" className="text-[14px] text-stone hover:text-forest-950">Already registered? Sign in</Link>
          )}
          {step < 4 ? (
            <Button size="lg" disabled={!canNext} onClick={next} arrow>
              Continue
            </Button>
          ) : (
            <Button size="lg" loading={loading} onClick={() => { setLoading(true); setTimeout(() => navigate('/portal/status/pending'), 900) }} arrow>
              Submit for verification
            </Button>
          )}
        </div>
      </div>
    </AuthLayout>
  )
}

/* ------------------------------ Recovery ------------------------------ */

function Forgot() {
  const [sent, setSent] = useState(false)
  const [code, setCode] = useState(['', '', '', '', '', ''])
  return (
    <AuthLayout quote="It happens to everyone. Let’s get you back in." img={IMG.sunRoad}>
      <div className="w-full max-w-md">
        {!sent ? (
          <>
            <Title eyebrow="Account recovery" title="Forgot your password?" text="Enter the mobile number registered to your flat. We’ll send a 6-digit code." />
            <form onSubmit={(e) => { e.preventDefault(); setSent(true) }} className="flex flex-col gap-5">
              <Field label="Mobile number" inputMode="tel" placeholder="01XXXXXXXXX" required />
              <Button type="submit" size="lg" arrow>Send code</Button>
              <Link to="/portal/login" className="text-center text-[14px] text-stone hover:text-forest-950">Back to sign in</Link>
            </form>
          </>
        ) : (
          <>
            <Title eyebrow="Check your phone" title="Enter the code" text="We sent a 6-digit code to the number ending ••• 42 (sample). It expires in 10 minutes." />
            <div className="flex justify-between gap-2" role="group" aria-label="Verification code">
              {code.map((c, i) => (
                <input
                  key={i}
                  aria-label={`Digit ${i + 1}`}
                  inputMode="numeric"
                  maxLength={1}
                  value={c}
                  onChange={(e) => {
                    const v = e.target.value.replace(/\D/g, '')
                    const n = [...code]
                    n[i] = v
                    setCode(n)
                    if (v) (e.target.nextElementSibling as HTMLInputElement | null)?.focus()
                  }}
                  className="num h-16 w-full rounded-[var(--radius-sm)] border border-forest-900/20 bg-white text-center text-[26px] font-medium outline-none focus:border-forest-900 focus:shadow-[0_0_0_3px_rgb(197_164_109/0.35)]"
                />
              ))}
            </div>
            <Button size="lg" block className="mt-6" onClick={() => navigate('/portal/reset')} disabled={code.join('').length < 6} arrow>
              Verify code
            </Button>
            <button className="mt-4 w-full text-center text-[14px] text-forest-900 underline" onClick={() => setCode(['', '', '', '', '', ''])}>Resend code</button>
          </>
        )}
      </div>
    </AuthLayout>
  )
}

function Reset() {
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [done, setDone] = useState(false)
  const rules = [
    ['At least 8 characters', pw.length >= 8],
    ['Contains a number', /\d/.test(pw)],
    ['Both passwords match', pw.length > 0 && pw === pw2],
  ] as const
  if (done)
    return (
      <AuthLayout quote="Welcome back." img={IMG.sunRoad}>
        <StatusCard icon={<ShieldCheck className="size-7" />} tone="success" eyebrow="Password updated" title="You’re all set" text="Your password has been changed. For your security, other devices have been signed out." action={<Button to="/portal/login" size="lg" arrow>Sign in</Button>} />
      </AuthLayout>
    )
  return (
    <AuthLayout quote="A fresh key for your front door." img={IMG.sunRoad}>
      <div className="w-full max-w-md">
        <Title eyebrow="Account recovery" title="Choose a new password" />
        <div className="flex flex-col gap-5">
          <Field label="New password" type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" />
          <Field label="Repeat new password" type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" error={pw2 && pw !== pw2 ? 'The two passwords don’t match.' : undefined} />
          <ul className="flex flex-col gap-2 text-[13.5px]" aria-label="Password requirements">
            {rules.map(([l, ok]) => (
              <li key={l} className={cx('flex items-center gap-2', ok ? 'text-botanical' : 'text-stone')}>
                {ok ? <CheckCircle2 className="size-4" /> : <span className="size-4 rounded-full border border-current" />} {l}
              </li>
            ))}
          </ul>
          <Button size="lg" disabled={!rules.every((r) => r[1])} onClick={() => setDone(true)} arrow>
            Update password
          </Button>
        </div>
      </div>
    </AuthLayout>
  )
}

/* ------------------------------ Status ------------------------------ */

function StatusCard({ icon, tone, eyebrow, title, text, action, children }: { icon: ReactNode; tone: 'success' | 'warning' | 'error' | 'neutral'; eyebrow: string; title: string; text: string; action?: ReactNode; children?: ReactNode }) {
  const t = { success: 'bg-botanical/12 text-botanical', warning: 'bg-gold/20 text-gold-ink', error: 'bg-brick/12 text-brick-ink', neutral: 'bg-forest-900/8 text-forest-900' }[tone]
  return (
    <div className="w-full max-w-lg">
      <div className={cx('mb-8 flex size-16 items-center justify-center rounded-full', t)}>{icon}</div>
      <Title eyebrow={eyebrow} title={title} text={text} />
      {children}
      {action && <div className="mt-8 flex flex-wrap gap-3">{action}</div>}
    </div>
  )
}

function Status({ state }: { state: string }) {
  if (state === 'pending')
    return (
      <AuthLayout quote="We’ll take it from here." img={IMG.blossom}>
        <StatusCard icon={<Clock className="size-7" />} tone="warning" eyebrow="Registration submitted · Ref. KHE-R-0612 (sample)" title="Awaiting office verification" text="The society office is reviewing your registration for B-06 / 12. You’ll receive an SMS as soon as a decision is made." action={<Button to="/" variant="outline">Return to the website</Button>}>
          <ol className="flex flex-col">
            {[
              ['Submitted', 'Today', true],
              ['Office review', 'Usually a few working days', false],
              ['Account approved', 'You can sign in', false],
            ].map(([t, s, done], i) => (
              <li key={t as string} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <span className={cx('flex size-7 items-center justify-center rounded-full border-2', done ? 'border-botanical bg-botanical text-white' : i === 1 ? 'border-gold bg-gold/20' : 'border-forest-900/20')}>{done && <Check className="size-4" />}</span>
                  {i < 2 && <span className="h-10 w-px bg-forest-900/15" />}
                </div>
                <div className="pb-6">
                  <p className="text-[15px] font-medium text-forest-950">{t}</p>
                  <p className="text-[13px] text-stone">{s}</p>
                </div>
              </li>
            ))}
          </ol>
        </StatusCard>
      </AuthLayout>
    )
  if (state === 'approved')
    return (
      <AuthLayout quote="Welcome to the portal." img={IMG.goldenField}>
        <StatusCard icon={<ShieldCheck className="size-7" />} tone="success" eyebrow="Verified by the society office" title="Your flat is registered" text="B-06 / 12 is now linked to your account. You can view bills, request maintenance and create visitor passes." action={<Button to="/portal/login" size="lg" arrow>Sign in now</Button>} />
      </AuthLayout>
    )
  if (state === 'rejected')
    return (
      <AuthLayout quote="Let’s get this right together." img={IMG.clouds}>
        <StatusCard icon={<XCircle className="size-7" />} tone="error" eyebrow="Registration not approved" title="We couldn’t verify this registration" text="The society office was unable to confirm residence with the document provided." action={<><Button to="/portal/register" size="lg" arrow>Register again</Button><Button to="/contact" variant="outline" size="lg">Contact the office</Button></>}>
          <Alert tone="error" title="Reason from the office (sample)">The uploaded tenancy agreement has expired. Please upload a current agreement, or visit {SOCIETY.office} with your national ID.</Alert>
        </StatusCard>
      </AuthLayout>
    )
  if (state === 'suspended')
    return (
      <AuthLayout quote="Your security comes first." img={IMG.clouds}>
        <StatusCard icon={<LockKeyhole className="size-7" />} tone="error" eyebrow="Account suspended" title="This account is paused" text="Access has been paused by the society office. Your bills and records are safe and unchanged." action={<Button to="/contact" size="lg" arrow>Contact the society office</Button>}>
          <Alert tone="warning" title="What to do next">Visit the office at {SOCIETY.office} or email {SOCIETY.email}. Please bring your national ID.</Alert>
        </StatusCard>
      </AuthLayout>
    )
  return (
    <AuthLayout quote="See you soon." img={IMG.moonField}>
      <StatusCard icon={<LogOut className="size-7" />} tone="neutral" eyebrow="Secure logout" title="You’ve signed out" text="Your session has ended and your data has been cleared from this browser. On a shared device, please close this window." action={<><Button to="/portal/login" size="lg" arrow>Sign in again</Button><Button to="/" variant="outline" size="lg">Back to the website</Button></>} />
    </AuthLayout>
  )
}

/* ------------------------------ Admin login ------------------------------ */

function AdminLogin() {
  const [stage, setStage] = useState<'creds' | 'otp'>('creds')
  return (
    <AuthLayout dark quote="Trusted care for 240 homes." img={IMG.meeting}>
      <div className="w-full max-w-md">
        <div className="mb-8 flex items-center gap-3">
          <LogoMark tone="gold" className="size-10" />
          <span className="eyebrow text-ivory/60">Society administration</span>
        </div>
        <Title dark eyebrow="Restricted · Staff only" title={stage === 'creds' ? 'Administrator sign in' : 'Two-step verification'} text={stage === 'creds' ? 'Access is logged. Use the staff account issued by the society committee.' : 'Enter the 6-digit code from your authenticator app.'} />
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (stage === 'creds') setStage('otp')
            else navigate('/admin')
          }}
          className="flex flex-col gap-5 [&_input]:border-ivory/20 [&_input]:bg-ivory/[0.06] [&_input]:text-ivory [&_label]:text-ivory/85"
        >
          {stage === 'creds' ? (
            <>
              <Field label="Staff ID" placeholder="KHE-ADM-001" autoComplete="username" />
              <Field label="Password" type="password" autoComplete="current-password" />
            </>
          ) : (
            <Field label="Authentication code" inputMode="numeric" placeholder="000 000" autoComplete="one-time-code" />
          )}
          <Button type="submit" variant="gold" size="lg" icon={<KeyRound className="size-4" />}>
            {stage === 'creds' ? 'Continue' : 'Verify and enter'}
          </Button>
        </form>
        <p className="mt-8 flex items-center gap-2 text-[12.5px] text-ivory/45">
          <Upload className="size-3.5 rotate-90" /> Prototype: any details continue.
        </p>
      </div>
    </AuthLayout>
  )
}

export default function Auth({ path }: { path: string }) {
  if (path === '/portal/register') return <Register />
  if (path === '/portal/forgot') return <Forgot />
  if (path === '/portal/reset') return <Reset />
  if (path === '/admin/login') return <AdminLogin />
  const s = match('/portal/status/:state', path)
  if (s) return <Status state={s.state} />
  return <Login />
}
