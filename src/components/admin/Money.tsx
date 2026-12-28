import { Plus } from 'lucide-react'
import Button from '../ui/Button'
import { Panel } from '../dashboard/parts'
import { useAsyncData } from '../../hooks/useAsyncData'
import { adminApi } from '../../lib/catalog'
import { formatNumber, formatPrice } from '../../lib/format'
import { useAdmin } from './context'
import { Actions, Load, Nothing } from './ui'

const dinars = (n: number) => `${formatNumber(Number(n) || 0)} دج`

export function Plans() {
  const { finance, overview, edit, remove } = useAdmin()
  const state = useAsyncData(() => adminApi.plans(), [])
  return (
    <div className="d-col">
      <div className="a-line">
        <p className="text-muted">{finance ? 'أي تعديل هنا يظهر مباشرة في صفحة العضوية.' : 'يمكنكِ الاطلاع على الخطط. تعديلها وأسعارها من صلاحية الإدارة.'}</p>
        {finance && <Button size="sm" onClick={() => edit({ kind: 'plan' }, state.reload)}><Plus aria-hidden /> أضيفي خطة</Button>}
      </div>
      <Load state={state}>
        {(plans) => !plans.length ? <div className="d-panel"><Nothing title="لا خطط بعد" /></div> : (
          <div className="a-plans">
            {plans.map((p) => (
              <Panel
                key={p.id} title={p.nameAr}
                action={finance && <div className="flex"><Actions name={p.nameAr} onEdit={() => edit({ kind: 'plan', item: p }, state.reload)} onDelete={() => void remove(p.nameAr || p.name, () => adminApi.deletePlan(p.id), state.reload)} /></div>}
              >
                {finance && (
                  <p className="a-price"><strong>{formatPrice(p.launchPrice || p.price)}</strong> / {p.period}{p.originalPrice && <small> السعر الأصلي {formatPrice(p.originalPrice)}</small>}</p>
                )}
                <p className="text-muted">{p.description}</p>
                <dl className="d-facts">
                  <div><dt>المشتركات</dt><dd>{formatNumber(Number(overview?.planDistribution.find((r) => r.plan === p.name)?.count ?? 0))}</dd></div>
                  <div><dt>في الموقع</dt><dd>{p.isActive === false ? 'مخفية' : 'ظاهرة'}</dd></div>
                  <div><dt>لوحة العضوة</dt><dd>{p.grantsAccess === false ? 'بلا دخول' : 'تفتح الدخول'}</dd></div>
                  {p.highlighted && <div><dt>العرض</dt><dd>خطة مميزة</dd></div>}
                </dl>
                <details>
                  <summary>المزايا ({p.features.length})</summary>
                  <ul>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
                </details>
              </Panel>
            ))}
          </div>
        )}
      </Load>
    </div>
  )
}

export function Revenue() {
  const state = useAsyncData(() => adminApi.revenue(), [])
  return (
    <Load state={state}>
      {(r) => {
        const max = Math.max(1, ...r.breakdown.map((b) => b.monthlyRevenue))
        return (
          <div className="d-col">
            <div className="d-stats">
              {[
                ['قيمة الاشتراكات في السنة', dinars(r.monthlyRevenue)], ['متوسط الاشتراك', dinars(r.averageSubscription)],
                ['حسابات بخطة مدفوعة', formatNumber(r.payingMembers)], ['كل الحسابات', formatNumber(r.totalMembers)],
              ].map(([label, value]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}
            </div>
            <Panel title="حسب الخطة" note="عدد الحسابات في كل خطة × سعرها السنوي.">
              {r.breakdown.length ? (
                <ul className="a-bars">
                  {r.breakdown.map((b) => (
                    <li key={b.plan}>
                      <p><span>{b.nameAr}<small> {formatNumber(b.members)} × {formatPrice(b.price)}</small></span><strong>{dinars(b.monthlyRevenue)}</strong></p>
                      <i style={{ width: `${(b.monthlyRevenue / max) * 100}%` }} />
                    </li>
                  ))}
                </ul>
              ) : <Nothing title="لا بيانات بعد" />}
            </Panel>
            <p className="a-note">هذا تقدير وليس مبالغ مقبوضة: يشمل الطلبات التي ما زالت بانتظار الموافقة، ولا يعرف من دفعت فعلًا.</p>
          </div>
        )
      }}
    </Load>
  )
}
