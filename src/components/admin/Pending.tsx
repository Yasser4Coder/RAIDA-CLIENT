import Button from '../ui/Button'
import { Panel, Portrait, TextLink } from '../dashboard/parts'
import { useAsyncData } from '../../hooks/useAsyncData'
import { adminApi } from '../../lib/catalog'
import { PLAN_LABELS } from '../../lib/plans'
import type { AdminUser } from '../../types/api'
import { useAdmin } from './context'
import { Load, Nothing } from './ui'

/** The API cannot filter accounts by membership status, so member accounts are read page by page. */
async function loadPending(): Promise<AdminUser[]> {
  const found: AdminUser[] = []
  for (let page = 1; page <= 10; page++) {
    const { data, meta } = await adminApi.users({ role: 'member', limit: 100, page })
    found.push(...data.filter((u) => u.membershipStatus === 'pending'))
    if (!meta || page >= meta.totalPages) break
  }
  return found
}

/** Membership requests, decided where they are read. */
export default function Pending({ onChanged, limit = 100 }: { onChanged?: () => void; limit?: number }) {
  const { overview, run, openUser, go } = useAdmin()
  const count = overview?.kpis.pendingMemberships ?? 0
  const state = useAsyncData(loadPending, [count])
  const reload = () => { state.reload(); onChanged?.() }

  const decide = async (u: AdminUser, approve: boolean) => {
    const name = u.profile?.name || u.email
    if (!window.confirm(approve ? `هل تقبلين عضوية ${name}؟ يظهر ملفها في الدليل مباشرة.` : `هل ترفضين طلب ${name}؟`)) return
    if (await run(() => adminApi.updateUser(u.id, { membership_status: approve ? 'approved' : 'rejected' }), approve ? `قُبلت عضوية ${name}` : `رُفض طلب ${name}`)) reload()
  }

  return (
    <Panel title="طلبات العضوية" note={count ? `بانتظار قراركِ: ${count}` : undefined} flush>
      <Load state={state}>
        {(items) => !items.length ? <Nothing title="لا طلبات بانتظار المراجعة" /> : (
          <>
            <ul className="d-list a-pending">
              {items.slice(0, limit).map((u) => (
                <li key={u.id}>
                  <div>
                    <Portrait src={u.profile?.image} name={u.profile?.name || u.email} />
                    <span>
                      <strong><bdi>{u.profile?.name || u.email}</bdi></strong>
                      <small>{u.plan ? PLAN_LABELS[u.plan] : 'لم تُحدَّد الخطة'}</small>
                      <small>{[u.profile?.specialty, u.profile?.city].filter(Boolean).join('، ')}</small>
                    </span>
                    <div className="d-btns">
                      {u.plan && <Button size="sm" onClick={() => void decide(u, true)}>اقبلي</Button>}
                      <Button size="sm" variant="outline" onClick={() => void decide(u, false)}>ارفضي</Button>
                      <Button size="sm" variant="ghost" onClick={() => openUser(u, reload)}>راجعي الملف</Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            {items.length > limit && <div className="px-5 py-2"><TextLink onClick={() => go('users')}>كل الطلبات</TextLink></div>}
          </>
        )}
      </Load>
    </Panel>
  )
}
