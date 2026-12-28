import { useState } from 'react'
import { ArrowRight, Mail, Phone, Trash2 } from 'lucide-react'
import Button from '../ui/Button'
import { AreaField } from '../register/Form'
import { consultationTime } from '../dashboard/SentConsultations'
import { useAsyncData } from '../../hooks/useAsyncData'
import { adminApi } from '../../lib/catalog'
import { formatDate, formatNumber } from '../../lib/format'
import type { Consultation } from '../../types/api'
import { useAdmin } from './context'
import { Load, Nothing, Pager } from './ui'

type Status = Consultation['status']
export const STATUS: Record<Status, string> = { new: 'جديدة', read: 'قيد المتابعة', done: 'مكتملة', archived: 'مؤرشفة' }
const target = (c: Consultation) => (c.targetType === 'raida' ? 'إدارة رائدة' : c.consultantName || c.memberName || 'خبيرة')

export default function Consultations() {
  const { overview, run, remove } = useAdmin()
  const [query, setQuery] = useState({ status: '', targetType: '', page: 1 })
  const [openId, setOpenId] = useState<string | null>(null)
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const state = useAsyncData(
    () => adminApi.consultations({ page: query.page, limit: 20, status: query.status || undefined, targetType: query.targetType || undefined }),
    [query],
  )
  const show = (next: Partial<typeof query>) => { setOpenId(null); setQuery((q) => ({ ...q, page: 1, ...next })) }

  const act = async (action: () => Promise<unknown>, done: string) => {
    setBusy(true)
    const ok = await run(action, done)
    setBusy(false)
    if (ok) state.reload()
    return ok
  }

  return (
    <Load state={state}>
      {({ data, meta }) => {
        const open = data.find((c) => c.id === openId) ?? data[0]
        const reply = open ? drafts[open.id] ?? '' : ''
        return (
          <div className="d-inbox d-panel" data-open={openId && open ? true : undefined}>
            <div className="d-inbox-list">
              <div className="d-filters" role="group" aria-label="الحالة">
                {[['', 'الكل'], ...Object.entries(STATUS)].map(([id, label]) => (
                  <button key={id} type="button" aria-pressed={query.status === id} onClick={() => show({ status: id })}>
                    {label}{id === 'new' && overview?.kpis.consultationsNew ? <span> {formatNumber(overview.kpis.consultationsNew)}</span> : null}
                  </button>
                ))}
              </div>
              <div className="a-tools">
                <select className="f-input" aria-label="الجهة" value={query.targetType} onChange={(e) => show({ targetType: e.target.value })}>
                  <option value="">إلى الجميع</option>
                  <option value="raida">إلى إدارة رائدة</option>
                  <option value="member">إلى خبيرة أو أكاديمية</option>
                </select>
              </div>
              {data.length ? (
                <ul className="d-list">
                  {data.map((c) => (
                    <li key={c.id} data-new={c.status === 'new' || undefined} data-on={c.id === open?.id || undefined}>
                      <button type="button" aria-current={c.id === open?.id || undefined} onClick={() => setOpenId(c.id)}>
                        <span><strong>{c.subject}</strong><small><bdi>{c.guestName}</bdi>، إلى <bdi>{target(c)}</bdi></small></span>
                        <em data-s={c.status}>{STATUS[c.status]}</em>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : <Nothing title={query.status || query.targetType ? 'لا طلبات بهذه التصفية' : 'لا استشارات بعد'} />}
              <Pager meta={meta} page={query.page} onPage={(page) => show({ page })} />
            </div>

            {open && (
              <article className="d-inbox-open" key={open.id}>
                <button type="button" className="d-link d-back" onClick={() => setOpenId(null)}><ArrowRight aria-hidden /> كل الطلبات</button>
                <div className="d-thread-h"><h2>{open.subject}</h2><em data-s={open.status}>{STATUS[open.status]}</em></div>
                <p className="d-meta">من <bdi>{open.guestName}</bdi> إلى <bdi>{target(open)}</bdi>{open.createdAt && `، ${formatDate(new Date(open.createdAt))}`}</p>
                <div className="d-btns my-4">
                  <a className="d-tool" href={`mailto:${open.guestEmail}`}><Mail aria-hidden /> <bdi dir="ltr">{open.guestEmail}</bdi></a>
                  {open.guestPhone && <a className="d-tool" href={`tel:${open.guestPhone}`}><Phone aria-hidden /> <bdi dir="ltr">{open.guestPhone}</bdi></a>}
                </div>
                <dl className="d-facts">
                  {[
                    ['المجال', open.field], ['نوع الاستشارة', open.consultationType],
                    ['الجلسة', open.mode === 'online' ? 'عن بُعد' : open.mode === 'in_person' ? 'حضوري' : null], ['الولاية', open.wilaya],
                    ['الوقت المفضّل', open.preferredAt && consultationTime(open.preferredAt)],
                  ].map(([k, v]) => v && <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
                </dl>
                <p className="d-msg">{open.message}</p>
                {open.adminReply && <div className="d-reply"><strong>رد رائدة</strong><p>{open.adminReply}</p></div>}

                <form
                  className="a-reply"
                  onSubmit={(e) => {
                    e.preventDefault()
                    void act(() => adminApi.replyConsultation(open.id, reply.trim()), 'أُرسل الرد').then((ok) => ok && setDrafts((d) => ({ ...d, [open.id]: '' })))
                  }}
                >
                  <AreaField label={open.adminReply ? 'رد جديد يحلّ محل السابق' : 'ردّ رائدة'} rows={4} maxLength={5000} value={reply} onChange={(e) => setDrafts((d) => ({ ...d, [open.id]: e.target.value }))} />
                  <Button type="submit" disabled={busy || reply.trim().length < 2}>أرسلي الرد</Button>
                </form>

                <div className="d-act">
                  <label>
                    <span>الحالة</span>
                    <select className="f-input" value={open.status} disabled={busy} onChange={(e) => { setOpenId(openId && open.id); void act(() => adminApi.updateConsultationStatus(open.id, e.target.value), 'تغيّرت الحالة') }}>
                      {Object.entries(STATUS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                    </select>
                  </label>
                  <Button variant="outline" className="a-danger" disabled={busy} onClick={() => void remove(open.subject, () => adminApi.deleteConsultation(open.id), () => { setOpenId(null); state.reload() })}>
                    <Trash2 aria-hidden /> احذفي
                  </Button>
                </div>
              </article>
            )}
          </div>
        )
      }}
    </Load>
  )
}
