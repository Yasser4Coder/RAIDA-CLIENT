import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../ui/Button'
import { LoadingBlock } from '../ui/StateBlocks'
import { Price } from './Page'
import { REGISTER_PATH } from '../../data/nav'
import { freeCommunityBenefits } from '../../data/platformContent'
import { planDetailPath } from '../../data/membershipPlanDetails'
import { useMembershipRequest } from '../../hooks/useMembershipRequest'
import { AUDIENCE, planDifferences, SHARED_BENEFITS, SHORT_NAME, sortPlans } from '../../lib/planFeatures'
import type { PricingPlan } from '../../types/api'

/** Free account or one of three reviewed plans: choose, read, take one step. */
export default function MembershipPath({ plans, loading }: { plans?: PricingPlan[] | null; loading?: boolean }) {
  const [selected, setSelected] = useState('FREE')
  const { user, request, label, disabled, error } = useMembershipRequest()
  const list = sortPlans(plans)
  const plan = list.find((p) => p.name === selected)

  const options = [
    { key: 'FREE', name: 'المجتمع المجاني', audience: 'لمن تريد المتابعة والاكتشاف', price: 'مجاني' },
    ...list.map((p) => ({
      key: p.name,
      name: SHORT_NAME[p.name] ?? p.nameAr,
      audience: AUDIENCE[p.name] ?? p.description,
      price: `${p.launchPrice || p.price} دج`,
    })),
  ]

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-x-8">
      <div className="lg:col-span-6">
        <div role="radiogroup" aria-label="نوع الانضمام" className="rows">
          {options.map((o) => (
            <label
              key={o.key}
              className={`relative flex cursor-pointer items-center gap-4 px-4 py-3 lg:py-4 transition-colors duration-150 ${
                selected === o.key ? 'bg-rose' : 'hover:bg-sand'
              }`}
            >
              <input
                type="radio"
                name="membership-path"
                value={o.key}
                checked={selected === o.key}
                onChange={() => setSelected(o.key)}
                className="h-5 w-5 shrink-0 accent-navy"
              />
              <span className="min-w-0 flex-1">
                <span className="h3 block">{o.name}</span>
                <span className={`hidden text-[15px] lg:block ${selected === o.key ? '' : 'text-muted'}`}>{o.audience}</span>
              </span>
              <span className="shrink-0 font-display font-medium">{o.price}</span>
            </label>
          ))}
        </div>
        {loading && <LoadingBlock />}
      </div>

      <div className="lg:col-span-6 lg:ps-10" aria-live="polite">
        {plan ? (
          <>
            <h3 className="h3">{plan.nameAr}</h3>
            <div className="mt-4">
              <Price
                launch={plan.launchPrice || plan.price}
                original={plan.launchPrice ? plan.originalPrice : null}
                savings={plan.launchSavings}
                period={plan.period}
              />
            </div>
            <ul className="rows mt-6">
              {planDifferences(plan).slice(0, 4).map((f) => <li key={f} className="py-3">{f}</li>)}
            </ul>
            <p className="mt-5 text-[15px] text-muted">
              ومع كل العضويات: {SHARED_BENEFITS.slice(0, 3).join('، ')}.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Button size="lg" disabled={disabled} onClick={() => void request(plan.name)}>{label(plan.name)}</Button>
              <Link to={planDetailPath(plan.name)} className="tlink">تفاصيل العضوية</Link>
            </div>
            <p className="mt-4 text-[15px] text-muted">
              تراجع إدارة رائدة كل طلب قبل التفعيل. لا تدفعين شيئًا عند إرسال الطلب.
            </p>
            {error && <p role="alert" className="f-error mt-3">{error}</p>}
          </>
        ) : (
          <>
            <h3 className="h3">حساب مجاني في المجتمع</h3>
            <p className="num mt-4">مجاني</p>
            <ul className="rows mt-6 max-sm:[&>:nth-child(n+4)]:hidden">
              {freeCommunityBenefits.map((f) => <li key={f} className="py-3">{f}</li>)}
            </ul>
            <div className="mt-7">
              <Button size="lg" to={user ? '/dashboard' : REGISTER_PATH}>
                {user ? 'افتحي حسابكِ' : 'أنشئي حسابكِ المجاني'}
              </Button>
            </div>
            <p className="mt-4 text-[15px] text-muted">يمكنكِ طلب عضوية مهنية لاحقًا من حسابكِ.</p>
          </>
        )}
      </div>
    </div>
  )
}
