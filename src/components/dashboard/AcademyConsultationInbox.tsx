import { useState } from 'react'
import { ArrowRight, Mail, Phone } from 'lucide-react'
import Button from '../ui/Button'
import { Empty } from './parts'
import { consultationTime } from './SentConsultations'
import { formatDate } from '../../lib/format'
import { meApi } from '../../lib/catalog'
import type { Consultation } from '../../types/api'

type Status = Consultation['status']
const STATUSES: { id: Status; label: string }[] = [
  { id: 'new', label: 'جديدة' }, { id: 'read', label: 'قيد المتابعة' }, { id: 'done', label: 'مكتملة' }, { id: 'archived', label: 'مؤرشفة' },
]
const NEXT: Partial<Record<Status, { to: Status; label: string }>> = {
  new: { to: 'read', label: 'ابدئي المتابعة' },
  read: { to: 'done', label: 'الطلب مكتمل' },
}
const labelOf = (s: Status) => STATUSES.find((x) => x.id === s)?.label

/** Requests on one side, the open request on the other. On a phone, one at a time. */
export default function AcademyConsultationInbox({ items, onChanged, variant = 'academy' }: {
  items: Consultation[]; onChanged: () => void; variant?: 'academy' | 'expert'
}) {
  const [filter, setFilter] = useState<'all' | Status>('all')
  const [openId, setOpenId] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const received = items.filter((i) => i.direction !== 'sent')
  const visible = filter === 'all' ? received : received.filter((i) => i.status === filter)
  const open = visible.find((i) => i.id === openId) ?? visible[0]
  const next = open && NEXT[open.status]

  const setStatus = async (status: Status) => {
    if (!open) return
    setBusy(true)
    setError(null)
    try {
      await meApi.updateConsultationStatus(open.id, status)
      setOpenId(open.id)
      onChanged()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذّر تحديث الحالة')
    } finally {
      setBusy(false)
    }
  }

  if (!received.length)
    return (
      <div className="d-panel">
        <Empty title="لا طلبات واردة بعد">
          يصل هنا كل طلب استشارة يُرسل من {variant === 'expert' ? 'ملفكِ العام' : 'ملف الأكاديمية'}، مع بيانات التواصل والموعد المفضّل.
        </Empty>
      </div>
    )

  return (
    <div className="d-inbox d-panel" data-open={openId ? true : undefined}>
      <div className="d-inbox-list">
        <div className="d-filters" role="group" aria-label="تصفية الطلبات">
          {[{ id: 'all' as const, label: 'الكل' }, ...STATUSES].map((f) => (
            <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => { setFilter(f.id); setOpenId(null) }}>
              {f.label} <span>{f.id === 'all' ? received.length : received.filter((i) => i.status === f.id).length}</span>
            </button>
          ))}
        </div>
        {visible.length ? (
          <ul className="d-list">
            {visible.map((c) => (
              <li key={c.id} data-new={c.status === 'new' || undefined} data-on={c.id === open?.id || undefined}>
                <button type="button" aria-current={c.id === open?.id || undefined} onClick={() => setOpenId(c.id)}>
                  <span><strong><bdi>{c.guestName}</bdi></strong><small>{c.subject}</small></span>
                  <em data-s={c.status}>{labelOf(c.status)}</em>
                </button>
              </li>
            ))}
          </ul>
        ) : <Empty title="لا طلبات في هذا التصنيف" />}
      </div>

      {open && (
        <article className="d-inbox-open">
          <button type="button" className="d-link d-back" onClick={() => setOpenId(null)}><ArrowRight aria-hidden /> كل الطلبات</button>
          <div className="d-thread-h">
            <h2>{open.subject}</h2>
            <em data-s={open.status}>{labelOf(open.status)}</em>
          </div>
          <p className="d-meta">من <bdi>{open.guestName}</bdi>{open.createdAt && `، ${formatDate(new Date(open.createdAt))}`}</p>
          <div className="d-btns my-4">
            <a className="d-tool" href={`mailto:${open.guestEmail}`}><Mail aria-hidden /> <bdi dir="ltr">{open.guestEmail}</bdi></a>
            {open.guestPhone && <a className="d-tool" href={`tel:${open.guestPhone}`}><Phone aria-hidden /> <bdi dir="ltr">{open.guestPhone}</bdi></a>}
          </div>
          <dl className="d-facts">
            {[
              ['المجال', open.field], ['نوع الاستشارة', open.consultationType],
              ['الجلسة', open.mode === 'online' ? 'عن بُعد' : open.mode === 'in_person' ? `حضوري${open.wilaya ? `، ${open.wilaya}` : ''}` : null],
              ['الوقت المفضّل', open.preferredAt && consultationTime(open.preferredAt)],
            ].map(([k, v]) => v && <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
          <p className="d-msg">{open.message}</p>
          {open.adminReply && <div className="d-reply"><strong>رد رائدة</strong><p>{open.adminReply}</p></div>}
          {error && <p role="alert" className="f-error mt-4">{error}</p>}
          <div className="d-act">
            {next && <Button disabled={busy} onClick={() => void setStatus(next.to)}>{busy ? 'جارٍ التحديث' : next.label}</Button>}
            <label>
              <span>الحالة</span>
              <select className="f-input" value={open.status} disabled={busy} onChange={(e) => void setStatus(e.target.value as Status)}>
                {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </label>
          </div>
        </article>
      )}
    </div>
  )
}
