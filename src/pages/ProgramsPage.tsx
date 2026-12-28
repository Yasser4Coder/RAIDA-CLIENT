import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ErrorBlock, LoadingBlock } from '../components/ui/StateBlocks'
import PageSeo from '../components/seo/PageSeo'
import { PageHead, SectionHead, Split } from '../components/register/Page'
import { CourseEntry } from '../components/register/Entries'
import { annualPrograms as fallbackAnnual } from '../data/platformContent'
import { useAsyncData } from '../hooks/useAsyncData'
import { catalogApi } from '../lib/catalog'
import { courseDate, courseStatus, modeLabel } from '../lib/format'
import type { CmsProgram } from '../types/api'

/** A program is ready to offer only with a real trainer; the seed text is a placeholder. */
const namedTrainer = (p: CmsProgram) => (p.trainer && p.trainer.trim() !== 'خبيرة رائدة' ? p.trainer : null)

export default function ProgramsPage() {
  const { data: programs } = useAsyncData(() => catalogApi.programs(), [])
  const { data: courses, loading, error, reload } = useAsyncData(() => catalogApi.courses(), [])

  const { open, past } = useMemo(() => {
    const all = courses ?? []
    return {
      open: all
        .filter((c) => courseStatus(c) !== 'ended')
        .sort((a, b) => +(courseDate(a) ?? Infinity) - +(courseDate(b) ?? Infinity)),
      past: all
        .filter((c) => courseStatus(c) === 'ended')
        .sort((a, b) => +(courseDate(b) ?? 0) - +(courseDate(a) ?? 0)),
    }
  }, [courses])

  const annual = (programs ?? []).filter((p) => p.kind === 'annual')
  const annualList = annual.length ? annual : fallbackAnnual
  const specialized = (programs ?? []).filter((p) => p.kind === 'specialized')

  return (
    <>
      <PageSeo page="programs" crumb="البرامج" />
      <PageHead title="تعلّمي ما يحتاجه مشروعكِ الآن">
        <p>دورات حضورية وعن بُعد مفتوحة للتسجيل، وأربع دورات مجانية كل سنة لصاحبات العضوية.</p>
      </PageHead>

      <section className="wrap pb-14 lg:pb-24">
        <h2 className="h2 mb-8">مفتوحة للتسجيل</h2>
        {loading ? (
          <LoadingBlock />
        ) : error ? (
          <ErrorBlock message={error} onRetry={reload} />
        ) : open.length ? (
          <div className="cols sm:grid-cols-2 lg:grid-cols-3">{open.map((c) => <CourseEntry key={c.id} course={c} />)}</div>
        ) : (
          <div className="border-y border-line py-8">
            <p className="h3">لا توجد دورة مفتوحة للتسجيل حاليًا</p>
            <p className="mt-2 text-muted">تُنشر الدورة القادمة هنا وفي صفحة الإعلانات.</p>
            <Link to="/announcements" className="tlink mt-2">اقرئي آخر الإعلانات</Link>
          </div>
        )}
      </section>

      <section className="bg-sand">
        <div className="wrap sec-m">
          <Split
            aside={
              <>
                <h2 className="h2">دورات العضوات السنوية</h2>
                <p className="mt-4 text-muted">أربع دورات عن بُعد، مجانية ضمن كل عضوية سنوية.</p>
                <Link to="/membership" className="tlink mt-4">تعرّفي على العضوية</Link>
              </>
            }
          >
            <ol className="rows">
              {annualList.map((p, i) => (
                <li key={p.id} className="grid grid-cols-[2.5rem_1fr] gap-x-4 py-5">
                  <span className="h3 text-gold-ink" aria-hidden>{i + 1}</span>
                  <div>
                    <h3 className="h3">{p.title}</h3>
                    <p className="mt-1 text-muted">{p.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Split>
        </div>
      </section>

      {specialized.length > 0 && (
        <section className="wrap sec-m">
          <SectionHead title="برامج متخصصة">
            <p>برامج في مجالات محددة. يُفتح التسجيل حين يُعلن اسم المدربة والموعد.</p>
          </SectionHead>
          <ul className="rows">
            {specialized.map((p) => {
              const trainer = namedTrainer(p)
              return (
                <li key={p.id} className="grid gap-x-8 gap-y-1 py-5 lg:grid-cols-12 lg:items-baseline">
                  <p className="text-muted lg:col-span-2">{trainer && p.month ? p.month : 'قيد الإعداد'}</p>
                  <h3 className="h3 lg:col-span-5">{p.title}</h3>
                  <p className="text-muted lg:col-span-5">
                    {[trainer, p.duration, modeLabel(p.mode), p.level].filter(Boolean).join('، ')}
                  </p>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {past.length > 0 && (
        <section className="wrap pb-20 lg:pb-32">
          <h2 className="h2 mb-8 border-t border-line pt-10">دورات سابقة</h2>
          <div className="cols grid-cols-2 lg:grid-cols-4">{past.map((c) => <CourseEntry key={c.id} course={c} />)}</div>
        </section>
      )}
    </>
  )
}
