import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/ui/Button'
import { EmptyBlock, ErrorBlock, LoadingBlock } from '../components/ui/StateBlocks'
import PageSeo from '../components/seo/PageSeo'
import { PageHead } from '../components/register/Page'
import { SelectField } from '../components/register/Form'
import { ExpertRow } from '../components/register/Entries'
import { expertSpecialties } from '../data/platformContent'
import { useAsyncData } from '../hooks/useAsyncData'
import { completeness, loadMembers } from '../lib/format'
import { asArray } from '../lib/normalize'
import type { Member } from '../types/api'

const levels = [
  {
    title: 'عضوية في دليل الخبراء',
    how: 'اشتراك سنوي بعد مراجعة الطلب',
    gives: 'صفحة مهنية، وظهور في الدليل، واستقبال طلبات الاستشارة. لا تعني اعتمادًا من رائدة.',
  },
  {
    title: 'مدربة معتمدة',
    how: 'طلب، دراسة الملف، مقابلة عن بُعد، ثم تقييم',
    gives: 'تقديم برامج رائدة وورشاتها، والمشاركة في الفعاليات.',
  },
  {
    title: 'مستشارة معتمدة',
    how: 'تقييم المؤهلات والخبرة والتخصص والمنهجية',
    gives: 'استشارات فردية وجماعية، وبرامج مرافقة باسم رائدة.',
  },
]

/** Free-text profiles are matched to the fixed list by its significant words. */
const words = (s: string) =>
  s.split(/[\s/،,]+/).map((w) => w.replace(/^(وال|و(?=[^ا]{3})|ال)/, '')).filter((w) => w.length > 3)
const matches = (m: Member, specialty: string) => {
  const text = [m.title, m.specialty, m.category, ...asArray<string>(m.services), ...asArray<string>(m.programs)].join(' ')
  return text.includes(specialty) || words(specialty).some((w) => text.includes(w))
}

export default function ExpertsPage() {
  const [specialty, setSpecialty] = useState('')
  const { data, loading, error, reload } = useAsyncData(() => loadMembers('EXPERT'), [])
  const experts = useMemo(() => [...(data ?? [])].sort((a, b) => completeness(b) - completeness(a)), [data])
  const options = expertSpecialties.filter((s) => experts.some((m) => matches(m, s)))
  const shown = specialty ? experts.filter((m) => matches(m, specialty)) : experts

  return (
    <>
      <PageSeo page="experts" crumb="الخبراء" />
      <PageHead
        title="اختاري الخبرة التي يحتاجها مشروعكِ"
        actions={<Link to="/consultations" className="tlink">لستِ متأكدة؟ اطلبي توجيه رائدة</Link>}
      >
        <p>اقرئي الملف، ثم أرسلي طلب استشارة يصل إلى صاحبه مباشرة عبر المنصة.</p>
      </PageHead>
      <div className="wrap pb-14 lg:pb-24">
        {options.length > 1 && (
          <SelectField className="mb-8 max-w-md" label="المجال" value={specialty} onChange={(e) => setSpecialty(e.target.value)}>
            <option value="">كل المجالات</option>
            {options.map((s) => <option key={s}>{s}</option>)}
          </SelectField>
        )}
        {loading ? (
          <LoadingBlock />
        ) : error ? (
          <ErrorBlock message={error} onRetry={reload} />
        ) : shown.length ? (
          <div className="rows">{shown.map((m) => <ExpertRow key={m.id} member={m} />)}</div>
        ) : (
          <EmptyBlock title="لا توجد ملفات منشورة حاليًا">
            <Button to="/consultations" className="mt-3">اطلبي توجيه رائدة</Button>
          </EmptyBlock>
        )}
      </div>

      <section className="bg-sand">
        <div className="wrap sec-m">
          <h2 className="h2 max-w-[20em]">ما الفرق بين العضوية والاعتماد؟</h2>
          <dl className="rows mt-8">
            {levels.map((l) => (
              <div key={l.title} className="grid gap-x-8 gap-y-1 py-5 lg:grid-cols-12">
                <dt className="h3 lg:col-span-3">{l.title}</dt>
                <dd className="text-muted lg:col-span-4">{l.how}</dd>
                <dd className="lg:col-span-5">{l.gives}</dd>
              </div>
            ))}
          </dl>
          <Link to="/membership/experts" className="tlink mt-6">تفاصيل عضوية الخبيرات</Link>
        </div>
      </section>
    </>
  )
}
