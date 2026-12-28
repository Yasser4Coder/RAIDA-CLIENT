import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import SiteVisitTracker from '../analytics/SiteVisitTracker'
import { useAuth } from '../../context/AuthContext'
import { canAccessAdminPanel, isAwaitingAccess } from '../../lib/plans'

/** Account screens keep the dashboard's own compact type scale. */
const ACCOUNT_ROUTES = /^\/(dashboard|verify-email|forgot-password|reset-password)/

export default function Layout() {
  const { pathname } = useLocation()
  const { user, loading } = useAuth()
  // A signed-in member's dashboard has its own menu and uses the whole screen.
  const workspace =
    pathname.startsWith('/dashboard') && (loading || Boolean(user && !isAwaitingAccess(user) && !canAccessAdminPanel(user.role)))
  return (
    <div className="flex min-h-screen flex-col">
      <SiteVisitTracker />
      {!workspace && <Navbar />}
      <main id="main" tabIndex={-1} className={`flex-1 outline-none ${ACCOUNT_ROUTES.test(pathname) ? '' : 'site'}`}>
        <Outlet />
      </main>
      {!workspace && <Footer />}
    </div>
  )
}
