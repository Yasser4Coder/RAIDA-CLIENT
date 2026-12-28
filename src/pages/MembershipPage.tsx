import Button from '../components/ui/Button'
import { ErrorBlock, LoadingBlock } from '../components/ui/StateBlocks'
import PageSeo from '../components/seo/PageSeo'
import { PageHead, SectionHead, Split } from '../components/register/Page'
import PlanBoard from '../components/register/PlanBoard'
import Steps from '../components/register/Steps'
import { REGISTER_PATH } from '../data/nav'
import { freeCommunityBenefits } from '../data/platformContent'
import { useAsyncData } from '../hooks/useAsyncData'
import { useMembershipRequest } from '../hooks/useMembershipRequest'
import { catalogApi } from '../lib/catalog'
import { sortPlans } from '../lib/planFeatures'

const questions = [
  { q: 'هل الحساب المجاني عضوية؟', a: 'لا. الحساب المجاني يتيح لكِ المتابعة والاكتشاف والتسجيل في الفعاليات. الصفحة المهنية والظهور في الدليل من مزايا العضويات السنوية.' },
  { q: 'متى أدفع؟', a: 'بعد قبول الطلب واستكمال الإجراءات. لا يُطلب أي دفع عند إرسال الطلب.' },
  { q: 'ماذا لو لم يُقبل طلبي؟', a: 'نُشعركِ بالنتيجة، ويبقى حسابكِ المجاني كما هو.' },
  { q: 'أيّ عضوية تستقبل طلبات الاستشارة؟', a: 'عضوية الخبيرات وعضوية الأكاديميات. عضوية الأعمال للظهور وعرض العلامة، ولا تستقبل طلبات استشارة.' },
  { q: 'هل عضوية الخبيرات اعتماد من رائدة؟', a: 'لا. الاعتماد لتقديم التدريب أو الاستشارات باسم رائدة مسار مستقل، له طلب ومقابلة وتقييم.' },
]

export default function MembershipPage() {
  const { data, loading, error, reload } = useAsyncData(() => catalogApi.plans(), [])
  const membership = useMembershipRequest()
  const { user } = membership
  const plans = sortPlans(data)

  return (
    <>
      <PageSeo page="membership" crumb="العضوية" />
      <PageHead title="ابدئي مجانًا، وتقدّمي بطلب عضوية حين يناسبكِ">
        <p>حساب مجاني مفتوح للجميع، وثلاث عضويات سنوية تراجعها إدارة رائدة قبل التفعيل.</p>
      </PageHead>

      <section className="bg-sand">
        <div className="wrap sec-s">
          <Split
            aside={
              <>
                <h2 className="h2">الحساب المجاني</h2>
                <p className="mt-3 text-muted">من دون دفع ومن دون مراجعة.</p>
                <Button to={user ? '/dashboard' : REGISTER_PATH} size="lg" className="mt-6">
                  {user ? 'افتحي حسابكِ' : 'أنشئي حسابكِ المجاني'}
                </Button>
              </>
            }
          >
            <ul className="grid gap-x-8 sm:grid-cols-2">
              {freeCommunityBenefits.map((b) => <li key={b} className="border-b border-line py-3">{b}</li>)}
            </ul>
          </Split>
        </div>
      </section>

      <section id="plans" className="wrap sec-m scroll-mt-20">
        <SectionHead title="ثلاث عضويات سنوية، حسب ما تقدّمينه">
          <p>تراجع إدارة رائدة كل طلب، ثم تُفعَّل العضوية لسنة كاملة. لا تدفعين شيئًا عند إرسال الطلب، والأسعار المعروضة أسعار الإطلاق.</p>
        </SectionHead>
        {loading ? (
          <LoadingBlock />
        ) : error ? (
          <ErrorBlock message={error} onRetry={reload} />
        ) : (
          <PlanBoard plans={plans} membership={membership} />
        )}
      </section>

      <section className="bg-sand">
        <div className="wrap sec-m">
          <SectionHead title="من الطلب إلى التفعيل" />
          <Steps />
        </div>
      </section>

      <section className="wrap sec-m">
        <Split aside={<h2 className="h2">أسئلة قبل الطلب</h2>}>
          <dl className="rows">
            {questions.map((x) => (
              <div key={x.q} className="py-5">
                <dt className="h3">{x.q}</dt>
                <dd className="mt-1 text-muted">{x.a}</dd>
              </div>
            ))}
          </dl>
        </Split>
      </section>
    </>
  )
}
