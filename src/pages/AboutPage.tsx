import { Link } from 'react-router-dom'
import Button from '../components/ui/Button'
import PageSeo from '../components/seo/PageSeo'
import { AtelierPhoto, Facts, PageHead, Split } from '../components/register/Page'
import { contact, REGISTER_PATH } from '../data/nav'

export default function AboutPage() {
  return (
    <>
      <PageSeo page="about" crumb="عن رائدة" />
      <PageHead title="مجتمع مهني لرائدات الأعمال في الجزائر">
        <p>رائدة شبكة موثوقة تجمع صاحبات المشاريع والخبيرات والأكاديميات والعلامات، أنشأتها SOS Group.</p>
      </PageHead>

      <section className="wrap pb-14 lg:pb-32">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-x-8">
          <div className="lg:col-span-6"><AtelierPhoto className="w-full" /></div>
          <div className="prose-p lg:col-span-6 lg:self-end lg:ps-10">
            <h2 className="h2 mb-5">قصّتنا</h2>
            <p>
              تبدأ مشاريع كثيرة من طاولة عمل صغيرة: فكرة واضحة، ويد تتقن صنعتها، وأسئلة لا تجد من يجيب عنها. من يعرف
              القانون؟ من يساعد في التسويق؟ أين أتعلّم، ومن أثق به؟
            </p>
            <p>
              أُنشئت رائدة لتقرّب هذه الأجوبة. صاحبة المشروع تجد خبيرة في مجالها، والخبيرة تصل إلى من يحتاجها، ومركز
              التدريب يعرّف ببرامجه، والعلامة تُعرض باسم من أسّستها.
            </p>
            <p>مهمتنا أن تصل رائدة الأعمال إلى المعرفة والشبكة والفرص، في مكان واحد يمكن الوثوق به.</p>
          </div>
        </div>
      </section>

      <section className="bg-sand">
        <div className="wrap sec-m">
          <Split aside={<h2 className="h2">كيف نراجع الطلبات؟</h2>}>
            <p className="lead">الحساب المجاني مفتوح للجميع. أمّا الصفحة المهنية فلا تُنشر قبل مراجعة الإدارة.</p>
            <ol className="rows mt-6">
              <li className="py-4">نقرأ الطلب ونتحقق من النشاط ومن توافقه مع قيم المجتمع.</li>
              <li className="py-4">نُشعر صاحبة الطلب بالنتيجة، ونحدّد جلسة عمل عن بُعد عند القبول.</li>
              <li className="py-4">نفعّل العضوية لسنة، ويظهر الملف في الدليل المناسب.</li>
            </ol>
            <Link to="/membership" className="tlink mt-4">تعرّفي على العضوية</Link>
          </Split>
        </div>
      </section>

      <section className="wrap sec-m">
        <Split aside={<h2 className="h2">دور SOS Group</h2>}>
          <div className="prose-p">
            <p className="lead">رائدة من ابتكار وإنشاء SOS Group.</p>
            <p>
              وضعت المجموعة فكرة المنصّة وهويتها، وتدير مجتمعها وبرامجها ولقاءاتها. ومن المنظومة نفسها متجر SOS Store، حيث
              يمكن للعضوات التقديم لبيع منتجاتهن.
            </p>
          </div>
          <Link to="/sos-store" className="tlink mt-4">تعرّفي على SOS Store</Link>
        </Split>
      </section>

      <section id="contact" className="on-navy bg-navy text-ivory">
        <div className="wrap sec-m">
          <Split
            aside={
              <>
                <h2 className="h2">تواصلي معنا</h2>
                <Button to={REGISTER_PATH} variant="gold" size="lg" className="mt-6">انضمي إلى رائدة</Button>
              </>
            }
          >
            <Facts
              className="[&_dt]:text-ivory/75!"
              items={[
                [
                  'الهاتف',
                  <span className="flex flex-wrap gap-x-6">
                    {contact.phones.map((p) => <a key={p.tel} href={`tel:${p.tel}`}><bdi dir="ltr">{p.label}</bdi></a>)}
                  </span>,
                ],
                ['البريد', <a href={`mailto:${contact.email}`}><bdi>{contact.email}</bdi></a>],
                ['المكان', contact.place],
              ]}
            />
          </Split>
        </div>
      </section>
    </>
  )
}
