import { Calendar, CheckCircle2, Clock3, ArrowRight, Plus, Sparkles } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useBookings } from '../hooks/useBookings'
import { useServices } from '../hooks/useServices'
import { BookingCard } from '../components/BookingCard'
import { Button } from '../components/ui/Button'
import { Spinner } from '../components/ui/Spinner'
import { cancelledBookings, confirmedBookings, upcomingBookings } from '../utils/bookings'

export function DashboardPage({ go }) {
  const { user, loading: authLoading } = useAuth()
  const { bookings, loading: bookingsLoading } = useBookings(Boolean(user))
  const { services, loading: servicesLoading } = useServices()

  if (authLoading) {
    return (
      <div className="page-loading-center">
        <Spinner size="lg" />
        <p>Loading your dashboard…</p>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const firstName = user.username?.split(' ')[0] || user.email?.split('@')[0] || 'there'
  const upcoming = upcomingBookings(bookings).slice(0, 3)
  const confirmed = confirmedBookings(bookings).length
  const cancelled = cancelledBookings(bookings).length
  const featuredServices = services.slice(0, 3)

  return (
    <section className="customer-dashboard-page">
      <div className="customer-dashboard-container">
        <header className="customer-dashboard-welcome">
          <div>
            <span className="eyebrow-badge"><Sparkles size={13} /> Personal dashboard</span>
            <h1>Welcome back, {firstName}</h1>
            <p>Find your next appointment, manage your schedule, and book a new session.</p>
          </div>
          <Button variant="primary" onClick={() => go('/book')}>
            <Plus size={16} />
            <span>Book an appointment</span>
          </Button>
        </header>

        <div className="customer-dashboard-stats">
          <div className="customer-stat-card">
            <span className="customer-stat-icon"><Calendar size={18} /></span>
            <div><strong>{bookings.length}</strong><span>Total bookings</span></div>
          </div>
          <div className="customer-stat-card">
            <span className="customer-stat-icon is-green"><CheckCircle2 size={18} /></span>
            <div><strong>{confirmed}</strong><span>Confirmed bookings</span></div>
          </div>
          <div className="customer-stat-card">
            <span className="customer-stat-icon is-blue"><Clock3 size={18} /></span>
            <div><strong>{cancelled}</strong><span>Cancelled bookings</span></div>
          </div>
        </div>

        <div className="customer-dashboard-grid">
          <section className="customer-dashboard-panel">
            <div className="customer-panel-heading">
              <div><span className="panel-eyebrow">Your schedule</span><h2>Upcoming appointments</h2></div>
              <button type="button" className="dashboard-text-link" onClick={() => go('/bookings')}>View all <ArrowRight size={14} /></button>
            </div>

            {bookingsLoading ? (
              <div className="dashboard-loading"><Spinner size="md" /><span>Loading your appointments…</span></div>
            ) : upcoming.length ? (
              <div className="dashboard-bookings-list">
                {upcoming.map((booking) => <BookingCard key={booking.id} booking={booking} />)}
              </div>
            ) : (
              <div className="dashboard-empty-state">
                <div className="dashboard-empty-icon"><Calendar size={24} /></div>
                <h3>Your schedule is clear</h3>
                <p>Browse our services and reserve a time that works for you.</p>
                <Button variant="secondary" size="sm" onClick={() => go('/book')}>Browse services</Button>
              </div>
            )}
          </section>

          <aside className="customer-dashboard-panel dashboard-quick-panel">
            <div className="customer-panel-heading"><div><span className="panel-eyebrow">Quick actions</span><h2>What would you like to do?</h2></div></div>
            <div className="dashboard-action-list">
              <button type="button" className="dashboard-action-item" onClick={() => go('/book')}>
                <span className="dashboard-action-icon"><Plus size={18} /></span><span><strong>Book a new appointment</strong><small>Explore available services and times</small></span><ArrowRight size={16} />
              </button>
              <button type="button" className="dashboard-action-item" onClick={() => go('/bookings')}>
                <span className="dashboard-action-icon is-blue"><Calendar size={18} /></span><span><strong>Manage my bookings</strong><small>Review or cancel your reservations</small></span><ArrowRight size={16} />
              </button>
            </div>
          </aside>
        </div>

        <section className="customer-dashboard-panel dashboard-services-panel">
          <div className="customer-panel-heading"><div><span className="panel-eyebrow">Explore</span><h2>Available services</h2></div><button type="button" className="dashboard-text-link" onClick={() => go('/book')}>See all <ArrowRight size={14} /></button></div>
          {servicesLoading ? <div className="dashboard-loading"><Spinner size="md" /><span>Loading services…</span></div> : (
            <div className="dashboard-service-list">
              {featuredServices.map((service) => (
                <button type="button" className="dashboard-service-item" key={service.id} onClick={() => { window.sessionStorage?.setItem('selected_service_id', String(service.id)); go('/book') }}>
                  <span className="dashboard-service-icon"><Calendar size={18} /></span>
                  <span><strong>{service.name}</strong><small>{service.duration_minutes} minutes · {service.price ? `$${service.price}` : 'Free'}</small></span>
                  <ArrowRight size={16} />
                </button>
              ))}
              {!featuredServices.length && <p className="dashboard-muted-copy">New services will appear here when they become available.</p>}
            </div>
          )}
        </section>
      </div>
    </section>
  )
}
