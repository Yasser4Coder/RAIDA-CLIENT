import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { EmptyBlock, ErrorBlock, LoadingBlock } from '../components/ui/StateBlocks'
import PageSeo from '../components/seo/PageSeo'
import { PageHead } from '../components/register/Page'
import { BrandEntry } from '../components/register/Entries'
import { useAsyncData } from '../hooks/useAsyncData'
import { catalogApi } from '../lib/catalog'
import type { Brand } from '../types/api'

/** Free-text categories are grouped under the five fixed ones. */
const GROUPS: [string, RegExp][] = [
  ['ملابس', /ملابس|أزياء|ازياء|موضة|حجاب|fashion|cloth|wear|dress/i],
  ['جمال وعناية', /جمال|عناية|تجميل|عطور|beauty|cosmet/i],
  ['بيت', /بيت|ديكور|منزل|أثاث|home|decor/i],
  ['أغذية', /غذا|أغذية|طعام|حلويات|مطبخ|food/i],
]
const groupOf = (b: Brand) => GROUPS.find(([, re]) => re.test(b.category))?.[0] ?? 'خدمات ومنتجات أخرى'

async function loadBrands() {
  const first = await catalogApi.brands({ limit: 100 })
  const pages = Math.min(first.meta?.totalPages ?? 1, 20)
  const rest = await Promise.all(Array.from({ length: pages - 1 }, (_, i) => catalogApi.brands({ limit: 100, page: i + 2 })))
  return [...first.data, ...rest.flatMap((r) => r.data)]
}

export default function BrandsPage() {
  const [group, setGroup] = useState('')
  const { data, loading, error, reload } = useAsyncData(loadBrands, [])
  const brands = useMemo(() => data ?? [], [data])
  const groups = useMemo(() => [...new Set(brands.map(groupOf))], [brands])
  const shown = group ? brands.filter((b) => groupOf(b) === group) : brands

  return (
    <>
      <PageSeo page="brands" crumb="العلامات" />
      <PageHead title="علامات أسّستها عضوات رائدة">
        <p>علامات من المجتمع ومن يقف وراءها. افتحي صفحة العلامة لتقرئي قصتها وتصلي إلى قنواتها.</p>
      </PageHead>
      <div className="wrap pb-20 lg:pb-32">
        {groups.length > 1 && (
          <div className="mb-10 flex flex-wrap gap-2" role="group" aria-label="الفئة">
            {['', ...groups].map((g) => (
              <button key={g} type="button" className="chip" aria-pressed={group === g} onClick={() => setGroup(g)}>
                {g || 'الكل'}
              </button>
            ))}
          </div>
        )}
        {loading ? (
          <LoadingBlock />
        ) : error ? (
          <ErrorBlock message={error} onRetry={reload} />
        ) : shown.length ? (
          <div className="cols sm:grid-cols-2 lg:grid-cols-3">{shown.map((b) => <BrandEntry key={b.id} brand={b} />)}</div>
        ) : (
          <EmptyBlock title="لا توجد علامات منشورة حاليًا" />
        )}
        <p className="mt-16 flex flex-wrap items-baseline gap-x-4 border-t border-line pt-6">
          لديكِ علامة وتريدين صفحة لها؟
          <Link to="/membership/business" className="tlink">اطّلعي على عضوية الأعمال</Link>
        </p>
      </div>
    </>
  )
}
