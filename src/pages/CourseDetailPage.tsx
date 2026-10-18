import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowRight,
  Calendar,
  Clock,
  GraduationCap,
  MapPin,
  Users,
  CheckCircle2,
} from 'lucide-react'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import { LoadingBlock, ErrorBlock } from '../components/ui/StateBlocks'
import SafeImg from '../components/ui/SafeImg'
import SeoHead from '../components/seo/SeoHead'
import { useAsyncData } from '../hooks/useAsyncData'
import { useAuth } from '../context/AuthContext'
import { catalogApi } from '../lib/catalog'
import { ApiClientError } from '../lib/api'
import { absoluteImage, absoluteUrl, breadcrumbJsonLd } from '../lib/seo'

const imageFallback =
  'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1600&h=900&fit=crop'

export default function CourseDetailPage() {
  const { slug } = useParams()
  const { user, profile } = useAuth()
  const {
    data: course,
    loading,
    error,
    reload,
  } = useAsyncData(() => catalogApi.course(slug!), [slug])

  const [name, setName] = useState(profile?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [phone, setPhone] = useState(profile?.phone || '')
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [resultStatus, setResultStatus] = useState<string | null>(null)

  const description = useMemo(() => {
    if (!course) return ''
    return (
      course.summary ||
      course.description?.slice(0, 160) ||
      `${course.title} — دورة من أكاديمية رائدة`
    )
  }, [course])

  if (loading) {
    return (
      <div className="pt-20 min-h-screen bg-ivory">
        <SeoHead title="جاري التحميل…" path={`/programs/${slug || ''}`} noindex />
        <LoadingBlock />
      </div>
    )
  }

  if (error || !course) {
    return (
      <div className="pt-20 min-h-screen bg-ivory">
        <SeoHead title="الدورة غير موجودة" path={`/programs/${slug || ''}`} noindex />
        <ErrorBlock message={error || 'الدورة غير موجودة'} onRetry={reload} />
      </div>
    )
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setFormError(null)
    try {
      const result = await catalogApi.registerCourse(course.slug, {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        notes: notes.trim() || undefined,
      })
      setResultStatus(result.status)
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 409) {
        setResultStatus('already')
        return
      }
      setFormError(err instanceof Error ? err.message : 'تعذر إرسال التسجيل')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="pt-20 pb-16 min-h-screen bg-ivory">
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
            image: absoluteImage(course.image, imageFallback),
            url: absoluteUrl(`/programs/${course.slug}`),
            provider: {
              '@type': 'Organization',
              name: 'RAIDA',
              url: absoluteUrl('/'),
            },
          },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <Link
          to="/programs"
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted hover:text-navy mb-5"
        >
          <ArrowRight className="w-4 h-4" />
          العودة للبرامج
        </Link>

        <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Instagram feed post frame: 1080×1350 (4:5) */}
            <div className="relative mx-auto w-full max-w-[420px] sm:max-w-[480px] lg:max-w-none overflow-hidden rounded-[22px] bg-navy/5 ring-1 ring-navy/8 shadow-soft aspect-[4/5]">
              <SafeImg
                src={course.image}
                fallback={imageFallback}
                alt={course.title}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-navy/20 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-5 sm:p-7">
                {course.field && <Badge variant="gold">{course.field}</Badge>}
                <h1 className="mt-3 text-2xl sm:text-3xl font-extrabold text-white leading-snug tracking-[-0.02em]">
                  {course.title}
                </h1>
              </div>
            </div>

            <section className="bg-white rounded-[18px] p-6 sm:p-8 border border-rose/10 shadow-soft">
              <h2 className="text-xl font-bold text-navy mb-3">عن الدورة</h2>
              {course.summary && (
                <p className="text-navy font-semibold leading-relaxed mb-3">{course.summary}</p>
              )}
              <p className="text-muted leading-relaxed whitespace-pre-line">
                {course.description || 'تفاصيل الدورة ستُعلن قريبًا.'}
              </p>
            </section>

            <section className="bg-white rounded-[18px] p-6 sm:p-8 border border-rose/10 shadow-soft">
              <h2 className="text-xl font-bold text-navy mb-5">تفاصيل مهمة</h2>
              <div className="grid sm:grid-cols-2 gap-4 text-[14px]">
                <Meta icon={Users} label="المدربة" value={course.trainer} />
                <Meta icon={Clock} label="المدة" value={course.duration} />
                <Meta icon={GraduationCap} label="النمط" value={course.mode} />
                <Meta icon={MapPin} label="المكان" value={course.location} />
                <Meta icon={Calendar} label="البداية" value={course.startDate} />
                <Meta icon={Calendar} label="النهاية" value={course.endDate} />
              </div>
            </section>
          </div>

          <aside className="space-y-4">
            <div className="bg-white rounded-[18px] p-6 border border-rose/10 shadow-soft sticky top-24">
              <div className="space-y-2 mb-5">
                {course.memberPrice && (
                  <p className="text-[13px] text-muted">
                    للأعضاء:{' '}
                    <span className="font-bold text-gold-dark">{course.memberPrice}</span>
                  </p>
                )}
                {course.price && (
                  <p className="text-[13px] text-muted">
                    للعامة: <span className="font-bold text-navy">{course.price}</span>
                  </p>
                )}
                {course.capacity != null && (
                  <p className="text-[12px] text-muted tabular-nums">
                    السعة: {course.capacity}
                    {course.registrationCount != null
                      ? ` · المسجّلات: ${course.registrationCount}`
                      : ''}
                  </p>
                )}
              </div>

              {!course.registrationOpen ? (
                <div className="rounded-[14px] bg-navy/[0.04] p-4 text-center">
                  <p className="text-sm font-bold text-navy">التسجيل مغلق حاليًا</p>
                  <p className="text-[12px] text-muted mt-1">تابعي الصفحة لمعرفة الموعد القادم.</p>
                </div>
              ) : resultStatus ? (
                <div className="rounded-[14px] bg-gold/10 ring-1 ring-gold/25 p-4 text-center">
                  <CheckCircle2 className="w-8 h-8 text-gold-dark mx-auto" />
                  <p className="mt-2 text-sm font-bold text-navy">
                    {resultStatus === 'waitlist'
                      ? 'أُضفتِ إلى قائمة الانتظار'
                      : resultStatus === 'already'
                        ? 'أنتِ مسجّلة مسبقًا'
                        : 'تم استلام تسجيلك بنجاح'}
                  </p>
                  <p className="text-[12px] text-muted mt-1">سنتواصل معكِ قريبًا عبر البريد أو الهاتف.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3">
                  <h3 className="text-lg font-extrabold text-navy">سجّلي في الدورة</h3>
                  <Field label="الاسم الكامل" required>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      minLength={2}
                      className="field"
                      placeholder="اسمكِ الكامل"
                    />
                  </Field>
                  <Field label="البريد الإلكتروني" required>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="field"
                      placeholder="you@email.com"
                      dir="ltr"
                    />
                  </Field>
                  <Field label="الهاتف">
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="field"
                      placeholder="05xxxxxxxx"
                      dir="ltr"
                    />
                  </Field>
                  <Field label="ملاحظات">
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={3}
                      className="field resize-none"
                      placeholder="أي ملاحظة مفيدة للفريق…"
                    />
                  </Field>
                  {formError && (
                    <p className="text-[12px] text-rose font-semibold">{formError}</p>
                  )}
                  <Button type="submit" variant="gold" size="lg" className="w-full" disabled={submitting}>
                    {submitting ? 'جاري الإرسال…' : 'تأكيد التسجيل'}
                  </Button>
                </form>
              )}
            </div>
          </aside>
        </div>
      </div>

      <style>{`
        .field {
          width: 100%;
          padding: 0.65rem 0.85rem;
          border-radius: 12px;
          border: 1px solid rgba(15, 23, 42, 0.1);
          background: #faf8f5;
          font-size: 0.875rem;
        }
        .field:focus {
          outline: none;
          border-color: rgba(201, 162, 39, 0.5);
          box-shadow: 0 0 0 3px rgba(201, 162, 39, 0.15);
        }
      `}</style>
    </div>
  )
}

function Meta({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Users
  label: string
  value?: string | null
}) {
  if (!value) return null
  return (
    <div className="flex items-start gap-3 rounded-[14px] bg-rose-soft/30 p-3 ring-1 ring-rose/10">
      <Icon className="w-4 h-4 text-rose mt-0.5 shrink-0" />
      <div>
        <p className="text-[11px] text-muted font-semibold">{label}</p>
        <p className="text-navy font-semibold mt-0.5">{value}</p>
      </div>
    </div>
  )
}

function Field({
  label,
  required,
  children,
}: {
  label: string
  required?: boolean
  children: ReactNode
}) {
  return (
    <label className="block">
      <span className="text-[12px] font-semibold text-navy mb-1.5 block">
        {label}
        {required ? <span className="text-rose mr-0.5">*</span> : null}
      </span>
      {children}
    </label>
  )
}
