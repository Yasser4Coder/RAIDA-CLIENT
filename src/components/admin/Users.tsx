import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import Button from '../ui/Button'
import { Panel, Portrait } from '../dashboard/parts'
import { useAsyncData } from '../../hooks/useAsyncData'
import { adminApi } from '../../lib/catalog'
import { formatNumber } from '../../lib/format'
import { MEMBERSHIP_STATUS_LABELS, PLAN_LABELS, ROLE_LABELS } from '../../lib/plans'
import { useAdmin } from './context'
import Pending from './Pending'
import { canManage } from './rank'
import { Actions, Load, Nothing, Pager, Table } from './ui'

export default function Users() {
  const { me, overview, edit, openUser, remove } = useAdmin()
  const [text, setText] = useState('')
  const [query, setQuery] = useState({ search: '', role: '', plan: '', page: 1 })

  useEffect(() => {
    const t = window.setTimeout(() => setQuery((q) => (q.search === text.trim() ? q : { ...q, search: text.trim(), page: 1 })), 320)
    return () => window.clearTimeout(t)
  }, [text])

  const state = useAsyncData(
    () => adminApi.users({ page: query.page, limit: 20, search: query.search || undefined, role: query.role || undefined, plan: query.plan || undefined }),
    [query],
  )
  const filtered = Boolean(query.search || query.role || query.plan)

  return (
    <div className="d-col">
      {Boolean(overview?.kpis.pendingMemberships) && <Pending onChanged={state.reload} />}
      <Panel
        title="كل الحسابات" note={state.data?.meta ? `${filtered ? 'نتائج البحث' : 'العدد'}: ${formatNumber(state.data.meta.total)}` : undefined} flush
        action={<Button size="sm" onClick={() => edit({ kind: 'user' }, state.reload)}><Plus aria-hidden /> أضيفي حسابًا</Button>}
      >
        <div className="a-tools">
          <input type="search" className="f-input" aria-label="ابحثي عن حساب" placeholder="الاسم أو البريد أو الهاتف" value={text} onChange={(e) => setText(e.target.value)} />
          <select className="f-input" aria-label="الدور" value={query.role} onChange={(e) => setQuery((q) => ({ ...q, role: e.target.value, page: 1 }))}>
            <option value="">كل الأدوار</option>
            {['member', 'guest', 'worker', 'moderator', 'admin', 'super_admin'].map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
          </select>
          <select className="f-input" aria-label="الخطة" value={query.plan} onChange={(e) => setQuery((q) => ({ ...q, plan: e.target.value, page: 1 }))}>
            <option value="">كل الخطط</option>
            {Object.entries(PLAN_LABELS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </div>
        <Load state={state}>
          {({ data, meta }) => (
            <>
              <Table
                caption="الحسابات" items={data}
                empty={<Nothing title={filtered ? 'لا نتائج' : 'لا حسابات بعد'}>{filtered ? 'جرّبي كلمة أخرى أو أزيلي التصفية.' : null}</Nothing>}
                columns={[
                  {
                    label: 'الاسم',
                    cell: (u) => (
                      <span className="a-who">
                        <Portrait src={u.profile?.image} name={u.profile?.name || u.email} />
                        <span><strong><bdi>{u.profile?.name || u.email}</bdi></strong><small><bdi dir="ltr">{u.email}</bdi></small></span>
                      </span>
                    ),
                  },
                  { label: 'الهاتف', cell: (u) => u.profile?.phone ? <bdi dir="ltr" className="whitespace-nowrap">{u.profile.phone}</bdi> : <span className="text-muted">غير مسجّل</span> },
                  { label: 'الدور', cell: (u) => ROLE_LABELS[u.role] || u.role },
                  {
                    label: 'العضوية',
                    cell: (u) => u.role !== 'member' ? <span className="text-muted">بلا عضوية</span> : (
                      <span className="a-stack">
                        <em data-s={u.membershipStatus === 'pending' ? 'new' : u.membershipStatus === 'approved' ? 'done' : undefined}>{MEMBERSHIP_STATUS_LABELS[u.membershipStatus || 'none']}</em>
                        <small>{PLAN_LABELS[u.plan || '']}</small>
                      </span>
                    ),
                  },
                  { label: 'المدينة', cell: (u) => u.profile?.city || <span className="text-muted">غير محدّدة</span> },
                  { label: 'الحساب', cell: (u) => u.isActive ? 'نشط' : <em>موقوف</em> },
                ]}
                actions={(u) => (
                  <Actions
                    name={u.profile?.name || u.email} onEdit={() => openUser(u, state.reload)}
                    onDelete={u.id !== me.id && canManage(me.role, u.role)
                      ? () => void remove(u.profile?.name || u.email, () => adminApi.deleteUser(u.id), () => {
                          if (data.length === 1 && query.page > 1) setQuery((q) => ({ ...q, page: q.page - 1 }))
                          else state.reload()
                        })
                      : undefined}
                  />
                )}
              />
              <Pager meta={meta} page={query.page} onPage={(page) => setQuery((q) => ({ ...q, page }))} />
            </>
          )}
        </Load>
      </Panel>
    </div>
  )
}
