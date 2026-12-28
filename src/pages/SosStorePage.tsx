import Button from '../components/ui/Button'
import PageSeo from '../components/seo/PageSeo'
import { PageHead, SectionHead, Split } from '../components/register/Page'
import { sosStorePlans, sosStoreSteps } from '../data/platformContent'

const BECOME_SELLER = 'https://store.sosgroupdz.com/become-seller'
const SELLER_LOGIN = 'https://store.sosgroupdz.com/seller/login'
const STORE = 'https://store.sosgroupdz.com/'
const SUPPORT = 'support@store.sosgroupdz.com'

export default function SosStorePage() {
  return (
    <>
      <PageSeo page="sosStore" crumb="SOS Store" />
      <PageHead
        title="بيعي منتجاتكِ على SOS Store"
        actions={
          <>
            <Button href={BECOME_SELLER} size="lg">قدّمي طلب الانضمام</Button>
            <a href={STORE} target="_blank" rel="noreferrer" className="tlink">زوري المتجر</a>
          </>
        }
      >
        <p>متجر متعدد البائعين من منظومة SOS Group. رائدة تعرّف بعلامتكِ، وSOS Store يبيع منتجاتكِ.</p>
        <p className="mt-3 text-base">يُستكمل الطلب على موقع SOS Store، خارج رائدة.</p>
      </PageHead>

      <section className="bg-sand">
        <div className="wrap sec-m">
          <SectionHead title="كيف تبدئين البيع" />
          <ol className="cols sm:grid-cols-2 lg:grid-cols-4">
            {sosStoreSteps.map((s) => (
              <li key={s.step} className="border-t border-navy pt-4">
                <span className="text-[15px] text-muted">الخطوة {s.step}</span>
                <h3 className="h3">{s.title}</h3>
                <p className="mt-2 text-muted">{s.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="wrap sec-m">
        <SectionHead title="باقات المتجر">
          <p>اشتراكات شهرية في SOS Store، منفصلة عن عضوية رائدة. تُفعَّل بعد الموافقة على الطلب.</p>
        </SectionHead>
        <div className="rows">
          {sosStorePlans.map((p) => (
            <article key={p.id} className="grid gap-x-8 gap-y-3 py-8 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <h3 className="h3"><bdi>{p.name}</bdi></h3>
                <p className="text-muted">{p.tagline}</p>
              </div>
              <div className="lg:col-span-3">
                <p className="flex items-baseline gap-2">
                  <bdi className="num">{p.monthlyPriceLabel.replace(/[^\d.]/g, '').replace(/\.$/, '').replace('.', ',')}</bdi>دج / الشهر
                </p>
                {p.trialNote && <p className="text-[15px] text-success">30 يومًا مجانًا، مرة واحدة لكل بائعة</p>}
              </div>
              <ul className="lg:col-span-5">
                {p.features.map((f) => <li key={f} className="py-0.5">{f.replace('في الهيرو', 'في واجهة المتجر')}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="wrap pb-20 lg:pb-32">
        <Split aside={<h2 className="h2">كل منتج يُراجع قبل نشره</h2>}>
          <p>
            عند إضافة منتج جديد، يتحقق فريق SOS من المعلومات والصور والأسعار، ثم يُنشر أو يُطلب تعديله مع توضيح السبب.
            يتواصل الفريق معكِ خلال 1 إلى 3 أيام عمل بعد إرسال طلب الانضمام.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button href={BECOME_SELLER} size="lg">قدّمي طلب الانضمام</Button>
            <a href={SELLER_LOGIN} target="_blank" rel="noreferrer" className="tlink">دخول البائعات</a>
            <a href={`mailto:${SUPPORT}`} className="tlink"><bdi>{SUPPORT}</bdi></a>
          </div>
        </Split>
      </section>
    </>
  )
}
