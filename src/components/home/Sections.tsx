import { Link } from 'react-router-dom'
import Button from '../ui/Button'
import Reveal, { Stagger, StaggerItem } from '../ui/Reveal'
import SafeImg from '../ui/SafeImg'
import { AtelierPhoto, SectionHead, Split } from '../register/Page'
import {
  AcademyEntry, AnnouncementRow, BrandEntry, EventFeature, EventRow, ExpertRow, MemberEntry, Portrait, realFounder,
} from '../register/Entries'
import MembershipPath from '../register/MembershipPath'
import { REGISTER_PATH } from '../../data/nav'
import { serviceDomains } from '../../data/platformContent'
import { formatNumber, orderedStats, plainText, splitEvents, storyQuote } from '../../lib/format'
import type {
  Announcement, Brand, EventItem, Member, Partner, PlatformStat, PricingPlan, SuccessStory,
} from '../../types/api'

export function StatsBand({ stats }: { stats: PlatformStat[] }) {
  if (!stats.length) return null
  return (
    <section aria-label="رائدة اليوم" className="wrap">
      <div className="border-y border-line py-8 lg:flex lg:items-baseline lg:gap-16 lg:py-10">
        <h2 className="text-base font-semibold lg:shrink-0">رائدة اليوم</h2>
        <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-6 lg:mt-0 lg:flex-1 lg:grid-cols-4">
          {orderedStats(stats).slice(0, 4).map((s) => (
            <div key={s.id} className="flex flex-col-reverse justify-end">
              <dt className="text-[15px] text-muted">{s.label}</dt>
              <dd className="num"><bdi>{formatNumber(s.value)}</bdi></dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

export function AnnouncementsSection({ items }: { items: Announcement[] }) {
  if (!items.length) return null
  return (
    <section className="wrap sec-m">
      <SectionHead title="آخر الإعلانات" link={{ to: '/announcements', label: 'كل الإعلانات' }} className="mb-4! lg:mb-6!" />
      <div className="rows">{items.slice(0, 3).map((a) => <AnnouncementRow key={a.id} item={a} />)}</div>
    </section>
  )
}

const paths = [
  { to: '/experts', need: 'أبحث عن خبيرة', where: 'دليل الخبراء' },
  { to: '/programs', need: 'أريد أن أتعلّم', where: 'البرامج والدورات' },
  { to: '/services', need: 'أحتاج خدمة لمشروعي', where: 'طلب خدمة' },
  { to: '/opportunities', need: 'أبحث عن فرصة أو شراكة', where: 'الفرص' },
  { to: '/membership/business', need: 'أريد عرض علامتي', where: 'عضوية الأعمال' },
  { to: '/events', need: 'أريد لقاء رائدات أعمال', where: 'الفعاليات' },
  { to: '/project-check', need: 'لا أعرف من أين أبدأ', where: 'اختبار جاهزية مجاني' },
]

export function QuickPaths() {
  return (
    <section className="bg-sand">
      <div className="wrap sec-m">
        <Split aside={<h2 className="h2">من أين تبدئين؟</h2>}>
          <ul className="rows">
            {paths.map((p) => (
              <li key={p.to}>
                <Link to={p.to} className="entry flex min-h-14 flex-wrap items-baseline justify-between gap-x-6 py-3 lg:py-4">
                  <span className="entry-name h3">{p.need}</span>
                  <span className="hidden text-[15px] text-muted sm:inline">{p.where}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Split>
      </div>
    </section>
  )
}

export function CommunitySection() {
  return (
    <section className="wrap sec">
      <Reveal className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-x-8">
        <div className="lg:order-2 lg:col-span-7"><AtelierPhoto wide className="w-full" /></div>
        <div className="lg:col-span-5 lg:pe-10">
          <h2 className="h2">مشاريع وخبيرات وأكاديميات، في مجتمع واحد</h2>
          <p className="lead mt-5 text-muted">
            صاحبة مشروع تجد من يرافقها، وخبيرة تصل إلى من يحتاجها، ومركز تدريب يعرّف ببرامجه.
          </p>
          <p className="mt-4 text-muted">أنشأت SOS Group رائدة لتكون شبكة موثوقة: كل ملف مهني يمرّ على الإدارة قبل نشره.</p>
          <Link to="/about" className="tlink mt-5">اقرئي قصّة رائدة</Link>
        </div>
      </Reveal>
    </section>
  )
}

export function MembersSection({ members }: { members: Member[] }) {
  if (!members.length) return null
  const [lead, ...rest] = members
  return (
    <section className="wrap pb-12 lg:pb-32">
      <SectionHead title="رائدات من المجتمع" link={{ to: '/members', label: 'دليل الأعضاء' }} />
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-x-8">
        <Reveal className="lg:col-span-6"><MemberEntry member={lead} lead /></Reveal>
        <Stagger className="grid grid-cols-2 content-start gap-x-4 gap-y-10 sm:gap-x-6 lg:col-span-6 lg:gap-x-8 lg:ps-8">
          {rest.map((m, i) => <StaggerItem key={m.id} className={i > 1 ? 'hidden lg:block' : ''}><MemberEntry member={m} /></StaggerItem>)}
        </Stagger>
      </div>
    </section>
  )
}

export function ExpertsSection({ experts }: { experts: Member[] }) {
  if (!experts.length) return null
  return (
    <section className="on-navy bg-navy text-ivory">
      <div className="wrap sec-m">
        <SectionHead title="خبرة تجدينها حين تحتاجينها" link={{ to: '/experts', label: 'دليل الخبراء' }}>
          <p>اختاري من يناسب مشروعكِ، أو اطلبي من إدارة رائدة أن توجّهكِ.</p>
        </SectionHead>
        <div className="rows max-sm:[&>:nth-child(n+4)]:hidden">{experts.map((m) => <ExpertRow key={m.id} member={m} />)}</div>
      </div>
    </section>
  )
}

export function AcademiesSection({ academies }: { academies: Member[] }) {
  if (!academies.length) return null
  return (
    <section className="wrap sec-m">
      <SectionHead title="أين تتعلّمين" link={{ to: '/academies', label: 'كل الأكاديميات' }} />
      <Stagger className="cols grid-cols-2">
        {academies.map((a) => <StaggerItem key={a.id}><AcademyEntry academy={a} /></StaggerItem>)}
      </Stagger>
    </section>
  )
}

export function BrandsSection({ brands }: { brands: Brand[] }) {
  if (!brands.length) return null
  return (
    <section className="bg-sand">
      <div className="wrap sec-m">
        <SectionHead title="علامات أسّستها عضوات رائدة" link={{ to: '/brands', label: 'كل العلامات' }} />
        <Stagger className="cols swipe grid-cols-2 lg:grid-cols-4">
          {brands.slice(0, 4).map((b) => <StaggerItem key={b.id}><BrandEntry brand={b} /></StaggerItem>)}
        </Stagger>
      </div>
    </section>
  )
}

export function ServicesSection() {
  return (
    <section className="wrap sec-m">
      <Split
        aside={
          <>
            <h2 className="h2">صفي ما يحتاجه مشروعكِ</h2>
            <p className="mt-4 text-muted">يصل طلبكِ إلى إدارة رائدة، وتوجّهه إلى الخبيرة المناسبة.</p>
            <Button to="/services#request" className="mt-6" size="lg">اطلبي خدمة</Button>
          </>
        }
      >
        <ul className="grid gap-x-8 sm:grid-cols-2">
          {serviceDomains.map((d) => (
            <li key={d.key}>
              <Link to={`/services?field=${d.key}`} className="tlink text-[18px]!">{d.title}</Link>
            </li>
          ))}
        </ul>
      </Split>
    </section>
  )
}

export function EventsSection({ events }: { events: EventItem[] }) {
  const { upcoming, past } = splitEvents(events)
  if (!upcoming.length && !past.length) return null
  return (
    <section className="wrap pb-14 lg:pb-24">
      {upcoming.length ? (
        <>
          <SectionHead title="لقاؤنا القادم" link={{ to: '/events', label: 'كل اللقاءات' }} />
          <Reveal><EventFeature event={upcoming[0].event} /></Reveal>
        </>
      ) : (
        <>
          <SectionHead title="نحضّر للقاء القادم" link={{ to: '/events', label: 'أرشيف اللقاءات' }}>
            <p>إلى حين الإعلان عنه، هذه لقاءات نظّمتها رائدة وSOS Group.</p>
          </SectionHead>
          <div className="rows max-sm:[&>:nth-child(n+3)]:hidden">{past.slice(0, 3).map(({ event }) => <EventRow key={event.id} event={event} />)}</div>
        </>
      )}
    </section>
  )
}

/** Member of the month when one is published; otherwise a founder's own published words. */
export function StorySection({ stories, brands, skipFounderId }: { stories: SuccessStory[]; brands: Brand[]; skipFounderId?: string }) {
  const featured = stories.find((s) => s.featured) ?? stories[0]
  if (featured) {
    return (
      <StoryFrame
        heading="رائدة الشهر"
        image={featured.image}
        name={featured.author}
        role={featured.title}
        quote={plainText(featured.excerpt)}
        link={{ to: '/member-of-month', label: 'اقرئي قصّتها' }}
      />
    )
  }
  const candidates = brands.filter((b) => b.cover && realFounder(b) && storyQuote(b.story))
  const brand = candidates.find((b) => b.founder?.id !== skipFounderId) ?? candidates[0]
  if (!brand?.founder) return null
  return (
    <StoryFrame
      heading="قصص ترويها صاحباتها"
      image={brand.cover}
      name={brand.founder.name}
      role={`مؤسِّسة ${brand.name}`}
      quote={storyQuote(brand.story)}
      link={{ to: `/brands/${brand.id}`, label: 'اقرئي القصة كاملة' }}
    />
  )
}

function StoryFrame({ heading, image, name, role, quote, link }: {
  heading: string; image: string | null; name: string; role: string; quote: string; link: { to: string; label: string }
}) {
  return (
    <section className="bg-rose">
      <div className="wrap sec">
        <h2 className="h3">{heading}</h2>
        <figure className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-x-8">
          <div className="max-w-44 lg:order-2 lg:col-span-4 lg:col-start-9 lg:max-w-none">
            <Portrait src={image} name={name} />
          </div>
          <div className="lg:col-span-8 lg:pe-16">
            <blockquote className="h2 text-pretty!">«{quote.replace(/[.\s]+$/, '')}»</blockquote>
            <figcaption className="mt-6">
              <span className="block font-semibold"><bdi>{name}</bdi></span>
              <bdi>{role}</bdi>
            </figcaption>
            <Link to={link.to} className="tlink mt-4 hover:text-navy!">{link.label}</Link>
          </div>
        </figure>
      </div>
    </section>
  )
}

export function PartnersSection({ partners }: { partners: Partner[] }) {
  if (partners.length < 3) return null
  return (
    <section className="wrap sec-s">
      <h2 className="h3">يعملون معنا</h2>
      <ul className="mt-6 flex flex-wrap items-center gap-x-12 gap-y-6">
        {partners.map((p) => (
          <li key={p.id}>
            <SafeImg
              src={p.logo}
              alt={p.name}
              loading="lazy"
              className="h-12 w-auto max-w-40 object-contain grayscale"
              placeholder={<span className="font-display text-lg font-medium">{p.name}</span>}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}

export function MembershipSection({ plans, loading }: { plans: PricingPlan[] | null; loading: boolean }) {
  return (
    <section id="membership" className="wrap sec scroll-mt-20">
      <SectionHead title="اختاري طريقكِ إلى رائدة" link={{ to: '/benefits', label: 'قارني كل المزايا' }}>
        <p>حساب مجاني للجميع، وثلاث عضويات سنوية تراجعها الإدارة، حسب ما تقدّمينه. الأسعار المعروضة أسعار الإطلاق.</p>
      </SectionHead>
      <MembershipPath plans={plans} loading={loading} />
    </section>
  )
}

export function OriginSection() {
  return (
    <section className="bg-sand">
      <div className="wrap sec-m">
        <Split aside={<h2 className="h2">رائدة من ابتكار SOS Group</h2>}>
          <p className="lead">
            ابتكرت SOS Group منصّة رائدة وأنشأتها في الجزائر، وتدير مجتمعها وبرامجها ولقاءاتها.
          </p>
          <p className="mt-4 text-muted">ومن المنظومة نفسها متجر SOS Store، حيث يمكن للعضوات التقديم لبيع منتجاتهن.</p>
          <div className="mt-4 flex flex-wrap gap-x-8">
            <Link to="/about" className="tlink">عن رائدة</Link>
            <Link to="/sos-store" className="tlink">تعرّفي على SOS Store</Link>
          </div>
        </Split>
      </div>
    </section>
  )
}

export function FinalCTA() {
  return (
    <section className="on-navy bg-navy text-ivory">
      <div className="wrap sec-m flex flex-wrap items-center justify-between gap-8">
        <div>
          <h2 className="h1">مكانكِ بين الرائدات</h2>
          <p className="lead mt-3 opacity-80">ابدئي بحساب مجاني، واطلبي العضوية حين يناسبكِ.</p>
        </div>
        <Button to={REGISTER_PATH} variant="gold" size="lg">أنشئي حسابكِ المجاني</Button>
      </div>
    </section>
  )
}
