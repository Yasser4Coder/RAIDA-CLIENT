import { useState } from 'react'
import { Plus } from 'lucide-react'
import Button from '../ui/Button'
import { Panel, Portrait } from '../dashboard/parts'
import { useAsyncData } from '../../hooks/useAsyncData'
import { adminApi, catalogApi } from '../../lib/catalog'
import { eventDate, formatNumber, formatPrice, isPast } from '../../lib/format'
import { safeHref } from '../../lib/safe'
import { useAdmin } from './context'
import { Actions, Load, Nothing, Pager, Table } from './ui'

export function Brands() {
  const { edit, remove } = useAdmin()
  const [page, setPage] = useState(1)
  const state = useAsyncData(() => adminApi.brands({ page, limit: 20 }), [page])
  const { data: members } = useAsyncData(() => catalogApi.members({ limit: 100 }), [])
  const options = (members?.data ?? []).map((m) => ({ value: m.id, label: m.name }))
  return (
    <Panel title="العلامات التجارية" note={state.data?.meta ? `العدد: ${formatNumber(state.data.meta.total)}` : undefined} flush action={<Button size="sm" disabled={!members} onClick={() => edit({ kind: 'brand', members: options }, state.reload)}><Plus aria-hidden /> أضيفي علامة</Button>}>
      <Load state={state}>
        {({ data, meta }) => (
          <>
            <Table
              caption="العلامات" items={data} empty={<Nothing title="لا علامات بعد" />}
              columns={[
                { label: 'العلامة', cell: (b) => <span className="a-who"><Portrait src={b.logo} name={b.name} /><strong><bdi>{b.name}</bdi></strong></span> },
                { label: 'التصنيف', cell: (b) => b.category },
                { label: 'الوصف', cell: (b) => <span className="line-clamp-2">{b.description}</span>, className: 'a-text' },
                { label: 'الظهور', cell: (b) => b.isActive !== false ? 'ظاهرة' : <em>موقوفة</em> },
              ]}
              actions={(b) => <Actions name={b.name} href={b.isActive !== false ? `/brands/${b.id}` : undefined} onEdit={() => edit({ kind: 'brand', item: b, members: options }, state.reload)} onDelete={() => void remove(b.name, () => adminApi.deleteBrand(b.id), state.reload)} />}
            />
            <Pager meta={meta} page={page} onPage={setPage} />
          </>
        )}
      </Load>
    </Panel>
  )
}

export function Events() {
  const { finance, edit, remove } = useAdmin()
  const [page, setPage] = useState(1)
  const state = useAsyncData(() => adminApi.events({ page, limit: 20 }), [page])
  return (
    <Panel title="الفعاليات" note={state.data?.meta ? `العدد: ${formatNumber(state.data.meta.total)}` : undefined} flush action={<Button size="sm" onClick={() => edit({ kind: 'event' }, state.reload)}><Plus aria-hidden /> أنشئي فعالية</Button>}>
      <Load state={state}>
        {({ data, meta }) => (
          <>
            <Table
              caption="الفعاليات" items={data} empty={<Nothing title="لا فعاليات بعد" />}
              columns={[
                { label: 'الفعالية', cell: (e) => <span className="a-who a-post"><Portrait src={e.image} name={e.title} /><span><strong>{e.title}</strong><small>{e.category}</small></span></span> },
                { label: 'التاريخ', cell: (e) => <span className="a-stack"><span>{e.date}</span>{isPast(eventDate(e)) && <small>انتهت</small>}</span> },
                { label: 'المكان', cell: (e) => e.location },
                ...(finance ? [{ label: 'السعر', cell: (e: (typeof data)[number]) => formatPrice(e.price) || <span className="text-muted">غير محدّد</span> }] : []),
                { label: 'التسجيل', cell: (e) => safeHref(e.registrationUrl) ? <a className="a-url" href={safeHref(e.registrationUrl)} target="_blank" rel="noreferrer">منصة خارجية</a> : 'داخل رائدة' },
                { label: 'النشر', cell: (e) => e.isPublished !== false ? 'منشورة' : <em>مسودة</em> },
              ]}
              actions={(e) => <Actions name={e.title} href={e.isPublished !== false ? `/events/${e.id}` : undefined} onEdit={() => edit({ kind: 'event', item: e }, state.reload)} onDelete={() => void remove(e.title, () => adminApi.deleteEvent(e.id), state.reload)} />}
            />
            <Pager meta={meta} page={page} onPage={setPage} />
          </>
        )}
      </Load>
    </Panel>
  )
}
