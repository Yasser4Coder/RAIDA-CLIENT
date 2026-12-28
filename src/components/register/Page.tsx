import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

/** Page opening: title on the right, one sentence, then actions. */
export function PageHead({
  title,
  children,
  actions,
  back,
}: {
  title: ReactNode
  children?: ReactNode
  actions?: ReactNode
  back?: { to: string; label: string }
}) {
  return (
    <header className="wrap page-top pb-10 lg:pb-16">
      {back && (
        <Link to={back.to} className="tlink mb-4 text-muted">
          {back.label}
        </Link>
      )}
      <h1 className="h1 max-w-[18em]">{title}</h1>
      {children && <div className="lead mt-4 max-w-[40em] text-muted">{children}</div>}
      {actions && <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">{actions}</div>}
    </header>
  )
}

export function SectionHead({
  title,
  link,
  children,
  className = '',
}: {
  title: ReactNode
  link?: { to: string; label: string }
  children?: ReactNode
  className?: string
}) {
  return (
    <div className={`mb-8 lg:mb-12 ${className}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
        <h2 className="h2 max-w-[20em]">{title}</h2>
        {link && (
          <Link to={link.to} className="tlink">
            {link.label}
          </Link>
        )}
      </div>
      {children && <div className="mt-3 max-w-[40em] opacity-80">{children}</div>}
    </div>
  )
}

/** Text on the right (5 columns), content on the left (7). */
export function Split({
  aside,
  children,
  className = '',
}: {
  aside: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`grid gap-8 lg:grid-cols-12 lg:gap-x-8 ${className}`}>
      <div className="lg:col-span-5 lg:pe-10">{aside}</div>
      <div className="min-w-0 lg:col-span-7">{children}</div>
    </div>
  )
}

/** Term and value rows: craft, wilaya, date, place… Empty values are left out. */
export function Facts({ items, className = '' }: { items: [string, ReactNode][]; className?: string }) {
  const shown = items.filter(([, v]) => v !== null && v !== undefined && v !== '' && v !== false)
  if (!shown.length) return null
  return (
    <dl className={`rows ${className}`}>
      {shown.map(([term, value]) => (
        <div key={term} className="grid grid-cols-[6.5rem_1fr] gap-4 py-3">
          <dt className="text-[15px] text-muted">{term}</dt>
          <dd className="min-w-0 break-words font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Price({
  launch,
  original,
  savings,
  period = 'السنة',
}: {
  launch: string
  original?: string | null
  savings?: string | null
  period?: string
}) {
  return (
    <div>
      <p className="flex flex-wrap items-baseline gap-x-2">
        <bdi className="num">{launch}</bdi>
        <span className="text-base">دج / {period}</span>
      </p>
      {original && (
        <p className="mt-1 text-[15px] text-muted">
          السعر الأصلي <s>{original} دج</s>
          {savings && <span className="text-success">، توفّرين {savings} دج</span>}
        </p>
      )}
    </div>
  )
}

/** The brand's final photo. Illustrative: never captioned as a member. */
export function AtelierPhoto({ className = '', wide = false }: { className?: string; wide?: boolean }) {
  return wide ? (
    <img
      src="/media/atelier-wide-1800.webp"
      srcSet="/media/atelier-wide-900.webp 900w, /media/atelier-wide-1800.webp 1800w"
      sizes="(min-width: 1024px) 60vw, 100vw"
      width={1800}
      height={1200}
      alt="ورشة خياطة: امرأة تعمل على ماكينة خياطة وخلفها أثواب معلّقة"
      loading="lazy"
      className={`rounded-[4px] ${className}`}
    />
  ) : (
    <img
      src="/media/atelier-1080.webp"
      srcSet="/media/atelier-640.webp 640w, /media/atelier-1080.webp 1080w"
      sizes="(min-width: 1024px) 45vw, 100vw"
      width={1080}
      height={1350}
      alt="ورشة خياطة: امرأة تعمل على ماكينة خياطة وخلفها أثواب معلّقة"
      loading="lazy"
      className={`rounded-[4px] ${className}`}
    />
  )
}
