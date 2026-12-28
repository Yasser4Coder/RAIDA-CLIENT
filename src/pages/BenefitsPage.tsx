import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/ui/Button'
import { ErrorBlock, LoadingBlock } from '../components/ui/StateBlocks'
import PageSeo from '../components/seo/PageSeo'
import { PageHead } from '../components/register/Page'
import { REGISTER_PATH } from '../data/nav'
import { planDetailPath } from '../data/membershipPlanDetails'
import { useAsyncData } from '../hooks/useAsyncData'
import { catalogApi } from '../lib/catalog'
import { planFeatures, SHORT_NAME, sortPlans } from '../lib/planFeatures'
import type { PricingPlan } from '../types/api'

/** Each row reads the plan's own published list, so the table follows the admin. */
const ROWS: [string, RegExp | null, boolean][] = [
  ['حساب ومتابعة المحتوى والفرص', null, true],
  ['التسجيل في الفعاليات', null, true],
  ['صفحة خاصة في رائدة', /^صفحة/, false],
  ['الظهور في الدليل', /الظهور في دليل/, false],
  ['عرض المنتجات والخدمات', /منتجات/, false],
  ['عرض الدورات والتكوينات', /عرض الدورات/, false],
  ['الموقع الرسمي ومعلومات التواصل', /معلومات التواصل/, false],
  ['4 دورات عن بُعد مجانية كل سنة', /^4 دورات/, false],
  ['استشارتان مجانيتان كل سنة', /^استشارتان/, false],
  ['30% تخفيض على خدمات SOS Group', /^30%/, false],
  ['أولوية في المعارض والملتقيات', /أولوية المشاركة في (المعارض|الملتقيات)/, false],
  ['أولوية تقديم البرامج', /أولوية (المشاركة كمدرب|تقديم برامج)/, false],
  ['التقديم لفتح متجر على SOS Store', /SOS Store/, false],
]

const has = (plan: PricingPlan | null, [, re, free]: (typeof ROWS)[number]) =>
  plan === null ? free : re === null || planFeatures(plan).some((f) => re.test(f))

const Mark = ({ yes }: { yes: boolean }) =>
  yes ? <span className="font-semibold text-success">نعم</span> : <span className="text-muted">لا</span>

export default function BenefitsPage() {
  const { data, loading, error, reload } = useAsyncData(() => catalogApi.plans(), [])
  const plans = sortPlans(data)
  const columns: { key: string; name: string; plan: PricingPlan | null }[] = [
    { key: 'FREE', name: 'الحساب المجاني', plan: null },
    ...plans.map((p) => ({ key: p.name, name: SHORT_NAME[p.name] ?? p.nameAr, plan: p })),
  ]
  const [selected, setSelected] = useState('BUSINESS')
  const column = columns.find((c) => c.key === selected) ?? columns[0]
  const price = (p: PricingPlan | null) => (p ? `${p.launchPrice || p.price} دج / ${p.period}` : 'مجاني')

  return (
    <>
      <PageSeo page="benefits" crumb="المزايا" />
      <PageHead title="ماذا تشمل كل عضوية؟">
        <p>الحساب المجاني والعضويات الثلاث، جنبًا إلى جنب.</p>
      </PageHead>
      <div className="wrap pb-20 lg:pb-32">
        {loading ? (
          <LoadingBlock />
        ) : error ? (
          <ErrorBlock message={error} onRetry={reload} />
        ) : (
          <>
            <table className="hidden w-full border-collapse text-right lg:table">
              <thead>
                <tr className="border-b border-navy align-bottom">
                  <th scope="col" className="py-4 font-normal text-muted">الميزة</th>
                  {columns.map((c) => (
                    <th key={c.key} scope="col" className="w-[17%] py-4 ps-4">
                      <span className="block font-display text-lg font-medium">{c.name}</span>
                      <span className="block text-[15px] font-normal text-muted">{price(c.plan)}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROWS.map((row) => (
                  <tr key={row[0]} className="border-b border-line">
                    <th scope="row" className="py-3.5 font-normal">{row[0]}</th>
                    {columns.map((c) => <td key={c.key} className="py-3.5 ps-4"><Mark yes={has(c.plan, row)} /></td>)}
                  </tr>
                ))}
                <tr>
                  <td />
                  {columns.map((c) => (
                    <td key={c.key} className="py-5 ps-4">
                      <Link to={c.plan ? planDetailPath(c.key) : REGISTER_PATH} className="tlink">{c.plan ? 'التفاصيل' : 'أنشئي حسابكِ'}</Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>

            <div className="lg:hidden">
              <div className="flex flex-wrap gap-2" role="group" aria-label="اختاري العضوية">
                {columns.map((c) => (
                  <button key={c.key} type="button" className="chip" aria-pressed={c.key === column.key} onClick={() => setSelected(c.key)}>{c.name}</button>
                ))}
              </div>
              <p className="mt-8 font-display text-xl font-medium">{price(column.plan)}</p>
              <dl className="rows mt-4">
                {ROWS.map((row) => (
                  <div key={row[0]} className="flex items-baseline justify-between gap-6 py-3">
                    <dt>{row[0]}</dt>
                    <dd><Mark yes={has(column.plan, row)} /></dd>
                  </div>
                ))}
              </dl>
              <Button size="lg" className="mt-6 w-full" to={column.plan ? planDetailPath(column.key) : REGISTER_PATH}>
                {column.plan ? 'تفاصيل العضوية' : 'أنشئي حسابكِ المجاني'}
              </Button>
            </div>
          </>
        )}
      </div>
    </>
  )
}
