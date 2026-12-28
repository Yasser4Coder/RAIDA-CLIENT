import { Link } from 'react-router-dom'
import Button from '../components/ui/Button'
import PageSeo from '../components/seo/PageSeo'
import { AtelierPhoto, PageHead } from '../components/register/Page'
import { REGISTER_PATH } from '../data/nav'

const groups = [
  {
    title: 'تعرّفي على الناس',
    links: [
      { to: '/members', label: 'دليل الأعضاء', note: 'ملفات مهنية راجعتها الإدارة' },
      { to: '/experts', label: 'الخبراء', note: 'لاستشارة أو مرافقة في مجال محدد' },
      { to: '/academies', label: 'الأكاديميات', note: 'مراكز تدريب وبرامجها' },
      { to: '/brands', label: 'العلامات', note: 'منتجات أسّستها عضوات' },
    ],
  },
  {
    title: 'ابدئي خطوة',
    links: [
      { to: '/opportunities', label: 'الفرص', note: 'دعوات ومسارات للعضوات' },
      { to: '/programs', label: 'البرامج', note: 'دورات حضورية وعن بُعد' },
      { to: '/services', label: 'الخدمات', note: 'صفي احتياجكِ ونوجّهه' },
      { to: '/consultations', label: 'الاستشارات', note: 'موعد مع خبيرة أو مع الإدارة' },
      { to: '/events', label: 'الفعاليات', note: 'اللقاء القادم واللقاءات السابقة' },
    ],
  },
  {
    title: 'طوّري حضوركِ',
    links: [
      { to: '/project-check', label: 'اختبري مشروعكِ', note: 'ثمانية أسئلة، من دون حساب' },
      { to: '/member-of-month', label: 'رائدة الشهر', note: 'قصص من المجتمع' },
      { to: '/membership', label: 'العضوية', note: 'حساب مجاني وثلاث عضويات سنوية' },
    ],
  },
]

export default function CommunityPage() {
  return (
    <>
      <PageSeo page="community" crumb="المجتمع" />
      <PageHead title="شبكة تعرفين مَن فيها" actions={<Button to={REGISTER_PATH} size="lg">أنشئي حسابكِ المجاني</Button>}>
        <p>صاحبات مشاريع وخبيرات وأكاديميات وعلامات. لكل واحدة ملف باسمها، ولكِ أن تختاري من أين تبدئين.</p>
      </PageHead>
      <div className="wrap"><AtelierPhoto wide className="aspect-[3/2] w-full object-cover object-[50%_30%] lg:aspect-[21/9]" /></div>
      <div className="wrap sec-m space-y-14 lg:space-y-20">
        {groups.map((g) => (
          <section key={g.title} className="grid gap-4 lg:grid-cols-12 lg:gap-x-8">
            <h2 className="h2 lg:col-span-5">{g.title}</h2>
            <ul className="rows lg:col-span-7">
              {g.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="entry flex min-h-16 flex-wrap items-baseline justify-between gap-x-6 py-4">
                    <span className="entry-name h3">{l.label}</span>
                    <span className="text-[15px] text-muted">{l.note}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}
