import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { ChevronDown, Menu, X } from 'lucide-react'
import Button from '../ui/Button'
import Logo from '../ui/Logo'
import { navLinks, REGISTER_PATH, secondaryLinks } from '../../data/nav'
import { useAuth } from '../../context/AuthContext'
import { canAccessAdminPanel, ROLE_LABELS } from '../../lib/plans'
import { displayNameFromAuth, postAuthPath } from '../../lib/authRedirect'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [menu, setMenu] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const { user, profile, loading, logout } = useAuth()
  const accountRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)

  const isStaff = canAccessAdminPanel(user?.role)
  const homePath = postAuthPath(user?.role)
  const name = displayNameFromAuth(profile?.name, user?.email)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
    setMenu(false)
  }, [pathname, search])

  useEffect(() => {
    if (!menu) return
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !accountRef.current?.contains(e.target as Node))
        setMenu(false)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [menu])

  // Full-height sheet: lock the page, keep focus inside, close with Escape.
  useEffect(() => {
    if (!open) return
    const toggle = toggleRef.current
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return setOpen(false)
      if (e.key !== 'Tab') return
      const items = [toggle, ...(sheetRef.current?.querySelectorAll<HTMLElement>('a,button') ?? [])].filter(
        Boolean,
      ) as HTMLElement[]
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    const wide = window.matchMedia('(min-width: 1120px)')
    const onWide = () => wide.matches && setOpen(false)
    document.addEventListener('keydown', onKey)
    wide.addEventListener('change', onWide)
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', onKey)
      wide.removeEventListener('change', onWide)
      toggle?.focus()
    }
  }, [open])

  const handleLogout = async () => {
    setMenu(false)
    setOpen(false)
    await logout()
    navigate('/')
  }

  const solid = scrolled || open || pathname !== '/'

  return (
    <>
      <a
        href="#main"
        className="fixed right-4 top-2 z-[70] -translate-y-20 rounded-[6px] bg-navy px-4 py-2 text-ivory focus:translate-y-0"
      >
        انتقلي إلى المحتوى
      </a>
      <header
        className={`site fixed inset-x-0 top-0 z-50 border-b transition-colors duration-150 ${
          solid ? 'border-line bg-ivory' : 'border-transparent bg-ivory min-[1120px]:bg-transparent'
        }`}
      >
        <div className="wrap flex h-[var(--header-h)] items-center gap-6">
          <Logo size="md" className="shrink-0" />

          <nav aria-label="التنقّل الرئيسي" className="ms-6 hidden min-[1120px]:block">
            <ul className="flex items-center gap-1">
              {navLinks.map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    end={link.to === '/'}
                    className="group flex min-h-11 items-center px-3 text-base font-semibold transition-colors duration-150 hover:text-gold-ink"
                  >
                    {({ isActive }) => (
                      <span className={`border-b-2 py-1 ${isActive ? 'border-gold' : 'border-transparent'}`}>
                        {link.label}
                      </span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ms-auto flex items-center gap-2">
            {loading ? null : user ? (
              <div ref={accountRef} className="relative hidden min-[1120px]:block">
                <button
                  type="button"
                  aria-expanded={menu}
                  aria-haspopup="true"
                  onClick={() => setMenu((v) => !v)}
                  className="flex min-h-11 max-w-56 items-center gap-2 px-3 font-semibold"
                >
                  <span className="truncate">{name}</span>
                  <ChevronDown className="h-4 w-4 shrink-0" aria-hidden />
                </button>
                {menu && (
                  <div className="account-menu sheet-in absolute left-0 top-full mt-2 w-64 rounded-[6px] border border-line bg-white p-2 text-navy shadow-md">
                    <div className="border-b border-line px-3 pb-3 pt-1 text-[15px]">
                      <p className="truncate text-muted" dir="ltr">{user.email}</p>
                      <p className="text-navy">{ROLE_LABELS[user.role] || user.role}</p>
                    </div>
                    <Link to={homePath} className="flex min-h-11 items-center px-3 text-navy hover:bg-sand hover:text-navy">
                      {isStaff ? 'لوحة الإدارة' : 'لوحة التحكم'}
                    </Link>
                    <button
                      type="button"
                      onClick={() => void handleLogout()}
                      className="flex min-h-11 w-full items-center px-3 text-navy hover:bg-sand"
                    >
                      تسجيل الخروج
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden items-center gap-2 min-[1120px]:flex">
                <Link to="/dashboard" className="flex min-h-11 items-center px-3 font-semibold hover:text-gold-ink">
                  دخول
                </Link>
                <Button to={REGISTER_PATH} size="md">أنشئي حسابكِ</Button>
              </div>
            )}

            <button
              ref={toggleRef}
              type="button"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'إغلاق القائمة' : 'فتح القائمة'}
              onClick={() => setOpen((v) => !v)}
              className="-me-2.5 grid h-12 w-12 place-items-center min-[1120px]:hidden"
            >
              {open ? <X className="h-6 w-6" aria-hidden /> : <Menu className="h-6 w-6" aria-hidden />}
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div
          ref={sheetRef}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="القائمة"
          className="site sheet-in fixed inset-x-0 bottom-0 top-[var(--header-h)] z-50 flex flex-col bg-ivory min-[1120px]:hidden"
        >
          <nav className="wrap flex-1 overflow-y-auto pb-6 pt-2" aria-label="كل الصفحات">
            <ul className="rows border-t-0!">
              {navLinks.map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    end={link.to === '/'}
                    className={({ isActive }) =>
                      `flex min-h-14 items-center border-r-2 font-display text-[21px] font-medium ${
                        isActive ? 'border-gold pr-3' : 'border-transparent'
                      }`
                    }
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
            <ul className="mt-5 grid grid-cols-2 gap-x-4">
              {secondaryLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="flex min-h-11 items-center text-base text-muted">{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="wrap flex gap-3 border-t border-line bg-ivory py-4">
            {user ? (
              <>
                <Button to={homePath} size="lg" className="flex-1">{isStaff ? 'لوحة الإدارة' : 'لوحة التحكم'}</Button>
                <Button variant="outline" size="lg" onClick={() => void handleLogout()}>خروج</Button>
              </>
            ) : (
              <>
                <Button to={REGISTER_PATH} size="lg" className="flex-1">أنشئي حسابكِ</Button>
                <Button to="/dashboard" variant="outline" size="lg">دخول</Button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}
