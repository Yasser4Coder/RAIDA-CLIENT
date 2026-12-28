import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import SafeImg from '../ui/SafeImg'
import { RegisterRule } from '../ui/Reveal'
import type { Announcement, Brand, CmsOpportunity, CourseAnnouncement, EventItem, Member } from '../../types/api'
import { asArray } from '../../lib/normalize'
import {
  announcementDate, courseDate, courseStatus, craftOf, eventDate, firstSentence, formatDate,
  formatPrice, formatTime, initialsOf, isPast, modeLabel, MONTHS, plainText, placeOf, realBio, realImage,
} from '../../lib/format'

export function Portrait({
  src,
  name,
  ratio = 'ratio-45',
  className = '',
  eager = false,
  alt,
  wholeIfSquare = false,
}: {
  src?: string | null
  name: string
  ratio?: string
  className?: string
  eager?: boolean
  alt?: string
  /** Brands often upload a square logo as their cover: show it whole instead of cutting the name. */
  wholeIfSquare?: boolean
}) {
  return (
    <div className={`photo zoom ${ratio} ${className}`}>
      <SafeImg
        src={realImage(src)}
        alt={alt ?? name}
        onLoad={wholeIfSquare ? (e) => { const i = e.currentTarget; if (i.naturalWidth / i.naturalHeight > 0.95) i.style.objectFit = 'contain' } : undefined}
        loading={eager ? 'eager' : 'lazy'}
        placeholder={<span className="initials" aria-hidden>{initialsOf(name)}</span>}
      />
    </div>
  )
}

/** Poster, always shown whole and never cropped or covered with text. */
export function Poster({ src, title, eager = false }: { src?: string | null; title: string; eager?: boolean }) {
  if (!realImage(src)) return null
  return (
    <div className="photo ratio-45">
      <SafeImg src={src} alt={`ملصق: ${title}`} loading={eager ? 'eager' : 'lazy'} style={{ objectFit: 'contain' }} />
    </div>
  )
}

const Action = ({ children }: { children: ReactNode }) => <span className="tlink">{children}</span>

export function MemberEntry({ member, lead = false }: { member: Member; lead?: boolean }) {
  const line = lead ? firstSentence(realBio(member.bio), 220) : ''
  return (
    <article className="entry h-full">
      <Link to={`/members/${member.id}`} className="block">
        <Portrait src={member.image} name={member.name} />
        <RegisterRule className="mt-4" />
        <h3 className={`entry-name mt-4 ${lead ? 'h2' : 'h3'}`}><bdi>{member.name}</bdi></h3>
        <p className="mt-1 text-muted"><bdi>{craftOf(member)}</bdi></p>
        {placeOf(member) && <p className="text-muted">{placeOf(member)}</p>}
        {line && <p className="lead mt-4 max-sm:line-clamp-4">{line}</p>}
        <Action>الملف المهني</Action>
      </Link>
    </article>
  )
}

export function ExpertRow({ member }: { member: Member }) {
  const fields = [...new Set([member.specialty, ...asArray<string>(member.services)].filter(Boolean))].slice(0, 3)
  return (
    <article className="entry grid grid-cols-[88px_1fr] gap-x-5 py-6 sm:grid-cols-[136px_1fr] sm:gap-x-8 lg:grid-cols-[136px_1fr_auto] lg:items-center">
      <Link to={`/members/${member.id}`} tabIndex={-1} aria-hidden>
        <Portrait src={member.image} name={member.name} ratio="ratio-11" />
        <RegisterRule className="mt-2" />
      </Link>
      <div className="min-w-0">
        <h3 className="h3">
          <Link to={`/members/${member.id}`} className="entry-name"><bdi>{member.name}</bdi></Link>
        </h3>
        <p className="opacity-80">
          <bdi>{craftOf(member)}</bdi>
          {placeOf(member) && <span>، {placeOf(member)}</span>}
        </p>
        {fields.length > 0 && <p className="mt-1 text-[15px] opacity-80">{fields.join('، ')}</p>}
      </div>
      <Link
        to={`/members/${member.id}#consultation`}
        className="tlink col-start-2 lg:col-start-3"
        aria-label={`اطلبي استشارة: ${member.name}`}
      >
        اطلبي استشارة
      </Link>
    </article>
  )
}

export function AcademyEntry({ academy }: { academy: Member }) {
  const programs = asArray<string>(academy.programs).slice(0, 3)
  return (
    <article className="entry">
      <Link to={`/members/${academy.id}`} className="block">
        <Portrait src={realImage(academy.cover) || academy.image} name={academy.name} ratio="ratio-32" />
        <RegisterRule className="mt-4" />
        <h3 className="entry-name h3 mt-4"><bdi>{academy.name}</bdi></h3>
        {placeOf(academy) && <p className="text-muted">{placeOf(academy)}</p>}
        <p className="mt-2 text-muted">
          {programs.length ? programs.join('، ') : academy.specialty || firstSentence(realBio(academy.bio), 130)}
        </p>
        <Action>عرض الأكاديمية</Action>
      </Link>
    </article>
  )
}

/** The founder on record may be a staff account; never present it as a person. */
export const realFounder = (brand: Brand) =>
  brand.founder && !/admin|raida/i.test(brand.founder.name) ? brand.founder : null

