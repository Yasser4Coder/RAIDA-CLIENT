import { useState } from 'react'
import Button from '../ui/Button'
import { Panel } from './parts'
import { useAsyncData } from '../../hooks/useAsyncData'
import { catalogApi, meApi } from '../../lib/catalog'
import { formatPrice } from '../../lib/format'

/** Choose an annual membership and send it for review. */
export default function PlanApply({ title, initial, onApplied }: { title: string; initial?: string | null; onApplied: () => Promise<void> }) {
  const { data: plans, loading } = useAsyncData(() => catalogApi.plans(), [])
  const [picked, setPicked] = useState<string | null>(initial || null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const plan = picked ?? 'BUSINESS'

  const apply = async () => {
    setBusy(true)
    setError(null)
    try {
      await meApi.requestMembership(plan)
      await onApplied()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذّر إرسال طلب العضوية')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Panel title={title} note="العضوية سنوية، ويراجع فريق رائدة كل طلب قبل قبوله.">
      <fieldset className="d-plans" disabled={busy}>
        <legend className="sr-only">اختاري العضوية</legend>
        {(plans ?? []).map((p) => (
          <label key={p.name}>
            <input type="radio" name="plan" checked={plan === p.name} onChange={() => setPicked(p.name)} />
            <span>{p.nameAr}</span>
            <strong>{formatPrice(p.launchPrice || p.price)}</strong>
            <small>{p.period}</small>
          </label>
        ))}
        {loading && <p className="text-muted">جارٍ تحميل العضويات…</p>}
      </fieldset>
      {error && <p role="alert" className="f-error mt-3">{error}</p>}
      <div className="d-btns mt-5">
        <Button onClick={() => void apply()} disabled={busy || !plans?.length}>{busy ? 'جارٍ الإرسال' : 'أرسلي طلب العضوية'}</Button>
        <Button to="/membership" variant="ghost">قارني العضويات</Button>
      </div>
    </Panel>
  )
}
