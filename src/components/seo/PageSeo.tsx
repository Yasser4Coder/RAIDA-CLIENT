import SeoHead from './SeoHead'
import { breadcrumbJsonLd, routeSeo } from '../../lib/seo'

/** Head tags for a fixed public page. */
export default function PageSeo({ page, crumb }: { page: keyof typeof routeSeo; crumb: string }) {
  const seo = routeSeo[page] as { title: string; description: string; path: string; keywords?: readonly string[] }
  return (
    <SeoHead
      title={seo.title}
      description={seo.description}
      path={seo.path}
      image="/media/share.jpg"
      keywords={seo.keywords ? [...seo.keywords] : undefined}
      jsonLd={breadcrumbJsonLd([{ name: 'الرئيسية', path: '/' }, { name: crumb, path: seo.path }])}
    />
  )
}
