import { Link } from 'react-router-dom'
import PageSeo from '../components/seo/PageSeo'
import ConsultationRequestForm from '../components/ui/ConsultationRequestForm'
import { PageHead } from '../components/register/Page'

const after = [
  { title: 'نؤكّد الموعد', body: 'تراجع إدارة رائدة أو الجهة التي اخترتِها طلبكِ، وتؤكّد الوقت معكِ.' },
  { title: 'الدفع إن لزم', body: 'تعرفين التكلفة قبل الجلسة. لا يُطلب الدفع عند إرسال الطلب.' },
  { title: 'الجلسة', body: 'عن بُعد أو حضوريًا، حسب ما اخترتِه.' },
]

export default function ConsultationsPage() {
  return (
    <>
      <PageSeo page="consultations" crumb="الاستشارات" />
      <PageHead title="استشارة واضحة، مع من يفهم مجالكِ">
        <p>أربع خطوات قصيرة. اختاري خبيرة بعينها، أو دعي إدارة رائدة تختار معكِ.</p>
      </PageHead>
      <div className="wrap grid gap-14 pb-20 lg:grid-cols-12 lg:gap-x-8 lg:pb-32">
        <section className="lg:order-2 lg:col-span-7" aria-label="طلب استشارة">
          <ConsultationRequestForm target="choose" guided />
        </section>
        <section className="lg:col-span-5 lg:pe-10">
          <h2 className="h3 mb-4">ماذا يحدث بعد الإرسال؟</h2>
          <ol className="rows">
            {after.map((s) => (
              <li key={s.title} className="py-4">
                <h3 className="font-semibold">{s.title}</h3>
                <p className="text-muted">{s.body}</p>
              </li>
            ))}
          </ol>
          <Link to="/experts" className="tlink mt-4">تصفّحي دليل الخبراء أولًا</Link>
        </section>
      </div>
    </>
  )
}
