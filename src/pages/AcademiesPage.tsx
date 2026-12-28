import { Link } from 'react-router-dom'
import { EmptyBlock, ErrorBlock, LoadingBlock } from '../components/ui/StateBlocks'
import PageSeo from '../components/seo/PageSeo'
import { PageHead } from '../components/register/Page'
import { AcademyEntry } from '../components/register/Entries'
import { useAsyncData } from '../hooks/useAsyncData'
import { loadMembers } from '../lib/format'

export default function AcademiesPage() {
  const { data, loading, error, reload } = useAsyncData(() => loadMembers('ACADEMY'), [])
  const academies = data ?? []
  return (
    <>
      <PageSeo page="academies" crumb="الأكاديميات" />
      <PageHead title="مراكز تدريب داخل المجتمع">
        <p>تعرّفي على المؤسسة وبرامجها ومكانها، ثم تواصلي معها عبر ملفها.</p>
      </PageHead>
      <div className="wrap pb-20 lg:pb-32">
        {loading ? (
          <LoadingBlock />
        ) : error ? (
          <ErrorBlock message={error} onRetry={reload} />
        ) : academies.length ? (
          <div className="cols sm:grid-cols-2">{academies.map((a) => <AcademyEntry key={a.id} academy={a} />)}</div>
        ) : (
          <EmptyBlock title="لا توجد أكاديميات منشورة حاليًا" />
        )}
        <p className="mt-16 flex flex-wrap items-baseline gap-x-4 border-t border-line pt-6">
          هل تديرون أكاديمية أو مركز تدريب؟
          <Link to="/membership/academies" className="tlink">اطّلعوا على عضوية الأكاديميات</Link>
        </p>
      </div>
    </>
  )
}
