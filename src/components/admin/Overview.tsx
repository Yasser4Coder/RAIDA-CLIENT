import { useState } from 'react'
import { ChevronLeft } from 'lucide-react'
import Button from '../ui/Button'
import { Panel, Portrait, TextLink } from '../dashboard/parts'
import { adminApi } from '../../lib/catalog'
import { formatNumber } from '../../lib/format'
import { MEMBERSHIP_STATUS_LABELS, PLAN_LABELS, ROLE_LABELS } from '../../lib/plans'
import { useAdmin } from './context'
import type { AdminTab } from './nav'
import Pending from './Pending'
import { Nothing } from './ui'
import { STATUS } from './Consultations'

export function PlanBars({ rows }: { rows: { plan: string; count: number | string }[] }) {
  const plans = Object.keys(PLAN_LABELS).map((plan) => ({ plan, count: Number(rows.find((r) => r.plan === plan)?.count ?? 0) }))
  const max = Math.max(1, ...plans.map((p) => p.count))
  return (
    <ul className="a-bars">
      {plans.map((p) => (
        <li key={p.plan}>
          <p><span>{PLAN_LABELS[p.plan]}</span><strong>{formatNumber(p.count)}</strong></p>
          <i style={{ width: `${(p.count / max) * 100}%` }} />
        </li>
      ))}
    </ul>
  )
}

export default function Overview() {
  const { overview, newInquiries, newRegistrations, go } = useAdmin()
  const [telegram, setTelegram] = useState<{ busy: boolean; text: string | null }>({ busy: false, text: null })
  if (!overview) return null
  const k = overview.kpis

  const queue: { label: string; count: number; tab: AdminTab; view?: string }[] = [
    { label: 'طلبات عضوية', count: k.pendingMemberships ?? 0, tab: 'users' },
    { label: 'استشارات جديدة', count: k.consultationsNew ?? 0, tab: 'consultations' },
    { label: 'تسجيلات دورات جديدة', count: newRegistrations, tab: 'courses', view: 'registrations' },
    { label: 'طلبات شراكة جديدة', count: newInquiries, tab: 'partnerships' },
  ]
  const waiting = queue.reduce((n, q) => n + q.count, 0)
  const published: [string, number | undefined, AdminTab, string?][] = [
    ['العلامات', k.brands, 'brands'],
    ['الفعاليات المنشورة', k.activeEvents, 'events'],
    ['كل الفعاليات', k.totalEvents, 'events'],
    ['الشركاء', k.partners, 'partnerships', 'partners'],
    ['الإعلانات', k.announcements, 'content', 'announcements'],
    ['الفرص', k.opportunities, 'content', 'opportunities'],
    ['البرامج', k.programs, 'content', 'programs'],
  ]

  const test = async () => {
    setTelegram({ busy: true, text: null })
    const text = await adminApi.testTelegram().then((r) => r.message, (e: unknown) => (e instanceof Error ? e.message : 'تعذّر إرسال الاختبار'))
    setTelegram({ busy: false, text })
  }

  return (
    <div className="d-over">
      <div className="d-col">
        <section className="a-queue">
          <h2>{waiting ? <>بانتظاركِ الآن <strong>{formatNumber(waiting)}</strong></> : 'لا شيء ينتظر المراجعة'}</h2>
          <ul>
            {queue.map((q) => (
              <li key={q.label} data-empty={q.count ? undefined : true}>
                <button type="button" onClick={() => go(q.tab, q.view)}><strong>{formatNumber(q.count)}</strong><span>{q.label}</span><ChevronLeft aria-hidden /></button>
              </li>
            ))}
          </ul>
        </section>

        {Boolean(k.pendingMemberships) && <Pending limit={5} />}

        <div className="d-stats">
          {([
            ['عضوات معتمدات', k.members], ['زائرات', k.guests], ['فريق العمل', k.workers], ['كل الاستشارات', k.consultationsTotal],
          ] as const).map(([label, value]) => (
            <div key={label}><strong>{value == null ? '…' : formatNumber(value)}</strong><span>{label}</span></div>
          ))}
        </div>

        <Panel title="آخر الحسابات" action={<TextLink onClick={() => go('users')}>كل الحسابات</TextLink>} flush>
          {overview.recentMembers.length ? (
            <ul className="d-list a-people">
              {overview.recentMembers.slice(0, 8).map((m) => (
                <li key={m.id}>
                  <div>
                    <Portrait src={m.image} name={m.name} />
                    <span><strong><bdi>{m.name}</bdi></strong><small>{[m.specialty, m.city].filter(Boolean).join('، ') || ROLE_LABELS[m.role ?? ''] }</small></span>
                    <em data-s={m.membershipStatus === 'pending' ? 'new' : m.membershipStatus === 'approved' ? 'done' : undefined}>
                      {m.role === 'member' ? MEMBERSHIP_STATUS_LABELS[m.membershipStatus ?? 'none'] : ROLE_LABELS[m.role ?? 'guest']}
                    </em>
                  </div>
                </li>
              ))}
            </ul>
          ) : <Nothing title="لا حسابات بعد" />}
        </Panel>
      </div>

      <div className="d-col">
        <Panel title="آخر الاستشارات" action={<TextLink onClick={() => go('consultations')}>الكل</TextLink>} flush>
          {overview.recentConsultations?.length ? (
            <ul className="d-list">
              {overview.recentConsultations.slice(0, 5).map((c) => (
                <li key={c.id}>
                  <button type="button" onClick={() => go('consultations')}>
                    <span><strong>{c.subject || 'بلا موضوع'}</strong><small><bdi>{c.guestName}</bdi></small></span>
                    <em data-s={c.status}>{STATUS[c.status as keyof typeof STATUS] ?? c.status}</em>
                  </button>
                </li>
              ))}
            </ul>
          ) : <Nothing title="لا استشارات بعد" />}
        </Panel>
        <Panel title="العضويات حسب الخطة"><PlanBars rows={overview.planDistribution} /></Panel>
        <Panel title="المنشور في الموقع" flush>
          <ul className="d-list a-counts">
            {published.map(([label, value, tab, view]) => (
              <li key={label}><button type="button" onClick={() => go(tab, view)}><span>{label}</span><strong>{formatNumber(value ?? 0)}</strong></button></li>
            ))}
          </ul>
        </Panel>
        <Panel title="تنبيهات تيليجرام" note="يصل الاختبار إلى محادثات الفريق.">
          <Button size="sm" variant="outline" disabled={telegram.busy} onClick={() => void test()}>{telegram.busy ? 'جارٍ الإرسال' : 'أرسلي اختبارًا'}</Button>
          {telegram.text && <p role="status" className="mt-3 text-[15px]">{telegram.text}</p>}
        </Panel>
      </div>
    </div>
  )
}
