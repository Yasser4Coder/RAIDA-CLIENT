import { Link, Navigate, useParams } from 'react-router-dom'
import type { ReactNode } from 'react'
import Button from '../components/ui/Button'
import { ErrorBlock, LoadingBlock } from '../components/ui/StateBlocks'
import SeoHead from '../components/seo/SeoHead'
import { Price, SectionHead, Split } from '../components/register/Page'
import { AcademyEntry, BrandEntry, ExpertRow } from '../components/register/Entries'
import Steps from '../components/register/Steps'
import { planDetailPath, SLUG_TO_PLAN, type PlanKey } from '../data/membershipPlanDetails'
import { useAsyncData } from '../hooks/useAsyncData'
import { useMembershipRequest } from '../hooks/useMembershipRequest'
import { catalogApi } from '../lib/catalog'
import { completeness, loadMembers } from '../lib/format'
import { AUDIENCE, planDifferences, planFeatures, SHORT_NAME, sortPlans } from '../lib/planFeatures'
import { breadcrumbJsonLd } from '../lib/seo'

const copy: Record<PlanKey, { title: string; lead: string; forWhom: string[]; note: string; preview: string }> = {
  BUSINESS: {
    title: 'صفحة لعلامتكِ، وحضور في الدليل',
    lead: 'لصاحبة مشروع تريد أن تُرى منتجاتها وقصتها في مكان واحد.',
    forWhom: ['لديكِ علامة أو منتج أو خدمة قائمة', 'تريدين صفحة تشاركينها مع زبوناتكِ', 'تبحثين عن شراكات داخل المجتمع'],
    note: 'هذه العضوية للظهور وعرض العلامة، ولا تستقبل طلبات الاستشارة.',
    preview: 'هكذا تظهر علامة عضوة في رائدة',
  },
  EXPERT: {
    title: 'خبرتكِ واضحة لمن تبحث عنها',
    lead: 'للمدربة أو المستشارة التي تريد ملفًا مهنيًا يصل منه طلب الاستشارة مباشرة.',
    forWhom: ['تقدّمين تدريبًا أو استشارات في مجال محدد', 'تريدين استقبال الطلبات من لوحة واحدة', 'يهمّكِ العمل مع مشاريع وأكاديميات'],
    note: 'العضوية ليست اعتمادًا لتقديم برامج أو استشارات باسم رائدة. الاعتماد مسار مستقل: طلب، ودراسة الملف، ومقابلة عن بُعد، وتقييم.',
    preview: 'هكذا يظهر ملف خبيرة في الدليل',
  },
  ACADEMY: {
    title: 'صفحة رسمية لمركزكم وبرامجه',
    lead: 'للأكاديميات ومراكز التدريب التي تريد التعريف بمؤسستها ودوراتها داخل المجتمع.',
    forWhom: ['لديكم مركز تدريب أو أكاديمية قائمة', 'تقدّمون دورات حضورية أو عن بُعد', 'تبحثون عن شراكات وبرامج مع رائدة'],
    note: 'تستقبل الأكاديمية طلبات الاستشارة في لوحة التحكم الخاصة بها.',
    preview: 'هكذا تظهر أكاديمية في الدليل',
  },
}

