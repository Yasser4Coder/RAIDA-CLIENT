import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import Button from '../components/ui/Button'
import { ErrorBlock, EmptyBlock, LoadingBlock } from '../components/ui/StateBlocks'
import PageSeo from '../components/seo/PageSeo'
import { PageHead } from '../components/register/Page'
import { SelectField, TextField } from '../components/register/Form'
import { MemberEntry } from '../components/register/Entries'
import { useAsyncData } from '../hooks/useAsyncData'
import { completeness, countLabel, craftOf, loadMembers, nouns, wilayaLabel } from '../lib/format'
import { asArray } from '../lib/normalize'

const PLAN_NAMES: Record<string, string> = { BUSINESS: 'صاحبات مشاريع', EXPERT: 'خبراء ومدربات', ACADEMY: 'أكاديميات' }

export default function MembersPage() {
  const [params, setParams] = useSearchParams()
  const search = params.get('search') ?? ''
  const plan = (params.get('plan') ?? '').toUpperCase()
  const wilaya = params.get('wilaya') ?? ''
  const { data, loading, error, reload } = useAsyncData(() => loadMembers(), [])

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const wilayas = useMemo(
    () => [...new Set((data ?? []).map((m) => wilayaLabel(m.wilaya)).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ar')),
    [data],
  )
  const shown = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (data ?? [])
      .filter((m) => !plan || m.plan === plan)
      .filter((m) => !wilaya || wilayaLabel(m.wilaya) === wilaya)
      .filter(
        (m) =>
          !q ||
          [m.name, craftOf(m), m.specialty, m.category, m.city, m.brand?.name, ...asArray<string>(m.services)]
            .join(' ')
            .toLowerCase()
            .includes(q),
      )
      .sort((a, b) => completeness(b) - completeness(a))
  }, [data, plan, search, wilaya])

  const filtered = Boolean(search || plan || wilaya)

  return (
    <>
      <PageSeo page="members" crumb="دليل الأعضاء" />
      <PageHead title="دليل الأعضاء">
        <p>كل ملف هنا راجعته إدارة رائدة قبل نشره. الخط الذهبي علامة هذه المراجعة.</p>
      </PageHead>
      <div className="wrap pb-20 lg:pb-32">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <TextField
            className="col-span-2"
            label="ابحثي في الدليل"
            type="search"
            placeholder="اسم، مهنة أو خدمة"
            value={search}
            onChange={(e) => set('search', e.target.value)}
          />
          <SelectField label="الفئة" value={plan} onChange={(e) => set('plan', e.target.value)}>
            <option value="">الكل</option>
            {Object.entries(PLAN_NAMES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </SelectField>
          <SelectField label="الولاية" value={wilaya} onChange={(e) => set('wilaya', e.target.value)}>
            <option value="">كل الولايات</option>
            {wilayas.map((w) => <option key={w}>{w}</option>)}
          </SelectField>
        </div>

        {loading ? (
          <LoadingBlock />
        ) : error ? (
          <div className="mt-10"><ErrorBlock message={error} onRetry={reload} /></div>
        ) : (
          <>
            <p className="mb-6 mt-8 text-muted" aria-live="polite">{shown.length ? countLabel(shown.length, nouns.profile) : ''}</p>
            {shown.length ? (
              <div className="cols grid-cols-2 lg:grid-cols-4">
                {shown.map((m) => <MemberEntry key={m.id} member={m} />)}
              </div>
            ) : (
              <EmptyBlock title={filtered ? 'لا توجد نتيجة بهذه الخيارات' : 'لا توجد ملفات منشورة حاليًا'}>
                <p>جرّبي إزالة أحد الخيارات، أو اطلبي من رائدة أن توجّهكِ.</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  {filtered && <Button variant="outline" onClick={() => setParams({}, { replace: true })}>إزالة الخيارات</Button>}
                  <Button to="/consultations">اطلبي توجيه رائدة</Button>
                </div>
              </EmptyBlock>
            )}
          </>
        )}
      </div>
    </>
  )
}
