import { Link, useParams } from 'react-router-dom'
import { ErrorBlock, LoadingBlock } from '../components/ui/StateBlocks'
import { RegisterRule } from '../components/ui/Reveal'
import SafeImg from '../components/ui/SafeImg'
import SeoHead from '../components/seo/SeoHead'
import { Portrait, realFounder } from '../components/register/Entries'
import Story from '../components/register/Story'
import { useAsyncData } from '../hooks/useAsyncData'
import { catalogApi } from '../lib/catalog'
import { asArray } from '../lib/normalize'
import { safeHref } from '../lib/safe'
import { firstSentence, placeOf, plainText } from '../lib/format'
import { absoluteImage, absoluteUrl, breadcrumbJsonLd } from '../lib/seo'

export default function BrandPage() {
  const { id } = useParams()
  const { data: brand, loading, error, reload } = useAsyncData(() => catalogApi.brand(id!), [id])

  if (loading || error || !brand) {
    return (
      <div className="wrap page-top min-h-[70vh]">
        <SeoHead title={loading ? 'جارٍ التحميل' : 'العلامة غير موجودة'} path={`/brands/${id || ''}`} noindex />
        {loading ? <LoadingBlock /> : <ErrorBlock message={error || 'هذه العلامة غير موجودة'} onRetry={reload} />}
      </div>
    )
  }

  const founder = realFounder(brand)
  const products = asArray<string>(brand.products)
  const services = asArray<string>(brand.services)
  const news = asArray<string>(brand.news)
  const intro = plainText(brand.description)
  const story = plainText(brand.story)
  const links = [
    ['الموقع الرسمي', safeHref(founder?.website)],
    ['Instagram', safeHref(founder?.social?.instagram)],
    ['Facebook', safeHref(founder?.social?.facebook)],
    ['LinkedIn', safeHref(founder?.social?.linkedin)],
  ].filter((l): l is [string, string] => Boolean(l[1]))
  const description = firstSentence(intro, 160) || `علامة ${brand.name} في مجتمع رائدة.`

  return (
    <article>
      <SeoHead
        title={`${brand.name} | ${brand.category}`}
        description={description}
        path={`/brands/${brand.id}`}
        image={brand.cover || brand.logo}
        keywords={[brand.name, brand.category, 'علامة تجارية', 'RAIDA'].filter(Boolean)}
        jsonLd={[
          breadcrumbJsonLd([
            { name: 'الرئيسية', path: '/' },
            { name: 'العلامات', path: '/brands' },
            { name: brand.name, path: `/brands/${brand.id}` },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: brand.name,
            description,
            image: absoluteImage(brand.cover),
            logo: absoluteImage(brand.logo),
            url: absoluteUrl(`/brands/${brand.id}`),
          },
        ]}
      />
      <div className="wrap page-top pb-14 lg:pb-24">
        <Link to="/brands" className="tlink mb-6 text-muted">العلامات</Link>
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-x-8">
          <div className="lg:order-2 lg:col-span-7">
            <div className="photo">
              <SafeImg src={brand.cover || brand.logo} alt={`من منتجات ${brand.name}`} className="max-h-[80vh] w-full" style={{ objectFit: 'contain', height: 'auto' }} />
            </div>
            <RegisterRule className="mt-4" />
          </div>
          <div className="lg:col-span-5 lg:pe-10">
            {brand.cover && (
              <SafeImg src={brand.logo} alt={`شعار ${brand.name}`} className="mb-6 h-20 w-20 rounded-[4px] border border-line object-cover" />
            )}
            <h1 className="h1"><bdi>{brand.name}</bdi></h1>
            <p className="mt-1 text-muted">{plainText(brand.category)}</p>
            {intro && <p className="lead mt-4">{firstSentence(intro, 180)}</p>}
            {links.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-x-6">
                {links.map(([label, href]) => (
                  <a key={label} href={href} target="_blank" rel="noreferrer" className="tlink">{label}</a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {(story || intro.length > 180) && (
        <section className="bg-rose">
          <div className="wrap sec-m grid gap-8 lg:grid-cols-12 lg:gap-x-8">
            {founder ? (
              <Link to={`/members/${founder.id}`} className="entry block max-w-60 lg:col-span-4">
                <Portrait src={founder.image} name={founder.name} />
                <p className="mt-3 font-semibold"><bdi>{founder.name}</bdi></p>
                <p>{['مؤسِّسة العلامة', placeOf(founder)].filter(Boolean).join('، ')}</p>
              </Link>
            ) : (
              <span className="hidden lg:col-span-4 lg:block" />
            )}
            <div className="lg:col-span-8">
              <h2 className="h2 mb-5">قصة العلامة</h2>
              <Story text={story || intro} />
            </div>
          </div>
        </section>
      )}

      {[
        ['المنتجات', products],
        ['الخدمات', services],
        ['الجديد', news],
      ].map(([title, items]) =>
        (items as string[]).length ? (
          <section key={title as string} className="wrap sec-s grid gap-4 lg:grid-cols-12 lg:gap-x-8">
            <h2 className="h2 lg:col-span-5">{title}</h2>
            <ul className="rows lg:col-span-7">{(items as string[]).map((p) => <li key={p} className="py-3">{p}</li>)}</ul>
          </section>
        ) : null,
      )}
      <div className="wrap py-10"><Link to="/brands" className="tlink">كل العلامات</Link></div>
    </article>
  )
}
