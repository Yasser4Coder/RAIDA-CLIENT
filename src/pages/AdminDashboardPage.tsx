import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import AdminEditor from '../components/admin/AdminEditor'
import AdminLogin from '../components/admin/AdminLogin'
import AdminMemberProfileEditor from '../components/admin/AdminMemberProfileEditor'
import Consultations from '../components/admin/Consultations'
import Content from '../components/admin/Content'
import Courses from '../components/admin/Courses'
import { Brands, Events } from '../components/admin/Directory'
import { Plans, Revenue } from '../components/admin/Money'
import Overview from '../components/admin/Overview'
import Partnerships from '../components/admin/Partnerships'
import Users from '../components/admin/Users'
import { AdminContext } from '../components/admin/context'
import { editorConfig, type Editor } from '../components/admin/editors'
import { errorText } from '../components/admin/errors'
import { ADMIN_TABS, adminNav, type AdminTab } from '../components/admin/nav'
import Shell from '../components/dashboard/Shell'
import SeoHead from '../components/seo/SeoHead'
import Button from '../components/ui/Button'
import { ErrorBlock, LoadingBlock } from '../components/ui/StateBlocks'
import { useAuth } from '../context/AuthContext'
import { useAsyncData } from '../hooks/useAsyncData'
import { setAuthFlash } from '../lib/authRedirect'
import { adminApi } from '../lib/catalog'
import { ROLE_LABELS, canAccessAdminPanel, canAccessFinance } from '../lib/plans'
import { routeSeo } from '../lib/seo'
import type { AdminUser, UserSafe } from '../types/api'
import '../components/admin/admin.css'

const SECTIONS: Record<AdminTab, () => ReactNode> = {
  overview: Overview, users: Users, brands: Brands, events: Events, partnerships: Partnerships,
  consultations: Consultations, courses: Courses, plans: Plans, content: Content, revenue: Revenue,
}

export default function AdminDashboardPage() {
  const { user, profile, loading, login, logout } = useAuth()
  return (
    <>
      <SeoHead title={routeSeo.admin.title} description={routeSeo.admin.description} path={routeSeo.admin.path} noindex />
      {loading ? <div className="wrap min-h-screen pt-10"><LoadingBlock /></div>
        : !user ? (
          <AdminLogin
            onSubmit={async (email, password) => {
              const result = await login(email, password)
              setAuthFlash({ kind: 'login', name: result.profile?.name, role: result.user.role })
            }}
          />
        ) : !canAccessAdminPanel(user.role) ? (
          <main className="wrap min-h-screen pt-16">
            <h1 className="h2">هذه الصفحة لفريق رائدة</h1>
            <p className="mt-2 max-w-xl text-muted">حسابكِ لا يملك صلاحية الإدارة. إن كنتِ من الفريق، اطلبي الصلاحية من المديرة العليا.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button to="/dashboard">افتحي لوحتكِ</Button>
              <Button variant="ghost" onClick={() => void logout()}>تسجيل الخروج</Button>
            </div>
          </main>
        ) : <Workspace user={user} name={profile?.name || user.email} photo={profile?.image} onLogout={() => void logout()} />}
    </>
  )
}

function Workspace({ user, name, photo, onLogout }: { user: UserSafe; name: string; photo?: string | null; onLogout: () => void }) {
  const [params, setParams] = useSearchParams()
  const finance = canAccessFinance(user.role)
  const groups = useMemo(() => adminNav(finance), [finance])
  const active = groups.flatMap((g) => g.items).find((i) => i.id === params.get('tab'))?.id ?? 'overview'

  const { data: overview, error, reload: reloadOverview } = useAsyncData(() => adminApi.overview(), [user.id])
  const { data: inquiries, reload: reloadInquiries } = useAsyncData(() => adminApi.partnershipInquiries(), [user.id])
  const { data: registrations, reload: reloadRegistrations } = useAsyncData(() => adminApi.courseRegistrations({ status: 'new', limit: 1 }), [user.id])
  const refresh = useCallback(() => { reloadOverview(); reloadInquiries(); reloadRegistrations() }, [reloadOverview, reloadInquiries, reloadRegistrations])

  const [editing, setEditing] = useState<{ editor: Editor; reload: () => void } | null>(null)
  const [account, setAccount] = useState<{ user: AdminUser; reload: () => void } | null>(null)
  const [toast, setToast] = useState<{ text: string; bad?: boolean } | null>(null)

  useEffect(() => {
    if (!toast || toast.bad) return
    const t = window.setTimeout(() => setToast(null), 5000)
    return () => window.clearTimeout(t)
  }, [toast])

  const go = useCallback((tab: AdminTab, view?: string) => {
    setParams({ ...(tab === 'overview' ? {} : { tab }), ...(view ? { view } : {}) })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [setParams])

  const run = useCallback(async (action: () => Promise<unknown>, done: string) => {
    try {
      await action()
      setToast({ text: done })
      refresh()
      return true
    } catch (err) {
      setToast({ text: errorText(err), bad: true })
      return false
    }
  }, [refresh])

  const newInquiries = inquiries?.filter((i) => i.status === 'new').length ?? 0
  const newRegistrations = registrations?.meta?.total ?? 0
  const view = params.get('view')

  const admin = useMemo(() => ({
    me: user, finance, overview, newInquiries, newRegistrations, view, go, run,
    edit: (editor: Editor, reload: () => void) => setEditing({ editor, reload }),
    openUser: (u: AdminUser, reload: () => void) => setAccount({ user: u, reload }),
    remove: async (label: string, action: () => Promise<unknown>, reload: () => void) => {
      if (!window.confirm(`هل تحذفين ${label}؟ لا يمكن التراجع عن الحذف.`)) return
      if (await run(action, 'تم الحذف')) reload()
    },
  }), [user, finance, overview, newInquiries, newRegistrations, view, go, run])

  const config = editing && editorConfig(editing.editor, finance, user.role === 'super_admin')
  const Section = SECTIONS[active]
  const kpis = overview?.kpis

  const message = toast && (
    <div className="a-toast" role={toast.bad ? 'alert' : 'status'} data-bad={toast.bad || undefined}>
      <p>{toast.text}</p>
      <button type="button" className="a-act" onClick={() => setToast(null)} aria-label="إغلاق"><X aria-hidden /></button>
    </div>
  )

  return (
    <AdminContext.Provider value={admin}>
      <Shell
        name={name} photo={photo} role={ROLE_LABELS[user.role] || user.role} groups={groups} active={active} tabs={ADMIN_TABS}
        badges={{ users: kpis?.pendingMemberships ?? 0, consultations: kpis?.consultationsNew ?? 0, courses: newRegistrations, partnerships: newInquiries }}
        onSelect={(id) => go(id)} onLogout={onLogout}
      >
        {active === 'overview' && !overview
          ? error ? <ErrorBlock message={error} onRetry={refresh} /> : <LoadingBlock />
          : <Section key={active} />}

        {editing && config && (
          <AdminEditor
            title={config.title} fields={config.fields} initial={config.initial} onClose={() => setEditing(null)}
            onSubmit={async (values) => {
              await config.submit(values)
              setEditing(null)
              setToast({ text: 'تم الحفظ' })
              editing.reload()
              refresh()
            }}
          />
        )}
        {account && (
          <AdminMemberProfileEditor
            key={account.user.id} user={account.user} onClose={() => setAccount(null)}
            onSaved={() => { account.reload(); refresh() }} toast={message}
          />
        )}
        {!account && message}
      </Shell>
    </AdminContext.Provider>
  )
}
