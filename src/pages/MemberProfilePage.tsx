import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import Button from '../components/ui/Button'
import { ErrorBlock, LoadingBlock } from '../components/ui/StateBlocks'
import { RegisterRule } from '../components/ui/Reveal'
import ConsultationRequestForm from '../components/ui/ConsultationRequestForm'
import SeoHead from '../components/seo/SeoHead'
import SafeImg from '../components/ui/SafeImg'
import { Facts } from '../components/register/Page'
import { MemberEntry, Portrait } from '../components/register/Entries'
import Story from '../components/register/Story'
import { useAsyncData } from '../hooks/useAsyncData'
import { catalogApi } from '../lib/catalog'
import { asArray } from '../lib/normalize'
import { safeHref } from '../lib/safe'
import { SHORT_NAME } from '../lib/planFeatures'
import { craftOf, firstSentence, placeOf, realBio, realImage } from '../lib/format'
import { absoluteImage, absoluteUrl, breadcrumbJsonLd } from '../lib/seo'

export default function MemberProfilePage() {
  const { id } = useParams()
  const { data: member, loading, error, reload } = useAsyncData(() => catalogApi.member(id!), [id])
  const { data: relatedPayload } = useAsyncData(
    () => (member?.plan ? catalogApi.members({ plan: member.plan, limit: 5 }) : Promise.resolve({ data: [] })),
    [member?.id, member?.plan],
  )

  if (loading || error || !member) {
    return (
      <div className="wrap page-top min-h-[70vh]">
        <SeoHead title={loading ? 'جارٍ التحميل' : 'الملف غير موجود'} path={`/members/${id || ''}`} noindex />
        {loading ? <LoadingBlock /> : <ErrorBlock message={error || 'هذا الملف غير موجود'} onRetry={reload} />}
      </div>
    )
  }

  const isAcademy = member.plan === 'ACADEMY'
  const acceptsConsultations = member.plan === 'EXPERT' || isAcademy
  const brand = member.brand || null
  const services = asArray<string>(member.services)
  const programs = asArray<string>(member.programs)
  const products = brand ? [] : asArray<string>(member.products)
  const projects = asArray<string>(member.projects)
  const achievements = asArray<string>(member.achievements)
  const bio = realBio(member.bio)
  const related = (relatedPayload?.data ?? []).filter((m) => m.id !== member.id).slice(0, 4)
  const backTo = isAcademy
    ? { to: '/academies', label: 'الأكاديميات' }
    : member.plan === 'EXPERT'
      ? { to: '/experts', label: 'دليل الخبراء' }
      : { to: '/members', label: 'دليل الأعضاء' }
  const description = firstSentence(bio, 160) || [member.name, craftOf(member), placeOf(member)].filter(Boolean).join('، ')
  const links = [
    ['الموقع الرسمي', safeHref(member.website)],
    ['Instagram', safeHref(member.social?.instagram)],
    ['LinkedIn', safeHref(member.social?.linkedin)],
    ['Facebook', safeHref(member.social?.facebook)],
  ].filter((l): l is [string, string] => Boolean(l[1]))

  return (
    <article>
      <SeoHead
        title={`${member.name} | ${isAcademy ? 'أكاديميات رائدة' : craftOf(member)}`}
        description={description}
        path={`/members/${member.id}`}
        image={realImage(member.image)}
        type="profile"
        keywords={[member.name, member.title, member.specialty, member.city, 'رائدة', 'RAIDA'].filter(Boolean)}
        jsonLd={[
          breadcrumbJsonLd([
            { name: 'الرئيسية', path: '/' },
            { name: backTo.label, path: backTo.to },
            { name: member.name, path: `/members/${member.id}` },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': isAcademy ? 'EducationalOrganization' : 'Person',
            name: member.name,
            jobTitle: isAcademy ? undefined : craftOf(member),
            description,
            image: absoluteImage(realImage(member.image)),
            url: absoluteUrl(`/members/${member.id}`),
            address: member.city
              ? { '@type': 'PostalAddress', addressLocality: member.city, addressCountry: 'DZ' }
              : undefined,
            knowsAbout: [member.specialty, ...services, ...programs].filter(Boolean),
          },
        ]}
      />
      <div className="wrap page-top pb-14 lg:pb-24">
        <Link to={backTo.to} className="tlink mb-6 text-muted">{backTo.label}</Link>
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-x-8">
          <div className={isAcademy ? 'lg:col-span-6' : 'max-w-md lg:col-span-4 lg:max-w-none'}>
            <Portrait src={(isAcademy && realImage(member.cover)) || member.image} name={member.name} ratio={isAcademy ? 'ratio-32' : 'ratio-45'} eager />
            <RegisterRule className="mt-4" />
          </div>
          <div className={isAcademy ? 'lg:col-span-6 lg:ps-10' : 'lg:col-span-7 lg:col-start-6'}>
            <h1 className="h1"><bdi>{member.name}</bdi></h1>
            <p className="lead mt-2 text-muted"><bdi>{craftOf(member)}</bdi></p>
            <Facts
              className="mt-8"
              items={[
                ['المجال', [...new Set([member.specialty, ...services].filter(Boolean))].slice(0, 5).join('، ')],
                ['المكان', placeOf(member)],
                ['العضوية', member.plan ? SHORT_NAME[member.plan] : ''],
                ['العلامة', brand && <Link to={`/brands/${brand.id}`} className="underline underline-offset-4"><bdi>{brand.name}</bdi></Link>],
                [
                  'الروابط',
                  links.length > 0 && (
                    <span className="flex flex-wrap gap-x-5">
                      {links.map(([label, href]) => (
                        <a key={label} href={href} target="_blank" rel="noreferrer" className="underline underline-offset-4">{label}</a>
                      ))}
                    </span>
                  ),
                ],
              ]}
            />
            <div className="mt-8 flex flex-wrap items-start gap-x-6 gap-y-3">
              {acceptsConsultations ? (
                <Button size="lg" to="#consultation">اطلبي استشارة</Button>
              ) : brand ? (
                <Button size="lg" to={`/brands/${brand.id}`}>زيارة العلامة</Button>
              ) : null}
              <ShareProfile name={member.name} />
            </div>
          </div>
        </div>

        {(bio || programs.length > 0 || products.length > 0 || projects.length > 0 || achievements.length > 0) && (
          <div className="mt-16 space-y-12 lg:mt-24 lg:space-y-16">
            {isAcademy && programs.length > 0 && <ListBlock title="البرامج والدورات" items={programs} />}
            {bio && (
              <Block title={isAcademy ? 'عن المؤسسة' : 'القصة'}><Story text={bio} /></Block>
            )}
            {!isAcademy && programs.length > 0 && <ListBlock title="الدورات" items={programs} />}
            {products.length > 0 && <ListBlock title="المنتجات" items={products} />}
            {projects.length > 0 && <ListBlock title="المشاريع" items={projects} />}
            {achievements.length > 0 && <ListBlock title="الإنجازات" items={achievements} />}
          </div>
        )}

        {brand && (
          <div className="mt-16 lg:mt-24">
            <Link to={`/brands/${brand.id}`} className="entry grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-x-8">
              <div className="photo zoom ratio-32 lg:order-2 lg:col-span-7">
                <SafeImg src={brand.cover || brand.logo} alt={`من منتجات ${brand.name}`} loading="lazy" />
              </div>
              <div className="lg:col-span-5 lg:pe-10">
                <h2 className="entry-name h2"><bdi>{brand.name}</bdi></h2>
                <p className="mt-3 text-muted">{firstSentence(brand.description || '', 200)}</p>
                <span className="tlink mt-3">زيارة العلامة</span>
              </div>
            </Link>
          </div>
        )}
      </div>

      {acceptsConsultations ? (
        <section id="consultation" className="scroll-mt-20 bg-sand">
          <div className="wrap sec-m grid gap-8 lg:grid-cols-12 lg:gap-x-8">
            <div className="lg:col-span-5 lg:pe-10">
              <h2 className="h2">اطلبي استشارة</h2>
              <p className="mt-4 text-muted">
                يصل الطلب مباشرة إلى لوحة {isAcademy ? 'الأكاديمية' : 'صاحب الملف'} في رائدة. يُؤكَّد الموعد أولًا، ثم الدفع إن
                لزم، ثم الجلسة.
              </p>
              {!isAcademy && (
                <p className="mt-4 text-[15px] text-muted">الظهور في الدليل عضوية مهنية، وليس اعتمادًا لتقديم الاستشارات باسم رائدة.</p>
              )}
            </div>
            <div className="lg:col-span-7">
              <ConsultationRequestForm key={member.id} target="expert" fixedMemberId={member.id} fixedMemberName={member.name} />
            </div>
          </div>
        </section>
      ) : (
        <div className="wrap pb-14">
          <p className="border-t border-line pt-6">
            تبحثين عن استشارة؟ <Link to="/experts" className="tlink ms-2">دليل الخبراء</Link>
          </p>
        </div>
      )}

      {related.length > 0 && (
        <section className="wrap sec-m">
          <h2 className="h2 mb-8">ملفات أخرى</h2>
          <div className="cols grid-cols-2 lg:grid-cols-4">{related.map((m) => <MemberEntry key={m.id} member={m} />)}</div>
        </section>
      )}
    </article>
  )
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 lg:grid-cols-12 lg:gap-x-8">
      <h2 className="h2 lg:col-span-5">{title}</h2>
      <div className="lg:col-span-7">{children}</div>
    </section>
  )
}

