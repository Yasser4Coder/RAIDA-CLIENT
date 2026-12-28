import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import Button from '../components/ui/Button'
import { ErrorBlock, LoadingBlock } from '../components/ui/StateBlocks'
import SeoHead from '../components/seo/SeoHead'
import { AreaField, Sent, TextField } from '../components/register/Form'
import { Facts } from '../components/register/Page'
import { Poster } from '../components/register/Entries'
import { useAsyncData } from '../hooks/useAsyncData'
import { useAuth } from '../context/AuthContext'
import { catalogApi } from '../lib/catalog'
import { ApiClientError } from '../lib/api'
import {
  countLabel, courseDate, courseStatus, formatDate, formatPrice, modeLabel, nouns, parseDate, plainText, seatsLeft,
} from '../lib/format'
import { absoluteImage, absoluteUrl, breadcrumbJsonLd } from '../lib/seo'

export default function CourseDetailPage() {
  const { slug } = useParams()
  const { data: course, loading, error, reload } = useAsyncData(() => catalogApi.course(slug!), [slug])

  if (loading || error || !course) {
    return (
      <div className="wrap page-top min-h-[70vh]">
        <SeoHead title={loading ? 'جارٍ التحميل' : 'الدورة غير موجودة'} path={`/programs/${slug || ''}`} noindex />
        {loading ? <LoadingBlock /> : <ErrorBlock message={error || 'هذه الدورة غير موجودة'} onRetry={reload} />}
      </div>
    )
  }

  const status = courseStatus(course)
  const canRegister = status === 'open' || status === 'few' || status === 'full'
  const start = courseDate(course)
  const end = parseDate(course.endDate, course.createdAt)
  const member = formatPrice(course.memberPrice)
  const pub = formatPrice(course.price)
  const samePrice = !member || !pub || member === pub
  const left = seatsLeft(course)
  // The admin form often repeats the title here: that is not a description.
  const texts = [...new Set([course.summary, course.description].map(plainText))].filter((t) => t && t !== course.title.trim())
  const description = texts[0]?.slice(0, 160) || `${course.title}، دورة من برامج رائدة.`

  return (
    <article className={canRegister ? 'pb-24 lg:pb-0' : ''}>
      <SeoHead
        title={course.title}
        description={description}
        path={`/programs/${course.slug}`}
        image={course.image}
        type="article"
        keywords={[course.title, course.field, course.trainer, 'دورة', 'RAIDA'].filter(Boolean) as string[]}
        jsonLd={[
          breadcrumbJsonLd([
            { name: 'الرئيسية', path: '/' },
            { name: 'البرامج', path: '/programs' },
            { name: course.title, path: `/programs/${course.slug}` },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'Course',
            name: course.title,
            description,
            image: absoluteImage(course.image),
            url: absoluteUrl(`/programs/${course.slug}`),
            provider: { '@type': 'Organization', name: 'RAIDA', url: absoluteUrl('/') },
          },
        ]}
      />
      <div className="wrap page-top pb-14 lg:pb-24">
        <Link to="/programs" className="tlink mb-6 text-muted">البرامج</Link>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-x-8">
          <div className="lg:col-span-7">
            <h1 className="h1">{course.title}</h1>
            <Facts
              className="mt-8"
              items={[
                ['التاريخ', start ? formatDate(start) + (end && +end !== +start ? ` إلى ${formatDate(end)}` : '') : course.startDate],
                ['التوقيت', course.duration],
                ['المكان', plainText(course.location) || modeLabel(course.mode)],
                ['تقديم', course.trainer],
                ['المجال', course.field],
                ['السعر', samePrice ? <bdi>{pub || member}</bdi> : `للعضوات ${member}، للعامة ${pub}`],
                [
                  'المقاعد',
                  status === 'ended'
                    ? null
                    : left !== null && left > 0
                      ? `بقي ${countLabel(left, nouns.seat)}`
                      : course.capacity
                        ? countLabel(course.capacity, nouns.seat)
                        : null,
                ],
              ]}
            />
            {texts.map((t) => <p key={t} className="story mt-8">{t}</p>)}

            <section id="register" className="mt-12 scroll-mt-24">
              {status === 'ended' ? (
                <Closed title="انتهت هذه الدورة" />
              ) : status === 'closed' ? (
                <Closed title="التسجيل مغلق حاليًا" />
              ) : (
                <CourseForm slug={course.slug} full={status === 'full'} />
              )}
            </section>
          </div>
          <div className="max-w-lg lg:col-span-5 lg:max-w-none">
            <div className="lg:sticky lg:top-28"><Poster src={course.image} title={course.title} eager /></div>
          </div>
        </div>
      </div>
      {canRegister && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ivory p-4 lg:hidden">
          <Button to="#register" size="lg" className="w-full">{status === 'full' ? 'انضمي إلى قائمة الانتظار' : 'سجّلي'}</Button>
        </div>
      )}
    </article>
  )
}

const Closed = ({ title }: { title: string }) => (
  <div className="border-y border-line py-8">
    <p className="h3">{title}</p>
    <p className="mt-2 text-muted">تُنشر مواعيد الدورات الجديدة في صفحة البرامج.</p>
    <Link to="/programs" className="tlink mt-2">كل البرامج</Link>
  </div>
)

function CourseForm({ slug, full }: { slug: string; full: boolean }) {
  const { user, profile } = useAuth()
  const [nameInput, setName] = useState<string | null>(null)
  const [emailInput, setEmail] = useState<string | null>(null)
  const [phoneInput, setPhone] = useState<string | null>(null)
  const name = nameInput ?? profile?.name ?? ''
  const email = emailInput ?? user?.email ?? ''
  const phone = phoneInput ?? profile?.phone ?? ''
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const res = await catalogApi.registerCourse(slug, {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        notes: notes.trim() || undefined,
      })
      setResult(res.status)
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 409) setResult('already')
      else setError(err instanceof Error ? err.message : 'تعذّر إرسال التسجيل')
    } finally {
      setSubmitting(false)
    }
  }

  if (result) {
    return (
      <Sent
        title={
          result === 'waitlist' ? 'أُضفتِ إلى قائمة الانتظار' : result === 'already' ? 'أنتِ مسجّلة في هذه الدورة' : 'تم استلام تسجيلكِ'
        }
      >
        <p>نتواصل معكِ بالبريد أو الهاتف لتأكيد التفاصيل.</p>
      </Sent>
    )
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
      <h2 className="h2">{full ? 'المقاعد اكتملت' : 'سجّلي في الدورة'}</h2>
      {full && <p className="text-muted">يمكنكِ ترك بياناتكِ في قائمة الانتظار.</p>}
      <TextField label="الاسم الكامل" required minLength={2} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="البريد الإلكتروني" required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <TextField label="الهاتف" optional type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
      </div>
      <AreaField label="ملاحظة" optional rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
      {error && <p role="alert" className="f-error">{error}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={submitting}>
        {submitting ? 'جارٍ الإرسال' : full ? 'انضمي إلى قائمة الانتظار' : 'أرسلي التسجيل'}
      </Button>
    </form>
  )
}
