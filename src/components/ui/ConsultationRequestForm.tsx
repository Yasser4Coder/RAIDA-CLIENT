import { useState, type FormEvent } from 'react'
import Button from './Button'
import { AreaField, Choices, SelectField, Sent, TextField } from '../register/Form'
import { useAuth } from '../../context/AuthContext'
import { useAsyncData } from '../../hooks/useAsyncData'
import { catalogApi, publicApi } from '../../lib/catalog'
import { loadMembers } from '../../lib/format'
import { CONSULTATION_FIELDS, CONSULTATION_MODES, CONSULTATION_TYPES } from '../../data/consultationFields'

export type ConsultationPayload = {
  name: string
  email: string
  phone?: string
  field: string
  consultationType: string
  mode: 'online' | 'in_person'
  preferredAt: string
  wilaya?: string
  message: string
}

type Props = {
  /** Fix target to RAIDA admin, a specific expert, or let the user choose */
  target?: 'raida' | 'expert' | 'choose'
  fixedMemberId?: string
  fixedMemberName?: string
  onSent?: () => void
  compact?: boolean
  /** One question group at a time, in four steps */
  guided?: boolean
}

const STEPS = ['المجال', 'من تستشيرين؟', 'الموعد', 'التفاصيل']

export default function ConsultationRequestForm({
  target = 'choose',
  fixedMemberId,
  fixedMemberName,
  onSent,
  compact = false,
  guided = false,
}: Props) {
  const { user, profile } = useAuth()
  const [step, setStep] = useState(0)
  const [destination, setDestination] = useState<'raida' | 'expert'>(
    target === 'expert' || fixedMemberId ? 'expert' : 'raida',
  )
  const [memberId, setMemberId] = useState(fixedMemberId || '')
  // Untouched fields follow the signed-in account, which may load after the form.
  const [nameInput, setName] = useState<string | null>(null)
  const [emailInput, setEmail] = useState<string | null>(null)
  const name = nameInput ?? profile?.name ?? ''
  const email = emailInput ?? user?.email ?? ''
  const [phone, setPhone] = useState('')
  const [field, setField] = useState('')
  const [consultationType, setConsultationType] = useState('')
  const [mode, setMode] = useState<'online' | 'in_person'>('online')
  const [preferredAt, setPreferredAt] = useState('')
  const [wilaya, setWilaya] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const toExpert = target === 'expert' || (target === 'choose' && destination === 'expert')
  const needsExpertList = toExpert && !fixedMemberId
  const { data: consultants, loading: consultantsLoading } = useAsyncData(async () => {
    if (!needsExpertList) return []
    const [experts, academies] = await Promise.all([loadMembers('EXPERT'), loadMembers('ACADEMY')])
    return [...new Map([...experts, ...academies].map((m) => [m.id, m])).values()]
  }, [needsExpertList])
  const { data: wilayas } = useAsyncData(() => catalogApi.wilayas(), [])

  const last = !guided || step === STEPS.length - 1
  const show = (n: number) => !guided || step === n

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    if (!last) {
      setStep(step + 1)
      return
    }
    const payload: ConsultationPayload = {
      name,
      email,
      phone: phone || undefined,
      field,
      consultationType,
      mode,
      preferredAt,
      wilaya: mode === 'in_person' ? wilaya || undefined : undefined,
      message,
    }
    const expertId = fixedMemberId || memberId
    if (toExpert && !expertId) {
      setError('اختاري الخبيرة أو الأكاديمية')
      return
    }
    setSubmitting(true)
    try {
      if (toExpert) await publicApi.sendConsultation(expertId, payload)
      else await publicApi.sendRaidaConsultation(payload)
      setDone(true)
      setMessage('')
      onSent?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذّر إرسال الاستشارة')
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <Sent title="تم استلام طلبكِ">
        <p>
          {toExpert ? 'وصل الطلب إلى صاحب الملف الذي اخترتِه.' : 'وصل الطلب إلى إدارة رائدة.'} الخطوة التالية تأكيد
          الموعد، ثم الدفع إن لزم، ثم الجلسة. ويظهر طلبكِ في صندوقكِ إن كنتِ مسجّلة.
        </p>
      </Sent>
    )
  }

  const pair = compact ? 'space-y-4' : 'grid gap-4 sm:grid-cols-2'

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
      {guided && (
        <p className="border-b border-line pb-4" aria-live="polite">
          <span className="text-[15px] text-muted">الخطوة {step + 1} من {STEPS.length}</span>
          <span className="h3 block">{STEPS[step]}</span>
        </p>
      )}

      {show(0) && (
        <div className={pair}>
          <SelectField label="المجال" required value={field} onChange={(e) => setField(e.target.value)}>
            <option value="">اختاري المجال</option>
            {CONSULTATION_FIELDS.map((f) => <option key={f}>{f}</option>)}
          </SelectField>
          <SelectField label="نوع الاستشارة" required value={consultationType} onChange={(e) => setConsultationType(e.target.value)}>
            <option value="">اختاري النوع</option>
            {CONSULTATION_TYPES.map((t) => <option key={t}>{t}</option>)}
          </SelectField>
        </div>
      )}

      {show(1) && (
        <>
          {target === 'choose' && (
            <Choices
              legend="إلى من يصل طلبكِ؟"
              value={destination}
              onChange={setDestination}
              options={[
                { value: 'raida', label: 'إدارة رائدة' },
                { value: 'expert', label: 'خبيرة أو أكاديمية' },
              ]}
            />
          )}
          {toExpert && fixedMemberId && fixedMemberName && (
            <p>يصل طلبكِ إلى <bdi className="font-semibold">{fixedMemberName}</bdi>.</p>
          )}
          {needsExpertList && (
            <SelectField label="الاسم في الدليل" required value={memberId} onChange={(e) => setMemberId(e.target.value)}>
              <option value="">{consultantsLoading ? 'جارٍ التحميل…' : 'اختاري من الدليل'}</option>
              {(consultants ?? []).map((m) => (
                <option key={m.id} value={m.id}>
                  {`${m.name}${m.specialty ? `، ${m.specialty}` : ''}${m.plan === 'ACADEMY' ? ' (أكاديمية)' : ''}`}
                </option>
              ))}
            </SelectField>
          )}
          {!toExpert && (
            <p className="text-[15px] text-muted">تراجع إدارة رائدة الطلب، ثم توجّهكِ أو تربطكِ بخبيرة مناسبة.</p>
          )}
        </>
      )}

      {show(2) && (
        <>
          <Choices legend="كيف تفضّلين الجلسة؟" value={mode} onChange={setMode} options={CONSULTATION_MODES} />
          <div className={pair}>
            <TextField label="الوقت المفضّل" required type="datetime-local" value={preferredAt} onChange={(e) => setPreferredAt(e.target.value)} />
            {mode === 'in_person' && (
              <SelectField label="الولاية" required value={wilaya} onChange={(e) => setWilaya(e.target.value)}>
                <option value="">اختاري الولاية</option>
                {(wilayas ?? []).map((w) => <option key={w}>{w}</option>)}
              </SelectField>
            )}
          </div>
        </>
      )}

      {show(3) && (
        <>
          <div className={pair}>
            <TextField label="الاسم" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
            <TextField label="البريد الإلكتروني" required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <TextField label="الهاتف" optional type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <AreaField
            label="ما الذي تحتاجين استشارة حوله؟"
            required
            minLength={10}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={compact ? 3 : 5}
          />
          <p className="text-[15px] text-muted">
            إرسال الطلب لا يعني الدفع. يُؤكَّد الموعد أولًا، وتُطبَّق عمولة رائدة وفق سياسة المنصة.
          </p>
        </>
      )}

      {error && <p role="alert" className="f-error">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" size="lg" className="flex-1" disabled={submitting}>
          {submitting ? 'جارٍ الإرسال' : last ? 'أرسلي الطلب' : 'التالي'}
        </Button>
        {guided && step > 0 && (
          <Button variant="outline" size="lg" onClick={() => setStep(step - 1)}>السابق</Button>
        )}
      </div>
    </form>
  )
}