const ListBlock = ({ title, items }: { title: string; items: string[] }) => (
  <Block title={title}>
    <ul className="rows">{items.map((i) => <li key={i} className="py-3">{i}</li>)}</ul>
  </Block>
)

/** One quiet action: share or copy the link, with the QR card inside. */
function ShareProfile({ name }: { name: string }) {
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState('')
  const url = window.location.href.split('#')[0]
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setNote('تم نسخ الرابط')
    } catch {
      setNote('تعذّر النسخ. انسخي الرابط من شريط العنوان.')
    }
  }
  const share = () => {
    navigator.share({ title: name, url }).catch(() => undefined)
  }
  return (
    <div>
      <button type="button" className="tlink min-h-[52px]!" aria-expanded={open} onClick={() => setOpen((v) => !v)}>مشاركة</button>
      {open && (
        <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-3">
          <img
            src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(url)}`}
            alt={`رمز QR لملف ${name}`}
            width={112}
            height={112}
          />
          <div>
            <button type="button" className="tlink" onClick={() => void copy()}>انسخي الرابط</button>
            {'share' in navigator && <button type="button" className="tlink ms-5" onClick={share}>أرسلي الملف</button>}
            <p className="text-[15px] text-muted" role="status">{note || 'امسحي الرمز لفتح الملف على الهاتف.'}</p>
          </div>
        </div>
      )}
    </div>
  )
}
