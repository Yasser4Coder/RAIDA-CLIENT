import { useEffect, useMemo, useState } from 'react'
import { ChevronDown, ChevronLeft, Link2 } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { EmptyBlock, ErrorBlock, LoadingBlock } from '../components/ui/StateBlocks'
import Button from '../components/ui/Button'
import SafeImg from '../components/ui/SafeImg'
import PageSeo from '../components/seo/PageSeo'
import { PageHead } from '../components/register/Page'
import { linkify } from '../components/register/linkify'
import { useAsyncData } from '../hooks/useAsyncData'
import { catalogApi } from '../lib/catalog'
import { announcementDate, formatDate, plainText } from '../lib/format'
import type { Announcement } from '../types/api'

const NEXT = [
  { to: '/opportunities', title: 'الفرص', text: 'منح ومعارض وطلبات مشاركة' },
  { to: '/events', title: 'الفعاليات', text: 'لقاءات وورشات المجتمع' },
  { to: '/programs', title: 'البرامج', text: 'دورات وتكوينات مع التسجيل' },
]

export default function AnnouncementsPage() {
  const { data, loading, error, reload } = useAsyncData(() => catalogApi.announcements(), [])
  const { hash } = useLocation()
  const [category, setCategory] = useState('')

  // The one the team marked as featured leads; otherwise the newest does.
  const { lead, older, categories } = useMemo(() => {
    const sorted = [...(data ?? [])].sort((a, b) => +(announcementDate(b) ?? 0) - +(announcementDate(a) ?? 0))
    const lead = sorted.find((a) => a.featured) ?? sorted[0]
    const older = sorted.filter((a) => a !== lead)
    return { lead, older, categories: [...new Set(older.map((a) => a.category).filter(Boolean))] }
  }, [data])

  const target = decodeURIComponent(hash.slice(1))
  const filterable = older.length > 4 && categories.length > 1
  const shown = category ? older.filter((a) => a.category === category) : older

  return (
    <>
      <PageSeo page="announcements" crumb="الإعلانات" />
      <PageHead title="إعلانات رائدة">
        <p>كل ما تعلنه رائدة وSOS Group رسميًا، في مكان واحد.</p>
      </PageHead>

      <div className="wrap pb-16 lg:pb-24">
        {loading && <LoadingBlock />}
        {error && <ErrorBlock message={error} onRetry={reload} />}
        {!loading && !error && !lead && <EmptyBlock title="لا توجد إعلانات منشورة حاليًا" />}
        {lead && <Lead item={lead} />}

        {older.length > 0 && (
          <section className="mt-16 lg:mt-24">
            <h2 className="h2">إعلانات أخرى</h2>
            {filterable && (
              <div role="group" aria-label="نوع الإعلان" className="mt-5 flex flex-wrap gap-2">
                {['', ...categories].map((c) => (
                  <button key={c} type="button" className="chip" aria-pressed={category === c} onClick={() => setCategory(c)}>{c || 'الكل'}</button>
                ))}
              </div>
            )}
            <div className="rows mt-6">
              {shown.map((item) => <Row key={item.id} item={item} open={item.id === target} />)}
            </div>
          </section>
        )}
      </div>

      <section className="bg-sand">
        <div className="wrap sec-s">
          <h2 className="h3">تابعي أيضًا</h2>
          <ul className="an-next">
            {NEXT.map((n) => (
              <li key={n.to}>
                <Link to={n.to}><span><strong>{n.title}</strong><small>{n.text}</small></span><ChevronLeft aria-hidden /></Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}

function Meta({ item }: { item: Announcement }) {
  const date = announcementDate(item)
  return (
    <p className="an-meta">
      {item.category && <strong>{plainText(item.category)}</strong>}
      <span>{[date && formatDate(date), item.source].filter(Boolean).join('، ')}</span>
    </p>
  )
}

function Lead({ item }: { item: Announcement }) {
  const title = plainText(item.title)
  const [first, ...rest] = plainText(item.body).split(/\n\s*\n/)
  return (
    <article id={item.id} className="an-lead">
      <SafeImg src={item.image} alt={`صورة الإعلان: ${title}`} />
      <div>
        <Meta item={item} />
        <h2>{title}</h2>
        <p className="an-first">{linkify(first)}</p>
        {rest.length > 0 && <p className="story">{linkify(rest.join('\n\n'))}</p>}
        <CopyLink id={item.id} />
      </div>
    </article>
  )
}

function Row({ item, open: initial }: { item: Announcement; open: boolean }) {
  const [open, setOpen] = useState(initial)
  useEffect(() => { if (initial) setOpen(true) }, [initial])
  const title = plainText(item.title)
  return (
    <details id={item.id} className="an-row" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>
        <span>
          <Meta item={item} />
          <h3>{title}</h3>
          {!open && item.excerpt && <span className="an-excerpt">{plainText(item.excerpt)}</span>}
        </span>
        <ChevronDown aria-hidden />
      </summary>
      <div className="an-body">
        <SafeImg src={item.image} alt={`صورة الإعلان: ${title}`} loading="lazy" />
        <div>
          <p className="story">{linkify(plainText(item.body))}</p>
          <CopyLink id={item.id} />
        </div>
      </div>
    </details>
  )
}

function CopyLink({ id }: { id: string }) {
  const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/announcements#${id}`)
      setState('done')
    } catch {
      setState('failed')
    }
    window.setTimeout(() => setState('idle'), 3000)
  }
  return (
    <Button variant="outline" size="sm" className="mt-7" onClick={() => void copy()}>
      <Link2 aria-hidden className="h-5 w-5" />
      <span aria-live="polite">{state === 'done' ? 'نُسخ الرابط' : state === 'failed' ? 'تعذّر النسخ' : 'انسخي رابط الإعلان'}</span>
    </Button>
  )
}
