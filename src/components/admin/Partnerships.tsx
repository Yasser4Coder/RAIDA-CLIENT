import { Mail, Plus } from 'lucide-react'
import Button from '../ui/Button'
import { Panel, Portrait } from '../dashboard/parts'
import { useAsyncData } from '../../hooks/useAsyncData'
import { adminApi } from '../../lib/catalog'
import { formatDate } from '../../lib/format'
import { safeHref } from '../../lib/safe'
import { useAdmin } from './context'
import { Actions, Load, Nothing, Table, Views } from './ui'

const VIEWS = ['requests', 'partners', 'tiers'] as const

export default function Partnerships() {
  const { view, go, edit, run, remove, newInquiries } = useAdmin()
  const current = VIEWS.find((v) => v === view) ?? 'requests'
  const requests = useAsyncData(() => adminApi.partnershipInquiries(), [])
  const partners = useAsyncData(() => adminApi.partners(), [])
  const tiers = useAsyncData(() => adminApi.tiers(), [])

  return (
    <div className="d-col">
      <Views
        label="قسم الشراكات" value={current} onChange={(id) => go('partnerships', id === 'requests' ? undefined : id)}
        options={[{ id: 'requests', label: 'الطلبات', count: newInquiries }, { id: 'partners', label: 'الشركاء' }, { id: 'tiers', label: 'مستويات الشراكة' }]}
      />
      {current === 'requests' && (
        <Panel title="طلبات الشراكة" flush>
          <Load state={requests}>
            {(items) => items.length ? (
              <ul className="d-threads">
                {items.map((r) => (
                  <li key={r.id}>
                    <div className="d-thread-h"><h3>{r.organization}</h3><em data-s={r.status}>{r.status === 'new' ? 'جديد' : 'مقروء'}</em></div>
                    <p className="d-meta"><bdi>{r.name}</bdi>{r.tier && `، مستوى ${r.tier}`}{r.createdAt && `، ${formatDate(new Date(r.createdAt), false)}`}</p>
                    <p className="d-msg">{r.message}</p>
                    <div className="d-btns mt-4">
                      <a className="d-tool" href={`mailto:${r.email}`}><Mail aria-hidden /> <bdi dir="ltr">{r.email}</bdi></a>
                      {r.status === 'new' && <Button size="sm" variant="ghost" onClick={() => void run(() => adminApi.markPartnershipInquiryRead(r.id), 'صار الطلب مقروءًا').then((ok) => ok && requests.reload())}>علّميه كمقروء</Button>}
                    </div>
                  </li>
                ))}
              </ul>
            ) : <Nothing title="لا طلبات شراكة بعد">تصل الطلبات من صفحة الشراكات.</Nothing>}
          </Load>
        </Panel>
      )}
      {current === 'partners' && (
        <Panel title="الشركاء" flush action={<Button size="sm" onClick={() => edit({ kind: 'partner' }, partners.reload)}><Plus aria-hidden /> أضيفي شريكًا</Button>}>
          <Load state={partners}>
            {(items) => (
              <Table
                caption="الشركاء" items={items} empty={<Nothing title="لا شركاء بعد" />}
                columns={[
                  { label: 'الشريك', cell: (p) => <span className="a-who"><Portrait src={p.logo} name={p.name} /><strong><bdi>{p.name}</bdi></strong></span> },
                  { label: 'النوع', cell: (p) => p.type },
                  { label: 'الموقع', cell: (p) => safeHref(p.website) ? <a className="a-url" dir="ltr" href={safeHref(p.website)} target="_blank" rel="noreferrer">{p.website!.replace(/^https?:\/\/(www\.)?|\/$/g, '')}</a> : <span className="text-muted">بلا موقع</span> },
                  { label: 'الظهور', cell: (p) => p.isActive !== false ? 'ظاهر' : <em>مخفي</em> },
                ]}
                actions={(p) => <Actions name={p.name} onEdit={() => edit({ kind: 'partner', item: p }, partners.reload)} onDelete={() => void remove(p.name, () => adminApi.deletePartner(p.id), partners.reload)} />}
              />
            )}
          </Load>
        </Panel>
      )}
      {current === 'tiers' && (
        <Panel title="مستويات الشراكة" flush action={<Button size="sm" onClick={() => edit({ kind: 'tier' }, tiers.reload)}><Plus aria-hidden /> أضيفي مستوى</Button>}>
          <Load state={tiers}>
            {(items) => (
              <Table
                caption="مستويات الشراكة" items={items} empty={<Nothing title="لا مستويات بعد" />}
                columns={[
                  { label: 'المستوى', cell: (t) => <strong>{t.nameAr || t.name}</strong> },
                  { label: 'الوصف', cell: (t) => t.description, className: 'a-text' },
                  { label: 'المزايا', cell: (t) => t.benefits?.length ?? 0 },
                ]}
                actions={(t) => <Actions name={t.nameAr || t.name} onEdit={() => edit({ kind: 'tier', item: t }, tiers.reload)} onDelete={() => void remove(t.nameAr || t.name, () => adminApi.deleteTier(t.id), tiers.reload)} />}
              />
            )}
          </Load>
        </Panel>
      )}
    </div>
  )
}
