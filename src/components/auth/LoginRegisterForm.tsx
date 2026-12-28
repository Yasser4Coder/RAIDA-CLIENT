import { useMemo, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Eye, EyeOff, X } from 'lucide-react'
import Button from '../ui/Button'
import AuthShell, { AuthAlert, AuthField, authInputClass } from './AuthShell'
import { useAsyncData } from '../../hooks/useAsyncData'
import { catalogApi } from '../../lib/catalog'
import { SHORT_NAME, AUDIENCE } from '../../lib/planFeatures'
import { planDetailPath } from '../../data/membershipPlanDetails'
import type { Member, UserSafe } from '../../types/api'
import type { RegisterResult } from '../../context/AuthContext'

type Mode = 'login' | 'register'

type RegisterPayload = {
  email: string
  password: string
  name: string
  phone: string
  accountType: 'guest' | 'member'
  plan?: string
  title?: string
  specialty?: string
  city?: string
  website?: string
  bio?: string
  programs?: string[]
  category?: string
}

type LoginRegisterFormProps = {
  onLogin: (email: string, password: string) => Promise<{ user: UserSafe; profile: Member | null }>
  onRegister: (payload: RegisterPayload) => Promise<RegisterResult>
  initialMode?: Mode
}

const PLAN_KEYS = ['BUSINESS', 'EXPERT', 'ACADEMY']

function passwordStrength(password: string): { score: number; label: string } {
  let score = 0
  if (password.length >= 10) score += 1
  if (password.length >= 14) score += 1
  if (/[0-9]/.test(password)) score += 1
  if (/\p{L}/u.test(password) && /[^\p{L}0-9]/u.test(password)) score += 1
  const labels = ['ضعيفة', 'مقبولة', 'جيدة', 'قوية', 'ممتازة']
  return { score, label: labels[score] ?? 'ضعيفة' }
}

