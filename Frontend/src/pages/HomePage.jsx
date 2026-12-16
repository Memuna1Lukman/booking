import { useMemo, useState } from 'react'
import { Button } from '../components/ui/Button'
import { Spinner } from '../components/ui/Spinner'
import { useServices } from '../hooks/useServices'
import { PUBLIC_SERVICE_CTA } from '../app/access'
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  LockKeyhole,
  Globe,
  Search,
  UserPlus,
} from 'lucide-react'

const serviceImages = [
  '/images/service-1.jpg',
  '/images/service-2.jpg',
  '/images/service-3.jpg',
  '/images/service-4.jpg',
]

function formatPrice(price) {
  if (price === null || price === undefined || price === '') return 'Price available on request'
  const value = Number(price)
  return Number.isFinite(value) && value > 0 ? `$${value.toFixed(2)}` : 'Free'
}

export function HomePage({ go }) {
  const { services, loading, error } = useServices()
  const [searchQuery, setSearchQuery] = useState('')
  const [openFaq, setOpenFaq] = useState(0)

  const filteredServices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return services
    return services.filter((service) => service.name.toLowerCase().includes(query))
  }, [searchQuery, services])

  const faqs = [
    ['Do I need an account to book?', 'Yes. Create an account or sign in before choosing an appointment time. This keeps your bookings available in one place.'],
    ['What happens after I create an account?', 'You will go to your dashboard, where you can review your appointments or start a new booking.'],
    ['Can I cancel an appointment?', 'Yes. Signed-in customers can cancel existing bookings from My Bookings. The cancelled time becomes available again.'],
  ]

  return (
    <div className="public-home">
      <section className="public-hero">
        <div className="public-hero-copy">
          <span className="public-eyebrow"><span className="public-eyebrow-dot" /> Simple scheduling</span>
          <h1>Find a time that works for you.</h1>
          <p>Browse the services currently offered, create an account, and manage your appointment from one calm, focused dashboard.</p>
          <div className="public-hero-actions">
            <Button variant="primary" size="lg" onClick={() => go('/signup')}><UserPlus size={18} /> Create an account <ArrowRight size={17} /></Button>
            <Button variant="secondary" size="lg" onClick={() => go('/login')}>Sign in</Button>
          </div>
          <div className="public-trust-row">
            <span><CheckCircle2 size={16} /> Account-based booking</span>
            <span><LockKeyhole size={16} /> Private appointment history</span>
          </div>
        </div>

        <div className="public-hero-panel" id="how-it-works" role="region" aria-label="How scheduling works">
          <div className="public-panel-kicker">A clear path to your appointment</div>
          <div className="public-step"><span>01</span><div><strong>Browse services</strong><p>Review the current offerings and pricing.</p></div></div>
          <div className="public-step"><span>02</span><div><strong>Create your account</strong><p>Keep your appointment history connected to you.</p></div></div>
          <div className="public-step"><span>03</span><div><strong>Choose an available time</strong><p>Confirm your selection from the booking flow.</p></div></div>
        </div>
      </section>

      <section className="public-services-section" id="services" aria-labelledby="services-heading">
        <div className="public-section-heading">
          <div>
            <span className="public-section-kicker">Current offerings</span>
            <h2 id="services-heading">Services available now</h2>
            <p>These details come from the live service catalog. Availability is selected after you sign in.</p>
          </div>
          <label className="public-search-field" htmlFor="service-search">
            <Search size={17} aria-hidden="true" />
            <span className="sr-only">Search services</span>
            <input id="service-search" type="search" placeholder="Search services" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} />
          </label>
        </div>

        {loading ? (
          <div className="public-state" role="status"><Spinner size="md" /><span>Loading the current services…</span></div>
        ) : error ? (
          <div className="public-state public-state-error" role="alert"><strong>Services are temporarily unavailable.</strong><span>Please try again shortly.</span></div>
        ) : filteredServices.length ? (
          <div className="public-service-grid">
            {filteredServices.map((service, index) => (
              <article className="public-service-card" key={service.id}>
                <img className="public-service-image" src={serviceImages[index % serviceImages.length]} alt="" loading="lazy" />
                <div className="public-service-card-top"><span className="public-service-icon"><Calendar size={20} /></span><span className="public-service-id">Service {service.id}</span></div>
                <h3>{service.name}</h3>
                <div className="public-service-meta"><span><Clock size={15} /> {service.duration_minutes} minutes</span><strong>{formatPrice(service.price)}</strong></div>
                <p>Sign in to see available dates and times for this service.</p>
                <Button variant="secondary" onClick={() => go('/signup')}>{PUBLIC_SERVICE_CTA} <ArrowRight size={15} /></Button>
              </article>
            ))}
          </div>
        ) : (
          <div className="public-state"><strong>{searchQuery ? 'No matching services' : 'No services are published yet'}</strong><span>{searchQuery ? 'Try a different search.' : 'Please check back when the service catalog is updated.'}</span></div>
        )}
      </section>

      <section className="public-faq-section" aria-labelledby="faq-heading">
        <div className="public-section-heading public-section-heading-narrow"><div><span className="public-section-kicker">Good to know</span><h2 id="faq-heading">Questions, answered</h2></div></div>
        <div className="public-faq-list">
          {faqs.map(([question, answer], index) => {
            const isOpen = openFaq === index
            return <div className="public-faq-item" key={question}>
              <button type="button" className="public-faq-question" aria-expanded={isOpen} onClick={() => setOpenFaq(isOpen ? -1 : index)}><span>{question}</span>{isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}</button>
              {isOpen && <p className="public-faq-answer">{answer}</p>}
            </div>
          })}
        </div>
      </section>

      <footer className="site-main-footer">
        <div className="footer-top-row">
          <div className="footer-brand-col">
            <div className="footer-brand-logo">
              <div className="brand-logo-mark"><Calendar size={18} className="logo-icon" /></div>
              <span className="brand-name-text">luma<span className="brand-dot">.</span></span>
            </div>
            <p className="footer-brand-tagline">Modern account-based scheduling for thoughtful work.</p>
            <div className="footer-trust-pills">
              <span className="trust-pill-small"><LockKeyhole size={13} /> Private account access</span>
              <span className="trust-pill-small"><Clock size={13} /> Local timezone display</span>
            </div>
          </div>

          <div className="footer-links-col">
            <h4>Quick Links</h4>
            <button type="button" onClick={() => go('/')}>Home</button>
            <button type="button" onClick={() => document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' })}>Services</button>
            <button type="button" onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}>How it works</button>
            <button type="button" onClick={() => go('/login')}>Sign in</button>
            <button type="button" onClick={() => go('/signup')}>Create account</button>
          </div>

          <div className="footer-links-col">
            <h4>Booking</h4>
            <button type="button" onClick={() => go('/login')}>Sign in to book</button>
            <button type="button" onClick={() => go('/signup')}>Create an account</button>
            <button type="button" onClick={() => go('/login')}>Manage bookings</button>
            <span>Clear appointment details</span>
          </div>

          <div className="footer-links-col">
            <h4>Confidence &amp; Trust</h4>
            <span>Account-based booking</span>
            <span>Timezone-aware times</span>
            <span>Clear booking details</span>
            <span>Secure appointment history</span>
          </div>
        </div>

        <div className="footer-bottom-row">
          <div className="footer-bottom-left">
            <span>© 2026 Luma Booking Inc. All rights reserved.</span>
            <span className="dot-sep">·</span>
            <span>Private scheduling</span>
          </div>
          <div className="footer-bottom-right">
            <span className="locale-selector"><Globe size={14} /> English (US)</span>
            <span className="currency-selector">Local time</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
