import { ErrorBlock, LoadingBlock } from '../components/ui/StateBlocks'
import PageSeo from '../components/seo/PageSeo'
import { PageHead } from '../components/register/Page'
import { EventFeature, EventRow } from '../components/register/Entries'
import { Link } from 'react-router-dom'
import { useAsyncData } from '../hooks/useAsyncData'
import { catalogApi } from '../lib/catalog'
import { splitEvents } from '../lib/format'

export default function EventsPage() {
  const { data, loading, error, reload } = useAsyncData(() => catalogApi.events({ limit: 100 }), [])
  const { upcoming, past } = splitEvents(data?.data ?? [])

  return (
    <>
      <PageSeo page="events" crumb="الفعاليات" />
      <PageHead title="لقاءات رائدة">
        <p>ملتقيات وأيام أعمال في الجزائر، تنظّمها رائدة وSOS Group.</p>
      </PageHead>
      <div className="wrap pb-20 lg:pb-32">
        {loading ? (
          <LoadingBlock />
        ) : error ? (
          <ErrorBlock message={error} onRetry={reload} />
        ) : (
          <>
            {upcoming.length ? (
              <section aria-label="اللقاءات القادمة">
                <EventFeature event={upcoming[0].event} />
                {upcoming.length > 1 && (
                  <div className="rows mt-14">{upcoming.slice(1).map(({ event }) => <EventRow key={event.id} event={event} />)}</div>
                )}
              </section>
            ) : (
              <div className="border-y border-line py-8">
                <p className="h3">نحضّر للقاء القادم</p>
                <p className="mt-2 text-muted">يُعلن الموعد هنا وفي صفحة الإعلانات.</p>
                <Link to="/announcements" className="tlink mt-2">اقرئي آخر الإعلانات</Link>
              </div>
            )}
            {past.length > 0 && (
              <section className="mt-16 lg:mt-24">
                <h2 className="h2 mb-6">لقاءات سابقة</h2>
                <div className="rows">{past.map(({ event }) => <EventRow key={event.id} event={event} />)}</div>
              </section>
            )}
          </>
        )}
      </div>
    </>
  )
}
