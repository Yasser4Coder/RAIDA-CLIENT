import { useEffect, useRef, type ReactNode } from 'react'
import { Bell, ExternalLink, LogOut, Menu, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import Logo from '../ui/Logo'
import { Portrait } from './parts'
import type { NavGroup } from './nav'
import './dash.css'

type Props<Id extends string> = {
  name: string
  photo?: string | null
  /** Under the name in the menu, and under the greeting. */
  role: string
  groups: NavGroup<Id>[]
  active: Id
  badges: Partial<Record<Id, number>>
  /** The sections in the phone's bottom bar. */
  tabs: Id[]
  greeting?: string
  publicHref?: string
  /** The section the bell opens. No bell without it. */
  bell?: Id
  onSelect: (id: Id) => void
  onLogout: () => void
  children: ReactNode
}

const cap = (n: number) => (n > 99 ? '99' : String(n))

/** A signed-in workspace: full-width, with its own menu instead of the public header and footer. */
export default function Shell<Id extends string>({
  name, photo, role, groups, active, badges, tabs, greeting, publicHref, bell, onSelect, onLogout, children,
}: Props<Id>) {
  const drawer = useRef<HTMLDialogElement>(null)
  const items = groups.flatMap((g) => g.items)
  const current = items.find((i) => i.id === active) ?? items[0]
  const bellCount = bell ? badges[bell] : 0

  // A phone turned sideways can reach the desktop layout with the drawer still open.
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 1024px)')
    const close = () => wide.matches && drawer.current?.close()
    wide.addEventListener('change', close)
    return () => wide.removeEventListener('change', close)
  }, [])

  const select = (id: Id) => {
    drawer.current?.close()
    onSelect(id)
  }

  const menu = (
    <>
      <nav aria-label="أقسام لوحة التحكم">
        {groups.map((g) => (
          <div key={g.label} className="d-group">
            <p>{g.label}</p>
            {g.items.map(({ id, label, icon: Icon }) => (
              <button key={id} type="button" aria-current={id === active ? 'page' : undefined} onClick={() => select(id)}>
                <Icon aria-hidden />
                <span>{label}</span>
                {badges[id] ? <b aria-label={`${badges[id]} جديد`}>{cap(badges[id] ?? 0)}</b> : null}
              </button>
            ))}
          </div>
        ))}
      </nav>
      <div className="d-me">
        <Portrait src={photo} name={name} />
        <p><strong><bdi>{name}</bdi></strong><span>{role}</span></p>
        <button type="button" onClick={onLogout} aria-label="تسجيل الخروج" title="تسجيل الخروج"><LogOut aria-hidden /></button>
      </div>
    </>
  )

  return (
    <div className="dash">
      <aside className="d-side">
        <div className="d-brand"><Logo variant="light" size="sm" /></div>
        {menu}
      </aside>

      <dialog ref={drawer} className="d-drawer" aria-label="القائمة" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <div className="d-side-in">
          <div className="d-brand">
            <Logo variant="light" size="sm" />
            <button type="button" onClick={() => drawer.current?.close()} aria-label="إغلاق القائمة"><X aria-hidden /></button>
          </div>
          <Link to="/" className="d-home"><ExternalLink aria-hidden /> موقع رائدة</Link>
          {menu}
        </div>
      </dialog>

      <div className="d-main">
        <header className="d-top">
          <div className="d-title">
            <h1>{greeting ? <>أهلًا، <bdi>{greeting}</bdi></> : current.label}</h1>
            <p>{greeting ? role : current.hint}</p>
          </div>
          <div className="d-tools">
            <Link to="/" className="d-tool d-wide">موقع رائدة</Link>
            {publicHref && (
              <Link to={publicHref} className="d-tool d-wide"><ExternalLink aria-hidden /> ملفي العام</Link>
            )}
            {bell && (
              <button type="button" className="d-tool d-icon" onClick={() => select(bell)} aria-label={bellCount ? `الإشعارات، ${bellCount} غير مقروء` : 'الإشعارات'}>
                <Bell aria-hidden />
                {bellCount ? <b>{cap(bellCount)}</b> : null}
              </button>
            )}
            <button type="button" className="d-tool d-icon d-menu" onClick={() => drawer.current?.showModal()} aria-label="القائمة"><Menu aria-hidden /></button>
          </div>
        </header>
        <div className="d-content">{children}</div>
      </div>

      <nav className="d-tabs" aria-label="التنقل السريع">
        {tabs.map((id) => {
          const item = items.find((i) => i.id === id)
          if (!item) return null
          const Icon = item.icon
          return (
            <button key={id} type="button" aria-current={id === active ? 'page' : undefined} onClick={() => select(id)}>
              <span><Icon aria-hidden />{badges[id] ? <b>{cap(badges[id] ?? 0)}</b> : null}</span>
              {item.short ?? item.label}
            </button>
          )
        })}
        <button type="button" onClick={() => drawer.current?.showModal()}><span><Menu aria-hidden /></span>المزيد</button>
      </nav>
    </div>
  )
}