export default function LoginRegisterForm({
  onLogin,
  onRegister,
  initialMode = 'login',
}: LoginRegisterFormProps) {
  // Join and apply buttons open the right form: /dashboard?mode=register&plan=EXPERT
  const [params] = useSearchParams()
  const askedPlan = (params.get('plan') ?? '').toUpperCase()
  const hasPlan = PLAN_KEYS.includes(askedPlan)
  const [mode, setMode] = useState<Mode>(params.get('mode') === 'register' || hasPlan ? 'register' : initialMode)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [accountType, setAccountType] = useState<'guest' | 'member'>(hasPlan ? 'member' : 'guest')
  const [plan, setPlan] = useState(hasPlan ? askedPlan : 'BUSINESS')
  const [title, setTitle] = useState('أكاديمية ومؤسسة تدريب')
  const [specialty, setSpecialty] = useState('')
  const [city, setCity] = useState('')
  const [website, setWebsite] = useState('')
  const [bio, setBio] = useState('')
  const [programs, setPrograms] = useState<string[]>([])
  const [programDraft, setProgramDraft] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [verifyEmail, setVerifyEmail] = useState<string | null>(null)
  const { data: plans } = useAsyncData(() => catalogApi.plans(), [])

  const strength = useMemo(() => passwordStrength(password), [password])
  const isAcademy = accountType === 'member' && plan === 'ACADEMY'
  const sortedPlans = useMemo(
    () => [...(plans ?? [])].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
    [plans],
  )

  const switchMode = (next: Mode) => {
    setMode(next)
    setError(null)
    setVerifyEmail(null)
  }

  const addProgram = () => {
    const value = programDraft.trim()
    if (!value || programs.includes(value) || programs.length >= 8) return
    setPrograms((prev) => [...prev, value])
    setProgramDraft('')
  }

  const onProgramKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addProgram()
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      if (mode === 'login') {
        await onLogin(email, password)
      } else {
        const result = await onRegister({
          email,
          password,
          name,
          phone,
          accountType,
          plan: accountType === 'member' ? plan : undefined,
          ...(isAcademy
            ? {
                title: title.trim() || 'أكاديمية ومؤسسة تدريب',
                specialty: specialty.trim(),
                city: city.trim(),
                website: website.trim() || undefined,
                bio: bio.trim() || undefined,
                programs,
                category: 'أكاديميات ومراكز تدريب',
              }
            : {}),
        })
        if (result.requiresEmailVerification) {
          setVerifyEmail(result.email)
        }
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : mode === 'login'
            ? 'تعذّر الدخول. تحقّقي من البريد وكلمة المرور.'
            : 'تعذّر إنشاء الحساب. حاولي مرة أخرى.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (verifyEmail) {
    return (
      <AuthShell tagline="خطوة أخيرة قبل الدخول.">
        <div className="max-w-xl">
          <h1 className="h1">افتحي بريدكِ</h1>
          <p className="lead mt-4 text-muted">
            أرسلنا رابط تفعيل إلى <bdi className="font-semibold text-navy">{verifyEmail}</bdi>. بعد فتحه يمكنكِ تسجيل الدخول
            {isAcademy ? ' وإكمال صفحة الأكاديمية' : ''}.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              size="lg"
              onClick={() => {
                setVerifyEmail(null)
                setMode('login')
                setPassword('')
              }}
            >
              تسجيل الدخول
            </Button>
            <Button to="/" variant="outline" size="lg">الصفحة الرئيسية</Button>
          </div>
        </div>
      </AuthShell>
    )
  }

  const text = (id: string, value: string, set: (v: string) => void, extra: Record<string, unknown> = {}) => (
    <input id={id} value={value} onChange={(e) => set(e.target.value)} className={authInputClass} {...extra} />
  )
  const ltr = { dir: 'ltr', className: `${authInputClass} text-right` }

  return (
    <AuthShell tagline={mode === 'login' ? 'فرصكِ وتسجيلاتكِ وملفكِ في مكان واحد.' : 'حساب مجاني اليوم، وعضوية حين يناسبكِ.'}>
      <form onSubmit={(e) => void handleSubmit(e)} className="max-w-xl space-y-5">
        <div role="tablist" aria-label="الحساب" className="flex gap-6 border-b border-line">
          {(
            [
              { id: 'login' as const, label: 'تسجيل الدخول' },
              { id: 'register' as const, label: 'إنشاء حساب' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mode === tab.id}
              onClick={() => switchMode(tab.id)}
              className={`-mb-px min-h-12 border-b-2 font-semibold transition-colors duration-150 ${
                mode === tab.id ? 'border-navy' : 'border-transparent text-muted hover:text-navy'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="pt-3">
          <h1 className="h2">
            {mode === 'login' ? 'مرحبًا بعودتكِ' : isAcademy ? 'سجّلوا أكاديميتكم في رائدة' : 'انضمي إلى رائدة'}
          </h1>
          <p className="mt-2 text-muted">
            {mode === 'login'
              ? 'ادخلي ببريدكِ وكلمة المرور.'
              : accountType === 'guest'
                ? 'الحساب مجاني. العضوية السنوية طلب منفصل تراجعه الإدارة.'
                : 'إنشاء الحساب مجاني. يُرسل معه طلب عضوية تراجعه الإدارة، ولا دفع قبل القبول.'}
          </p>
        </div>

        {mode === 'register' && (
          <>
            <fieldset>
              <legend className="f-label">نوع الحساب</legend>
              <div className="rows">
                {(
                  [
                    { id: 'guest', label: 'حساب مجاني', note: 'للاكتشاف، وطلب الاستشارات، والتسجيل في الفعاليات' },
                    { id: 'member', label: 'حساب مع طلب عضوية', note: 'لصاحبات المشاريع والخبيرات والأكاديميات' },
                  ] as const
                ).map((o) => (
                  <label
                    key={o.id}
                    className={`flex cursor-pointer items-center gap-4 px-4 py-3 transition-colors duration-150 ${accountType === o.id ? 'bg-rose' : 'hover:bg-sand'}`}
                  >
                    <input type="radio" name="account-type" checked={accountType === o.id} onChange={() => setAccountType(o.id)} className="h-5 w-5 shrink-0 accent-navy" />
                    <span><span className="block font-semibold">{o.label}</span><span className="block text-[15px]">{o.note}</span></span>
                  </label>
                ))}
              </div>
            </fieldset>

            {accountType === 'member' && (
              <fieldset>
                <legend className="f-label">العضوية المطلوبة</legend>
                <div className="rows">
                  {sortedPlans.map((item) => (
                    <label
                      key={item.name}
                      className={`flex cursor-pointer items-center gap-4 px-4 py-3 transition-colors duration-150 ${plan === item.name ? 'bg-rose' : 'hover:bg-sand'}`}
                    >
                      <input type="radio" name="account-plan" checked={plan === item.name} onChange={() => setPlan(item.name)} className="h-5 w-5 shrink-0 accent-navy" />
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">{SHORT_NAME[item.name] ?? item.nameAr}</span>
                        <span className="block text-[15px]">{AUDIENCE[item.name] ?? item.description}</span>
                      </span>
                      <span className="shrink-0 text-[15px] font-medium">{item.launchPrice || item.price} دج / {item.period}</span>
                    </label>
                  ))}
                </div>
                <Link to={planDetailPath(plan)} className="tlink mt-2">تفاصيل هذه العضوية</Link>
              </fieldset>
            )}

            <AuthField label={isAcademy ? 'اسم الأكاديمية أو مركز التدريب' : 'الاسم الكامل'} htmlFor="auth-name">
              {text('auth-name', name, setName, { required: true, minLength: 2, autoComplete: isAcademy ? 'organization' : 'name' })}
            </AuthField>

            {isAcademy && (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <AuthField label="نوع المؤسسة" htmlFor="auth-title">{text('auth-title', title, setTitle)}</AuthField>
                  <AuthField label="التخصص" htmlFor="auth-specialty">{text('auth-specialty', specialty, setSpecialty)}</AuthField>
                  <AuthField label="المدينة" htmlFor="auth-city">{text('auth-city', city, setCity)}</AuthField>
                  <AuthField label="الموقع الرسمي" htmlFor="auth-website" hint="اختياري">
                    {text('auth-website', website, setWebsite, { ...ltr, placeholder: 'https://' })}
                  </AuthField>
                </div>
                <AuthField label="نبذة عن المؤسسة" htmlFor="auth-bio" hint="اختياري">
                  <textarea id="auth-bio" value={bio} onChange={(e) => setBio(e.target.value)} rows={3} className={authInputClass} />
                </AuthField>
                <AuthField label="برامج أو دورات" htmlFor="auth-program" hint="اختياري، حتى 8">
                  <div className="flex gap-2">
                    {text('auth-program', programDraft, setProgramDraft, { onKeyDown: onProgramKey })}
                    <Button variant="outline" onClick={addProgram}>إضافة</Button>
                  </div>
                  {programs.length > 0 && (
                    <ul className="mt-2">
                      {programs.map((p) => (
                        <li key={p} className="flex items-center justify-between border-b border-line">
                          {p}
                          <button
                            type="button"
                            onClick={() => setPrograms((prev) => prev.filter((x) => x !== p))}
                            aria-label={`حذف ${p}`}
                            className="grid h-11 w-11 place-items-center"
                          >
                            <X className="h-4 w-4" aria-hidden />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </AuthField>
              </>
            )}

            <AuthField label="رقم الهاتف" htmlFor="auth-phone">
              {text('auth-phone', phone, setPhone, {
                ...ltr, type: 'tel', required: true, minLength: 8, maxLength: 40, inputMode: 'tel', autoComplete: 'tel', placeholder: '05XXXXXXXX',
              })}
            </AuthField>
          </>
        )}

        <AuthField label="البريد الإلكتروني" htmlFor="auth-email">
          {text('auth-email', email, setEmail, { ...ltr, type: 'email', required: true, autoComplete: 'email' })}
        </AuthField>

        <AuthField
          label="كلمة المرور"
          htmlFor="auth-password"
          hint={mode === 'register' ? '10 أحرف على الأقل، فيها حرف ورقم' : undefined}
        >
          <div className="relative">
            {text('auth-password', password, setPassword, {
              dir: 'ltr',
              className: `${authInputClass} pl-14 text-right`,
              type: showPassword ? 'text' : 'password',
              required: true,
              minLength: mode === 'register' ? 10 : 1,
              autoComplete: mode === 'login' ? 'current-password' : 'new-password',
            })}
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute left-1 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center text-muted hover:text-navy"
              aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
            >
              {showPassword ? <EyeOff className="h-5 w-5" aria-hidden /> : <Eye className="h-5 w-5" aria-hidden />}
            </button>
          </div>
          {mode === 'register' && password.length > 0 && (
            <p className="mt-2 text-[15px] text-muted" aria-live="polite">قوة كلمة المرور: {strength.label}</p>
          )}
        </AuthField>

        {error && <AuthAlert>{error}</AuthAlert>}

        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          {submitting ? 'جارٍ الإرسال' : mode === 'login' ? 'تسجيل الدخول' : accountType === 'guest' ? 'أنشئي حسابكِ المجاني' : 'أنشئي الحساب وأرسلي الطلب'}
        </Button>

        {mode === 'login' ? (
          <Link to="/forgot-password" className="tlink">نسيتِ كلمة المرور أو رابط التأكيد؟</Link>
        ) : (
          <p className="text-[15px] text-muted">
            بإنشاء الحساب توافقين على <Link to="/terms" className="underline underline-offset-4">شروط الاستخدام</Link> و
            <Link to="/privacy" className="underline underline-offset-4">سياسة الخصوصية</Link>.
          </p>
        )}
      </form>
    </AuthShell>
  )
}
