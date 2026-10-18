import {
  useEffect,
  useState,
  Children,
  type FormEvent,
  type ReactNode,
} from 'react'
import {
  Users, Building2, Calendar, Handshake, CreditCard, FileText,
  DollarSign, LayoutDashboard, Search,
  Pencil, Trash2, Plus, ExternalLink, LogOut, Menu, X, Shield,
  Inbox, MessageSquare, UserCheck, Clock, Megaphone, Trophy, BookOpen,
  Sparkles, GraduationCap,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import { RaidaMark } from '../components/ui/Logo'
import { LoadingBlock, ErrorBlock } from '../components/ui/StateBlocks'
import AdminEditor, { confirmDelete, type AdminField } from '../components/admin/AdminEditor'
import AdminMemberProfileEditor from '../components/admin/AdminMemberProfileEditor'
import AdminPagination from '../components/admin/AdminPagination'
import { useAuth } from '../context/AuthContext'
import { useAsyncData } from '../hooks/useAsyncData'
import { adminApi, catalogApi } from '../lib/catalog'
import { PLAN_LABELS, ROLE_LABELS, MEMBERSHIP_STATUS_LABELS, canAccessAdminPanel, canAccessFinance } from '../lib/plans'
import { setAuthFlash } from '../lib/authRedirect'
import { safeHref } from '../lib/safe'
import { springs, useMotionSafe } from '../lib/motion'
import SafeImg from '../components/ui/SafeImg'
import type {
  AdminUser,
  Announcement,
  Brand,
  CmsOpportunity,
  CmsProgram,
  CommunityCard,
  Consultation,
  CourseAnnouncement,
  CourseRegistration,
  EventItem,
  Partner,
  PartnershipInquiry,
  PartnershipTier,
  PlatformStat,
  PricingPlan,
  ServiceCategory,
  SuccessStory,
} from '../types/api'
import SeoHead from '../components/seo/SeoHead'
import { routeSeo } from '../lib/seo'

const ADMIN_PAGE_SIZE = 20

type NavItem = {
  id: string
  label: string
  icon: typeof LayoutDashboard
  hint: string
}

const navGroups: { label: string; items: NavItem[]; financeOnly?: boolean }[] = [
  {
    label: 'المنصة',
    items: [
      { id: 'overview', label: 'نظرة عامة', icon: LayoutDashboard, hint: 'ملخص النشاط والإحصائيات التشغيلية' },
      { id: 'users', label: 'المستخدمات', icon: Users, hint: 'إدارة الحسابات والأدوار والخطط' },
      { id: 'brands', label: 'العلامات', icon: Building2, hint: 'العلامات التجارية المعروضة في الدليل' },
      { id: 'events', label: 'الفعاليات', icon: Calendar, hint: 'إنشاء ونشر وإدارة الفعاليات' },
    ],
  },
  {
    label: 'النمو',
    items: [
      { id: 'partnerships', label: 'الشراكات', icon: Handshake, hint: 'الشركاء والطلبات ومستويات الرعاية' },
      { id: 'consultations', label: 'الاستشارات', icon: MessageSquare, hint: 'طلبات الاستشارة والردود والأرشفة' },
      { id: 'courses', label: 'الدورات', icon: GraduationCap, hint: 'إعلانات الدورات وتسجيلات المشتركات' },
      { id: 'plans', label: 'خطط العضوية', icon: CreditCard, hint: 'مزايا الخطط وصلاحيات الدخول' },
    ],
  },
  {
    label: 'المحتوى',
    items: [
      { id: 'content', label: 'المحتوى', icon: FileText, hint: 'الإعلانات وقصص النجاح والإحصائيات' },
    ],
  },
  {
    label: 'المالية',
    financeOnly: true,
    items: [
      { id: 'revenue', label: 'الإحصائيات المالية', icon: DollarSign, hint: 'إيرادات الاشتراكات والتقديرات المالية' },
    ],
  },
]

const planLabel = PLAN_LABELS
const roleLabel = ROLE_LABELS

const imageFallback =
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop'
const brandFallback =
  'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=200&h=200&fit=crop'
const eventFallback =
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=500&fit=crop'

function money(value: number) {
  return `${Number(value || 0).toLocaleString('ar-DZ')} دج`
}

type Editor =
  | { kind: 'user'; item?: AdminUser }
  | { kind: 'brand'; item?: Brand }
  | { kind: 'event'; item?: EventItem }
  | { kind: 'partner'; item?: Partner }
  | { kind: 'tier'; item?: PartnershipTier }
  | { kind: 'plan'; item?: PricingPlan }
  | { kind: 'story'; item?: SuccessStory }
  | { kind: 'card'; item?: CommunityCard }
  | { kind: 'stat'; item?: PlatformStat }
  | { kind: 'category'; item?: ServiceCategory }
  | { kind: 'program'; item?: CmsProgram }
  | { kind: 'opportunity'; item?: CmsOpportunity }
  | { kind: 'announcement'; item?: Announcement }
  | { kind: 'course'; item?: CourseAnnouncement }
  | null

function LoginForm({
  onSubmit,
  hint,
}: {
  onSubmit: (email: string, password: string) => Promise<void>
  hint: string
}) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await onSubmit(email, password)
      setDone(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل تسجيل الدخول')
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <div className="h-full relative flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-[420px] rounded-[24px] bg-white hairline shadow-md p-8 text-center space-y-3">
          <div className="mx-auto w-14 h-14 rounded-[16px] bg-navy text-gold flex items-center justify-center">
            <Shield className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-extrabold text-navy">تم تسجيل الدخول</h2>
          <p className="text-[13px] text-muted">جاري فتح لوحة الإدارة...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full relative flex items-center justify-center px-4 py-10 overflow-hidden">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute inset-0 bg-gradient-to-b from-navy/[0.04] via-transparent to-rose-soft/40" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[min(90vw,520px)] h-[320px] rounded-full bg-gold/10 blur-3xl" />
      </div>

      <form
        onSubmit={handleSubmit}
        className="relative w-full max-w-[420px] rounded-[24px] bg-white/95 backdrop-blur-xl hairline shadow-md p-7 sm:p-8 space-y-5"
      >
        <div className="flex flex-col items-center text-center gap-3">
          <div className="w-14 h-14 rounded-[16px] bg-navy flex items-center justify-center ring-1 ring-gold/30 shadow-sm overflow-hidden">
            <RaidaMark className="w-10 h-10" />
          </div>
          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] text-gold-dark uppercase">RAIDA Admin</p>
            <h2 className="mt-1 text-xl font-extrabold text-navy tracking-[-0.03em]">دخول الإدارة</h2>
            <p className="mt-1.5 text-[13px] text-muted leading-relaxed">
              مساحة محمية لإدارة المنصة والمحتوى والعضوات.
            </p>
          </div>
        </div>

        <div className="space-y-3.5">
          <div>
            <label className="block text-[11px] font-semibold text-muted mb-1.5">البريد الإلكتروني</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="username"
              placeholder="admin@…"
              className="w-full h-11 px-4 rounded-[12px] border border-navy/10 bg-ivory text-sm focus:outline-none focus:border-gold/60 focus:ring-2 focus:ring-gold/15 transition"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-muted mb-1.5">كلمة المرور</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="w-full h-11 px-4 rounded-[12px] border border-navy/10 bg-ivory text-sm focus:outline-none focus:border-gold/60 focus:ring-2 focus:ring-gold/15 transition"
            />
          </div>
        </div>

        {error && (
          <div className="rounded-[12px] bg-rose-soft/80 ring-1 ring-rose/25 px-3.5 py-2.5 text-[13px] text-navy">
            {error}
          </div>
        )}

        <Button type="submit" variant="gold" size="md" className="w-full" disabled={submitting}>
          {submitting ? 'جاري التحقق...' : 'دخول لوحة الإدارة'}
        </Button>

        <p className="text-[11px] text-muted text-center leading-relaxed">{hint}</p>
      </form>
    </div>
  )
}

function AdminChrome({
  children,
  onLogout,
  userEmail,
  leading,
}: {
  children: ReactNode
  onLogout?: () => void
  userEmail?: string
  leading?: ReactNode
}) {
  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [])

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-[#F5F2EE] overflow-hidden">
      <header className="relative shrink-0 h-16 sm:h-[68px] material-thick border-b border-navy/[0.07]">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-gold/50 to-transparent"
          aria-hidden
        />
        <div className="relative h-full px-3 sm:px-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {leading}
            <div className="hidden sm:flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-[11px] bg-navy flex items-center justify-center overflow-hidden ring-1 ring-gold/20 shrink-0">
                <RaidaMark className="w-7 h-7" />
              </div>
              <div className="min-w-0 leading-none">
                <p className="text-[10px] font-semibold tracking-[0.18em] text-gold-dark uppercase">RAIDA</p>
                <p className="mt-1 text-[14px] font-extrabold text-navy tracking-[-0.02em]">لوحة الإدارة</p>
              </div>
            </div>
            <div className="sm:hidden flex items-center gap-2">
              <div className="w-9 h-9 rounded-[11px] bg-navy flex items-center justify-center overflow-hidden">
                <RaidaMark className="w-7 h-7" />
              </div>
              <p className="text-[14px] font-extrabold text-navy">الإدارة</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {userEmail && (
              <div className="hidden md:flex items-center gap-2 max-w-[240px] h-10 px-3 rounded-full bg-white/80 hairline">
                <span className="w-6 h-6 rounded-full bg-navy text-gold text-[10px] font-bold flex items-center justify-center shrink-0">
                  {userEmail.charAt(0).toUpperCase()}
                </span>
                <p className="truncate text-[12px] text-navy/70 font-medium">{userEmail}</p>
              </div>
            )}
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="h-10 w-10 sm:w-auto sm:px-3.5 rounded-full bg-white hairline text-muted hover:text-navy hover:bg-blush/80 pressable inline-flex items-center justify-center gap-1.5 text-[12px] font-semibold transition-colors"
                aria-label="تسجيل الخروج"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">خروج</span>
              </button>
            )}
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="h-10 px-3.5 sm:px-4 rounded-full bg-navy text-white text-[12px] sm:text-[13px] font-semibold pressable inline-flex items-center gap-2 shadow-sm ring-1 ring-gold/20 hover:bg-navy-light transition-colors"
            >
              <span className="hidden sm:inline">زيارة الموقع</span>
              <span className="sm:hidden">الموقع</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-80" />
            </a>
          </div>
        </div>
      </header>
      <div className="flex-1 min-h-0 overflow-hidden">{children}</div>
    </div>
  )
}

