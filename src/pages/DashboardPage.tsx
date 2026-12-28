import { useCallback, useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import LoginRegisterForm from '../components/auth/LoginRegisterForm'
import AcademyConsultationInbox from '../components/dashboard/AcademyConsultationInbox'
import ListEditor from '../components/dashboard/ListEditor'
import MemberBrandEditor from '../components/dashboard/MemberBrandEditor'
import Overview, { NotificationRows } from '../components/dashboard/Overview'
import PlanApply from '../components/dashboard/PlanApply'
import ProfileForm from '../components/dashboard/ProfileForm'
import SentConsultations from '../components/dashboard/SentConsultations'
import Settings from '../components/dashboard/Settings'
import Shell from '../components/dashboard/Shell'
import { MOBILE_TABS, accountKind, buildNav, type TabId } from '../components/dashboard/nav'
import { Empty, Panel, TextLink, completenessOf } from '../components/dashboard/parts'
import SeoHead from '../components/seo/SeoHead'
import Button from '../components/ui/Button'
import { ErrorBlock, LoadingBlock } from '../components/ui/StateBlocks'
import { useAuth } from '../context/AuthContext'
import { useAsyncData } from '../hooks/useAsyncData'
import { authFlashMessage, consumeAuthFlash, postAuthPath, setAuthFlash, type AuthFlash } from '../lib/authRedirect'
import { catalogApi, meApi } from '../lib/catalog'
import { formatNumber, formatPrice } from '../lib/format'
import { MEMBERSHIP_STATUS_LABELS, PLAN_LABELS, ROLE_LABELS, canAccessAdminPanel, isAwaitingAccess, planDetailPath } from '../lib/plans'
import { routeSeo } from '../lib/seo'
import type { Consultation, NotificationItem } from '../types/api'
import '../components/dashboard/dash.css'

const seo = (
  <SeoHead title={routeSeo.dashboard.title} description={routeSeo.dashboard.description} path={routeSeo.dashboard.path} noindex />
)

export default function DashboardPage() {
  const { user, profile: authProfile, loading: authLoading, login, register, logout, refreshMe } = useAuth()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [welcome, setWelcome] = useState<AuthFlash | null>(null)
  const [authBridge, setAuthBridge] = useState<'login' | 'register' | null>(null)
  const [readError, setReadError] = useState<string | null>(null)
  const dirty = useRef(false)
  const onDirty = useCallback((d: boolean) => { dirty.current = d }, [])

  useEffect(() => {
    if (!user || authBridge || canAccessAdminPanel(user.role)) return
    const flash = consumeAuthFlash()
    if (flash) setWelcome(flash)
  }, [user, authBridge])

  const handleLogin = async (email: string, password: string) => {
    const result = await login(email, password)
    setAuthBridge('login')
    setAuthFlash({
      kind: 'login',
      name: result.profile?.name,
      role: result.user.role,
      membershipStatus: result.user.membershipStatus,
    })
    window.setTimeout(() => {
      setAuthBridge(null)
      navigate(postAuthPath(result.user.role), { replace: true })
    }, 900)
    return result
  }

  const handleRegister = async (payload: {
    email: string
    password: string
    name: string
    phone: string
    accountType: 'guest' | 'member'
    plan?: string
    title?: string
    specialty?: string
    city?: string
    wilaya?: string
    category?: string
    website?: string
    bio?: string
    programs?: string[]
  }) => {
    const result = await register(payload)
    if (result.requiresEmailVerification || !result.user) return result
    setAuthBridge('register')
    setAuthFlash({
      kind: 'register',
      name: result.profile?.name || payload.name,
      role: result.user.role,
      membershipStatus: result.user.membershipStatus,
    })
    window.setTimeout(() => {
      setAuthBridge(null)
      navigate(postAuthPath(result.user.role), { replace: true })
    }, 900)
    return result
  }

  const kind = accountKind(user?.role ?? 'guest', user?.plan ?? null)
  const groups = buildNav(kind)
  const wanted = params.get('tab')
  const active: TabId = groups.flatMap((g) => g.items).find((i) => i.id === wanted)?.id ?? 'overview'
  const ready = Boolean(user && !isAwaitingAccess(user) && !canAccessAdminPanel(user.role))
  const deps = [user?.id, ready]

  const { data: dashboard, error: dashError, reload: reloadDash } = useAsyncData(() => (ready ? meApi.dashboard() : Promise.resolve(null)), deps)
  const { data: notes, error: notesError, reload: reloadNotes } = useAsyncData(() => (ready ? meApi.notifications() : Promise.resolve(null)), deps)
  const { data: requests, loading: requestsLoading, error: requestsError, reload: reloadRequests } = useAsyncData(
    () => (ready ? meApi.consultations({ limit: 100 }) : Promise.resolve(null)), deps)
  const { data: opportunities } = useAsyncData(() => (ready ? catalogApi.opportunities() : Promise.resolve([])), deps)
  const { data: plans } = useAsyncData(() => (ready && active === 'subscription' ? catalogApi.plans() : Promise.resolve([])), [ready, active === 'subscription'])

  if (authLoading) return <div className="page-top wrap min-h-screen">{seo}<LoadingBlock /></div>

  if (authBridge) {
    return (
      <div className="page-top wrap min-h-screen" role="status">
        {seo}
        <h1 className="h2">{authBridge === 'login' ? 'تم تسجيل الدخول' : 'تم إنشاء الحساب'}</h1>
        <p className="mt-2 text-muted">{canAccessAdminPanel(user?.role) ? 'ننقلكِ إلى لوحة الإدارة…' : 'ننقلكِ إلى لوحتكِ…'}</p>
      </div>
    )
  }

  if (!user) {
    return (
      <>
        {seo}
        <LoginRegisterForm
          onLogin={handleLogin}
          onRegister={handleRegister}
        />
      </>
    )
  }

  if (canAccessAdminPanel(user.role)) return <Navigate to="/admin" replace />

  // A membership request waits here until the team reviews it.
  if (isAwaitingAccess(user)) {
    const pending = user.membershipStatus === 'pending'
    const rejected = user.membershipStatus === 'rejected'
    return (
      <div className="dash-gate page-top wrap min-h-[80vh] pb-20">
        {seo}
        {welcome && <p role="status" className="mb-6 font-semibold text-success">{authFlashMessage(welcome).title}</p>}
        <h1 className="h2">{pending ? 'طلب عضويتكِ قيد المراجعة' : rejected ? 'لم يُقبل طلب العضوية' : 'اختاري عضويتكِ'}</h1>
        <p className="mt-2 max-w-2xl text-muted">
          {pending
            ? 'استلمنا طلبكِ. بعد موافقة الإدارة تفتح لوحتكِ ويظهر ملفكِ في دليل رائدة.'
            : rejected
              ? 'يمكنكِ التقديم من جديد، ويراجع فريق رائدة الطلب.'
              : 'قدّمي طلب عضوية لتظهري في الدليل وتستفيدي من مزايا رائدة.'}
        </p>
        <div className="dash-plain mt-8 max-w-4xl">{!pending && <PlanApply title="طلب العضوية" initial={user.plan} onApplied={refreshMe} />}</div>
        <div className="mt-6 flex flex-wrap gap-3">
          {pending && <Button onClick={() => void refreshMe().catch(() => undefined)}>تحقّقي من حالة الطلب</Button>}
          <Button to="/" variant="outline">تصفّحي رائدة</Button>
          <Button variant="ghost" onClick={() => void logout()}>تسجيل الخروج</Button>
        </div>
      </div>
    )
  }

  const member = dashboard?.profile || authProfile
  const failure = dashError || notesError

  // Refreshing after a save keeps the page in place; only the first load waits.
  if (failure || !dashboard || !notes) {
    return (
      <div className="wrap min-h-screen pt-10">
        {seo}
        {failure
          ? <ErrorBlock message={failure} onRetry={() => { reloadDash(); reloadNotes(); reloadRequests() }} />
          : <LoadingBlock label="نحضّر لوحتكِ" />}
        {failure && <Button variant="ghost" onClick={() => void logout()}>تسجيل الخروج</Button>}
      </div>
    )
  }

  if (!member) {
    return (
      <div className="wrap min-h-screen pt-10">
        {seo}
        <h1 className="h2">لا يوجد ملف مرتبط بحسابكِ</h1>
        <p className="mt-2 text-muted">تواصلي مع فريق رائدة ليربط ملفكِ بالحساب.</p>
        <Button variant="outline" className="mt-6" onClick={() => void logout()}>تسجيل الخروج</Button>
      </div>
    )
  }

  const guest = kind === 'guest'
  const approved = user.membershipStatus === 'approved'
  const brand = dashboard.brand ?? null
  const events = dashboard.upcomingEvents ?? []
  const notifications = notes.data
  const consultations = requests?.data ?? []
  const unread = notifications.filter((n) => n.unread)
  const stats = {
    views: dashboard.stats.profileViews ?? member.profileViews ?? 0,
    events: dashboard.stats.upcomingEvents ?? events.length,
    notifications: unread.length,
    consultations: dashboard.stats.unreadConsultations ?? 0,
  }
  const planLabel = guest ? `حساب ${ROLE_LABELS.guest}` : PLAN_LABELS[user.plan || ''] || user.plan || ROLE_LABELS.member

  const select = (id: TabId) => {
    if (id !== active && dirty.current && !window.confirm('لديكِ تعديلات غير محفوظة. هل تغادرين دون حفظها؟')) return
    setParams(id === 'overview' ? {} : { tab: id })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  const leave = () => {
    if (dirty.current && !window.confirm('لديكِ تعديلات غير محفوظة. هل تخرجين دون حفظها؟')) return
    void logout()
  }
  const refresh = async () => {
    await refreshMe()
    reloadDash()
  }
  const refreshRequests = () => {
    reloadRequests()
    reloadDash()
  }
  const read = async (items: NotificationItem[]) => {
    setReadError(null)
    try {
      await Promise.all(items.map((n) => meApi.markNotificationRead(n.id)))
    } catch (err) {
      setReadError(err instanceof Error ? err.message : 'تعذّر تحديث الإشعارات')
    }
    reloadNotes()
    reloadDash()
  }
  const readRequest = async (c: Consultation) => {
    await meApi.markConsultationRead(c.id).catch(() => undefined)
    refreshRequests()
  }
  const plan = plans?.find((p) => p.name === user.plan)

  return (
    <Shell
      name={member.name} photo={member.image} role={planLabel} groups={groups} active={active} tabs={MOBILE_TABS} bell="notifications"
      greeting={active === 'overview' ? (kind === 'academy' ? member.name : member.name.split(/\s+/)[0] || member.name) : undefined}
      publicHref={guest ? undefined : `/members/${member.id}`}
      badges={{ notifications: stats.notifications, consultations: stats.consultations }}
      onSelect={select} onLogout={leave}
    >
      {seo}
      {welcome && (
        <div className="d-flash" role="status">
          <p><strong>{authFlashMessage(welcome).title}</strong></p>
          <button type="button" onClick={() => setWelcome(null)} aria-label="إغلاق"><X aria-hidden /></button>
        </div>
      )}
      {readError && <p role="alert" className="f-error mb-4">{readError}</p>}

      {active === 'overview' && (
        <Overview
          kind={kind} member={member} approved={approved} brand={brand} stats={stats} events={events}
          notifications={notifications} consultations={consultations} opportunities={opportunities ?? []}
          onSelect={select} onRead={(n) => void read([n])} onApplied={refresh}
        />
      )}

      {active === 'consultations' && (
        requestsError ? <ErrorBlock message={requestsError} onRetry={reloadRequests} />
        : !requests && requestsLoading ? <LoadingBlock />
        : kind === 'expert' || kind === 'academy'
          ? <AcademyConsultationInbox items={consultations} variant={kind} onChanged={refreshRequests} />
          : <SentConsultations items={consultations} business={kind === 'business'} onRead={(c) => void readRequest(c)} onSent={refreshRequests} />
      )}

      {active === 'opportunities' && (
        <Panel title="الفرص المفتوحة" action={<TextLink to="/opportunities">صفحة الفرص</TextLink>} flush>
          {opportunities?.length ? (
            <ul className="d-list d-opps">
              {opportunities.map((o) => (
                <li key={o.id}>
                  <Link to="/opportunities">
                    <strong>{o.title}</strong>
                    {o.description && <p className="line-clamp-2">{o.description}</p>}
                    <span className="d-when">{o.type}{o.deadline ? `، حتى ${o.deadline}` : ''}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <Empty title="لا فرص مفتوحة الآن">تظهر هنا المنح والمسابقات والمبادرات فور نشرها.</Empty>}
        </Panel>
      )}

      {active === 'profile' && <ProfileForm member={member} kind={kind} onDirty={onDirty} onSaved={refresh} onSelect={select} />}

      {active === 'brand' && <MemberBrandEditor brand={brand} onDirty={onDirty} onSaved={refresh} />}

      {active === 'services' && (
        <div className="d-two">
          <ListEditor member={member} field="services" title="الخدمات" label="اسم الخدمة" placeholder="مثال: استشارة في التسويق" max={80} empty="أضيفي أول خدمة لتظهر في ملفكِ." onSaved={refresh} />
          <ListEditor member={member} field="products" title="المنتجات" label="اسم المنتج" placeholder="اسم المنتج" max={200} empty="أضيفي منتجًا إن كنتِ تبيعين منتجات." onSaved={refresh} />
        </div>
      )}

      {active === 'programs' && (
        <ListEditor member={member} field="programs" title="البرامج والدورات" label="اسم البرنامج" placeholder="مثال: تكوين في التجارة الإلكترونية" max={200} empty="أضيفي أول برنامج ليظهر في صفحة الأكاديمية." onSaved={refresh} />
      )}

      {active === 'events' && (
        <Panel title="فعالياتكِ القادمة" action={<TextLink to="/events">كل الفعاليات</TextLink>} flush>
          {events.length ? (
            <ul className="d-list">
              {events.map((e) => (
                <li key={e.id}>
                  <Link to={`/events/${e.id}`}>
                    <span><strong>{e.title}</strong><small>{[e.date, e.location].filter(Boolean).join('، ')}</small></span>
                    <em data-s="done">مسجّلة</em>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <Empty title="لم تسجّلي في فعالية بعد">افتحي صفحة الفعاليات واختاري ما يناسبكِ.</Empty>}
        </Panel>
      )}

      {active === 'partnerships' && (
        <Panel title="شراكات رائدة">
          <p className="max-w-2xl">اطّلعي على مستويات الشراكة، أو أرسلي طلبًا لتصبح مؤسستكِ شريكة لرائدة.</p>
          <Button to="/partnerships" className="mt-5">اطّلعي على الشراكات</Button>
        </Panel>
      )}

      {active === 'notifications' && (
        <Panel
          title={unread.length ? `غير مقروءة: ${unread.length}` : 'كل الإشعارات'} flush
          action={unread.length > 0 && <TextLink onClick={() => void read(unread)}>تحديد الكل كمقروء</TextLink>}
        >
          <NotificationRows items={notifications} onRead={(n) => void read([n])} />
        </Panel>
      )}

      {active === 'analytics' && (
        <div className="d-col">
          <div className="d-stats">
            {[
              ['مشاهدات الملف', formatNumber(stats.views)], ['استشارات جديدة', formatNumber(stats.consultations)],
              ['فعاليات قادمة', formatNumber(stats.events)], ['اكتمال الملف', `${completenessOf(member)}%`],
            ].map(([label, value]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}
          </div>
          <p className="text-muted">مشاهدات الملف هي مجموع زيارات صفحتكِ العامة منذ إنشائها.</p>
        </div>
      )}

      {active === 'membership' && <PlanApply title="الترقية إلى عضوية رائدة" onApplied={refresh} />}

      {active === 'subscription' && (
        <div className="d-two">
          <Panel title="عضويتكِ الحالية">
            <p className="h3">{planLabel}</p>
            {plan && <p className="mt-1 text-muted">{formatPrice(plan.launchPrice || plan.price)} / {plan.period}</p>}
            {user.membershipStatus && MEMBERSHIP_STATUS_LABELS[user.membershipStatus] && (
              <p className="d-vis" data-off={approved ? undefined : true}>حالة العضوية: {MEMBERSHIP_STATUS_LABELS[user.membershipStatus]}</p>
            )}
            <div className="d-btns mt-4">
              <Button to={planDetailPath(user.plan || '')} variant="outline">تفاصيل العضوية</Button>
              <Button to="/membership" variant="ghost">قارني العضويات</Button>
            </div>
          </Panel>
          {plan && plan.features.length > 0 && (
            <Panel title="ما تشمله" flush>
              <ul className="d-list">{plan.features.map((f) => <li key={f}><div>{f}</div></li>)}</ul>
            </Panel>
          )}
        </div>
      )}

      {active === 'settings' && (
        <Settings isPublic={member.isPublic !== false} approved={approved} email={user.email} onSaved={refresh} onLogout={leave} />
      )}
    </Shell>
  )
}
