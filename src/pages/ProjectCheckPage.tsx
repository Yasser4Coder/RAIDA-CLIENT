import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/ui/Button'
import PageSeo from '../components/seo/PageSeo'

const questions = [
  {
    id: 'idea',
    text: 'هل فكرة مشروعكِ واضحة ومحددة؟',
    weight: 1,
  },
  {
    id: 'legal',
    text: 'هل أنجزتِ الجوانب القانونية الأساسية (تسجيل، عقود، علامة)؟',
    weight: 1.2,
  },
  {
    id: 'offer',
    text: 'هل لديكِ عرض واضح للمنتج أو الخدمة والسعر؟',
    weight: 1,
  },
  {
    id: 'customers',
    text: 'هل تعرفين عميلتكِ المثالية وكيف تصلين إليها؟',
    weight: 1.1,
  },
  {
    id: 'sales',
    text: 'هل لديكِ مبيعات أو طلبات فعلية خلال آخر 3 أشهر؟',
    weight: 1.2,
  },
  {
    id: 'ops',
    text: 'هل تديرين العمليات (مخزون، فريق، مالية) بشكل منظم؟',
    weight: 1,
  },
  {
    id: 'digital',
    text: 'هل حضوركِ الرقمي (موقع أو متجر أو حسابات) جاهز للبيع؟',
    weight: 1,
  },
  {
    id: 'support',
    text: 'هل سبق واستفدتِ من استشارة أو تدريب متخصص؟',
    weight: 0.8,
  },
] as const

type Answer = 0 | 1 | 2 // لا / جزئيًا / نعم

const answerLabels: Record<Answer, string> = {
  0: 'لا',
  1: 'جزئيًا',
  2: 'نعم',
}

export default function ProjectCheckPage() {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Partial<Record<string, Answer>>>({})
  const [done, setDone] = useState(false)

  const current = questions[step]

  const result = useMemo(() => {
    if (!done) return null
    let score = 0
    let max = 0
    for (const q of questions) {
      const a = answers[q.id] ?? 0
      score += (a / 2) * q.weight
      max += q.weight
    }
    const pct = Math.round((score / max) * 100)
    const gaps = questions
      .filter((q) => (answers[q.id] ?? 0) < 2)
      .map((q) => q.text.replace('؟', ''))
      .slice(0, 4)

    let level = 'فكرة ناشئة'
    let next = 'ابدئي بتوضيح العرض والعميلة المثالية، ثم اطلبي استشارة تأسيس.'
    let links = [
      { to: '/consultations', label: 'اطلبي استشارة' },
      { to: '/programs', label: 'البرامج التدريبية' },
    ]
    if (pct >= 70) {
      level = 'جاهزية عالية'
      next = 'ركّزي على الظهور والبيع: عضوية مهنية، ثم الفرص ومتجر SOS Store.'
      links = [
        { to: '/membership', label: 'تعرّفي على العضوية' },
        { to: '/opportunities', label: 'الفرص' },
        { to: '/sos-store', label: 'SOS Store' },
      ]
    } else if (pct >= 40) {
      level = 'قيد البناء'
      next = 'طوّري نقاط الضعف عبر خدمة متخصصة أو مسار تدريبي، ثم اطلبي العضوية.'
      links = [
        { to: '/services', label: 'اطلبي خدمة' },
        { to: '/programs', label: 'البرامج' },
        { to: '/membership', label: 'العضوية' },
      ]
    }

    return { pct, level, next, gaps, links }
  }, [answers, done])

  // Move focus with the question so keyboard and screen-reader users follow along.
  const headingRef = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)
  useEffect(() => {
    if (moved.current) headingRef.current?.focus({ preventScroll: true })
  }, [step, done])

  const selectAnswer = (value: Answer) => {
    moved.current = true
    const nextAnswers = { ...answers, [current.id]: value }
    setAnswers(nextAnswers)
    if (step < questions.length - 1) {
      setStep(step + 1)
    } else {
      setDone(true)
    }
  }

  return (
    <>
      <PageSeo page="projectCheck" crumb="اختبري مشروعكِ" />
      <div className="wrap page-top pb-20 lg:pb-32">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className={done ? 'h3' : 'h1'}>أين يقف مشروعكِ اليوم؟</h1>
          {!done && step === 0 && (
            <p className="lead mt-4 text-muted">ثمانية أسئلة قصيرة، ثم نتيجة وخطوة واحدة مقترحة. مجاني ومن دون حساب.</p>
          )}

          {!done ? (
            <div className="mt-10">
              <p className="text-[15px] text-muted">السؤال {step + 1} من {questions.length}</p>
              <div className="mt-3 h-1 bg-line" aria-hidden>
                <div className="h-full bg-navy" style={{ width: `${((step + 1) / questions.length) * 100}%` }} />
              </div>
              <h2 ref={headingRef} tabIndex={-1} className="h2 mt-10 outline-none!">{current.text}</h2>
              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                {([2, 1, 0] as Answer[]).map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={answers[current.id] === value}
                    onClick={() => selectAnswer(value)}
                    className={`min-h-16 rounded-[6px] border text-lg font-semibold transition-colors duration-150 ${
                      answers[current.id] === value ? 'border-rose bg-rose' : 'border-navy/45 bg-white hover:border-navy'
                    }`}
                  >
                    {answerLabels[value]}
                  </button>
                ))}
              </div>
              {step > 0 && (
                <button type="button" className="tlink mt-6 text-muted" onClick={() => setStep(step - 1)}>السؤال السابق</button>
              )}
            </div>
          ) : (
            result && (
              <div className="mt-8">
                <h2 ref={headingRef} tabIndex={-1} className="h1 outline-none!">{result.level}</h2>
                <p className="num mt-3"><bdi>{result.pct}%</bdi></p>
                <p className="lead mt-5">{result.next}</p>
                <Button to={result.links[0].to} size="lg" className="mt-8">{result.links[0].label}</Button>
                <p className="mt-4 flex flex-wrap justify-center gap-x-6">
                  {result.links.slice(1).map((l) => <Link key={l.to} to={l.to} className="tlink">{l.label}</Link>)}
                </p>
                {result.gaps.length > 0 && (
                  <section className="mt-12 text-right">
                    <h3 className="h3 mb-3">نقاط تستحق العمل عليها</h3>
                    <ul className="rows">{result.gaps.map((g) => <li key={g} className="py-3">{g}؟</li>)}</ul>
                  </section>
                )}
                <button
                  type="button"
                  className="tlink mt-8 text-muted"
                  onClick={() => {
                    setDone(false)
                    setStep(0)
                    setAnswers({})
                  }}
                >
                  أعيدي الاختبار
                </button>
              </div>
            )
          )}
        </div>
      </div>
    </>
  )
}
