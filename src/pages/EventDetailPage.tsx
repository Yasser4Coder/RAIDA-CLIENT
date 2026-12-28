import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Button from '../components/ui/Button'
import { ErrorBlock, LoadingBlock } from '../components/ui/StateBlocks'
import SafeImg from '../components/ui/SafeImg'
import SeoHead from '../components/seo/SeoHead'
import { Facts } from '../components/register/Page'
import { Sent } from '../components/register/Form'
import { Poster } from '../components/register/Entries'
import { linkify } from '../components/register/linkify'
import { useAsyncData } from '../hooks/useAsyncData'
import { useAuth } from '../context/AuthContext'
import { catalogApi, meApi } from '../lib/catalog'
import { ApiClientError } from '../lib/api'
import { asArray } from '../lib/normalize'
import { canAccessAdminPanel } from '../lib/plans'
import { countLabel, eventDate, firstSentence, formatDate, formatTime, isPast, nouns, plainText, priceLevels } from '../lib/format'
import { absoluteImage, absoluteUrl, breadcrumbJsonLd } from '../lib/seo'
import type { EventItem, EventSpeaker } from '../types/api'

export default function EventDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [registering, setRegistering] = useState(false)
  const [registerError, setRegisterError] = useState<string | null>(null)
  const [registered, setRegistered] = useState(false)
  const { data: event, loading, error, reload } = useAsyncData(() => catalogApi.event(id!), [id])

  if (loading || error || !event) {
    return (
      <div className="wrap page-top min-h-[70vh]">
        <SeoHead title={loading ? 'جارٍ التحميل' : 'الفعالية غير موجودة'} path={`/events/${id || ''}`} noindex />
        {loading ? <LoadingBlock /> : <ErrorBlock message={error || 'هذه الفعالية غير موجودة'} onRetry={reload} />}
      </div>
    )
  }

  const date = eventDate(event)
  const past = isPast(date)
  const title = plainText(event.title)
  const place = plainText(event.location)
  const agenda = asArray<EventItem['agenda'][number]>(event.agenda)
  const speakers = asArray<EventSpeaker>(event.speakers)
  const sponsors = asArray<string>(event.sponsors)
  const prices = priceLevels(event.price)
  const numericPrice = prices[0]?.replace(/[^\d]/g, '')
  const description = firstSentence(event.description || '', 160) || [title, event.date, place].join('، ')

  const handleRegister = async () => {
    if (!user) return navigate('/dashboard')
    if (canAccessAdminPanel(user.role)) return navigate('/admin')
    if (user.hasAccess === false) return navigate('/membership')
    setRegistering(true)
    setRegisterError(null)
    try {
      await meApi.registerEvent(event.id)
      setRegistered(true)
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 409) setRegistered(true)
      else setRegisterError(err instanceof Error ? err.message : 'تعذّر التسجيل')
    } finally {
      setRegistering(false)
    }
  }

  return (
    <article>
      <SeoHead
        title={title}
        description={description}
        path={`/events/${event.id}`}
        image={event.image}
        type="article"
        keywords={[title, event.category, place, 'فعالية', 'RAIDA'].filter(Boolean)}
        jsonLd={[
          breadcrumbJsonLd([
            { name: 'الرئيسية', path: '/' },
            { name: 'الفعاليات', path: '/events' },
            { name: title, path: `/events/${event.id}` },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'Event',
            name: title,
            description,
            image: absoluteImage(event.image),
            url: absoluteUrl(`/events/${event.id}`),
            eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
            eventStatus: 'https://schema.org/EventScheduled',
            startDate: event.startsAt || undefined,
            location: {
              '@type': 'Place',
              name: place,
              address: { '@type': 'PostalAddress', addressLocality: place, addressCountry: 'DZ' },
            },
            organizer: { '@type': 'Organization', name: 'RAIDA', url: absoluteUrl('/') },
            offers:
              numericPrice && !past
                ? { '@type': 'Offer', price: numericPrice, priceCurrency: 'DZD', url: absoluteUrl(`/events/${event.id}`) }
                : undefined,
          },
        ]}
      />
      <div className="wrap page-top pb-14 lg:pb-24">
        <Link to="/events" className="tlink mb-6 text-muted">الفعاليات</Link>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-x-8">
          <div className="lg:col-span-7">
            <h1 className="h1">{title}</h1>
            <Facts
              className="mt-8"
              items={[
                ['التاريخ', date ? formatDate(date) : event.date],
                ['الوقت', formatTime(event.time)],
                [
                  'المكان',
                  <>
                    {place}
                    {!past && place && (
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="ms-3 underline underline-offset-4"
                      >
                        افتحي الخريطة
                      </a>
                    )}
                  </>,
                ],
                [
                  prices.length > 1 ? 'مستويات السعر' : 'السعر',
                  prices.length > 0 && <span className="flex flex-wrap gap-x-5">{prices.map((p) => <bdi key={p}>{p}</bdi>)}</span>,
                ],
                ['السعة', !past && event.capacity ? countLabel(event.capacity, nouns.seat) : null],
              ]}
            />

            <div className="mt-8">
              {past ? (
                <div className="border-y border-line py-6">
                  <p className="h3">انتهى هذا اللقاء</p>
                  <Link to="/events" className="tlink mt-1">اللقاءات القادمة</Link>
                </div>
              ) : event.registrationUrl ? (
                <>
                  <Button href={event.registrationUrl} size="lg">التسجيل على موقع الفعالية</Button>
                  <p className="mt-3 text-[15px] text-muted">يُفتح موقع الفعالية في صفحة جديدة، خارج رائدة.</p>
                </>
              ) : registered ? (
                <Sent title="أنتِ مسجّلة في هذا اللقاء"><p>تجدين التفاصيل في لوحة التحكم.</p></Sent>
              ) : (
                <>
                  <Button size="lg" disabled={registering} onClick={() => void handleRegister()}>
                    {registering ? 'جارٍ الإرسال' : user ? 'سجّلي حضوركِ' : 'ادخلي لتسجيل حضوركِ'}
                  </Button>
                  {!user && <p className="mt-3 text-[15px] text-muted">التسجيل من حسابكِ في رائدة. إنشاء الحساب مجاني.</p>}
                </>
              )}
              {registerError && <p role="alert" className="f-error mt-3">{registerError}</p>}
            </div>

            {event.description && (
              <section className="mt-12">
                <h2 className="h2 mb-4">عن اللقاء</h2>
                <p className="story">{linkify(plainText(event.description))}</p>
              </section>
            )}
            {agenda.length > 0 && (
              <section className="mt-12">
                <h2 className="h2 mb-4">البرنامج</h2>
                <ol className="rows">
                  {agenda.map((a) => (
                    <li key={`${a.time}${a.title}`} className="grid grid-cols-[6.5rem_1fr] gap-4 py-3">
                      <span className="text-muted">{formatTime(a.time)}</span>
                      <span>{a.title}</span>
                    </li>
                  ))}
                </ol>
              </section>
            )}
            {speakers.length > 0 && (
              <section className="mt-12">
                <h2 className="h2 mb-4">المتحدثات والمتحدثون</h2>
                <ul className="rows">
                  {speakers.map((s) => (
                    <li key={s.name} className="flex items-center gap-4 py-4">
                      <SafeImg src={s.image} alt="" className="h-16 w-16 rounded-[4px] object-cover" />
                      <span><span className="block font-semibold">{s.name}</span><span className="text-muted">{s.title}</span></span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {sponsors.length > 0 && (
              <section className="mt-12">
                <h2 className="h3 mb-2">بدعم من</h2>
                <p>{sponsors.join('، ')}</p>
              </section>
            )}
          </div>
          <div className="max-w-lg lg:col-span-5 lg:max-w-none">
            <div className="lg:sticky lg:top-28"><Poster src={event.image} title={title} eager /></div>
          </div>
        </div>
      </div>
    </article>
  )
}
