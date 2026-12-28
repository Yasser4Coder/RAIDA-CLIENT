import { Check, ChevronLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import Button from '../ui/Button'
import PlanApply from './PlanApply'
import { Empty, Panel, Portrait, TextLink, completenessOf, missingFields } from './parts'
import { consultationLabel } from './SentConsultations'
import type { AccountKind, TabId } from './nav'
import { asArray } from '../../lib/normalize'
import { formatNumber } from '../../lib/format'
import type { Brand, CmsOpportunity, Consultation, EventItem, Member, NotificationItem } from '../../types/api'

type Props = {
  kind: AccountKind
  member: Member
  approved: boolean
  brand: Brand | null
  stats: { views: number; events: number; notifications: number; consultations: number }
  events: EventItem[]
  notifications: NotificationItem[]
  consultations: Consultation[]
  opportunities: CmsOpportunity[]
  onSelect: (id: TabId) => void
  onRead: (n: NotificationItem) => void
  onApplied: () => Promise<void>
}

type Step = { title: string; text: string; cta: string; tab?: TabId; to?: string }

function nextStep({ kind, member, brand, stats, events }: Props, done: number): Step {
  const programs = asArray(member.programs)
  const page = `/members/${member.id}`
  const requests: Step = {
    title: stats.consultations === 1 ? 'طلب استشارة واحد بانتظاركِ' : `${stats.consultations} من طلبات الاستشارة بانتظاركِ`,
    text: 'الرد السريع يزيد فرصة إتمام الجلسة.', cta: 'راجعي الطلبات', tab: 'consultations',
  }
  if (kind === 'guest')
    return { title: 'انتقلي إلى العضوية المهنية', text: 'تظهرين في الدليل وتستفيدين من مزايا العضوية بعد موافقة الإدارة.', cta: 'اختاري عضويتكِ', tab: 'membership' }
  if (kind === 'academy') {
    if (!member.bio?.trim() || done < 60) return { title: 'أكملي صفحة الأكاديمية', text: 'الاسم والنبذة والغلاف والصورة، كما يراها الزوار.', cta: 'أكملي الصفحة', tab: 'profile' }
    if (!programs.length) return { title: 'أضيفي دوراتكِ وتكويناتكِ', text: 'تظهر في صفحتكِ وفي دليل الأكاديميات.', cta: 'أضيفي برنامجًا', tab: 'programs' }
    if (!member.website && !member.phone) return { title: 'أضيفي موقع الأكاديمية', text: 'ليصل إليكِ المهتمون من صفحتكِ مباشرة.', cta: 'أضيفي الموقع', tab: 'profile' }
    if (member.isPublic === false) return { title: 'فعّلي الظهور في الدليل', text: 'ملفكِ مخفي الآن عن دليل الأكاديميات.', cta: 'افتحي الإعدادات', tab: 'settings' }
    if (stats.consultations) return requests
    return { title: 'صفحتكِ جاهزة', text: 'هكذا تظهر أكاديميتكِ للزوار في رائدة.', cta: 'عرض الصفحة', to: page }
  }
  if (kind === 'expert') {
    if (!member.bio?.trim() || done < 60) return { title: 'أكملي ملف الخبيرة', text: 'التخصص والنبذة والصورة تزيد ثقة من تطلب استشارتكِ.', cta: 'أكملي الملف', tab: 'profile' }
    if (member.isPublic === false) return { title: 'فعّلي الظهور في دليل الخبراء', text: 'لن تصلكِ طلبات استشارة ما دام ملفكِ مخفيًا.', cta: 'افتحي الإعدادات', tab: 'settings' }
    if (stats.consultations) return requests
    return { title: 'ملفكِ جاهز لاستقبال الطلبات', text: 'من ملفكِ العام يطلب العملاء استشارتكِ مباشرة.', cta: 'عرض الملف', to: page }
  }
  if (done < 70) return { title: 'أكملي ملفكِ الشخصي', text: 'الملف المكتمل يعرّف الزائرة بكِ وبعملكِ.', cta: 'أكملي الملف', tab: 'profile' }
  if (kind === 'business' && !brand) return { title: 'أنشئي صفحة علامتكِ', text: 'صفحة واحدة تظهر في دليل العلامات ضمن عضويتكِ.', cta: 'أنشئي الصفحة', tab: 'brand' }
  if (stats.consultations) return requests
  if (!events.length) return { title: 'هل تحتاجين استشارة أو خدمة؟', text: 'اعرضي ما تحتاجينه على خبيرات رائدة.', cta: 'اطلبي خدمة', to: '/services' }
  return { title: 'اطّلعي على الفرص المتاحة', text: 'منح ومسابقات ومبادرات منشورة في رائدة.', cta: 'افتحي الفرص', tab: 'opportunities' }
}

function setupSteps({ kind, member, brand, approved }: Props, done: number): { label: string; done: boolean; tab: TabId }[] {
  const visible = { label: 'الظهور في الدليل العام', done: member.isPublic !== false && approved, tab: 'settings' as const }
  if (kind === 'academy')
    return [
      { label: 'اسم الأكاديمية وصورتها', done: Boolean(member.name && (member.image || member.cover)), tab: 'profile' },
      { label: 'التعريف بالمؤسسة', done: Boolean(member.bio?.trim()), tab: 'profile' },
      { label: 'الدورات والتكوينات', done: asArray(member.programs).length > 0, tab: 'programs' },
      { label: 'الموقع الرسمي أو التواصل', done: Boolean(member.website || member.phone), tab: 'profile' },
      visible,
    ]
  if (kind === 'expert')
    return [
      { label: 'الاسم والصورة', done: Boolean(member.name && member.image), tab: 'profile' },
      { label: 'التخصص والنبذة المهنية', done: Boolean(member.specialty?.trim() && member.bio?.trim()), tab: 'profile' },
      { label: 'خدمة واحدة على الأقل', done: asArray(member.services).length > 0, tab: 'services' },
      visible,
    ]
  if (kind === 'business')
    return [
      { label: 'الملف الشخصي', done: done >= 70, tab: 'profile' },
      { label: 'صفحة العلامة التجارية', done: Boolean(brand?.id), tab: 'brand' },
      { label: 'شعار العلامة أو غلافها', done: Boolean(brand?.logo || brand?.cover), tab: 'brand' },
      visible,
    ]
  return []
}

const PLATFORM = [
  ['/programs', 'البرامج'], ['/experts', 'الخبراء'], ['/services', 'اطلبي خدمة'],
  ['/sos-store', 'SOS Store'], ['/events', 'الفعاليات'], ['/project-check', 'اختبري مشروعكِ'],
]

export default function Overview(props: Props) {
  const { kind, member, approved, stats, events, notifications, consultations, opportunities, onSelect, onRead, onApplied } = props
  const guest = kind === 'guest'
  const done = completenessOf(member)
  const missing = missingFields(member)
  const step = nextStep(props, done)
  const setup = setupSteps(props, done)
  const setupDone = setup.filter((s) => s.done).length
  const hidden = member.isPublic === false || !approved

  const numbers: { label: string; value: number; tab: TabId }[] = [
    ...(guest ? [] : [{ label: 'مشاهدات الملف', value: stats.views, tab: 'analytics' as const }]),
    { label: 'استشارات جديدة', value: stats.consultations, tab: 'consultations' },
    ...(guest ? [] : [{ label: 'فعاليات قادمة', value: stats.events, tab: 'events' as const }]),
    { label: 'إشعارات غير مقروءة', value: stats.notifications, tab: 'notifications' },
  ]

  return (
    <div className="d-over">
      <div className="d-col">
        <section className={`d-next on-navy ${guest ? 'd-next-one' : ''}`}>
          <div>
            <p className="d-next-k">خطوتكِ التالية</p>
            <h2>{step.title}</h2>
            <p>{step.text}</p>
            {step.to
              ? <Button to={step.to} variant="gold">{step.cta}</Button>
              : <Button variant="gold" onClick={() => step.tab && onSelect(step.tab)}>{step.cta}</Button>}
          </div>
          {!guest && (
            <div className="d-done">
              <p><strong>{done}%</strong> من ملفكِ مكتمل</p>
              <progress max={100} value={done} aria-label="اكتمال الملف" />
              {missing.length > 0 && <p className="d-missing">ينقص: {missing.join('، ')}</p>}
            </div>
          )}
        </section>

        <div className="d-stats" style={{ '--n': numbers.length } as React.CSSProperties}>
          {numbers.map((n) => (
            <button key={n.label} type="button" onClick={() => onSelect(n.tab)}>
              <strong>{formatNumber(n.value)}</strong>
              <span>{n.label}</span>
            </button>
          ))}
        </div>

        {guest && <PlanApply title="الترقية إلى عضوية رائدة" onApplied={onApplied} />}

        {setup.length > 0 && setupDone < setup.length && (
          <Panel title="إعداد حضوركِ" note={`أنجزتِ ${setupDone} من ${setup.length}`} flush>
            <ul className="d-setup">
              {setup.map((s) => (
                <li key={s.label} data-done={s.done || undefined}>
                  <button type="button" onClick={() => onSelect(s.tab)}>
                    <i aria-hidden>{s.done && <Check />}</i>
                    <span>{s.label}</span>
                    <small>{s.done ? 'مكتمل' : 'أكملي'}</small>
                  </button>
                </li>
              ))}
            </ul>
          </Panel>
        )}

        <div className="d-pair">
          <Panel title="آخر الاستشارات" action={<TextLink onClick={() => onSelect('consultations')}>كل الاستشارات</TextLink>} flush>
            {consultations.length ? (
              <ul className="d-list">
                {consultations.slice(0, 4).map((c) => (
                  <li key={c.id}>
                    <button type="button" onClick={() => onSelect('consultations')}>
                      <span><strong>{c.subject}</strong><small>{c.direction === 'sent' ? `إلى ${c.consultantName || 'إدارة رائدة'}` : `من ${c.guestName}`}</small></span>
                      <em data-s={c.direction === 'sent' ? undefined : c.status}>{consultationLabel(c)}</em>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty title="لا استشارات بعد">
                {kind === 'expert' || kind === 'academy' ? 'يصل هنا كل طلب يُرسل من ملفكِ العام.' : 'اطلبي أول استشارة من خبيرة أو من إدارة رائدة.'}
              </Empty>
            )}
          </Panel>

          <Panel title="الفرص" action={<TextLink onClick={() => onSelect('opportunities')}>كل الفرص</TextLink>} flush>
            {opportunities.length ? (
              <ul className="d-list">
                {opportunities.slice(0, 4).map((o) => (
                  <li key={o.id}>
                    <Link to="/opportunities">
                      <span><strong>{o.title}</strong><small>{o.type}{o.deadline ? `، حتى ${o.deadline}` : ''}</small></span>
                      <ChevronLeft aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <Empty title="لا فرص مفتوحة الآن">تظهر هنا فور نشرها.</Empty>}
          </Panel>
        </div>
      </div>

      <div className="d-col">
        {!guest && (
          <Panel>
            <div className="d-card">
              <Portrait src={member.image} name={member.name} />
              <div>
                <h2><bdi>{member.name}</bdi></h2>
                <p>{member.title || member.specialty || 'أضيفي صفتكِ المهنية'}</p>
              </div>
            </div>
            <p className="d-vis" data-off={hidden || undefined}>{hidden ? 'ملفكِ غير ظاهر في الدليل' : 'ملفكِ ظاهر في الدليل'}</p>
            <div className="d-btns">
              <Button variant="outline" size="sm" onClick={() => onSelect('profile')}>عدّلي الملف</Button>
              <Button variant="ghost" size="sm" to={`/members/${member.id}`}>شاهديه كزائرة</Button>
            </div>
          </Panel>
        )}

        <Panel title="آخر الإشعارات" action={<TextLink onClick={() => onSelect('notifications')}>الكل</TextLink>} flush>
          <NotificationRows items={notifications.slice(0, 4)} onRead={onRead} />
        </Panel>

        {!guest && (
          <Panel title="فعالياتكِ القادمة" action={<TextLink onClick={() => onSelect('events')}>الكل</TextLink>} flush>
            {events.length ? (
              <ul className="d-list">
                {events.slice(0, 3).map((e) => (
                  <li key={e.id}>
                    <Link to={`/events/${e.id}`}>
                      <span><strong>{e.title}</strong><small>{e.date}</small></span>
                      <ChevronLeft aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <Empty title="لم تسجّلي في فعالية بعد" action={<TextLink to="/events">تصفّحي الفعاليات</TextLink>} />}
          </Panel>
        )}

        <Panel title="من منصة رائدة">
          <ul className="d-links">
            {PLATFORM.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}
          </ul>
        </Panel>
      </div>
    </div>
  )
}

export function NotificationRows({ items, onRead }: { items: NotificationItem[]; onRead: (n: NotificationItem) => void }) {
  if (!items.length) return <Empty title="لا إشعارات" />
  return (
    <ul className="d-list d-notes">
      {items.map((n) => {
        const body = <><span><strong>{n.text}</strong>{n.time && <small>{n.time}</small>}</span>{n.unread && <em data-s="new">جديد</em>}</>
        return (
          <li key={n.id} data-new={n.unread || undefined}>
            {n.unread ? <button type="button" onClick={() => onRead(n)} title="تحديد كمقروء">{body}</button> : <div>{body}</div>}
          </li>
        )
      })}
    </ul>
  )
}