export default function MembershipPlanPage() {
  const { planSlug } = useParams()
  const key = SLUG_TO_PLAN[planSlug ?? '']
  const { data, loading, error, reload } = useAsyncData(() => catalogApi.plans(), [])
  const { request, label, disabled, error: requestError } = useMembershipRequest()

  if (!key) return <Navigate to="/membership" replace />

  const text = copy[key]
  const plans = sortPlans(data)
  const plan = plans.find((p) => p.name === key)
  const path = planDetailPath(key)

  if (loading || error || !plan) {
    return (
      <div className="wrap page-top min-h-[70vh]">
        <SeoHead title={SHORT_NAME[key]} path={path} />
        {loading ? <LoadingBlock /> : <ErrorBlock message={error || 'هذه العضوية غير متاحة حاليًا'} onRetry={reload} />}
      </div>
    )
  }

  const action = <Button size="lg" disabled={disabled} onClick={() => void request(key)}>{label(key)}</Button>

  return (
    <>
      <SeoHead
        title={plan.nameAr}
        description={`${text.title}. ${plan.launchPrice || plan.price} دج / ${plan.period}، بعد مراجعة إدارة رائدة.`}
        path={path}
        image="/media/share.jpg"
        keywords={[plan.nameAr, 'عضوية رائدة', 'RAIDA']}
        jsonLd={breadcrumbJsonLd([
          { name: 'الرئيسية', path: '/' },
          { name: 'العضوية', path: '/membership' },
          { name: plan.nameAr, path },
        ])}
      />
      <div className="wrap page-top pb-14 lg:pb-24">
        <Link to="/membership" className="tlink mb-6 text-muted">العضوية</Link>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-x-8">
          <div className="lg:col-span-7">
            <h1 className="h1">{text.title}</h1>
            <p className="lead mt-4 text-muted">{text.lead}</p>
            <h2 className="h3 mt-10">هل تناسب{key === 'ACADEMY' ? 'كم' : 'كِ'}؟</h2>
            <ul className="rows mt-3">{text.forWhom.map((f) => <li key={f} className="py-3">{f}</li>)}</ul>
          </div>
          <aside className="border-t-2 border-gold pt-6 lg:col-span-4 lg:col-start-9">
            <p className="font-semibold">{plan.nameAr}</p>
            <div className="mt-4">
              <Price
                launch={plan.launchPrice || plan.price}
                original={plan.launchPrice ? plan.originalPrice : null}
                savings={plan.launchSavings}
                period={plan.period}
              />
            </div>
            <div className="mt-6">{action}</div>
            {requestError && <p role="alert" className="f-error mt-3">{requestError}</p>}
            <p className="mt-4 text-[15px] text-muted">تراجع إدارة رائدة كل طلب قبل التفعيل. لا دفع عند إرسال الطلب.</p>
            <p className="mt-4 border-t border-line pt-4 text-[15px]">{text.note}</p>
          </aside>
        </div>
      </div>

      <Preview plan={key} title={text.preview} />

      <section className="wrap sec-m">
        <Split
          aside={
            <>
              <h2 className="h2">كل ما تشمله العضوية</h2>
              <Link to="/benefits" className="tlink mt-4">قارني العضويات الثلاث</Link>
            </>
          }
        >
          <ul className="rows">
            {planFeatures(plan).map((f) => (
              <li key={f} className={`py-3 ${planDifferences(plan).includes(f) ? 'font-medium' : 'text-muted'}`}>{f}</li>
            ))}
          </ul>
        </Split>
      </section>

      <section className="bg-sand">
        <div className="wrap sec-m">
          <SectionHead title="من الطلب إلى التفعيل" />
          <Steps />
          <div className="mt-10">{action}</div>
        </div>
      </section>

      <section className="wrap sec-m">
        <h2 className="h2 mb-6">العضويتان الأخريان</h2>
        <ul className="rows">
          {plans.filter((p) => p.name !== key).map((p) => (
            <li key={p.id}>
              <Link to={planDetailPath(p.name)} className="entry flex flex-wrap items-baseline justify-between gap-x-6 py-5">
                <span><span className="entry-name h3 block">{p.nameAr}</span><span className="text-muted">{AUDIENCE[p.name]}</span></span>
                <span className="font-display font-medium">{p.launchPrice || p.price} دج / {p.period}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

/** A real, published entry: what the member will actually receive. */
function Preview({ plan, title }: { plan: PlanKey; title: string }) {
  const { data } = useAsyncData<ReactNode>(async () => {
    if (plan === 'BUSINESS') {
      const brands = (await catalogApi.brands({ limit: 8 })).data
      const brand = brands.find((b) => b.cover) ?? brands[0]
      return brand ? <div className="max-w-sm"><BrandEntry brand={brand} /></div> : null
    }
    const members = (await loadMembers(plan)).sort((a, b) => completeness(b) - completeness(a))
    if (!members[0]) return null
    return plan === 'EXPERT'
      ? <div className="rows"><ExpertRow member={members[0]} /></div>
      : <div className="max-w-xl"><AcademyEntry academy={members[0]} /></div>
  }, [plan])
  if (!data) return null
  return (
    <section className="bg-sand">
      <div className="wrap sec-m">
        <Split aside={<><h2 className="h2">{title}</h2><p className="mt-3 text-muted">مثال منشور الآن في رائدة.</p></>}>{data}</Split>
      </div>
    </section>
  )
}
