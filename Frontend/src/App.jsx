import { useEffect, useState } from 'react'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './hooks/useAuth'
import { Button } from './components/ui/Button'
import { HomePage } from './pages/HomePage'
import { BookingPage } from './pages/BookingPage'
import { MyBookingsPage } from './pages/MyBookingsPage'
import { LoginPage } from './pages/LoginPage'
import { AdminServicesPage } from './pages/AdminServicesPage'
import { DashboardPage } from './pages/DashboardPage'
import { Spinner } from './components/ui/Spinner'
import { PUBLIC_NAV_ITEMS, isProtectedRoute } from './app/access'
import { protectedRouteRedirect } from './app/routeBehavior'
import {
  Calendar,
  LogOut,
  LogIn,
  UserPlus,
  Shield,
  Menu,
  X,
} from 'lucide-react'
import './App.css'

function useRoute() {
  const [route, setRoute] = useState(() => window.location.hash.slice(1).split(/[?#]/)[0] || '/')

  useEffect(() => {
    const updateRoute = () => {
      const hash = window.location.hash.slice(1)
      setRoute(hash.split(/[?#]/)[0] || '/')
    }
    window.addEventListener('hashchange', updateRoute)
    return () => window.removeEventListener('hashchange', updateRoute)
  }, [])

  return route
}

export function Navigation({ go, currentRoute }) {
  const { user, logout } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navigateTo = (path) => {
    setMobileMenuOpen(false)
    go(path)
    const sectionId = path.split('#')[1]
    if (sectionId) {
      window.setTimeout(() => document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' }), 0)
    }
  }

  const navItems = user
      ? [
        { label: 'Dashboard', path: '/dashboard' },
        { label: 'Book a time', path: '/book' },
        { label: 'My bookings', path: '/bookings' },
      ]
    : PUBLIC_NAV_ITEMS

  return (
    <header className={`navbar-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="navbar-inner">
        <button type="button" className="navbar-brand-btn" onClick={() => navigateTo(user ? '/dashboard' : '/')} aria-label="Luma Booking home">
          <span className="brand-logo-mark"><Calendar size={18} className="logo-icon" /></span>
          <span className="brand-name-text">luma<span className="brand-dot">.</span></span>
          <span className="brand-pill-badge">Bookings</span>
        </button>

        <nav className="desktop-nav-links" aria-label="Main navigation">
          {navItems.map((item) => (
            <button
              type="button"
              className={`nav-link-btn ${currentRoute === item.path ? 'is-active' : ''}`}
              key={item.label}
              onClick={() => navigateTo(item.path)}
              aria-current={currentRoute === item.path ? 'page' : undefined}
            >
              {item.label === 'Admin' && <Shield size={14} className="nav-icon" />}
              {item.label}
            </button>
          ))}
          {user?.is_admin && (
            <button type="button" className={`nav-link-btn ${currentRoute === '/admin' ? 'is-active' : ''}`} onClick={() => navigateTo('/admin')}>
              <Shield size={14} className="nav-icon" /> Admin
            </button>
          )}
        </nav>

        <div className="navbar-actions-right">
          {user ? (
            <div className="user-profile-menu">
              <span className="user-email-chip" title={user.email}>
                <span className="user-avatar-initial">{user.email ? user.email.slice(0, 1).toUpperCase() : 'U'}</span>
                <span className="user-email-text">{user.email}</span>
              </span>
              <Button variant="ghost" size="sm" className="btn-signout" onClick={logout} title="Sign out">
                <LogOut size={15} /><span>Sign out</span>
              </Button>
            </div>
          ) : (
            <div className="guest-nav-actions">
              <button type="button" className="btn-text-signin" onClick={() => navigateTo('/login')}><LogIn size={15} /><span>Sign in</span></button>
              <button type="button" className="btn-text-signin btn-text-signup" onClick={() => navigateTo('/signup')}><UserPlus size={15} /><span>Create account</span></button>
            </div>
          )}

          <button type="button" className="mobile-hamburger-btn" onClick={() => setMobileMenuOpen((open) => !open)} aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileMenuOpen}>
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav className="mobile-nav-dropdown" aria-label="Mobile navigation">
          {navItems.map((item) => (
            <button type="button" className={`mobile-nav-item ${currentRoute === item.path ? 'is-active' : ''}`} key={item.label} onClick={() => navigateTo(item.path)} aria-current={currentRoute === item.path ? 'page' : undefined}>
              {item.label}
            </button>
          ))}
          {user?.is_admin && <button type="button" className="mobile-nav-item" onClick={() => navigateTo('/admin')}>Admin</button>}
          <div className="mobile-nav-divider" />
          {user ? (
            <Button variant="secondary" onClick={logout} style={{ width: '100%' }}><LogOut size={16} /> Sign out</Button>
          ) : (
            <div className="mobile-auth-section">
              <Button variant="secondary" onClick={() => navigateTo('/login')} style={{ width: '100%', marginBottom: '10px' }}><LogIn size={16} /> Sign in</Button>
              <Button variant="primary" onClick={() => navigateTo('/signup')} style={{ width: '100%' }}><UserPlus size={16} /> Create account</Button>
            </div>
          )}
        </nav>
      )}
    </header>
  )
}

export function ProtectedRoute({ route, go, children }) {
  const { user, loading } = useAuth()
  const redirectPath = protectedRouteRedirect(route, user, loading)

  useEffect(() => {
    if (redirectPath) go(redirectPath)
  }, [go, redirectPath])

  if (loading || redirectPath) {
    return <div className="page-loading-center"><Spinner size="lg" /><p>Checking your account…</p></div>
  }
  return children
}

function AppContent() {
  const route = useRoute()
  const { user } = useAuth()
  const go = (path) => {
    window.location.hash = path
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  let page
  if (isProtectedRoute(route)) page = <ProtectedRoute route={route} go={go}>{route === '/dashboard' ? <DashboardPage go={go} /> : route === '/book' ? <BookingPage go={go} /> : <MyBookingsPage go={go} />}</ProtectedRoute>
  else if (route === '/login') page = <LoginPage go={go} initialMode="login" />
  else if (route === '/signup') page = <LoginPage go={go} initialMode="signup" />
  else if (route === '/admin') page = <AdminServicesPage />
  else page = user ? <DashboardPage go={go} /> : <HomePage go={go} />

  return (
    <div className="app-layout-shell">
      <Navigation go={go} currentRoute={route} />
      <main className="app-main-content">{page}</main>
    </div>
  )
}

export default function App() {
  return <AuthProvider><AppContent /></AuthProvider>
}
