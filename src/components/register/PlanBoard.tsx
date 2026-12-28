import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Minus } from 'lucide-react'
import Button from '../ui/Button'
import { Price } from './Page'
import { planDetailPath } from '../../data/membershipPlanDetails'
import type { useMembershipRequest } from '../../hooks/useMembershipRequest'
import { AUDIENCE, planDifferences, SHARED_BENEFITS, SHORT_NAME } from '../../lib/planFeatures'
import type { PricingPlan } from '../../types/api'

/** What she does decides the plan, so that is the first thing each column says. */
const FIT: Record<string, { tab: string; title: string }> = {
  BUSINESS: { tab: 'الأعمال', title: 'لديكِ مشروع أو علامة' },
  EXPERT: { tab: 'الخبيرات', title: 'تدرّبين أو تقدّمين استشارات' },
  ACADEMY: { tab: 'الأكاديميات', title: 'تديرين أكاديمية أو مركز تدريب' },
}
const TAKES_CONSULTATIONS = new Set(['EXPERT', 'ACADEMY'])

/** Side by side from 1024px; below that, one plan at a time behind a price switch. */
export default function PlanBoard({ plans, membership }: { plans: PricingPlan[]; membership: ReturnType<typeof useMembershipRequest> }) {
  const { user, request, label, disabled, error } = membership
  const [picked, setPicked] = useState<string | null>(null)
  const shown = plans.find((p) => p.name === (picked ?? user?.plan))?.name ?? plans[0]?.name

  return (
    <div className="pb">
      <fieldset className="pb-switch">
        <legend>ما الذي تقدّمينه؟</legend>
        <div>
          {plans.map((p) => (
            <label key={p.id}>
              <input type="radio" name="plan-board" value={p.name} checked={p.name === shown} onChange={() => setPicked(p.name)} />
              <strong>{FIT[p.name]?.tab ?? p.nameAr}</strong>
              <bdi>{p.launchPrice || p.price} دج</bdi>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="pb-plans">
        {plans.map((plan) => {
          const consults = TAKES_CONSULTATIONS.has(plan.name)
          return (
            <article key={plan.id} data-shown={plan.name === shown || undefined} aria-labelledby={`plan-${plan.id}`}>
              <header>
                <h3 id={`plan-${plan.id}`}>{FIT[plan.name]?.title ?? AUDIENCE[plan.name] ?? plan.nameAr}</h3>
                <p>{SHORT_NAME[plan.name] ?? plan.nameAr}</p>
              </header>
              <Price
                launch={plan.launchPrice || plan.price}
                original={plan.launchPrice ? plan.originalPrice : null}
                savings={plan.launchSavings}
                period={plan.period}
              />
              <Button size="lg" className="w-full" disabled={disabled} onClick={() => void request(plan.name)}>{label(plan.name)}</Button>
              <ul>
                {planDifferences(plan).slice(0, 4).map((f) => <li key={f}><Check aria-hidden /> {f}</li>)}
                {FIT[plan.name] && (
                  <li data-off={consults ? undefined : true}>
                    {consults ? <Check aria-hidden /> : <Minus aria-hidden />}
                    {consults ? <strong>استقبال طلبات الاستشارة</strong> : 'لا تشمل استقبال طلبات الاستشارة'}
                  </li>
                )}
              </ul>
              <Link to={planDetailPath(plan.name)} className="tlink" aria-label={`تفاصيل ${SHORT_NAME[plan.name] ?? plan.nameAr}`}>كل تفاصيل العضوية</Link>
            </article>
          )
        })}
      </div>

      <div className="pb-shared on-navy">
        <div>
          <h3>وفي كل عضوية أيضًا</h3>
          <Link to="/benefits" className="tlink">قارني كل المزايا</Link>
        </div>
        <ul>{SHARED_BENEFITS.map((b) => <li key={b}><Check aria-hidden /> {b}</li>)}</ul>
      </div>

      {error && <p role="alert" className="f-error p-5">{error}</p>}
    </div>
  )
}
