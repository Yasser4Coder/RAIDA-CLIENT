import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import SafeImg from '../ui/SafeImg'
import { initialsOf, realImage } from '../../lib/format'
import type { Member } from '../../types/api'

export function Panel({ title, note, action, flush, className = '', children }: {
  title?: string; note?: string; action?: ReactNode; flush?: boolean; className?: string; children: ReactNode
}) {
  return (
    <section className={`d-panel ${className}`}>
      {title && (
        <header className="d-head">
          <div>
            <h2>{title}</h2>
            {note && <p>{note}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={flush ? '' : 'd-body'}>{children}</div>
    </section>
  )
}

export function Empty({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="d-empty">
      <p className="d-empty-t">{title}</p>
      {children && <p>{children}</p>}
      {action}
    </div>
  )
}

/** A photo, or the initials when there is none. Never a stock portrait. */
export function Portrait({ src, name, className = '' }: { src?: string | null; name: string; className?: string }) {
  const letters = <span className="initials" aria-hidden>{initialsOf(name || 'ر')}</span>
  return (
    <span className={`d-portrait ${className}`}>
      <SafeImg src={realImage(src)} alt="" placeholder={letters} />
    </span>
  )
}

export const missingFields = (m: Member) =>
  (
    [
      ['الاسم', m.name?.trim()],
      ['الصفة المهنية', m.title?.trim()],
      ['التخصص', m.specialty?.trim()],
      ['المدينة', m.city?.trim() || m.wilaya?.trim()],
      ['النبذة', m.bio?.trim()],
      ['الصورة', m.image],
      ['الخدمات', m.services?.length],
      ['الموقع أو الهاتف', m.phone?.trim() || m.website?.trim()],
    ] as const
  ).filter(([, done]) => !done).map(([label]) => label)

export const completenessOf = (m: Member) => Math.round(((8 - missingFields(m).length) / 8) * 100)

export function TextLink({ to, onClick, children }: { to?: string; onClick?: () => void; children: ReactNode }) {
  return to
    ? <Link to={to} className="d-link">{children}</Link>
    : <button type="button" onClick={onClick} className="d-link">{children}</button>
}
