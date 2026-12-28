import { useState, type FormEvent } from 'react'
import Button from './Button'
import { AreaField, SelectField, Sent, TextField } from '../register/Form'
import { useAuth } from '../../context/AuthContext'
import { publicApi } from '../../lib/catalog'
import { serviceDomains } from '../../data/platformContent'

const allServices = serviceDomains.flatMap((d) => d.items.map((item) => ({ domain: d.title, item })))

type Props = {
  presetService?: string
  onSent?: () => void
}

export default function ServiceRequestForm({ presetService = '', onSent }: Props) {
  const { user, profile } = useAuth()
  const [nameInput, setName] = useState<string | null>(null)
  const [emailInput, setEmail] = useState<string | null>(null)
  const [phoneInput, setPhone] = useState<string | null>(null)
  const name = nameInput ?? profile?.name ?? ''
  const email = emailInput ?? user?.email ?? ''
  const phone = phoneInput ?? profile?.phone ?? ''
  const [picked, setPicked] = useState({ preset: presetService, value: presetService })
  // A new choice on the page replaces the selected service, without clearing the rest.
  if (picked.preset !== presetService) setPicked({ preset: presetService, value: presetService })
  const service = picked.value
  const [budget, setBudget] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const selected = allServices.find((s) => s.item === service)
      await publicApi.sendRaidaConsultation({
        name,
        email,
        phone: phone || undefined,
        field: selected?.domain || 'خدمات المشاريع',
        consultationType: 'طلب خدمة',
        mode: 'online',
        preferredAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
        message: [
          `طلب خدمة: ${service}`,
          budget ? `الميزانية التقديرية: ${budget}` : null,
          '',
          message,
        ]
          .filter((line) => line !== null)
          .join('\n'),
      })
      setDone(true)
      setMessage('')
      onSent?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذّر إرسال الطلب')
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <Sent title="تم استلام طلبكِ">
        <p>تراجع إدارة رائدة الطلب وتوجّهكِ إلى الخبيرة المناسبة. وتظهر المتابعة في صندوق استشاراتكِ إن كنتِ مسجّلة.</p>
      </Sent>
    )
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
      <SelectField
        label="الخدمة المطلوبة"
        required
        value={service}
        onChange={(e) => setPicked({ preset: presetService, value: e.target.value })}
      >
        <option value="">اختاري الخدمة</option>
        {serviceDomains.map((domain) => (
          <optgroup key={domain.key} label={domain.title}>
            {domain.items.map((item) => <option key={item}>{item}</option>)}
          </optgroup>
        ))}
      </SelectField>
      <AreaField label="ما الذي تحتاجينه، ومتى؟" required minLength={10} value={message} onChange={(e) => setMessage(e.target.value)} />
      <TextField label="الميزانية التقديرية" optional value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="مثال: من 30,000 إلى 50,000 دج" />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="الاسم" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
        <TextField label="البريد الإلكتروني" required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <TextField label="الهاتف" optional type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
      <p className="text-[15px] text-muted">إرسال الطلب مجاني. عند إتمام الخدمة عبر المنصة تُطبَّق عمولة رائدة وفق سياستها.</p>
      {error && <p role="alert" className="f-error">{error}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={submitting}>
        {submitting ? 'جارٍ الإرسال' : 'أرسلي الطلب'}
      </Button>
    </form>
  )
}
