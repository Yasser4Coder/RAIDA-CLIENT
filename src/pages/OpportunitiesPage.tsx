import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/ui/Button'
import { ErrorBlock, LoadingBlock } from '../components/ui/StateBlocks'
import PageSeo from '../components/seo/PageSeo'
import { PageHead, SectionHead } from '../components/register/Page'
import { OpportunityRow } from '../components/register/Entries'
import { opportunities as standing } from '../data/platformContent'
import { useAsyncData } from '../hooks/useAsyncData'
import { catalogApi } from '../lib/catalog'
import { formatDate, isPast, parseDate } from '../lib/format'
import type { CmsOpportunity } from '../types/api'

const INTEREST_KEY = 'raida-opportunity-interest'

function readInterests(): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(INTEREST_KEY) || '[]')
    return Array.isArray(parsed) ? parsed.map(String) : []
  } catch {
    return []
  }
}

/** Standing paths lead to the page where the member can act today. */
const PATHS: Record<string, [string, string]> = {
  معرض: ['/events', 'لقاءات رائدة'],
  تدريب: ['/programs', 'البرامج'],
  شراكة: ['/partnerships', 'الشراكات'],
  تمويل: ['/consultations', 'اطلبي توجيه رائدة'],
  تجاري: ['/sos-store', 'كيف تقدّمين؟'],
  مسابقة: ['/project-check', 'اختبري جاهزية مشروعكِ'],
  مرافقة: ['/consultations', 'اطلبي استشارة'],
}

export default function OpportunitiesPage() {
  const { data, loading, error, reload } = useAsyncData(() => catalogApi.opportunities(), [])
  const [interests, setInterests] = useState(readInterests)
  const [type, setType] = useState('')

  const { open, paths, types } = useMemo(() => {
    const all: CmsOpportunity[] = data?.length ? data : standing
    const dated = all.map((item) => ({ item, date: parseDate(item.deadline) }))
    const open = dated
      .filter(({ item, date }) => (item.deadline || /^https?:/.test(item.applyUrl || '')) && !isPast(date))
      .sort((a, b) => +(a.date ?? Infinity) - +(b.date ?? Infinity))
    return {
      open,
      paths: dated.filter(({ item }) => !item.deadline && !/^https?:/.test(item.applyUrl || '')).map((x) => x.item),
      types: [...new Set(open.map((o) => o.item.type))],
    }
  }, [data])

  const toggle = (id: string) => {
    const next = interests.includes(id) ? interests.filter((x) => x !== id) : [...interests, id]
    localStorage.setItem(INTEREST_KEY, JSON.stringify(next))
    setInterests(next)
  }
  const save = (id: string) => (
    <button type="button" className="tlink text-muted" aria-pressed={interests.includes(id)} onClick={() => toggle(id)}>
      {interests.includes(id) ? 'محفوظة، أزيليها' : 'احفظيها'}
    </button>
  )
  const shown = open.filter((o) => !type || o.item.type === type)

  return (
    <>
      <PageSeo page="opportunities" crumb="الفرص" />
      <PageHead title="فرص مفتوحة الآن">
        <p>دعوات لها أجل وطريقة تقديم واضحة، مرتّبة حسب أقرب موعد.</p>
      </PageHead>
      <section className="wrap pb-14 lg:pb-24">
        {types.length > 1 && (
          <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="نوع الفرصة">
            {['', ...types].map((t) => (
              <button key={t} type="button" className="chip" aria-pressed={type === t} onClick={() => setType(t)}>{t || 'الكل'}</button>
            ))}
          </div>
        )}
        {loading ? (
          <LoadingBlock />
        ) : error ? (
          <ErrorBlock message={error} onRetry={reload} />
        ) : shown.length ? (
          <div className="rows">
            {shown.map(({ item, date }) => (
              <OpportunityRow
                key={item.id}
                item={item}
                action={
                  <>
                    {item.deadline && <span className="font-medium">آخر أجل: {date ? formatDate(date, false) : item.deadline}</span>}
                    {save(item.id)}
                    {item.applyUrl ? (
                      item.applyUrl.startsWith('/')
                        ? <Button to={item.applyUrl}>التفاصيل والتقديم</Button>
                        : <Button href={item.applyUrl}>التفاصيل والتقديم</Button>
                    ) : (
                      <Button to="/consultations">استفسري عن التقديم</Button>
                    )}
                  </>
                }
              />
            ))}
          </div>
        ) : (
          <div className="border-y border-line py-8">
            <p className="h3">لا توجد فرص مفتوحة حاليًا</p>
            <p className="mt-2 text-muted">تُنشر الفرصة القادمة هنا مع أجلها وطريقة التقديم. وفي الأثناء، هذه مسارات متاحة طوال السنة.</p>
          </div>
        )}
      </section>

      {!loading && paths.length > 0 && (
        <section className="bg-sand">
          <div className="wrap sec-m">
            <SectionHead title="مسارات دائمة للعضوات" className="mb-4!" />
            <div className="rows">
              {paths.map((item) => {
                const [to, label] = item.applyUrl?.startsWith('/')
                  ? [item.applyUrl, 'التفاصيل والتقديم']
                  : PATHS[item.type] ?? ['/membership', 'العضوية']
                return (
                  <OpportunityRow
                    key={item.id}
                    item={item}
                    action={<>{save(item.id)}<Link to={to} className="tlink">{label}</Link></>}
                  />
                )
              })}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