export function BrandEntry({ brand }: { brand: Brand }) {
  const founder = realFounder(brand)
  return (
    <article className="entry">
      <Link to={`/brands/${brand.id}`} className="block">
        <Portrait src={brand.cover || brand.logo} name={brand.name} alt={`من منتجات ${brand.name}`} wholeIfSquare />
        <RegisterRule className="mt-4" />
        <div className="mt-4 flex items-center gap-3">
          {brand.cover && (
            <SafeImg src={brand.logo} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-[4px] border border-line object-cover" />
          )}
          <div className="min-w-0">
            <h3 className="entry-name h3"><bdi>{brand.name}</bdi></h3>
            <p className="truncate text-[15px] text-muted">
              {founder ? <>أسّستها <bdi>{founder.name}</bdi></> : plainText(brand.category)}
            </p>
          </div>
        </div>
        <Action>زيارة العلامة</Action>
      </Link>
    </article>
  )
}

export function EventRow({ event }: { event: EventItem }) {
  const date = eventDate(event)
  const past = isPast(date)
  return (
    <article className="entry">
      <Link to={`/events/${event.id}`} className="grid grid-cols-[72px_1fr] gap-x-5 py-6 sm:grid-cols-[112px_1fr_auto] sm:items-center sm:gap-x-8">
        <p className="leading-tight">
          {date ? (
            <>
              <bdi className="num block">{date.getDate()}</bdi>
              <span className="text-[15px]">{MONTHS[date.getMonth()]} {date.getFullYear()}</span>
            </>
          ) : (
            <span className="text-[15px]">{event.date}</span>
          )}
        </p>
        <div className="min-w-0">
          <h3 className="entry-name h3">{plainText(event.title)}</h3>
          <p className="text-muted">{plainText(event.location)}</p>
        </div>
        <span className="tlink col-start-2 sm:col-start-3">{past ? 'تفاصيل اللقاء' : 'سجّلي حضوركِ'}</span>
      </Link>
    </article>
  )
}

/** One event given the room it deserves: whole poster, large date. */
export function EventFeature({ event }: { event: EventItem }) {
  const date = eventDate(event)
  return (
    <article className="grid gap-8 lg:grid-cols-12 lg:items-center">
      <div className="lg:order-2 lg:col-span-5"><Poster src={event.image} title={event.title} /></div>
      <div className="lg:col-span-7 lg:pe-10">
        <p className="num">{date ? formatDate(date) : event.date}</p>
        <h3 className="h2 mt-3">{plainText(event.title)}</h3>
        <p className="mt-2 text-muted">{[formatTime(event.time), plainText(event.location)].filter(Boolean).join('، ')}</p>
        <p className="mt-5 max-w-[36em]">{firstSentence(event.description, 220)}</p>
        <Link to={`/events/${event.id}`} className="tlink mt-4">سجّلي حضوركِ</Link>
      </div>
    </article>
  )
}

export function CourseEntry({ course }: { course: CourseAnnouncement }) {
  const status = courseStatus(course)
  const open = status === 'open' || status === 'few'
  const date = courseDate(course)
  const member = formatPrice(course.memberPrice)
  const pub = formatPrice(course.price)
  return (
    <article className="entry">
      <Link to={`/programs/${course.slug}`} className="block">
        <Poster src={course.image} title={course.title} />
        <h3 className="entry-name h3 mt-4">{course.title}</h3>
        <p className="mt-1 text-muted">
          {[date ? formatDate(date) : course.startDate, modeLabel(course.mode)].filter(Boolean).join('، ')}
        </p>
        {course.trainer && <p className="text-muted">تقديم {course.trainer}</p>}
        {open && (
          <p className="mt-2">
            {member && pub && member !== pub ? <>للعضوات {member}، للعامة {pub}</> : pub || member}
          </p>
        )}
        <Action>{open ? 'سجّلي في الدورة' : 'تفاصيل الدورة'}</Action>
      </Link>
    </article>
  )
}

export function OpportunityRow({
  item,
  action,
}: {
  item: CmsOpportunity
  action: ReactNode
}) {
  return (
    <article id={item.id} className="grid scroll-mt-28 gap-x-8 gap-y-2 py-6 lg:grid-cols-[7rem_1fr_auto] lg:items-start">
      <p className="text-[15px] font-medium text-gold-ink lg:pt-1.5">{item.type}</p>
      <div className="min-w-0">
        <h3 className="h3">{plainText(item.title)}</h3>
        <p className="mt-1 max-w-[42em] text-muted">
          {plainText(item.description).replace('Calls for Applications', 'دعوات التقديم')}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-x-6 lg:justify-end">{action}</div>
    </article>
  )
}

export function AnnouncementRow({ item }: { item: Announcement }) {
  const date = announcementDate(item)
  return (
    <article className="entry">
      <Link to={`/announcements#${item.id}`} className="grid gap-x-8 gap-y-1 py-6 lg:grid-cols-[11rem_1fr_auto] lg:items-baseline">
        <time className="text-[15px] text-muted" dateTime={item.publishedAt || undefined}>
          {date && formatDate(date, false)}
        </time>
        <h3 className="entry-name h3">{plainText(item.title)}</h3>
        <span className="tlink">اقرئي الإعلان</span>
      </Link>
    </article>
  )
}
