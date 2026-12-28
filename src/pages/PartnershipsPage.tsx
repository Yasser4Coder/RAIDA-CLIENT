import { useState, type FormEvent } from 'react'
import Button from '../components/ui/Button'
import PageSeo from '../components/seo/PageSeo'
import { AreaField, SelectField, Sent, TextField } from '../components/register/Form'
import { PageHead, SectionHead, Split } from '../components/register/Page'
import { EventRow } from '../components/register/Entries'
import { PartnersSection } from '../components/home/Sections'
import { useAsyncData } from '../hooks/useAsyncData'
import { catalogApi, publicApi } from '../lib/catalog'
import { asArray } from '../lib/normalize'
import { eventDate } from '../lib/format'
import type { PartnershipTier } from '../types/api'

const supports = [
  { title: 'اللقاءات', body: 'رعاية ملتقى أو يوم أعمال، أو استضافته، أو المشاركة في معرضه.' },
  { title: 'التدريب', body: 'دورة أو ورشة تقدّمها مؤسستكم لصاحبات المشاريع.' },
  { title: 'المرافقة', body: 'خبرة أو خدمة تضعونها في متناول العضوات.' },
]

export default function PartnershipsPage() {
  const [tier, setTier] = useState('')
  const { data: tiers } = useAsyncData(() => catalogApi.partnershipTiers(), [])
  const { data: partners } = useAsyncData(() => catalogApi.partners(), [])
  const { data: events } = useAsyncData(() => catalogApi.events({ limit: 100 }), [])
  const held = [...(events?.data ?? [])].sort((a, b) => +(eventDate(b) ?? 0) - +(eventDate(a) ?? 0)).slice(0, 3)

  return (
    <>
      <PageSeo page="partnerships" crumb="الشراكات" />
      <PageHead title="شاركوا في دعم رائدات الأعمال في الجزائر" actions={<Button to="#apply" size="lg">قدّموا طلب شراكة</Button>}>
        <p>نعمل مع مؤسسات تريد أثرًا ملموسًا: لقاء يُنظَّم، أو دورة تُقدَّم، أو خبرة تصل إلى من تحتاجها.</p>
      </PageHead>

      <section className="wrap pb-14 lg:pb-24">
        <Split aside={<h2 className="h2">ماذا تدعم شراكتكم؟</h2>}>
          <dl className="rows">
            {supports.map((s) => (
              <div key={s.title} className="grid gap-x-8 py-5 sm:grid-cols-[9rem_1fr]">
                <dt className="h3">{s.title}</dt>
                <dd className="text-muted">{s.body}</dd>
              </div>
            ))}
          </dl>
        </Split>
      </section>

      {held.length > 0 && (
        <section className="bg-sand">
          <div className="wrap sec-m">
            <SectionHead title="لقاءات أعلنّا عنها" link={{ to: '/events', label: 'كل اللقاءات' }} className="mb-4!" />
            <div className="rows">{held.map((e) => <EventRow key={e.id} event={e} />)}</div>
          </div>
        </section>
      )}

      {(tiers ?? []).length > 0 && (
        <section id="tiers" className="wrap sec-m">
          <SectionHead title="مستويات الشراكة" />
          <div className="rows">
            {(tiers ?? []).map((t) => (
              <article key={t.id} className="grid gap-x-8 gap-y-2 py-6 lg:grid-cols-12">
                <h3 className="h3 lg:col-span-3">{t.nameAr || t.name}</h3>
                <div className="lg:col-span-7">
                  <p>{t.description}</p>
                  <p className="text-muted">{asArray<string>(t.benefits).join('، ')}</p>
                </div>
                <button
                  type="button"
                  className="tlink lg:col-span-2 lg:justify-self-end"
                  onClick={() => {
                    setTier(t.nameAr || t.name)
                    document.getElementById('apply')?.scrollIntoView()
                  }}
                >
                  اختاروا هذا المستوى
                </button>
              </article>
            ))}
          </div>
        </section>
      )}

      <PartnersSection partners={partners ?? []} />

      <section id="apply" className="wrap sec-m scroll-mt-20">
        <Split
          aside={
            <>
              <h2 className="h2">طلب شراكة</h2>
              <p className="mt-4 text-muted">يصل طلبكم إلى إدارة رائدة، ونردّ على البريد الذي تتركونه.</p>
            </>
          }
        >
          <InquiryForm tiers={tiers ?? []} tier={tier} onTier={setTier} />
        </Split>
      </section>
    </>
  )
}

function InquiryForm({ tiers, tier, onTier }: { tiers: PartnershipTier[]; tier: string; onTier: (v: string) => void }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [organization, setOrganization] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await publicApi.sendPartnershipInquiry({ name, email, organization, tier: tier || undefined, message })
      setDone(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذّر إرسال الطلب')
    } finally {
      setSubmitting(false)
    }
  }

  if (done) return <Sent title="وصلنا طلبكم"><p>نتواصل معكم عبر البريد الذي أدخلتموه.</p></Sent>

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
      <TextField label="اسم المؤسسة" required autoComplete="organization" value={organization} onChange={(e) => setOrganization(e.target.value)} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="الاسم والصفة" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
        <TextField label="البريد الإلكتروني" required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      {tiers.length > 0 && (
        <SelectField label="مستوى الشراكة" optional value={tier} onChange={(e) => onTier(e.target.value)}>
          <option value="">لم نحدّد بعد</option>
          {tiers.map((t) => <option key={t.id}>{t.nameAr || t.name}</option>)}
        </SelectField>
      )}
      <AreaField label="ما الذي تودّون تقديمه أو دعمه؟" required minLength={10} value={message} onChange={(e) => setMessage(e.target.value)} />
      {error && <p role="alert" className="f-error">{error}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={submitting}>{submitting ? 'جارٍ الإرسال' : 'أرسلوا الطلب'}</Button>
    </form>
  )
}
