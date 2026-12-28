import Button from '../components/ui/Button'
import { ErrorBlock, LoadingBlock } from '../components/ui/StateBlocks'
import PageSeo from '../components/seo/PageSeo'
import { BrandEntry, Portrait } from '../components/register/Entries'
import { PageHead } from '../components/register/Page'
import { useAsyncData } from '../hooks/useAsyncData'
import { catalogApi } from '../lib/catalog'
import { firstSentence, plainText } from '../lib/format'

export default function MemberOfMonthPage() {
  const { data, loading, error, reload } = useAsyncData(() => catalogApi.successStories(), [])
  const { data: brands } = useAsyncData(() => catalogApi.brands({ limit: 8 }), [])
  const stories = data ?? []
  const featured = stories.find((s) => s.featured) ?? stories[0]
  const others = stories.filter((s) => s.id !== featured?.id)

  return (
    <>
      <PageSeo page="memberOfMonth" crumb="رائدة الشهر" />
      {featured ? (
        <article className="bg-rose">
          <div className="wrap page-top grid gap-10 pb-20 lg:grid-cols-12 lg:gap-x-8 lg:pb-32">
            <div className="max-w-md lg:col-span-5 lg:max-w-none"><Portrait src={featured.image} name={featured.author} eager /></div>
            <div className="lg:col-span-7 lg:ps-8">
              <p className="font-semibold">رائدة الشهر</p>
              <h1 className="h1 mt-1"><bdi>{featured.author}</bdi></h1>
              <p className="h3 mt-3">{featured.title}</p>
              <p className="story lead mt-8">{plainText(featured.excerpt)}</p>
              {featured.category && <p className="mt-6">{featured.category}</p>}
              <Button to="/members" size="lg" className="mt-10">دليل الأعضاء</Button>
            </div>
          </div>
        </article>
      ) : (
        <>
          <PageHead title="رائدة الشهر" actions={<Button to="/members" size="lg">تعرّفي على رائدات المجتمع</Button>}>
            {!loading && !error && <p>نختار رائدة الشهر قريبًا. وحتى ذلك الحين، هذه علامات تروي صاحباتها قصصها.</p>}
          </PageHead>
          <div className="wrap pb-20 lg:pb-32">
            {loading ? (
              <LoadingBlock />
            ) : error ? (
              <ErrorBlock message={error} onRetry={reload} />
            ) : (
              <div className="cols grid-cols-2 lg:grid-cols-4">
                {(brands?.data ?? []).filter((b) => b.story).slice(0, 4).map((b) => <BrandEntry key={b.id} brand={b} />)}
              </div>
            )}
          </div>
        </>
      )}
      {others.length > 0 && (
        <section className="wrap sec-m">
          <h2 className="h2 mb-8">قصص سابقة</h2>
          <div className="rows">
            {others.map((s) => (
              <article key={s.id} className="grid grid-cols-[96px_1fr] gap-x-6 py-6">
                <Portrait src={s.image} name={s.author} ratio="ratio-11" />
                <div>
                  <h3 className="h3"><bdi>{s.author}</bdi></h3>
                  <p className="text-muted">{s.title}</p>
                  <p className="mt-2">{firstSentence(s.excerpt, 240)}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