function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-[18px] bg-white hairline shadow-xs overflow-hidden ${className}`}>
      {children}
    </div>
  )
}

function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="py-14 px-6 text-center">
      <div className="mx-auto w-12 h-12 rounded-[14px] bg-ivory ring-1 ring-navy/8 flex items-center justify-center mb-3">
        <Inbox className="w-5 h-5 text-muted" />
      </div>
      <p className="text-[14px] font-semibold text-navy">{title}</p>
      {hint && <p className="mt-1 text-[12px] text-muted max-w-sm mx-auto leading-relaxed">{hint}</p>}
    </div>
  )
}

function ActionBar({
  onAdd,
  addLabel,
  children,
}: {
  onAdd?: () => void
  addLabel?: string
  children?: ReactNode
}) {
  return (
    <div className="p-4 sm:p-5 border-b border-navy/[0.06] flex flex-col sm:flex-row gap-3 sm:items-center justify-between bg-gradient-to-l from-ivory/80 to-white">
      <div className="min-w-0 flex-1">{children}</div>
      {onAdd && (
        <Button variant="gold" size="sm" onClick={onAdd} className="shrink-0 self-start sm:self-auto">
          <Plus className="w-4 h-4" /> {addLabel}
        </Button>
      )}
    </div>
  )
}

function IconActions({
  onEdit,
  onDelete,
  extra,
}: {
  onEdit: () => void
  onDelete?: () => void
  extra?: ReactNode
}) {
  return (
    <div className="flex items-center gap-1">
      {extra}
      <button
        type="button"
        onClick={onEdit}
        className="h-9 w-9 rounded-[10px] bg-ivory hover:bg-blush ring-1 ring-navy/8 hover:ring-rose/25 flex items-center justify-center pressable cursor-pointer transition-colors"
        title="تعديل"
        aria-label="تعديل"
      >
        <Pencil className="w-3.5 h-3.5 text-navy/70" />
      </button>
      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          className="h-9 w-9 rounded-[10px] bg-ivory hover:bg-rose-soft ring-1 ring-navy/8 hover:ring-rose/30 flex items-center justify-center pressable cursor-pointer transition-colors"
          title="حذف"
          aria-label="حذف"
        >
          <Trash2 className="w-3.5 h-3.5 text-rose" />
        </button>
      )}
    </div>
  )
}

export default function AdminDashboardPage() {
  const { user, loading: authLoading, login, logout } = useAuth()
  const [active, setActive] = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [userSearch, setUserSearch] = useState('')
  const [debouncedUserSearch, setDebouncedUserSearch] = useState('')
  const [usersPage, setUsersPage] = useState(1)
  const [brandsPage, setBrandsPage] = useState(1)
  const [eventsPage, setEventsPage] = useState(1)
  const [consultationsPage, setConsultationsPage] = useState(1)
  const [courseRegsPage, setCourseRegsPage] = useState(1)
  const [courseRegFilter, setCourseRegFilter] = useState('')
  const [telegramTestBusy, setTelegramTestBusy] = useState(false)
  const [telegramTestHint, setTelegramTestHint] = useState<string | null>(null)
  const [editor, setEditor] = useState<Editor>(null)
  const allowed = canAccessAdminPanel(user?.role)
  const financeAllowed = canAccessFinance(user?.role)
  const visibleNavGroups = navGroups.filter((g) => !g.financeOnly || financeAllowed)
  const visibleNav = visibleNavGroups.flatMap((g) => g.items)
  const { reduce } = useMotionSafe()
  const activeNav = visibleNav.find((i) => i.id === active) || visibleNav[0]

  useEffect(() => {
    if (!financeAllowed && active === 'revenue') setActive('overview')
  }, [financeAllowed, active])

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedUserSearch(userSearch.trim()), 320)
    return () => window.clearTimeout(t)
  }, [userSearch])

  useEffect(() => {
    setUsersPage(1)
  }, [debouncedUserSearch])

  useEffect(() => {
    setUsersPage(1)
    setBrandsPage(1)
    setEventsPage(1)
    setConsultationsPage(1)
    setCourseRegsPage(1)
  }, [active])

  const {
    data: overview,
    loading: overviewLoading,
    error: overviewError,
    reload: reloadOverview,
  } = useAsyncData(
    () => (allowed ? adminApi.overview() : Promise.resolve(null)),
    [user?.id, user?.role, allowed],
  )

  const {
    data: revenue,
    loading: revenueLoading,
    error: revenueError,
    reload: reloadRevenue,
  } = useAsyncData(
    () => (allowed && financeAllowed && active === 'revenue' ? adminApi.revenue() : Promise.resolve(null)),
    [user?.id, user?.role, active, financeAllowed],
  )

  const {
    data: usersPayload,
    loading: usersLoading,
    error: usersError,
    reload: reloadUsers,
  } = useAsyncData(
    () =>
      allowed && active === 'users'
        ? adminApi.users({
            page: usersPage,
            limit: ADMIN_PAGE_SIZE,
            search: debouncedUserSearch || undefined,
          })
        : Promise.resolve({ data: [] }),
    [user?.id, user?.role, active, usersPage, debouncedUserSearch],
  )

  const {
    data: brandsPayload,
    loading: brandsLoading,
    error: brandsError,
    reload: reloadBrands,
  } = useAsyncData(
    () =>
      allowed && active === 'brands'
        ? adminApi.brands({ page: brandsPage, limit: ADMIN_PAGE_SIZE })
        : Promise.resolve({ data: [] }),
    [user?.id, user?.role, active, brandsPage],
  )

  const { data: membersPayload } = useAsyncData(
    () => (allowed && active === 'brands' ? catalogApi.members({ limit: 100 }) : Promise.resolve({ data: [] })),
    [user?.id, user?.role, active],
  )

  const {
    data: eventsPayload,
    loading: eventsLoading,
    error: eventsError,
    reload: reloadEvents,
  } = useAsyncData(
    () =>
      allowed && active === 'events'
        ? adminApi.events({ page: eventsPage, limit: ADMIN_PAGE_SIZE })
        : Promise.resolve({ data: [] }),
    [user?.id, user?.role, active, eventsPage],
  )

  const {
    data: partners,
    loading: partnersLoading,
    error: partnersError,
    reload: reloadPartners,
  } = useAsyncData(
    () => (allowed && (active === 'partnerships' || active === 'overview') ? adminApi.partners() : Promise.resolve([])),
    [user?.id, user?.role, active],
  )

  const {
    data: tiers,
    loading: tiersLoading,
    error: tiersError,
    reload: reloadTiers,
  } = useAsyncData(
    () => (allowed && active === 'partnerships' ? adminApi.tiers() : Promise.resolve([])),
    [user?.id, user?.role, active],
  )

  const {
    data: inquiries,
    loading: inquiriesLoading,
    error: inquiriesError,
    reload: reloadInquiries,
  } = useAsyncData(
    () =>
      allowed && (active === 'partnerships' || active === 'overview')
        ? adminApi.partnershipInquiries()
        : Promise.resolve([] as PartnershipInquiry[]),
    [user?.id, user?.role, active],
  )

  const {
    data: plans,
    loading: plansLoading,
    error: plansError,
    reload: reloadPlans,
  } = useAsyncData(
    () => (allowed && (active === 'plans' || active === 'overview') ? adminApi.plans() : Promise.resolve([])),
    [user?.id, user?.role, active],
  )

  const {
    data: stories,
    loading: storiesLoading,
    error: storiesError,
    reload: reloadStories,
  } = useAsyncData(
    () => (allowed && active === 'content' ? adminApi.stories() : Promise.resolve([])),
    [user?.id, user?.role, active],
  )

  const {
    data: cards,
    loading: cardsLoading,
    error: cardsError,
    reload: reloadCards,
  } = useAsyncData(
    () => (allowed && active === 'content' ? adminApi.communityCards() : Promise.resolve([])),
    [user?.id, user?.role, active],
  )

  const {
    data: stats,
    loading: statsLoading,
    error: statsError,
    reload: reloadStats,
  } = useAsyncData(
    () => (allowed && active === 'content' ? adminApi.stats() : Promise.resolve([])),
    [user?.id, user?.role, active],
  )

  const {
    data: categories,
    loading: categoriesLoading,
    error: categoriesError,
    reload: reloadCategories,
  } = useAsyncData(
    () => (allowed && active === 'content' ? adminApi.serviceCategories() : Promise.resolve([])),
    [user?.id, user?.role, active],
  )

  const {
    data: cmsPrograms,
    loading: programsLoading,
    error: programsError,
    reload: reloadPrograms,
  } = useAsyncData(
    () => (allowed && active === 'content' ? adminApi.programs() : Promise.resolve([])),
    [user?.id, user?.role, active],
  )

  const {
    data: cmsOpportunities,
    loading: opportunitiesLoading,
    error: opportunitiesError,
    reload: reloadOpportunities,
  } = useAsyncData(
    () => (allowed && active === 'content' ? adminApi.opportunities() : Promise.resolve([])),
    [user?.id, user?.role, active],
  )

  const {
    data: announcements,
    loading: announcementsLoading,
    error: announcementsError,
    reload: reloadAnnouncements,
  } = useAsyncData(
    () => (allowed && active === 'content' ? adminApi.announcements() : Promise.resolve([])),
    [user?.id, user?.role, active],
  )

  const {
    data: consultationsPayload,
    loading: consultationsLoading,
    error: consultationsError,
    reload: reloadConsultations,
  } = useAsyncData(
    () =>
      allowed && active === 'consultations'
        ? adminApi.consultations({ page: consultationsPage, limit: ADMIN_PAGE_SIZE })
        : Promise.resolve({ data: [] as Consultation[], meta: undefined }),
    [user?.id, user?.role, active, consultationsPage],
  )

  const {
    data: adminCourses,
    loading: coursesLoading,
    error: coursesError,
    reload: reloadCourses,
  } = useAsyncData(
    () => (allowed && active === 'courses' ? adminApi.courses() : Promise.resolve([])),
    [user?.id, user?.role, active],
  )

  const {
    data: courseRegsPayload,
    loading: courseRegsLoading,
    error: courseRegsError,
    reload: reloadCourseRegs,
  } = useAsyncData(
    () =>
      allowed && active === 'courses'
        ? adminApi.courseRegistrations({
            page: courseRegsPage,
            limit: ADMIN_PAGE_SIZE,
            ...(courseRegFilter ? { courseId: courseRegFilter } : {}),
          })
        : Promise.resolve({ data: [] as CourseRegistration[], meta: undefined }),
    [user?.id, user?.role, active, courseRegsPage, courseRegFilter],
  )

  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({})

  if (authLoading) {
    return (
      <AdminChrome>
        <SeoHead
          title={routeSeo.admin.title}
          description={routeSeo.admin.description}
          path={routeSeo.admin.path}
          noindex
        />
        <LoadingBlock />
      </AdminChrome>
    )
  }

  if (!user) {
    return (
      <AdminChrome>
        <SeoHead
          title={routeSeo.admin.title}
          description={routeSeo.admin.description}
          path={routeSeo.admin.path}
          noindex
        />
        <LoginForm
          hint={import.meta.env.DEV ? 'admin@raida.local / Password123!' : 'أدخل بيانات حسابك الإداري'}
          onSubmit={async (email, password) => {
            const result = await login(email, password)
            setAuthFlash({
              kind: 'login',
              name: result.profile?.name,
              role: result.user.role,
            })
          }}
        />
      </AdminChrome>
    )
  }

  if (!canAccessAdminPanel(user.role)) {
    return (
      <AdminChrome onLogout={() => logout()} userEmail={user.email}>
        <SeoHead
          title={routeSeo.admin.title}
          description={routeSeo.admin.description}
          path={routeSeo.admin.path}
          noindex
        />
        <div className="h-full flex items-center justify-center px-4">
          <div className="bg-white rounded-[22px] p-8 hairline shadow-sm max-w-md text-center space-y-4">
            <div className="mx-auto w-14 h-14 rounded-[16px] bg-navy flex items-center justify-center ring-1 ring-gold/25">
              <Shield className="w-6 h-6 text-gold" />
            </div>
            <h2 className="text-lg font-extrabold text-navy tracking-[-0.02em]">غير مصرح بالدخول</h2>
            <p className="text-sm text-muted leading-relaxed">
              هذا الحساب لا يملك صلاحيات إدارية. إن كنتِ تحتاجين وصولاً، تواصلي مع المديرة العليا.
            </p>
            <Button to="/" target="_blank" rel="noreferrer" variant="gold" size="sm">
              زيارة الموقع
            </Button>
          </div>
        </div>
      </AdminChrome>
    )
  }

  const users = usersPayload?.data ?? []
  const usersMeta = usersPayload?.meta
  const brands = brandsPayload?.data ?? []
  const brandsMeta = brandsPayload?.meta
  const events = eventsPayload?.data ?? []
  const eventsMeta = eventsPayload?.meta
  const partnerList = partners ?? []
  const tierList = tiers ?? []
  const inquiryList = inquiries ?? []
  const planList = plans ?? []
  const storyList = stories ?? []
  const cardList = cards ?? []
  const statList = stats ?? []
  const categoryList = categories ?? []
  const programList = cmsPrograms ?? []
  const opportunityList = cmsOpportunities ?? []
  const announcementList = announcements ?? []
  const consultationList = consultationsPayload?.data ?? []
  const consultationsMeta = consultationsPayload?.meta
  const courseList = adminCourses ?? []
  const courseRegList = courseRegsPayload?.data ?? []
  const courseRegsMeta = courseRegsPayload?.meta
  const memberOptions = (membersPayload?.data ?? []).map((m) => ({ value: m.id, label: m.name }))
  const recentMembers = overview?.recentMembers ?? []
  const recentConsultations = overview?.recentConsultations ?? []
  const planDistribution = overview?.planDistribution ?? []
  const kpis = overview?.kpis

  const tabLoading =
    ((active === 'overview' || active === 'plans') && (overviewLoading || plansLoading)) ||
    (active === 'users' && (usersLoading || overviewLoading)) ||
    (active === 'brands' && brandsLoading) ||
    (active === 'events' && eventsLoading) ||
    (active === 'partnerships' && (partnersLoading || tiersLoading || inquiriesLoading)) ||
    (active === 'consultations' && consultationsLoading) ||
    (active === 'courses' && (coursesLoading || courseRegsLoading)) ||
    (active === 'content' &&
      (storiesLoading ||
        cardsLoading ||
        statsLoading ||
        categoriesLoading ||
        programsLoading ||
        opportunitiesLoading ||
        announcementsLoading)) ||
    (active === 'revenue' && revenueLoading)

  const tabError =
    ((active === 'overview' || active === 'plans') && (overviewError || plansError)) ||
    (active === 'users' && (usersError || overviewError)) ||
    (active === 'brands' && brandsError) ||
    (active === 'events' && eventsError) ||
    (active === 'partnerships' && (partnersError || tiersError || inquiriesError)) ||
    (active === 'consultations' && consultationsError) ||
    (active === 'courses' && (coursesError || courseRegsError)) ||
    (active === 'content' &&
      (storiesError ||
        cardsError ||
        statsError ||
        categoriesError ||
        programsError ||
        opportunitiesError ||
        announcementsError)) ||
    (active === 'revenue' && revenueError) ||
    null

  const reloadActive = () => {
    if (active === 'overview') {
      reloadOverview()
      reloadRevenue()
      reloadPlans()
    }
    if (active === 'users') {
      reloadUsers()
      reloadOverview()
    }
    if (active === 'brands') reloadBrands()
    if (active === 'events') reloadEvents()
    if (active === 'partnerships') {
      reloadPartners()
      reloadTiers()
      reloadInquiries()
    }
    if (active === 'consultations') reloadConsultations()
    if (active === 'courses') {
      reloadCourses()
      reloadCourseRegs()
    }
    if (active === 'plans') {
      reloadOverview()
      reloadPlans()
    }
    if (active === 'content') {
      reloadStories()
      reloadCards()
      reloadStats()
      reloadCategories()
      reloadPrograms()
      reloadOpportunities()
    }
    if (active === 'revenue') reloadRevenue()
  }

  const kpiCards = [
    { label: 'عضوات معتمدات', value: String(kpis?.members ?? '—'), icon: UserCheck },
    { label: 'زائرات', value: String(kpis?.guests ?? '—'), icon: Users },
    { label: 'بانتظار الموافقة', value: String(kpis?.pendingMemberships ?? '—'), icon: Clock },
    { label: 'استشارات جديدة', value: String(kpis?.consultationsNew ?? '—'), icon: Inbox },
    { label: 'العلامات', value: String(kpis?.brands ?? '—'), icon: Building2 },
    { label: 'فعاليات منشورة', value: String(kpis?.activeEvents ?? '—'), icon: Calendar },
    { label: 'الشركاء', value: String(kpis?.partners ?? '—'), icon: Handshake },
    { label: 'الإعلانات', value: String(kpis?.announcements ?? '—'), icon: Megaphone },
    { label: 'الفرص', value: String(kpis?.opportunities ?? '—'), icon: Trophy },
    { label: 'البرامج', value: String(kpis?.programs ?? '—'), icon: BookOpen },
    { label: 'فريق العمل', value: String(kpis?.workers ?? '—'), icon: Sparkles },
    { label: 'كل الاستشارات', value: String(kpis?.consultationsTotal ?? '—'), icon: MessageSquare },
  ]

  const userStatCards = [
    {
      label: 'إجمالي المستخدمات',
      value: String(usersMeta?.total ?? kpis?.totalUsers ?? '—'),
      icon: Users,
    },
    {
      label: 'عضوات معتمدات',
      value: String(kpis?.members ?? '—'),
      icon: UserCheck,
    },
    {
      label: 'بانتظار الموافقة',
      value: String(kpis?.pendingMemberships ?? '—'),
      icon: Clock,
    },
    {
      label: 'زائرات',
      value: String(kpis?.guests ?? '—'),
      icon: CreditCard,
    },
  ]

  const userPlanStats = (['BUSINESS', 'EXPERT', 'ACADEMY'] as const).map((plan) => {
    const fromOverview = planDistribution.find((row) => row.plan === plan)
    return {
      plan,
      count: Number(fromOverview?.count ?? 0),
    }
  })
  const userPlanTotal = userPlanStats.reduce((sum, p) => sum + p.count, 0) || 1

  const totalPlanCount = planDistribution.reduce((sum, p) => sum + Number(p.count), 0) || 1
  const maxRevenue = Math.max(1, ...(revenue?.breakdown.map((row) => row.monthlyRevenue) ?? [1]))

  const userFields = (creating: boolean, currentRole?: string): AdminField[] => [
    ...(creating
      ? [
          { name: 'email', label: 'البريد الإلكتروني', type: 'email' as const, required: true },
          { name: 'password', label: 'كلمة المرور', type: 'password' as const, required: true, hint: '10 أحرف على الأقل' },
        ]
      : []),
    { name: 'name', label: 'الاسم', required: creating },
    { name: 'phone', label: 'رقم الهاتف', required: creating },
    { name: 'title', label: 'المسمى' },
    { name: 'specialty', label: 'التخصص' },
    { name: 'city', label: 'المدينة' },
    { name: 'wilaya', label: 'الولاية' },
    { name: 'category', label: 'التصنيف' },
    { name: 'image', label: 'صورة الملف', type: 'image' },
    { name: 'cover', label: 'صورة الغلاف', type: 'image' },
    ...(!currentRole ||
    currentRole === 'member' ||
    currentRole === 'guest' ||
    (currentRole === 'worker' && financeAllowed)
      ? [
          {
            name: 'role',
            label: 'الدور',
            type: 'select' as const,
            options: [
              { value: 'guest', label: 'زائرة' },
              { value: 'member', label: 'عضوة' },
              ...(financeAllowed ? [{ value: 'worker', label: 'موظفة' }] : []),
              ...(user?.role === 'super_admin' ? [{ value: 'admin', label: 'مديرة' }] : []),
            ],
          },
        ]
      : []),
    {
      name: 'plan',
      label: 'الخطة',
      type: 'select',
      options: [
        { value: 'BUSINESS', label: PLAN_LABELS.BUSINESS },
        { value: 'EXPERT', label: PLAN_LABELS.EXPERT },
        { value: 'ACADEMY', label: PLAN_LABELS.ACADEMY },
      ],
    },
    {
      name: 'membership_status',
      label: 'حالة العضوية',
      type: 'select',
      options: [
        { value: 'none', label: MEMBERSHIP_STATUS_LABELS.none },
        { value: 'pending', label: MEMBERSHIP_STATUS_LABELS.pending },
        { value: 'approved', label: MEMBERSHIP_STATUS_LABELS.approved },
        { value: 'rejected', label: MEMBERSHIP_STATUS_LABELS.rejected },
      ],
    },
    { name: 'is_active', label: 'الحساب نشط', type: 'toggle' },
  ]

  const brandFields: AdminField[] = [
    { name: 'name', label: 'اسم العلامة', required: true },
    { name: 'category', label: 'التصنيف', required: true },
    { name: 'description', label: 'الوصف', type: 'textarea', required: true },
    { name: 'story', label: 'القصة', type: 'textarea' },
    { name: 'logo', label: 'الشعار', type: 'image' },
    { name: 'cover', label: 'الغلاف', type: 'image' },
    { name: 'products', label: 'المنتجات (سطر لكل عنصر)', type: 'lines' },
    { name: 'services', label: 'الخدمات (سطر لكل عنصر)', type: 'lines' },
    { name: 'founder_id', label: 'المؤسسة', type: 'select', options: memberOptions },
    { name: 'is_active', label: 'نشطة', type: 'toggle' },
  ]

  const eventFields: AdminField[] = [
    { name: 'title', label: 'العنوان', required: true },
    { name: 'date', label: 'التاريخ', required: true },
    { name: 'time', label: 'الوقت' },
    { name: 'location', label: 'المكان', required: true },
    { name: 'category', label: 'التصنيف', required: true },
    ...(financeAllowed ? [{ name: 'price', label: 'السعر' } as AdminField] : []),
    { name: 'capacity', label: 'السعة', type: 'number' },
    { name: 'image', label: 'صورة الفعالية', type: 'image' },
    { name: 'registration_url', label: 'رابط منصة التسجيل' },
    { name: 'description', label: 'الوصف', type: 'textarea', required: true },
    { name: 'is_published', label: 'منشورة', type: 'toggle' },
  ]

  const partnerFields: AdminField[] = [
    { name: 'name', label: 'الاسم', required: true },
    { name: 'type', label: 'النوع', required: true },
    { name: 'logo', label: 'الشعار', type: 'image' },
    { name: 'website', label: 'الموقع' },
    { name: 'is_active', label: 'نشط', type: 'toggle' },
  ]

  const tierFields: AdminField[] = [
    { name: 'name', label: 'الاسم (EN)', required: true },
    { name: 'name_ar', label: 'الاسم بالعربية', required: true },
    { name: 'description', label: 'الوصف', type: 'textarea', required: true },
    { name: 'benefits', label: 'المزايا (سطر لكل ميزة)', type: 'lines' },
    { name: 'color', label: 'اللون' },
    { name: 'sort_order', label: 'الترتيب', type: 'number' },
  ]

  const planFields = (creating: boolean): AdminField[] => [
    ...(creating
      ? [
          {
            name: 'name',
            label: 'مفتاح الخطة',
            type: 'select' as const,
            required: true,
            options: [
              { value: 'BUSINESS', label: PLAN_LABELS.BUSINESS },
              { value: 'EXPERT', label: PLAN_LABELS.EXPERT },
              { value: 'ACADEMY', label: PLAN_LABELS.ACADEMY },
            ],
          },
        ]
      : []),
    { name: 'name_ar', label: 'الاسم بالعربية', required: true },
    ...(financeAllowed
      ? ([
          { name: 'price', label: 'سعر الإطلاق / الحالي', required: true },
          { name: 'original_price', label: 'السعر الأصلي' },
          { name: 'launch_price', label: 'سعر الإطلاق' },
          { name: 'launch_savings', label: 'قيمة التوفير' },
        ] as AdminField[])
      : []),
    { name: 'period', label: 'الفترة', required: true },
    { name: 'description', label: 'الوصف', type: 'textarea', required: true },
    { name: 'features', label: 'المزايا (سطر لكل ميزة)', type: 'lines' },
    { name: 'cta', label: 'نص الزر', required: true },
    { name: 'highlighted', label: 'خطة مميزة', type: 'toggle' },
    { name: 'grants_access', label: 'تمنح دخول لوحة العضوة', type: 'toggle' },
    { name: 'is_active', label: 'ظاهرة في الموقع', type: 'toggle' },
  ]

  const programFields: AdminField[] = [
    {
      name: 'kind',
      label: 'النوع',
      type: 'select',
      options: [
        { value: 'annual', label: 'سنوي' },
        { value: 'specialized', label: 'متخصص' },
      ],
    },
    { name: 'number', label: 'الرقم' },
    { name: 'title', label: 'العنوان', required: true },
    { name: 'description', label: 'الوصف', type: 'textarea' },
    { name: 'trainer', label: 'المدربة' },
    { name: 'duration', label: 'المدة' },
    { name: 'mode', label: 'النمط' },
    { name: 'level', label: 'المستوى' },
    ...(financeAllowed
      ? ([
          { name: 'member_price', label: 'سعر العضوات' },
          { name: 'public_price', label: 'السعر العام' },
        ] as AdminField[])
      : []),
    { name: 'field', label: 'المجال' },
    { name: 'month', label: 'الشهر' },
    { name: 'sort_order', label: 'الترتيب', type: 'number' },
    { name: 'is_published', label: 'منشور', type: 'toggle' },
  ]

  const opportunityFields: AdminField[] = [
    { name: 'type', label: 'النوع', required: true },
    { name: 'title', label: 'العنوان', required: true },
    { name: 'description', label: 'الوصف', type: 'textarea', required: true },
    { name: 'deadline', label: 'آخر أجل (YYYY-MM-DD)' },
    { name: 'apply_url', label: 'رابط التقديم' },
    { name: 'sort_order', label: 'الترتيب', type: 'number' },
    { name: 'is_published', label: 'منشور', type: 'toggle' },
  ]

  const announcementFields: AdminField[] = [
    { name: 'title', label: 'العنوان', required: true },
    { name: 'excerpt', label: 'المقتطف', type: 'textarea' },
    { name: 'body', label: 'نص الإعلان', type: 'textarea', required: true },
    { name: 'category', label: 'التصنيف', required: true },
    { name: 'source', label: 'المصدر' },
    { name: 'image', label: 'صورة الإعلان', type: 'image' },
    { name: 'published_at', label: 'تاريخ النشر (YYYY-MM-DD)' },
    { name: 'sort_order', label: 'الترتيب', type: 'number' },
    { name: 'featured', label: 'مميز', type: 'toggle' },
    { name: 'is_published', label: 'منشور', type: 'toggle' },
  ]

  const courseFields: AdminField[] = [
    { name: 'title', label: 'عنوان الدورة', required: true },
    { name: 'slug', label: 'الرابط (slug) — اختياري' },
    { name: 'summary', label: 'ملخص قصير', type: 'textarea' },
    { name: 'description', label: 'الوصف التفصيلي', type: 'textarea' },
    { name: 'trainer', label: 'المدربة' },
    { name: 'duration', label: 'المدة' },
    { name: 'mode', label: 'النمط (حضوري / أونلاين)' },
    { name: 'location', label: 'المكان' },
    { name: 'start_date', label: 'تاريخ البداية' },
    { name: 'end_date', label: 'تاريخ النهاية' },
    { name: 'price', label: 'السعر للعامة' },
    { name: 'member_price', label: 'سعر الأعضاء' },
    { name: 'field', label: 'المجال' },
    { name: 'capacity', label: 'السعة', type: 'number' },
    {
      name: 'image',
      label: 'صورة الدورة',
      type: 'image',
      aspectRatio: '4 / 5',
      hint: 'أبعاد منشور إنستغرام: 1080×1350 بكسل (نسبة 4:5)',
    },
    { name: 'sort_order', label: 'الترتيب', type: 'number' },
    { name: 'registration_open', label: 'التسجيل مفتوح', type: 'toggle' },
    { name: 'is_published', label: 'منشور', type: 'toggle' },
  ]

  const storyFields: AdminField[] = [
    { name: 'title', label: 'العنوان', required: true },
    { name: 'excerpt', label: 'المقتطف', type: 'textarea', required: true },
    { name: 'author', label: 'الكاتبة', required: true },
    { name: 'category', label: 'التصنيف', required: true },
    { name: 'image', label: 'صورة القصة', type: 'image' },
    { name: 'featured', label: 'مميزة', type: 'toggle' },
    { name: 'is_published', label: 'منشورة', type: 'toggle' },
  ]

  const cardFields: AdminField[] = [
    { name: 'title', label: 'العنوان', required: true },
    { name: 'description', label: 'الوصف', type: 'textarea', required: true },
    { name: 'icon', label: 'الأيقونة', required: true },
    { name: 'color', label: 'اللون', required: true },
    { name: 'sort_order', label: 'الترتيب', type: 'number' },
  ]

  const statFields: AdminField[] = [
    { name: 'label', label: 'التسمية', required: true },
    { name: 'value', label: 'القيمة', type: 'number', required: true },
    { name: 'suffix', label: 'اللاحقة' },
    { name: 'sort_order', label: 'الترتيب', type: 'number' },
  ]

  const categoryFields: AdminField[] = [
    { name: 'name', label: 'الاسم', required: true },
    { name: 'icon', label: 'الأيقونة', required: true },
    { name: 'count', label: 'العدد', type: 'number' },
    { name: 'sort_order', label: 'الترتيب', type: 'number' },
  ]

  const editorConfig = (() => {
    if (!editor) return null
    if (editor.kind === 'user') {
      const creating = !editor.item
      return {
        title: creating ? 'إضافة عضوة' : 'تعديل عضوة',
        fields: userFields(creating, editor.item?.role),
        initial: editor.item
          ? {
              name: editor.item.profile?.name,
              phone: editor.item.profile?.phone,
              title: editor.item.profile?.title,
              specialty: editor.item.profile?.specialty,
              city: editor.item.profile?.city,
              wilaya: editor.item.profile?.wilaya,
              category: editor.item.profile?.category,
              image: editor.item.profile?.image,
              cover: editor.item.profile?.cover,
              role: editor.item.role,
              plan: editor.item.plan,
              membership_status: editor.item.membershipStatus || 'none',
              is_active: editor.item.isActive,
            }
          : { role: 'guest', plan: '', membership_status: 'none', is_active: true },
        submit: (values: Record<string, unknown>) =>
          creating ? adminApi.createUser(values) : adminApi.updateUser(editor.item!.id, values),
        reload: reloadUsers,
      }
    }
    if (editor.kind === 'brand') {
      return {
        title: editor.item ? 'تعديل علامة' : 'إضافة علامة',
        fields: brandFields,
        initial: editor.item
          ? { ...editor.item, founder_id: editor.item.founderId, is_active: editor.item.isActive !== false }
          : { is_active: true },
        submit: (values: Record<string, unknown>) =>
          editor.item ? adminApi.updateBrand(editor.item.id, values) : adminApi.createBrand(values),
        reload: reloadBrands,
      }
    }
    if (editor.kind === 'event') {
      return {
        title: editor.item ? 'تعديل فعالية' : 'إنشاء فعالية',
        fields: eventFields,
        initial: editor.item
          ? {
              ...editor.item,
              is_published: editor.item.isPublished !== false,
              registration_url: editor.item.registrationUrl || '',
            }
          : { is_published: true },
        submit: (values: Record<string, unknown>) =>
          editor.item ? adminApi.updateEvent(editor.item.id, values) : adminApi.createEvent(values),
        reload: reloadEvents,
      }
    }
    if (editor.kind === 'partner') {
      return {
        title: editor.item ? 'تعديل شريك' : 'إضافة شريك',
        fields: partnerFields,
        initial: editor.item ? { ...editor.item, is_active: editor.item.isActive !== false } : { is_active: true },
        submit: (values: Record<string, unknown>) =>
          adminApi.upsertPartner(editor.item ? { id: editor.item.id, ...values } : values),
        reload: reloadPartners,
      }
    }
    if (editor.kind === 'tier') {
      return {
        title: editor.item ? 'تعديل مستوى شراكة' : 'إضافة مستوى شراكة',
        fields: tierFields,
        initial: editor.item
          ? { ...editor.item, name_ar: editor.item.nameAr, sort_order: editor.item.sortOrder }
          : {},
        submit: (values: Record<string, unknown>) =>
          adminApi.upsertTier(editor.item ? { id: editor.item.id, ...values } : values),
        reload: reloadTiers,
      }
    }
    if (editor.kind === 'plan') {
      const creating = !editor.item
      return {
        title: creating
          ? 'إضافة خطة عضوية'
          : `تعديل خطة ${planLabel[editor.item?.name || ''] || editor.item?.name}`,
        fields: planFields(creating),
        initial: editor.item
          ? {
              name_ar: editor.item.nameAr,
              price: editor.item.price,
              original_price: editor.item.originalPrice || '',
              launch_price: editor.item.launchPrice || '',
              launch_savings: editor.item.launchSavings || '',
              period: editor.item.period,
              description: editor.item.description,
              features: editor.item.features,
              cta: editor.item.cta,
              highlighted: editor.item.highlighted,
              grants_access: editor.item.grantsAccess !== false,
              is_active: editor.item.isActive !== false,
            }
          : {
              name: 'BUSINESS',
              period: 'السنة',
              cta: 'اطلبي العضوية',
              highlighted: false,
              grants_access: true,
              is_active: true,
            },
        submit: (values: Record<string, unknown>) =>
          creating ? adminApi.createPlan(values) : adminApi.updatePlan(editor.item!.id, values),
        reload: () => {
          reloadPlans()
          reloadOverview()
        },
      }
    }
    if (editor.kind === 'story') {
      return {
        title: editor.item ? 'تعديل قصة نجاح' : 'إضافة قصة نجاح',
        fields: storyFields,
        initial: editor.item
          ? { ...editor.item, is_published: editor.item.isPublished !== false }
          : { featured: false, is_published: true },
        submit: (values: Record<string, unknown>) =>
          adminApi.upsertStory(editor.item ? { id: editor.item.id, ...values } : values),
        reload: reloadStories,
      }
    }
    if (editor.kind === 'card') {
      return {
        title: editor.item ? 'تعديل بطاقة مجتمع' : 'إضافة بطاقة مجتمع',
        fields: cardFields,
        initial: editor.item ? { ...editor.item, sort_order: editor.item.sortOrder } : {},
        submit: (values: Record<string, unknown>) =>
          adminApi.upsertCommunityCard(editor.item ? { id: editor.item.id, ...values } : values),
        reload: reloadCards,
      }
    }
    if (editor.kind === 'stat') {
      return {
        title: editor.item ? 'تعديل إحصائية' : 'إضافة إحصائية',
        fields: statFields,
        initial: editor.item ? { ...editor.item, sort_order: editor.item.sortOrder } : {},
        submit: (values: Record<string, unknown>) =>
          adminApi.upsertStat(editor.item ? { id: editor.item.id, ...values } : values),
        reload: reloadStats,
      }
    }
    if (editor.kind === 'program') {
      return {
        title: editor.item ? 'تعديل برنامج' : 'إضافة برنامج',
        fields: programFields,
        initial: editor.item
          ? {
              ...editor.item,
              member_price: editor.item.memberPrice,
              public_price: editor.item.publicPrice,
              sort_order: editor.item.sortOrder,
              is_published: editor.item.isPublished !== false,
            }
          : { kind: 'specialized', is_published: true },
        submit: (values: Record<string, unknown>) =>
          adminApi.upsertProgram(editor.item ? { id: editor.item.id, ...values } : values),
        reload: reloadPrograms,
      }
    }
    if (editor.kind === 'opportunity') {
      return {
        title: editor.item ? 'تعديل فرصة' : 'إضافة فرصة',
        fields: opportunityFields,
        initial: editor.item
          ? {
              ...editor.item,
              apply_url: editor.item.applyUrl,
              sort_order: editor.item.sortOrder,
              is_published: editor.item.isPublished !== false,
            }
          : { is_published: true },
        submit: (values: Record<string, unknown>) =>
          adminApi.upsertOpportunity(editor.item ? { id: editor.item.id, ...values } : values),
        reload: reloadOpportunities,
      }
    }
    if (editor.kind === 'announcement') {
      return {
        title: editor.item ? 'تعديل إعلان' : 'إضافة إعلان',
        fields: announcementFields,
        initial: editor.item
          ? {
              ...editor.item,
              published_at: editor.item.publishedAt,
              sort_order: editor.item.sortOrder,
              is_published: editor.item.isPublished !== false,
            }
          : {
              category: 'إعلان',
              featured: false,
              is_published: true,
              published_at: new Date().toISOString().slice(0, 10),
            },
        submit: (values: Record<string, unknown>) =>
          adminApi.upsertAnnouncement(editor.item ? { id: editor.item.id, ...values } : values),
        reload: reloadAnnouncements,
      }
    }
    if (editor.kind === 'course') {
      return {
        title: editor.item ? 'تعديل دورة' : 'إعلان دورة جديدة',
        fields: courseFields,
        initial: editor.item
          ? {
              title: editor.item.title,
              slug: editor.item.slug,
              summary: editor.item.summary,
              description: editor.item.description,
              trainer: editor.item.trainer,
              duration: editor.item.duration,
              mode: editor.item.mode,
              location: editor.item.location,
              start_date: editor.item.startDate,
              end_date: editor.item.endDate,
              price: editor.item.price,
              member_price: editor.item.memberPrice,
              field: editor.item.field,
              capacity: editor.item.capacity,
              image: editor.item.image,
              sort_order: editor.item.sortOrder,
              registration_open: editor.item.registrationOpen !== false,
              is_published: editor.item.isPublished !== false,
            }
          : {
              registration_open: true,
              is_published: true,
              sort_order: 0,
            },
        submit: (values: Record<string, unknown>) =>
          adminApi.upsertCourse(editor.item ? { id: editor.item.id, ...values } : values),
        reload: reloadCourses,
      }
    }
    return {
      title: editor.item ? 'تعديل تصنيف خدمة' : 'إضافة تصنيف خدمة',
      fields: categoryFields,
      initial: editor.item ? { ...editor.item, sort_order: editor.item.sortOrder } : {},
      submit: (values: Record<string, unknown>) =>
        adminApi.upsertServiceCategory(editor.item ? { id: editor.item.id, ...values } : values),
      reload: reloadCategories,
    }
  })()

  return (
    <AdminChrome
      onLogout={() => logout()}
      userEmail={user.email}
      leading={
        <button
          type="button"
          className="lg:hidden h-10 w-10 rounded-full bg-white hairline flex items-center justify-center pressable text-navy"
          onClick={() => setSidebarOpen(true)}
          aria-label="فتح القائمة"
        >
          <Menu className="w-4 h-4" />
        </button>
      }
    >
      <SeoHead
        title={routeSeo.admin.title}
        description={routeSeo.admin.description}
        path={routeSeo.admin.path}
        noindex
      />
      {editor?.kind === 'user' && editor.item ? (
        <AdminMemberProfileEditor
          user={editor.item}
          financeAllowed={financeAllowed}
          canAssignAdmin={user?.role === 'super_admin'}
          onClose={() => setEditor(null)}
          onSaved={() => reloadUsers()}
          onDeleted={() => {
            setEditor(null)
            reloadUsers()
          }}
        />
      ) : editor && editorConfig ? (
        <AdminEditor
          title={editorConfig.title}
          fields={editorConfig.fields}
          initial={editorConfig.initial}
          onClose={() => setEditor(null)}
          onSubmit={async (values) => {
            await editorConfig.submit(values)
            editorConfig.reload()
          }}
        />
      ) : null}

      <div className="h-full flex min-h-0">
        {/* Desktop sidebar */}
        <aside className="hidden lg:flex w-[268px] shrink-0 flex-col border-l border-navy/[0.07] bg-[#0A1328] text-white">
          <div className="px-4 pt-5 pb-3">
            <p className="text-[10px] font-semibold tracking-[0.2em] text-gold/80 uppercase">Console</p>
            <p className="mt-1 text-[13px] text-white/55 leading-snug">
              {financeAllowed ? 'إدارة RAIDA بالكامل من مكان واحد' : 'لوحة تشغيل فريق العمل — بدون بيانات مالية'}
            </p>
            {!financeAllowed && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-gold/90 bg-gold/10 ring-1 ring-gold/20 rounded-full px-2.5 py-1">
                <Shield className="w-3 h-3" /> دور الموظفة
              </p>
            )}
          </div>
          <nav className="flex-1 overflow-y-auto px-2.5 pb-4 space-y-4">
            {visibleNavGroups.map((group) => (
              <div key={group.label}>
                <p className="px-3 mb-1.5 text-[10px] font-semibold tracking-[0.14em] text-white/35 uppercase">
                  {group.label}
                </p>
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon
                    const isActive = active === item.id
                    const badgeCount =
                      item.id === 'partnerships'
                        ? inquiryList.filter((q) => q.status === 'new').length
                        : item.id === 'consultations'
                          ? Number(kpis?.consultationsNew ?? 0)
                          : 0
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActive(item.id)}
                        className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-[12px] text-[13px] font-medium transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-white/10 text-white shadow-sm ring-1 ring-white/10'
                            : 'text-white/55 hover:bg-white/[0.06] hover:text-white'
                        }`}
                      >
                        {isActive && (
                          <span className="absolute right-0 top-1/2 -translate-y-1/2 w-0.5 h-6 rounded-full bg-gold" />
                        )}
                        <span
                          className={`w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 ${
                            isActive ? 'bg-gold/15 text-gold' : 'bg-white/[0.06] text-white/70'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="flex-1 text-right">{item.label}</span>
                        {badgeCount > 0 && (
                          <span className="min-w-5 h-5 px-1.5 rounded-full bg-rose text-navy text-[10px] font-bold flex items-center justify-center">
                            {badgeCount}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </nav>
          <div className="p-3 border-t border-white/10">
            <div className="rounded-[14px] bg-white/[0.06] ring-1 ring-white/10 px-3 py-3">
              <p className="text-[11px] text-white/45">الدور</p>
              <p className="mt-0.5 text-[13px] font-semibold text-gold">
                {roleLabel[user.role] || user.role}
              </p>
            </div>
          </div>
        </aside>

        {/* Mobile sidebar sheet */}
        <AnimatePresence>
          {sidebarOpen && (
            <>
              <motion.div
                className="fixed inset-0 z-50 bg-navy/45 lg:hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSidebarOpen(false)}
              />
              <motion.aside
                className="fixed top-0 bottom-0 right-0 z-[60] w-[min(88vw,300px)] lg:hidden flex flex-col bg-navy text-white shadow-xl"
                initial={reduce ? { opacity: 0 } : { x: 28, opacity: 0 }}
                animate={reduce ? { opacity: 1 } : { x: 0, opacity: 1 }}
                exit={reduce ? { opacity: 0 } : { x: 20, opacity: 0 }}
                transition={springs.snappy}
              >
                <div className="flex items-center justify-between px-4 h-16 border-b border-white/10">
                  <p className="text-[13px] font-semibold">الأقسام</p>
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    className="h-9 w-9 rounded-full bg-white/10 flex items-center justify-center pressable"
                    aria-label="إغلاق"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <nav className="flex-1 overflow-y-auto p-3 space-y-4">
                  {visibleNavGroups.map((group) => (
                    <div key={group.label}>
                      <p className="px-3 mb-1.5 text-[10px] font-semibold tracking-[0.14em] text-white/35 uppercase">
                        {group.label}
                      </p>
                      <div className="space-y-0.5">
                        {group.items.map((item) => {
                          const Icon = item.icon
                          const isActive = active === item.id
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setActive(item.id)
                                setSidebarOpen(false)
                              }}
                              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-[12px] text-[13px] font-medium ${
                                isActive ? 'bg-white/10 text-white' : 'text-white/60'
                              }`}
                            >
                              <Icon className={`w-4 h-4 ${isActive ? 'text-gold' : ''}`} />
                              {item.label}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </nav>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        <main className="flex-1 min-w-0 overflow-y-auto">
          <div className="px-4 sm:px-6 lg:px-8 py-5 lg:py-7 max-w-[1280px]">
            <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-[11px] font-semibold text-navy/60 ring-1 ring-navy/8 mb-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-gold" />
                  {activeNav?.id || 'admin'}
                </div>
                <h2 className="text-[1.55rem] sm:text-[1.75rem] font-extrabold text-navy tracking-[-0.03em]">
                  {activeNav?.label}
                </h2>
                <p className="mt-1 text-[13px] text-muted max-w-xl leading-relaxed">
                  {activeNav?.hint}
                </p>
              </div>
            </div>

            {tabLoading ? (
              <LoadingBlock />
            ) : tabError ? (
              <ErrorBlock message={tabError} onRetry={reloadActive} />
            ) : (
              <>
              {active === 'overview' && (
                <div className="space-y-5 animate-fade-up">
                  <div className="rounded-[20px] bg-navy text-white p-5 sm:p-7 relative overflow-hidden">
                    <div className="pointer-events-none absolute -top-16 -left-10 h-48 w-48 rounded-full bg-gold/20 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-20 -right-8 h-52 w-52 rounded-full bg-rose/25 blur-3xl" />
                    <div className="relative flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                      <div>
                        <p className="text-[12px] font-semibold text-gold tracking-[0.08em]">لوحة التشغيل</p>
                        <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.03em]">
                          مرحباً{user.email ? `،` : ''} نظرة سريعة على المنصة
                        </h2>
                        <p className="mt-2 text-[14px] text-white/65 max-w-xl leading-relaxed">
                          إحصائيات تشغيلية بدون بيانات مالية — راقبي العضوات، الطلبات، المحتوى، والفعاليات من مكان واحد.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button type="button" variant="gold" size="sm" onClick={() => setActive('users')}>
                          المستخدمات
                        </Button>
                        <Button
                          type="button"
                          variant="glass"
                          size="sm"
                          className="!text-white !border-white/20 !bg-white/10"
                          onClick={() => setActive('consultations')}
                        >
                          الاستشارات
                        </Button>
                        <Button
                          type="button"
                          variant="glass"
                          size="sm"
                          className="!text-white !border-white/20 !bg-white/10"
                          disabled={telegramTestBusy}
                          onClick={async () => {
                            setTelegramTestBusy(true)
                            setTelegramTestHint(null)
                            try {
                              const res = await adminApi.testTelegram()
                              setTelegramTestHint(res.message)
                            } catch (err) {
                              setTelegramTestHint(
                                err instanceof Error ? err.message : 'تعذر إرسال اختبار تيليجرام',
                              )
                            } finally {
                              setTelegramTestBusy(false)
                            }
                          }}
                        >
                          {telegramTestBusy ? 'جاري الإرسال...' : 'اختبار تيليجرام'}
                        </Button>
                        {financeAllowed && (
                          <Button
                            type="button"
                            variant="glass"
                            size="sm"
                            className="!text-white !border-white/20 !bg-white/10"
                            onClick={() => setActive('revenue')}
                          >
                            المالية
                          </Button>
                        )}
                      </div>
                    </div>
                    {telegramTestHint && (
                      <p className="relative mt-4 text-[12px] text-gold/90 bg-white/5 rounded-[12px] px-3 py-2 ring-1 ring-white/10">
                        {telegramTestHint}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                    {kpiCards.map((k) => {
                      const Icon = k.icon
                      return (
                        <Panel key={k.label} className="relative p-4 sm:p-5">
                          <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-l from-gold via-rose/80 to-transparent" />
                          <div className="w-10 h-10 rounded-[12px] bg-navy/[0.04] ring-1 ring-navy/8 flex items-center justify-center">
                            <Icon className="w-[18px] h-[18px] text-navy" />
                          </div>
                          <p className="mt-3 text-2xl sm:text-[1.65rem] font-extrabold text-navy tracking-[-0.03em] tabular-nums">
                            {k.value}
                          </p>
                          <p className="text-[11px] text-muted mt-1">{k.label}</p>
                        </Panel>
                      )
                    })}
                  </div>

                  <div className="grid lg:grid-cols-3 gap-4 sm:gap-5">
                    <Panel className="lg:col-span-2 p-5 sm:p-6">
                      <div className="flex items-center justify-between mb-5">
                        <div>
                          <h3 className="font-bold text-navy tracking-[-0.01em]">توزيع خطط العضوية</h3>
                          <p className="text-[12px] text-muted mt-0.5">عدد العضوات حسب نوع الاشتراك (بدون مبالغ)</p>
                        </div>
                        <div className="w-10 h-10 rounded-[12px] bg-gold/15 ring-1 ring-gold/25 flex items-center justify-center">
                          <CreditCard className="w-5 h-5 text-gold-dark" />
                        </div>
                      </div>
                      <div className="space-y-4">
                        {(planDistribution.length
                          ? planDistribution
                          : [
                              { plan: 'BUSINESS', count: 0 },
                              { plan: 'EXPERT', count: 0 },
                              { plan: 'ACADEMY', count: 0 },
                            ]
                        ).map((p, i) => {
                          const pct = Math.round((Number(p.count) / totalPlanCount) * 100)
                          const color = ['bg-navy/30', 'bg-rose', 'bg-gold'][i % 3]
                          return (
                            <div key={String(p.plan)}>
                              <div className="flex justify-between text-[13px] mb-1.5">
                                <span className="text-navy font-medium">{planLabel[p.plan as string] || p.plan || '—'}</span>
                                <span className="text-muted tabular-nums">{Number(p.count)} · {pct}%</span>
                              </div>
                              <div className="h-2 rounded-full bg-ivory overflow-hidden ring-1 ring-navy/5">
                                <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
                              </div>
                            </div>
                          )
                        })}
                      </div>
                      <div className="mt-6 grid grid-cols-3 gap-3">
                        <div className="rounded-[14px] bg-ivory p-3 ring-1 ring-navy/5">
                          <p className="text-[11px] text-muted">فعاليات منشورة</p>
                          <p className="text-lg font-extrabold text-navy tabular-nums">{kpis?.activeEvents ?? 0}</p>
                        </div>
                        <div className="rounded-[14px] bg-ivory p-3 ring-1 ring-navy/5">
                          <p className="text-[11px] text-muted">كل الفعاليات</p>
                          <p className="text-lg font-extrabold text-navy tabular-nums">{kpis?.totalEvents ?? 0}</p>
                        </div>
                        <div className="rounded-[14px] bg-ivory p-3 ring-1 ring-navy/5">
                          <p className="text-[11px] text-muted">استشارات جديدة</p>
                          <p className="text-lg font-extrabold text-navy tabular-nums">{kpis?.consultationsNew ?? 0}</p>
                        </div>
                      </div>
                    </Panel>

                    <Panel className="p-5 sm:p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="font-bold text-navy tracking-[-0.01em]">آخر الاستشارات</h3>
                          <p className="text-[12px] text-muted mt-0.5">أحدث الطلبات الواردة</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActive('consultations')}
                          className="text-[12px] font-semibold text-gold-dark hover:text-navy"
                        >
                          الكل
                        </button>
                      </div>
                      <div className="space-y-3">
                        {recentConsultations.slice(0, 5).map((c: { id: string; guestName?: string; subject?: string; status?: string }) => (
                          <div key={c.id} className="rounded-[12px] bg-ivory/90 ring-1 ring-navy/5 px-3 py-2.5">
                            <p className="text-[13px] font-semibold text-navy truncate">{c.guestName || '—'}</p>
                            <p className="text-[11px] text-muted truncate mt-0.5">{c.subject || 'بدون موضوع'}</p>
                            <Badge variant={c.status === 'new' ? 'gold' : 'soft'} className="mt-1.5">
                              {c.status === 'new' ? 'جديدة' : c.status === 'read' ? 'مقروءة' : c.status || '—'}
                            </Badge>
                          </div>
                        ))}
                        {recentConsultations.length === 0 && (
                          <p className="text-sm text-muted text-center py-6">لا توجد استشارات بعد</p>
                        )}
                      </div>
                    </Panel>
                  </div>

                  <Panel>
                    <div className="px-5 sm:px-6 py-4 border-b border-navy/[0.06] flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-navy tracking-[-0.01em]">آخر التسجيلات</h3>
                        <p className="text-[12px] text-muted mt-0.5">أحدث الحسابات في المنصة</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActive('users')}
                        className="text-[12px] font-semibold text-gold-dark hover:text-navy pressable-soft"
                      >
                        عرض الكل
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-muted text-[11px] border-b border-navy/[0.05] bg-ivory/60">
                            <th className="text-right px-5 py-3 font-semibold">العضوة</th>
                            <th className="text-right px-5 py-3 font-semibold">التخصص</th>
                            <th className="text-right px-5 py-3 font-semibold">المدينة</th>
                            <th className="text-right px-5 py-3 font-semibold">الخطة</th>
                          </tr>
                        </thead>
                        <tbody>
                          {recentMembers.slice(0, 8).map((m) => (
                            <tr key={m.id} className="border-b border-navy/[0.04] hover:bg-blush/40 transition-colors">
                              <td className="px-5 py-3">
                                <div className="flex items-center gap-3">
                                  <SafeImg src={m.image} fallback={imageFallback} alt="" className="w-8 h-8 rounded-full object-cover ring-1 ring-navy/8" />
                                  <span className="font-medium text-navy">{m.name}</span>
                                </div>
                              </td>
                              <td className="px-5 py-3 text-muted">{m.specialty}</td>
                              <td className="px-5 py-3 text-muted">{m.city}</td>
                              <td className="px-5 py-3">
                                <Badge variant={m.plan === 'BUSINESS' ? 'gold' : 'soft'}>
                                  {planLabel[m.plan || ''] || m.plan || '—'}
                                </Badge>
                              </td>
                            </tr>
                          ))}
                          {recentMembers.length === 0 && (
                            <tr>
                              <td colSpan={4}>
                                <EmptyState title="لا توجد عضوات بعد" hint="ستظهر هنا أحدث التسجيلات تلقائياً." />
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </Panel>
                </div>
              )}

              {active === 'users' && (
                <div className="space-y-5 animate-fade-up">
                  <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
                    {userStatCards.map((k) => {
                      const Icon = k.icon
                      return (
                        <Panel key={k.label} className="relative p-4 sm:p-5">
                          <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-l from-gold via-rose/80 to-transparent" />
                          <div className="w-10 h-10 rounded-[12px] bg-navy/[0.04] ring-1 ring-navy/8 flex items-center justify-center">
                            <Icon className="w-[18px] h-[18px] text-navy" />
                          </div>
                          <p className="mt-3 text-2xl sm:text-[1.65rem] font-extrabold text-navy tracking-[-0.03em] tabular-nums">
                            {k.value}
                          </p>
                          <p className="text-[11px] text-muted mt-1">{k.label}</p>
                        </Panel>
                      )
                    })}
                  </div>

                  <Panel className="p-5 sm:p-6">
                    <div className="flex items-center justify-between mb-5 gap-3">
                      <div>
                        <h3 className="font-bold text-navy tracking-[-0.01em]">توزيع الخطط</h3>
                        <p className="text-[12px] text-muted mt-0.5">عدد المستخدمات حسب نوع العضوية</p>
                      </div>
                      <div className="w-10 h-10 rounded-[12px] bg-gold/15 ring-1 ring-gold/25 flex items-center justify-center shrink-0">
                        <CreditCard className="w-5 h-5 text-gold-dark" />
                      </div>
                    </div>
                    <div className="grid sm:grid-cols-3 gap-4">
                      {userPlanStats.map((p, i) => {
                        const pct = Math.round((p.count / userPlanTotal) * 100)
                        const color = ['bg-navy/30', 'bg-rose', 'bg-gold'][i % 3]
                        return (
                          <div key={p.plan} className="rounded-[14px] bg-ivory/80 ring-1 ring-navy/5 p-4">
                            <div className="flex justify-between text-[13px] mb-2 gap-2">
                              <span className="text-navy font-medium leading-snug">
                                {planLabel[p.plan] || p.plan}
                              </span>
                              <span className="text-navy font-extrabold tabular-nums shrink-0">{p.count}</span>
                            </div>
                            <div className="h-2 rounded-full bg-white overflow-hidden ring-1 ring-navy/5">
                              <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
                            </div>
                            <p className="mt-2 text-[11px] text-muted tabular-nums">{pct}%</p>
                          </div>
                        )
                      })}
                    </div>
                  </Panel>

                  <Panel>
                    <ActionBar onAdd={() => setEditor({ kind: 'user' })} addLabel="إضافة عضوة">
                      <div className="relative max-w-sm">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                        <input
                          placeholder="بحث بالاسم أو البريد أو الهاتف..."
                          value={userSearch}
                          onChange={(e) => setUserSearch(e.target.value)}
                          className="pr-10 pl-4 py-2.5 rounded-[12px] border border-navy/10 bg-white text-sm w-full focus:outline-none focus:border-gold/50 focus:ring-2 focus:ring-gold/15 transition"
                        />
                      </div>
                    </ActionBar>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-muted text-[11px] bg-ivory/70 border-b border-navy/[0.05]">
                            <th className="text-right p-4 font-semibold">العضوة</th>
                            <th className="text-right p-4 font-semibold">الهاتف</th>
                            <th className="text-right p-4 font-semibold">الدور</th>
                            <th className="text-right p-4 font-semibold">حالة العضوية</th>
                            <th className="text-right p-4 font-semibold">الخطة</th>
                            <th className="text-right p-4 font-semibold">المدينة</th>
                            <th className="text-right p-4 font-semibold">الحالة</th>
                            <th className="text-right p-4 font-semibold"></th>
                          </tr>
                        </thead>
                        <tbody>
                          {users.map((u) => {
                            const m = u.profile
                            return (
                              <tr key={u.id} className="border-t border-navy/[0.04] hover:bg-blush/35 transition-colors">
                                <td className="p-4">
                                  <div className="flex items-center gap-3">
                                    <SafeImg src={m?.image} fallback={imageFallback} alt="" className="w-9 h-9 rounded-[10px] object-cover ring-1 ring-navy/8" />
                                    <div className="min-w-0">
                                      <p className="font-semibold text-navy truncate">{m?.name || u.email}</p>
                                      <p className="text-[11px] text-muted truncate">{u.email}</p>
                                    </div>
                                  </div>
                                </td>
                                <td className="p-4 text-muted tabular-nums dir-ltr text-right">
                                  {m?.phone || '—'}
                                </td>
                                <td className="p-4 text-muted">{roleLabel[u.role] || u.role}</td>
                                <td className="p-4">
                                  <Badge variant={u.membershipStatus === 'approved' ? 'gold' : 'soft'}>
                                    {MEMBERSHIP_STATUS_LABELS[u.membershipStatus || ''] || u.membershipStatus || '—'}
                                  </Badge>
                                </td>
                                <td className="p-4">
                                  <Badge variant={u.plan === 'ACADEMY' ? 'gold' : 'soft'}>
                                    {planLabel[u.plan || ''] || u.plan || '—'}
                                  </Badge>
                                </td>
                                <td className="p-4 text-muted">{m?.city || '—'}</td>
                                <td className="p-4">
                                  <Badge variant={u.isActive ? 'rose' : 'soft'}>
                                    {u.isActive ? 'نشطة' : 'موقوفة'}
                                  </Badge>
                                </td>
                                <td className="p-4">
                                  <IconActions
                                    onEdit={() => setEditor({ kind: 'user', item: u })}
                                    onDelete={async () => {
                                      const label = u.profile?.name || u.email
                                      if (!confirmDelete(label)) return
                                      await adminApi.deleteUser(u.id)
                                      if (users.length === 1 && usersPage > 1) setUsersPage((p) => p - 1)
                                      else reloadUsers()
                                      reloadOverview()
                                    }}
                                  />
                                </td>
                              </tr>
                            )
                          })}
                          {users.length === 0 && (
                            <tr>
                              <td colSpan={8}>
                                <EmptyState
                                  title="لا توجد مستخدمات"
                                  hint={
                                    debouncedUserSearch
                                      ? 'لا نتائج مطابقة — جرّبي كلمات بحث أخرى.'
                                      : 'أضيفي عضوة جديدة للبدء.'
                                  }
                                />
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                    <AdminPagination
                      meta={usersMeta}
                      page={usersPage}
                      onPageChange={setUsersPage}
                      itemLabel="مستخدمة"
                    />
                  </Panel>
                </div>
              )}

              {active === 'brands' && (
                <div className="space-y-4 animate-fade-up">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <p className="text-[13px] text-muted tabular-nums">
                      {brandsMeta?.total != null
                        ? `${brandsMeta.total.toLocaleString('ar-DZ')} علامة`
                        : 'العلامات التجارية'}
                    </p>
                    <Button variant="gold" size="sm" onClick={() => setEditor({ kind: 'brand' })}>
                      <Plus className="w-4 h-4" /> إضافة علامة
                    </Button>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
                    {brands.map((b) => (
                      <Panel key={b.id} className="p-4 sm:p-5 flex items-center gap-4">
                        <SafeImg src={b.logo} fallback={brandFallback} alt="" className="w-14 h-14 rounded-[14px] object-cover ring-1 ring-navy/8" />
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-navy truncate">{b.name}</p>
                          <p className="text-[12px] text-muted mt-0.5">{b.category}</p>
                        </div>
                        <Badge variant={b.isActive !== false ? 'gold' : 'soft'}>
                          {b.isActive !== false ? 'نشطة' : 'موقوفة'}
                        </Badge>
                        <IconActions
                          onEdit={() => setEditor({ kind: 'brand', item: b })}
                          onDelete={async () => {
                            if (!confirmDelete(b.name)) return
                            await adminApi.deleteBrand(b.id)
                            reloadBrands()
                          }}
                        />
                      </Panel>
                    ))}
                    {brands.length === 0 && (
                      <Panel className="sm:col-span-2">
                        <EmptyState title="لا توجد علامات" hint="أضيفي علامة تجارية لعرضها في الدليل." />
                      </Panel>
                    )}
                  </div>
                  <Panel className="overflow-hidden !p-0">
                    <AdminPagination
                      meta={brandsMeta}
                      page={brandsPage}
                      onPageChange={setBrandsPage}
                      itemLabel="علامة"
                    />
                  </Panel>
                </div>
              )}

              {active === 'events' && (
                <div className="space-y-3 animate-fade-up">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-1">
                    <p className="text-[13px] text-muted tabular-nums">
                      {eventsMeta?.total != null
                        ? `${eventsMeta.total.toLocaleString('ar-DZ')} فعالية`
                        : 'الفعاليات'}
                    </p>
                    <Button variant="gold" size="sm" onClick={() => setEditor({ kind: 'event' })}>
                      <Plus className="w-4 h-4" /> إنشاء فعالية
                    </Button>
                  </div>
                  {events.map((e) => (
                    <Panel key={e.id} className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      <SafeImg src={e.image} fallback={eventFallback} alt="" className="w-full sm:w-20 h-28 sm:h-14 rounded-[12px] object-cover ring-1 ring-navy/8" />
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-navy">{e.title}</p>
                        <p className="text-[12px] text-muted mt-0.5">{e.date} — {e.category}</p>
                      </div>
                      <Badge variant={e.isPublished === false ? 'soft' : 'rose'}>
                        {e.isPublished === false
                          ? 'مسودة'
                          : financeAllowed
                            ? e.price || 'منشورة'
                            : 'منشورة'}
                      </Badge>
                      {safeHref(e.registrationUrl) && (
                        <a
                          href={safeHref(e.registrationUrl)}
                          target="_blank"
                          rel="noreferrer"
                          className="h-9 px-3 rounded-full bg-navy text-white text-[12px] font-semibold inline-flex items-center gap-1.5 pressable hover:bg-navy-light"
                        >
                          منصة التسجيل
                        </a>
                      )}
                      <IconActions
                        onEdit={() => setEditor({ kind: 'event', item: e })}
                        onDelete={async () => {
                          if (!confirmDelete(e.title)) return
                          await adminApi.deleteEvent(e.id)
                          reloadEvents()
                        }}
                      />
                    </Panel>
                  ))}
                  {events.length === 0 && (
                    <Panel>
                      <EmptyState title="لا توجد فعاليات" hint="أنشئي فعالية جديدة لنشرها على المنصة." />
                    </Panel>
                  )}
                  <Panel className="overflow-hidden !p-0">
                    <AdminPagination
                      meta={eventsMeta}
                      page={eventsPage}
                      onPageChange={setEventsPage}
                      itemLabel="فعالية"
                    />
                  </Panel>
                </div>
              )}

              {active === 'partnerships' && (
                <div className="space-y-7 animate-fade-up">
                  <section>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-bold text-navy tracking-[-0.01em]">الشركاء</h3>
                      <Button variant="gold" size="sm" onClick={() => setEditor({ kind: 'partner' })}>
                        <Plus className="w-4 h-4" /> إضافة شريك
                      </Button>
                    </div>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {partnerList.map((p) => (
                        <Panel key={p.id} className="p-5 text-center">
                          <div className="w-12 h-12 mx-auto rounded-[14px] bg-navy flex items-center justify-center mb-3 ring-1 ring-gold/20">
                            <span className="text-gold font-bold">{p.name[0]}</span>
                          </div>
                          <p className="font-bold text-navy text-sm">{p.name}</p>
                          <p className="text-[11px] text-muted mt-1">{p.type}</p>
                          <div className="mt-3 flex justify-center">
                            <IconActions
                              onEdit={() => setEditor({ kind: 'partner', item: p })}
                              onDelete={async () => {
                                if (!confirmDelete(p.name)) return
                                await adminApi.deletePartner(p.id)
                                reloadPartners()
                              }}
                            />
                          </div>
                        </Panel>
                      ))}
                      {partnerList.length === 0 && (
                        <Panel className="sm:col-span-2 lg:col-span-4">
                          <EmptyState title="لا يوجد شركاء" hint="أضيفي شركاء لإظهارهم في صفحة الشراكات." />
                        </Panel>
                      )}
                    </div>
                  </section>

                  <section>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-bold text-navy tracking-[-0.01em]">مستويات الشراكة</h3>
                      <Button variant="gold" size="sm" onClick={() => setEditor({ kind: 'tier' })}>
                        <Plus className="w-4 h-4" /> إضافة مستوى
                      </Button>
                    </div>
                    <div className="grid md:grid-cols-3 gap-3">
                      {tierList.map((t) => (
                        <Panel key={t.id} className="p-5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-bold text-navy">{t.nameAr || t.name}</p>
                              <p className="text-[12px] text-muted mt-1 leading-relaxed">{t.description}</p>
                            </div>
                            <IconActions
                              onEdit={() => setEditor({ kind: 'tier', item: t })}
                              onDelete={async () => {
                                if (!confirmDelete(t.nameAr || t.name)) return
                                await adminApi.deleteTier(t.id)
                                reloadTiers()
                              }}
                            />
                          </div>
                        </Panel>
                      ))}
                    </div>
                  </section>

                  <section>
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="font-bold text-navy tracking-[-0.01em]">طلبات الشراكة</h3>
                        <p className="text-[12px] text-muted mt-0.5">
                          {inquiryList.filter((q) => q.status === 'new').length} طلب جديد
                        </p>
                      </div>
                    </div>
                    <Panel className="divide-y divide-navy/[0.05]">
                      {inquiryList.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          className={`w-full text-right p-4 sm:p-5 hover:bg-blush/40 transition-colors ${
                            item.status === 'new' ? 'bg-rose-soft/40' : ''
                          }`}
                          onClick={async () => {
                            if (item.status === 'new') {
                              await adminApi.markPartnershipInquiryRead(item.id)
                              reloadInquiries()
                            }
                          }}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-[13px] font-bold text-navy">{item.organization}</p>
                              <p className="text-[12px] text-muted mt-0.5">
                                {item.name} · {item.email}
                                {item.tier ? ` · ${item.tier}` : ''}
                              </p>
                              <p className="text-[13px] text-navy/80 mt-2 leading-relaxed">{item.message}</p>
                            </div>
                            <Badge variant={item.status === 'new' ? 'rose' : 'soft'}>
                              {item.status === 'new' ? 'جديدة' : 'مقروءة'}
                            </Badge>
                          </div>
                        </button>
                      ))}
                      {inquiryList.length === 0 && (
                        <EmptyState title="لا توجد طلبات شراكة بعد" hint="ستظهر الطلبات الواردة من صفحة الشراكات هنا." />
                      )}
                    </Panel>
                  </section>
                </div>
              )}

              {active === 'consultations' && (
                <div className="space-y-4 animate-fade-up">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[13px] text-muted tabular-nums">
                      {consultationsMeta?.total != null
                        ? `${consultationsMeta.total.toLocaleString('ar-DZ')} استشارة`
                        : 'الاستشارات'}
                      {Number(kpis?.consultationsNew ?? 0) > 0 && (
                        <span className="mr-2 text-rose font-semibold">
                          · {Number(kpis?.consultationsNew).toLocaleString('ar-DZ')} جديدة
                        </span>
                      )}
                    </p>
                  </div>
                  <Panel className="divide-y divide-navy/[0.06] overflow-hidden">
                    {consultationList.map((item) => (
                      <div key={item.id} className={`p-4 sm:p-5 ${item.status === 'new' ? 'bg-rose-soft/25' : ''}`}>
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-bold text-navy">{item.subject}</p>
                            <p className="text-[12px] text-muted mt-0.5">
                              {item.guestName} · {item.guestEmail}
                              {item.guestPhone ? ` · ${item.guestPhone}` : ''}
                            </p>
                            <p className="text-[12px] text-muted mt-1">
                              إلى:{' '}
                              {item.targetType === 'raida'
                                ? 'إدارة رائدة'
                                : item.consultantName || item.memberName || 'خبيرة'}
                            </p>
                            <p className="text-[12px] text-muted mt-1">
                              {[item.field, item.consultationType, item.mode === 'online' ? 'Online' : item.mode === 'in_person' ? 'حضوري' : null]
                                .filter(Boolean)
                                .join(' · ')}
                              {item.preferredAt
                                ? ` · ${new Date(item.preferredAt).toLocaleString('ar-DZ')}`
                                : ''}
                              {item.wilaya ? ` · ${item.wilaya}` : ''}
                            </p>
                            <p className="text-[13px] text-navy mt-2 leading-relaxed">{item.message}</p>
                            {item.adminReply && (
                              <p className="mt-3 text-[13px] text-navy bg-navy/[0.04] rounded-[12px] p-3">
                                <span className="font-bold text-rose text-[11px] block mb-1">الرد الحالي</span>
                                {item.adminReply}
                              </p>
                            )}
                            <div className="mt-3 flex flex-col sm:flex-row gap-2">
                              <textarea
                                value={replyDrafts[item.id] ?? ''}
                                onChange={(e) =>
                                  setReplyDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                                }
                                placeholder="اكتبي رد رائدة..."
                                rows={2}
                                className="flex-1 px-3 py-2 rounded-[12px] border border-navy/10 text-sm bg-ivory focus:outline-none focus:border-gold/50"
                              />
                              <div className="flex gap-2 flex-wrap">
                                <Button
                                  variant="gold"
                                  size="sm"
                                  onClick={async () => {
                                    const reply = (replyDrafts[item.id] || '').trim()
                                    if (reply.length < 2) return
                                    await adminApi.replyConsultation(item.id, reply)
                                    setReplyDrafts((prev) => ({ ...prev, [item.id]: '' }))
                                    reloadConsultations()
                                  }}
                                >
                                  رد
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={async () => {
                                    await adminApi.updateConsultationStatus(
                                      item.id,
                                      item.status === 'archived' ? 'read' : 'archived',
                                    )
                                    reloadConsultations()
                                  }}
                                >
                                  {item.status === 'archived' ? 'إلغاء الأرشفة' : 'أرشفة'}
                                </Button>
                                <Button
                                  variant="soft"
                                  size="sm"
                                  onClick={async () => {
                                    if (!confirmDelete(item.subject)) return
                                    await adminApi.deleteConsultation(item.id)
                                    reloadConsultations()
                                  }}
                                >
                                  حذف
                                </Button>
                              </div>
                            </div>
                          </div>
                          <Badge variant={item.status === 'new' ? 'rose' : 'soft'}>
                            {item.status === 'new'
                              ? 'جديدة'
                              : item.status === 'done'
                                ? 'مكتملة'
                                : item.status === 'archived'
                                  ? 'مؤرشفة'
                                  : 'قيد المتابعة'}
                          </Badge>
                        </div>
                      </div>
                    ))}
                    {consultationList.length === 0 && (
                      <EmptyState title="لا توجد استشارات بعد" hint="ستظهر طلبات الاستشارة الواردة هنا." />
                    )}
                    <AdminPagination
                      meta={consultationsMeta}
                      page={consultationsPage}
                      onPageChange={setConsultationsPage}
                      itemLabel="استشارة"
                    />
                  </Panel>
                </div>
              )}

              {active === 'courses' && (
                <div className="space-y-6 animate-fade-up">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <p className="text-[13px] text-muted tabular-nums">
                        {courseList.length.toLocaleString('ar-DZ')} إعلان دورة
                      </p>
                      <p className="text-[12px] text-muted mt-0.5">
                        كل دورة لها صفحة تسجيل على{' '}
                        <span className="font-semibold text-navy" dir="ltr">
                          /programs/[slug]
                        </span>
                      </p>
                    </div>
                    <Button variant="gold" size="sm" onClick={() => setEditor({ kind: 'course' })}>
                      <Plus className="w-4 h-4" /> إعلان دورة
                    </Button>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
                    {courseList.map((c) => (
                      <Panel key={c.id} className="p-4 sm:p-5 space-y-3">
                        <div className="flex items-start gap-3">
                          {c.image ? (
                            <SafeImg
                              src={c.image}
                              fallback={eventFallback}
                              alt=""
                              className="w-[72px] aspect-[4/5] rounded-[14px] object-cover ring-1 ring-navy/8 shrink-0"
                            />
                          ) : (
                            <div className="w-[72px] aspect-[4/5] rounded-[14px] bg-navy/[0.04] ring-1 ring-navy/8 flex items-center justify-center shrink-0">
                              <GraduationCap className="w-6 h-6 text-navy/50" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-navy truncate">{c.title}</p>
                            <p className="text-[11px] text-muted mt-0.5 truncate" dir="ltr">
                              /programs/{c.slug}
                            </p>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              <Badge variant={c.isPublished !== false ? 'gold' : 'soft'}>
                                {c.isPublished !== false ? 'منشور' : 'مسودة'}
                              </Badge>
                              <Badge variant={c.registrationOpen !== false ? 'rose' : 'soft'}>
                                {c.registrationOpen !== false ? 'تسجيل مفتوح' : 'مغلق'}
                              </Badge>
                              {c.registrationCount != null && (
                                <Badge variant="soft">
                                  {c.registrationCount.toLocaleString('ar-DZ')} مسجّلة
                                </Badge>
                              )}
                            </div>
                          </div>
                          <IconActions
                            onEdit={() => setEditor({ kind: 'course', item: c })}
                            onDelete={async () => {
                              if (!confirmDelete(c.title)) return
                              await adminApi.deleteCourse(c.id)
                              reloadCourses()
                              reloadCourseRegs()
                            }}
                            extra={
                              <a
                                href={`/programs/${c.slug}`}
                                target="_blank"
                                rel="noreferrer"
                                className="h-8 w-8 rounded-full bg-ivory ring-1 ring-navy/8 flex items-center justify-center pressable"
                                title="فتح صفحة التسجيل"
                              >
                                <ExternalLink className="w-3.5 h-3.5 text-navy" />
                              </a>
                            }
                          />
                        </div>
                      </Panel>
                    ))}
                    {courseList.length === 0 && (
                      <Panel className="sm:col-span-2">
                        <EmptyState
                          title="لا توجد دورات بعد"
                          hint="أضيفي إعلان دورة ليظهر في /programs مع صفحة تسجيل خاصة."
                        />
                      </Panel>
                    )}
                  </div>

                  <Panel className="divide-y divide-navy/[0.06] overflow-hidden">
                    <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-navy">تسجيلات الدورات</h3>
                        <p className="text-[12px] text-muted mt-0.5 tabular-nums">
                          {courseRegsMeta?.total != null
                            ? `${courseRegsMeta.total.toLocaleString('ar-DZ')} تسجيل`
                            : 'الطلبات الواردة'}
                        </p>
                      </div>
                      <select
                        value={courseRegFilter}
                        onChange={(e) => {
                          setCourseRegFilter(e.target.value)
                          setCourseRegsPage(1)
                        }}
                        className="px-3 py-2 rounded-[12px] border border-navy/10 bg-white text-sm focus:outline-none focus:border-gold/50 max-w-xs"
                      >
                        <option value="">كل الدورات</option>
                        {courseList.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    {courseRegList.map((item) => (
                      <div
                        key={item.id}
                        className={`p-4 sm:p-5 ${item.status === 'new' ? 'bg-rose-soft/25' : ''}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-bold text-navy">{item.name}</p>
                            <p className="text-[12px] text-muted mt-0.5">
                              {item.email}
                              {item.phone ? ` · ${item.phone}` : ''}
                            </p>
                            <p className="text-[12px] text-muted mt-1">
                              الدورة:{' '}
                              {item.courseSlug ? (
                                <a
                                  href={`/programs/${item.courseSlug}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-semibold text-navy hover:text-rose"
                                >
                                  {item.courseTitle || item.courseSlug}
                                </a>
                              ) : (
                                item.courseTitle || '—'
                              )}
                            </p>
                            {item.notes && (
                              <p className="text-[13px] text-navy mt-2 leading-relaxed">{item.notes}</p>
                            )}
                            <p className="text-[11px] text-muted mt-2 tabular-nums">
                              {item.createdAt
                                ? new Date(item.createdAt).toLocaleString('ar-DZ')
                                : ''}
                            </p>
                            <div className="mt-3 flex flex-wrap gap-2">
                              {(
                                [
                                  ['new', 'جديدة'],
                                  ['confirmed', 'مؤكدة'],
                                  ['waitlist', 'انتظار'],
                                  ['canceled', 'ملغاة'],
                                ] as const
                              ).map(([status, label]) => (
                                <Button
                                  key={status}
                                  variant={item.status === status ? 'gold' : 'outline'}
                                  size="sm"
                                  onClick={async () => {
                                    if (item.status === status) return
                                    await adminApi.updateCourseRegistrationStatus(item.id, status)
                                    reloadCourseRegs()
                                    reloadCourses()
                                  }}
                                >
                                  {label}
                                </Button>
                              ))}
                              <Button
                                variant="soft"
                                size="sm"
                                onClick={async () => {
                                  if (!confirmDelete(item.name)) return
                                  await adminApi.deleteCourseRegistration(item.id)
                                  reloadCourseRegs()
                                  reloadCourses()
                                }}
                              >
                                حذف
                              </Button>
                            </div>
                          </div>
                          <Badge
                            variant={
                              item.status === 'new'
                                ? 'rose'
                                : item.status === 'confirmed'
                                  ? 'gold'
                                  : 'soft'
                            }
                          >
                            {item.status === 'new'
                              ? 'جديدة'
                              : item.status === 'confirmed'
                                ? 'مؤكدة'
                                : item.status === 'waitlist'
                                  ? 'انتظار'
                                  : 'ملغاة'}
                          </Badge>
                        </div>
                      </div>
                    ))}
                    {courseRegList.length === 0 && (
                      <EmptyState
                        title="لا توجد تسجيلات بعد"
                        hint="ستظهر هنا طلبات التسجيل من صفحات الدورات."
                      />
                    )}
                    <AdminPagination
                      meta={courseRegsMeta}
                      page={courseRegsPage}
                      onPageChange={setCourseRegsPage}
                      itemLabel="تسجيل"
                    />
                  </Panel>
                </div>
              )}

              {active === 'plans' && (
                <div className="space-y-4 animate-fade-up">
                  {financeAllowed && (
                    <div className="flex justify-end">
                      <Button variant="gold" size="sm" onClick={() => setEditor({ kind: 'plan' })}>
                        <Plus className="w-4 h-4" /> إضافة خطة
                      </Button>
                    </div>
                  )}
                  {!financeAllowed && (
                    <p className="text-[13px] text-muted rounded-[14px] bg-ivory ring-1 ring-navy/5 px-4 py-3">
                      عرض الخطط متاح لفريق العمل. تعديل الأسعار والمبالغ محصور بالإدارة.
                    </p>
                  )}
                  <div className="grid md:grid-cols-3 gap-3 sm:gap-4">
                  {planList.map((p) => {
                    const members = planDistribution.find((row) => row.plan === p.name)?.count ?? 0
                    return (
                      <Panel key={p.id} className={`p-5 sm:p-6 ${p.highlighted ? 'ring-1 ring-gold/35' : ''}`}>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-bold text-navy text-lg tracking-[-0.02em]">{p.nameAr}</h3>
                            <p className="text-[11px] text-muted mt-0.5">{p.name}</p>
                          </div>
                          {financeAllowed && (
                            <IconActions
                              onEdit={() => setEditor({ kind: 'plan', item: p })}
                              onDelete={async () => {
                                if (!confirmDelete(p.nameAr || p.name)) return
                                await adminApi.deletePlan(p.id)
                                reloadPlans()
                                reloadOverview()
                              }}
                            />
                          )}
                        </div>
                        {financeAllowed ? (
                          <>
                            <p className="text-3xl font-extrabold text-navy mt-4 tracking-[-0.03em]">{p.price}</p>
                            <p className="text-[12px] text-muted">{p.period}</p>
                          </>
                        ) : (
                          <p className="text-[13px] text-muted mt-4">الأسعار مخفية عن دور الموظفة</p>
                        )}
                        <p className="text-[13px] text-muted mt-3 leading-relaxed">{p.description}</p>
                        <ul className="mt-4 space-y-1.5 text-[12px] text-navy">
                          {p.features.slice(0, 4).map((feature) => (
                            <li key={feature} className="flex gap-2">
                              <span className="text-gold mt-0.5">•</span>
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-5 flex items-center gap-2 flex-wrap">
                          <Badge variant={p.highlighted ? 'gold' : 'soft'}>{members} عضوة</Badge>
                          <Badge variant={p.grantsAccess === false ? 'soft' : 'rose'}>
                            {p.grantsAccess === false ? 'بدون دخول' : 'تمنح الدخول'}
                          </Badge>
                          <Badge variant={p.isActive === false ? 'soft' : 'navy'}>
                            {p.isActive === false ? 'مخفية' : 'ظاهرة'}
                          </Badge>
                        </div>
                      </Panel>
                    )
                  })}
                  {planList.length === 0 && (
                    <div className="md:col-span-3">
                      <EmptyState title="لا توجد خطط عضوية بعد" hint="أضيفي خطة عضوية جديدة لعرضها في الموقع." />
                    </div>
                  )}
                  </div>
                </div>
              )}

              {active === 'content' && (
                <div className="space-y-8 animate-fade-up">
                  <ContentSection
                    title="الإعلانات"
                    onAdd={() => setEditor({ kind: 'announcement' })}
                    addLabel="إضافة إعلان"
                  >
                    {announcementList.map((item) => (
                      <ContentRow
                        key={item.id}
                        title={item.title}
                        subtitle={`${item.category}${item.source ? ` — ${item.source}` : ''}`}
                        onEdit={() => setEditor({ kind: 'announcement', item })}
                        onDelete={async () => {
                          if (!confirmDelete(item.title)) return
                          await adminApi.deleteAnnouncement(item.id)
                          reloadAnnouncements()
                        }}
                      />
                    ))}
                  </ContentSection>

                  <ContentSection
                    title="قصص النجاح"
                    onAdd={() => setEditor({ kind: 'story' })}
                    addLabel="إضافة قصة"
                  >
                    {storyList.map((item) => (
                      <ContentRow
                        key={item.id}
                        title={item.title}
                        subtitle={`${item.author} — ${item.category}`}
                        onEdit={() => setEditor({ kind: 'story', item })}
                        onDelete={async () => {
                          if (!confirmDelete(item.title)) return
                          await adminApi.deleteStory(item.id)
                          reloadStories()
                        }}
                      />
                    ))}
                  </ContentSection>

                  <ContentSection
                    title="بطاقات المجتمع"
                    onAdd={() => setEditor({ kind: 'card' })}
                    addLabel="إضافة بطاقة"
                  >
                    {cardList.map((item) => (
                      <ContentRow
                        key={item.id}
                        title={item.title}
                        subtitle={item.description}
                        onEdit={() => setEditor({ kind: 'card', item })}
                        onDelete={async () => {
                          if (!confirmDelete(item.title)) return
                          await adminApi.deleteCommunityCard(item.id)
                          reloadCards()
                        }}
                      />
                    ))}
                  </ContentSection>

                  <ContentSection
                    title="إحصائيات الصفحة الرئيسية"
                    onAdd={() => setEditor({ kind: 'stat' })}
                    addLabel="إضافة إحصائية"
                  >
                    {statList.map((item) => (
                      <ContentRow
                        key={item.id}
                        title={item.label}
                        subtitle={`${item.value}${item.suffix || ''}`}
                        onEdit={() => setEditor({ kind: 'stat', item })}
                        onDelete={async () => {
                          if (!confirmDelete(item.label)) return
                          await adminApi.deleteStat(item.id)
                          reloadStats()
                        }}
                      />
                    ))}
                  </ContentSection>

                  <ContentSection
                    title="تصنيفات الخدمات"
                    onAdd={() => setEditor({ kind: 'category' })}
                    addLabel="إضافة تصنيف"
                  >
                    {categoryList.map((item) => (
                      <ContentRow
                        key={item.id}
                        title={item.name}
                        subtitle={`${item.count} عنصر`}
                        onEdit={() => setEditor({ kind: 'category', item })}
                        onDelete={async () => {
                          if (!confirmDelete(item.name)) return
                          await adminApi.deleteServiceCategory(item.id)
                          reloadCategories()
                        }}
                      />
                    ))}
                  </ContentSection>

                  <ContentSection
                    title="برامج رائدة"
                    onAdd={() => setEditor({ kind: 'program' })}
                    addLabel="إضافة برنامج"
                  >
                    {programList.map((item) => (
                      <ContentRow
                        key={item.id}
                        title={item.title}
                        subtitle={`${item.kind === 'annual' ? 'سنوي' : 'متخصص'}${item.field ? ` — ${item.field}` : ''}`}
                        onEdit={() => setEditor({ kind: 'program', item })}
                        onDelete={async () => {
                          if (!confirmDelete(item.title)) return
                          await adminApi.deleteProgram(item.id)
                          reloadPrograms()
                        }}
                      />
                    ))}
                  </ContentSection>

                  <ContentSection
                    title="الفرص"
                    onAdd={() => setEditor({ kind: 'opportunity' })}
                    addLabel="إضافة فرصة"
                  >
                    {opportunityList.map((item) => (
                      <ContentRow
                        key={item.id}
                        title={item.title}
                        subtitle={item.type}
                        onEdit={() => setEditor({ kind: 'opportunity', item })}
                        onDelete={async () => {
                          if (!confirmDelete(item.title)) return
                          await adminApi.deleteOpportunity(item.id)
                          reloadOpportunities()
                        }}
                      />
                    ))}
                  </ContentSection>
                </div>
              )}

              {active === 'revenue' && financeAllowed && (
                <div className="space-y-5 animate-fade-up">
                  <div className="rounded-[20px] bg-navy text-white p-5 sm:p-7 relative overflow-hidden">
                    <div className="pointer-events-none absolute -top-16 -left-10 h-48 w-48 rounded-full bg-gold/25 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-20 -right-8 h-52 w-52 rounded-full bg-rose/20 blur-3xl" />
                    <div className="relative">
                      <p className="text-[12px] font-semibold text-gold tracking-[0.08em]">صفحة المالية</p>
                      <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.03em]">
                        الإحصائيات المالية
                      </h2>
                      <p className="mt-2 text-[14px] text-white/65 max-w-xl leading-relaxed">
                        تقديرات الإيرادات من الاشتراكات النشطة — هذه الصفحة متاحة للإدارة فقط ولا تظهر لدور الموظفة.
                      </p>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    {[
                      { label: 'إيرادات شهرية تقديرية', value: money(revenue?.monthlyRevenue ?? 0) },
                      { label: 'متوسط الاشتراك', value: money(revenue?.averageSubscription ?? 0) },
                      { label: 'عضوات مدفوعات', value: String(revenue?.payingMembers ?? 0) },
                      { label: 'إجمالي العضوات', value: String(revenue?.totalMembers ?? 0) },
                    ].map((s) => (
                      <Panel key={s.label} className="p-5">
                        <p className="text-[12px] text-muted">{s.label}</p>
                        <p className="text-2xl font-extrabold text-navy mt-1.5 tracking-[-0.03em] tabular-nums">
                          {s.value}
                        </p>
                      </Panel>
                    ))}
                  </div>
                  <Panel className="p-5 sm:p-6">
                    <h3 className="font-bold text-navy mb-1 tracking-[-0.01em]">تفصيل الإيرادات حسب الخطة</h3>
                    <p className="text-[12px] text-muted mb-6">تقدير مبني على الاشتراكات النشطة × سعر الخطة</p>
                    <div className="space-y-4">
                      {(revenue?.breakdown ?? []).map((row) => (
                        <div key={row.plan}>
                          <div className="flex justify-between text-[13px] mb-1.5 gap-3">
                            <span className="text-navy font-medium">
                              {row.nameAr} · {row.members} عضوة · {row.price}
                            </span>
                            <span className="text-muted tabular-nums shrink-0">{money(row.monthlyRevenue)}</span>
                          </div>
                          <div className="h-2 rounded-full bg-ivory overflow-hidden ring-1 ring-navy/5">
                            <div
                              className="h-full rounded-full bg-gradient-to-l from-navy to-gold"
                              style={{
                                width: `${Math.max(4, (row.monthlyRevenue / maxRevenue) * 100)}%`,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                      {(revenue?.breakdown ?? []).length === 0 && (
                        <EmptyState title="لا توجد بيانات إيرادات" />
                      )}
                    </div>
                  </Panel>
                </div>
              )}
            </>
            )}
          </div>
        </main>
      </div>
    </AdminChrome>
  )
}

function ContentSection({
  title,
  onAdd,
  addLabel,
  children,
}: {
  title: string
  onAdd: () => void
  addLabel: string
  children: ReactNode
}) {
  const count = Children.count(children)

  return (
    <Panel>
      <div className="p-4 sm:p-5 border-b border-navy/[0.06] flex items-center justify-between gap-3 bg-gradient-to-l from-ivory/70 to-white">
        <h3 className="font-bold text-navy tracking-[-0.01em]">{title}</h3>
        <Button variant="gold" size="sm" onClick={onAdd}>
          <Plus className="w-4 h-4" /> {addLabel}
        </Button>
      </div>
      <div className="divide-y divide-navy/[0.05]">
        {count > 0 ? children : <EmptyState title="لا توجد عناصر بعد" />}
      </div>
    </Panel>
  )
}

function ContentRow({
  title,
  subtitle,
  onEdit,
  onDelete,
}: {
  title: string
  subtitle: string
  onEdit: () => void
  onDelete: () => void
}) {
  return (
    <div className="p-4 sm:p-5 flex items-center justify-between gap-3 hover:bg-blush/30 transition-colors">
      <div className="min-w-0">
        <p className="font-semibold text-navy text-[13px]">{title}</p>
        <p className="text-[12px] text-muted truncate mt-0.5">{subtitle}</p>
      </div>
      <IconActions onEdit={onEdit} onDelete={onDelete} />
    </div>
  )
}
