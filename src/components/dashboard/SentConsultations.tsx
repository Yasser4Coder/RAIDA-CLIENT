import ConsultationRequestForm from '../ui/ConsultationRequestForm'
import { Empty, Panel } from './parts'
import { formatDate, modeLabel } from '../../lib/format'
import type { Consultation } from '../../types/api'

const STATUS: Record<Consultation['status'], string> = { new: 'جديدة', read: 'قيد المتابعة', done: 'مكتملة', archived: 'مؤرشفة' }

export const consultationLabel = (c: Consultation) =>
  c.direction === 'sent' ? (c.adminReply ? 'وصلكِ رد' : 'مُرسلة') : STATUS[c.status]

export const consultationTime = (value: string) => {
  const d = new Date(value)
  return Number.isNaN(+d) ? value : `${formatDate(d)}، ${d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`
}

/** For guests and business members: what they asked, and the form to ask. */
export default function SentConsultations({ items, business, onRead, onSent }: {
  items: Consultation[]; business: boolean; onRead: (c: Consultation) => void; onSent: () => void
}) {
  const shown = business ? items.filter((c) => c.direction === 'sent') : items
  return (
    <div className="d-split">
      <Panel title="طلباتكِ" note={business ? 'استقبال الطلبات متاح لعضوية الخبيرات والأكاديميات فقط.' : undefined} flush>
        {shown.length ? (
          <ul className="d-threads">
            {shown.map((c) => {
              const unread = c.direction !== 'sent' && c.status === 'new'
              return (
                <li key={c.id} data-new={unread || undefined}>
                  <div className="d-thread-h">
                    <h3>{c.subject}</h3>
                    <em data-s={unread ? 'new' : c.adminReply ? 'done' : undefined}>{consultationLabel(c)}</em>
                  </div>
                  <p className="d-meta">
                    {c.direction === 'sent'
                      ? `إلى ${c.consultantName || (c.targetType === 'raida' ? 'إدارة رائدة' : 'خبيرة أو أكاديمية')}`
                      : <>من {c.guestName}، <bdi dir="ltr">{c.guestEmail}</bdi>{c.guestPhone && <>، <bdi dir="ltr">{c.guestPhone}</bdi></>}</>}
                  </p>
                  <p className="d-meta">
                    {[c.field, c.consultationType, c.mode === 'online' ? modeLabel('Online') : c.mode === 'in_person' ? 'حضوري' : null, c.preferredAt && consultationTime(c.preferredAt)].filter(Boolean).join(' · ')}
                  </p>
                  <p className="d-msg">{c.message}</p>
                  {c.adminReply && <div className="d-reply"><strong>رد رائدة</strong><p>{c.adminReply}</p></div>}
                  {unread && <button type="button" className="d-link" onClick={() => onRead(c)}>تحديد كمقروءة</button>}
                </li>
              )
            })}
          </ul>
        ) : <Empty title="لم ترسلي طلبًا بعد">املئي النموذج، ويظهر طلبكِ والرد عليه هنا.</Empty>}
      </Panel>
      <Panel title="اطلبي استشارة" note="يؤكَّد الموعد أولًا، ثم الدفع إن لزم، ثم الجلسة.">
        <ConsultationRequestForm target="choose" compact onSent={onSent} />
      </Panel>
    </div>
  )
}
