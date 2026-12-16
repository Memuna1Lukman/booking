import { useEffect, useMemo, useState } from 'react'
import { Button } from '../components/ui/Button'
import { Spinner } from '../components/ui/Spinner'
import { useServices } from '../hooks/useServices'
import { getSlots } from '../api/slots'
import { PUBLIC_SERVICE_CTA } from '../app/access'
import { formatDate, formatTime } from '../utils/dateTime'
import {
  ArrowRight,
  Calendar,
  CalendarCheck2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Globe,
  LayoutGrid,
  LockKeyhole,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Timer,
  UserPlus,
} from 'lucide-react'

const serviceImages = [
  '/images/service-1.jpg',
  '/images/service-2.jpg',
  '/images/service-3.jpg',
  '/images/service-4.jpg',
]

const DURATION_FILTERS = [
  { id: 'all', label: 'All services', selectLabel: 'Any duration', icon: LayoutGrid },
  { id: 'short', label: '30 min or less', selectLabel: '30 min or less', icon: Timer },
  { id: 'standard', label: '31–60 min', selectLabel: '31–60 min', icon: Clock },
  { id: 'extended', label: 'Over 60 min', selectLabel: 'Over 60 min', icon: Sparkles },
]

function formatPrice(price) {
  if (price === null || price === undefined || price === '') return 'Price available on request'
  const value = Number(price)
  return Number.isFinite(value) && value > 0 ? `$${value.toFixed(2)}` : 'Free'
}

function matchesDurationFilter(service, filterId) {
  const minutes = Number(service.duration_minutes)
  if (filterId === 'short') return Number.isFinite(minutes) && minutes <= 30
  if (filterId === 'standard') return Number.isFinite(minutes) && minutes > 30 && minutes <= 60
  if (filterId === 'extended') return Number.isFinite(minutes) && minutes > 60
  return true
}

function getTodayDateInputValue() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function hideBrokenImage(event) {
  event.currentTarget.style.opacity = '0'
}

export function HomePage({ go }) {
  const { services, loading, error } = useServices()
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDate, setSelectedDate] = useState('')
  const [durationFilter, setDurationFilter] = useState('all')
  const [slots, setSlots] = useState([])
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)

  const localTimeZone = useMemo(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    [],
  )
  const todayDate = useMemo(() => getTodayDateInputValue(), [])

  useEffect(() => {
    let active = true
    queueMicrotask(() => {
      if (active) setSlotsLoading(true)
    })

    const params = selectedDate
      ? { date: selectedDate, timezone: localTimeZone }
      : { timezone: localTimeZone }

    getSlots(params)
      .then((data) => {
        if (active) {
          setSlots(Array.isArray(data) ? data : data?.items || [])
        }
      })
      .catch(() => {
        if (active) setSlots([])
      })
      .finally(() => {
        if (active) setSlotsLoading(false)
      })

    return () => {
      active = false
    }
  }, [localTimeZone, selectedDate])

  const slotsByService = useMemo(() => {
    const grouped = new Map()
    for (const slot of slots) {
      const list = grouped.get(slot.service_id) || []
      list.push(slot)
      grouped.set(slot.service_id, list)
    }
    for (const list of grouped.values()) {
      list.sort((a, b) => new Date(a.start_time) - new Date(b.start_time))
    }
    return grouped
  }, [slots])

  const nextAvailableHighlight = useMemo(() => {
    if (!services.length) return null
    const serviceById = new Map(services.map((item) => [item.id, item]))
    const sortedSlots = [...slots].sort(
      (a, b) => new Date(a.start_time) - new Date(b.start_time),
    )
    const firstSlot = sortedSlots.find((slot) => serviceById.has(slot.service_id))
    if (firstSlot) {
      return {
        service: serviceById.get(firstSlot.service_id),
        slot: firstSlot,
      }
    }
    return { service: services[0], slot: null }
  }, [services, slots])

  const filteredServices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return services.filter((service) => {
      const matchesQuery = !query || service.name.toLowerCase().includes(query)
      const matchesDuration = matchesDurationFilter(service, durationFilter)
      const matchesDate = !selectedDate || (slotsByService.get(service.id)?.length || 0) > 0
      return matchesQuery && matchesDuration && matchesDate
    })
  }, [durationFilter, searchQuery, selectedDate, services, slotsByService])

  const scrollToSection = (sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    scrollToSection('services')
  }

  const startServiceSignup = (serviceId) => {
    if (serviceId) {
      window.sessionStorage?.setItem('selected_service_id', String(serviceId))
      go('/signup?returnTo=%2Fbook')
      return
    }
    go('/signup')
  }

  const clearFilters = () => {
    setSearchQuery('')
    setSelectedDate('')
    setDurationFilter('all')
  }

  const hasActiveFilter = Boolean(searchQuery.trim() || selectedDate || durationFilter !== 'all')

  const benefits = [
    {
      icon: CalendarCheck2,
      title: 'Live availability',
      description: 'Open dates and times reflect the current schedule so you always pick from genuinely free slots.',
    },
    {
      icon: Globe,
      title: 'Local timezone display',
      description: `Every date and time adjusts automatically to your local timezone (${localTimeZone}).`,
    },
    {
      icon: RefreshCw,
      title: 'Flexible cancellations',
      description: 'Plans change. Cancel any confirmed reservation from My Bookings and the time slot reopens immediately.',
    },
    {
      icon: LockKeyhole,
      title: 'Private account history',
      description: 'Keep upcoming appointments and past booking records organized in one focused customer dashboard.',
    },
  ]

  const faqs = [
    [
      'Do I need an account to book?',
      'Yes. Create an account or sign in before choosing an appointment time. This keeps your bookings available in one place.',
    ],
    [
      'What happens after I create an account?',
      'You will go to your dashboard, where you can review your appointments or start a new booking.',
    ],
    [
      'Can I cancel an appointment?',
      'Yes. Signed-in customers can cancel existing bookings from My Bookings. The cancelled time becomes available again.',
    ],
    [
      'How are appointment times displayed?',
      `All open slots and confirmed reservations are shown in your device’s local timezone (${localTimeZone}) so there is no guesswork.`,
    ],
  ]

  return (
    <div className="lp-home">
      <section className="lp-hero">
        <div className="lp-hero-inner">
          <div className="lp-hero-grid">
            <div className="lp-hero-copy">
              <span className="eyebrow-badge">
                <Sparkles size={13} aria-hidden="true" />
                Simple, personal scheduling
              </span>

              <h1>
                Find the right service, <span className="lp-hero-highlight">pick your time.</span>
              </h1>

              <p className="lp-hero-subtitle">
                Browse live services, check open dates in your local timezone, and manage every appointment from one calm, focused dashboard.
              </p>

              <div className="lp-hero-actions">
                <Button variant="primary" size="lg" onClick={() => go('/signup')}>
                  <UserPlus size={18} aria-hidden="true" />
                  <span>Create an account</span>
                  <ArrowRight size={17} aria-hidden="true" />
                </Button>
                <Button variant="ghost" size="lg" onClick={() => go('/login')}>
                  Sign in
                </Button>
              </div>

              <div className="lp-hero-trust">
                <span><CheckCircle2 size={16} aria-hidden="true" /> Account-based booking</span>
                <span><Clock size={16} aria-hidden="true" /> {localTimeZone}</span>
                <span><ShieldCheck size={16} aria-hidden="true" /> Cancel anytime from My Bookings</span>
              </div>
            </div>

            <div className="lp-hero-showcase">
              <div className="lp-showcase-media-grid" aria-hidden="true">
                <div className="lp-showcase-photo lp-showcase-photo-main">
                  <img src={serviceImages[0]} alt="" onError={hideBrokenImage} />
                </div>
                <div className="lp-showcase-photo lp-showcase-photo-side">
                  <img src={serviceImages[1]} alt="" onError={hideBrokenImage} />
                </div>
                <div className="lp-showcase-photo lp-showcase-photo-side">
                  <img src={serviceImages[2]} alt="" onError={hideBrokenImage} />
                </div>
              </div>

              <div className="lp-live-card" aria-label="Live service highlight">
                <div className="lp-live-card-top">
                  <span className="lp-live-pill">
                    <span className="lp-live-dot" />
                    {services.length > 0 ? `${services.length} live ${services.length === 1 ? 'service' : 'services'}` : 'Live catalog'}
                  </span>
                  <span className="lp-live-tz">{localTimeZone}</span>
                </div>

                {nextAvailableHighlight ? (
                  <>
                    <div className="lp-live-card-main">
                      <div>
                        <strong>{nextAvailableHighlight.service.name}</strong>
                        <span>
                          {nextAvailableHighlight.service.duration_minutes} minutes · {formatPrice(nextAvailableHighlight.service.price)}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="lp-live-card-btn"
                        onClick={() => startServiceSignup(nextAvailableHighlight.service.id)}
                      >
                        {PUBLIC_SERVICE_CTA} <ArrowRight size={14} aria-hidden="true" />
                      </button>
                    </div>
                    {nextAvailableHighlight.slot && (
                      <div className="lp-live-slot-bar">
                        <Calendar size={14} aria-hidden="true" />
                        <span>
                          Next open slot: {formatDate(nextAvailableHighlight.slot.start_time)} at{' '}
                          {formatTime(nextAvailableHighlight.slot.start_time)}
                        </span>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="lp-live-card-main">
                    <div>
                      <strong>Browse services &amp; open times</strong>
                      <span>Create an account to select a date and confirm your slot.</span>
                    </div>
                    <button
                      type="button"
                      className="lp-live-card-btn"
                      onClick={() => scrollToSection('services')}
                    >
                      Explore <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <form
            className="lp-search-bar"
            onSubmit={handleSearchSubmit}
            role="search"
            aria-label="Search services and check date availability"
          >
            <div className="lp-search-field">
              <label htmlFor="service-search">Service</label>
              <div className="lp-search-control">
                <Search size={17} aria-hidden="true" />
                <input
                  id="service-search"
                  type="search"
                  placeholder="Search by service name"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                />
              </div>
            </div>

            <div className="lp-search-divider" aria-hidden="true" />

            <div className="lp-search-field">
              <label htmlFor="date-search">Preferred date</label>
              <div className="lp-search-control">
                <Calendar size={17} aria-hidden="true" />
                <input
                  id="date-search"
                  type="date"
                  min={todayDate}
                  value={selectedDate}
                  onChange={(event) => setSelectedDate(event.target.value)}
                />
              </div>
            </div>

            <div className="lp-search-divider" aria-hidden="true" />

            <div className="lp-search-field">
              <label htmlFor="duration-search">Duration</label>
              <div className="lp-search-control">
                <Clock size={17} aria-hidden="true" />
                <select
                  id="duration-search"
                  value={durationFilter}
                  onChange={(event) => setDurationFilter(event.target.value)}
                >
                  {DURATION_FILTERS.map((filter) => (
                    <option key={filter.id} value={filter.id}>
                      {filter.selectLabel}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <Button type="submit" variant="primary" size="lg" className="lp-search-submit">
              <Search size={17} aria-hidden="true" />
              <span>Find availability</span>
            </Button>
          </form>
        </div>
      </section>

      <section className="lp-services-section" id="services" aria-labelledby="services-heading">
        <div className="lp-section-header">
          <div>
            <span className="eyebrow-badge">Current offerings</span>
            <h2 id="services-heading">Explore available services</h2>
            <p>
              {selectedDate
                ? `Showing services with open time slots on ${formatDate(selectedDate)}.`
                : 'Select a service below to review duration, pricing, and create your account to reserve a time.'}
            </p>
          </div>

          <div className="lp-section-actions">
            <div className="lp-filter-pills" role="tablist" aria-label="Filter services by duration">
              {DURATION_FILTERS.map((filter) => {
                const Icon = filter.icon
                const isActive = durationFilter === filter.id
                return (
                  <button
                    key={filter.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`lp-filter-pill ${isActive ? 'is-active' : ''}`}
                    onClick={() => setDurationFilter(filter.id)}
                  >
                    <Icon size={15} aria-hidden="true" />
                    <span>{filter.label}</span>
                  </button>
                )
              })}
            </div>

            {hasActiveFilter && (
              <button type="button" className="lp-clear-btn" onClick={clearFilters}>
                Clear filters
              </button>
            )}
          </div>
        </div>

        {loading || (selectedDate && slotsLoading) ? (
          <div className="lp-state-box" role="status">
            <Spinner size="md" />
            <span>
              {selectedDate
                ? `Checking open time slots for ${formatDate(selectedDate)}…`
                : 'Loading the current services…'}
            </span>
          </div>
        ) : error ? (
          <div className="lp-state-box lp-state-error" role="alert">
            <strong>Services are temporarily unavailable.</strong>
            <span>Please try again shortly.</span>
          </div>
        ) : filteredServices.length ? (
          <div className="lp-services-grid">
            {filteredServices.map((service, index) => {
              const serviceSlots = slotsByService.get(service.id) || []
              const nextSlot = serviceSlots[0]
              return (
                <article className="lp-service-card" key={service.id}>
                  <div className="lp-service-media">
                    <img
                      src={serviceImages[index % serviceImages.length]}
                      alt=""
                      loading="lazy"
                      onError={hideBrokenImage}
                    />
                    <span className="lp-service-badge">Service {service.id}</span>
                    {serviceSlots.length > 0 && (
                      <span className="lp-service-slot-badge">
                        {serviceSlots.length} open {serviceSlots.length === 1 ? 'slot' : 'slots'}
                      </span>
                    )}
                  </div>

                  <div className="lp-service-body">
                    <div className="lp-service-meta-top">
                      <span className="lp-service-duration">
                        <Clock size={14} aria-hidden="true" />
                        {service.duration_minutes} minutes
                      </span>
                      <strong className="lp-service-price">{formatPrice(service.price)}</strong>
                    </div>

                    <h3>{service.name}</h3>

                    <p className="lp-service-desc">
                      {nextSlot
                        ? `Next open time: ${formatDate(nextSlot.start_time)} at ${formatTime(nextSlot.start_time)}.`
                        : 'Sign in or create an account to browse dates and reserve an available time slot.'}
                    </p>

                    <div className="lp-service-footer">
                      <Button
                        variant="secondary"
                        size="sm"
                        className="lp-service-cta-btn"
                        onClick={() => startServiceSignup(service.id)}
                      >
                        <span>{PUBLIC_SERVICE_CTA}</span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="lp-state-box">
            <strong>{hasActiveFilter ? 'No matching services found' : 'No services are published yet'}</strong>
            <span>
              {hasActiveFilter
                ? 'Try clearing your date, duration, or search filter to see all available services.'
                : 'Please check back when the service catalog is updated.'}
            </span>
            {hasActiveFilter && (
              <Button variant="secondary" size="sm" onClick={clearFilters}>
                Show all services
              </Button>
            )}
          </div>
        )}
      </section>

      <section className="lp-how-section" id="how-it-works" role="region" aria-label="How scheduling works">
        <div className="lp-how-inner">
          <div className="lp-centered-heading">
            <span className="eyebrow-badge">How it works</span>
            <h2>From discovery to confirmed booking in three steps</h2>
            <p>Everything you need to browse offerings, reserve a time, and stay on top of your schedule.</p>
          </div>

          <div className="lp-steps-grid">
            <article className="lp-step-card">
              <div className="lp-step-header">
                <span className="lp-step-icon"><Search size={20} aria-hidden="true" /></span>
                <span className="lp-step-num">01</span>
              </div>
              <h3>Browse services</h3>
              <p>Review the live service catalog, session durations, and upfront pricing before creating an account.</p>
            </article>

            <article className="lp-step-card">
              <div className="lp-step-header">
                <span className="lp-step-icon"><UserPlus size={20} aria-hidden="true" /></span>
                <span className="lp-step-num">02</span>
              </div>
              <h3>Create your account</h3>
              <p>Keep your reservations, upcoming schedule, and cancellation history connected to your personal account.</p>
            </article>

            <article className="lp-step-card">
              <div className="lp-step-header">
                <span className="lp-step-icon"><Calendar size={20} aria-hidden="true" /></span>
                <span className="lp-step-num">03</span>
              </div>
              <h3>Choose an available time</h3>
              <p>Pick an open date on the calendar, select a local time slot, and confirm your booking in seconds.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="lp-benefits-section" aria-labelledby="benefits-heading">
        <div className="lp-section-header">
          <div>
            <span className="eyebrow-badge">Built for clarity</span>
            <h2 id="benefits-heading">Scheduling you can rely on</h2>
            <p>Designed around accurate time slots, transparent details, and straightforward appointment management.</p>
          </div>
        </div>

        <div className="lp-benefits-grid">
          {benefits.map((benefit) => {
            const Icon = benefit.icon
            return (
              <article className="lp-benefit-card" key={benefit.title}>
                <span className="lp-benefit-icon">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <h3>{benefit.title}</h3>
                <p>{benefit.description}</p>
              </article>
            )
          })}
        </div>
      </section>

      <section className="lp-faq-section" aria-labelledby="faq-heading">
        <div className="lp-faq-layout">
          <div className="lp-faq-intro">
            <span className="eyebrow-badge">Good to know</span>
            <h2 id="faq-heading">Questions, answered</h2>
            <p>Quick answers about creating an account, viewing times, and managing existing bookings.</p>
          </div>

          <div className="lp-faq-list">
            {faqs.map(([question, answer], index) => {
              const isOpen = openFaq === index
              const answerId = `faq-answer-${index}`
              return (
                <div className={`lp-faq-item ${isOpen ? 'is-open' : ''}`} key={question}>
                  <button
                    type="button"
                    className="lp-faq-question"
                    aria-expanded={isOpen}
                    aria-controls={answerId}
                    onClick={() => setOpenFaq(isOpen ? -1 : index)}
                  >
                    <span>{question}</span>
                    {isOpen ? <ChevronUp size={19} aria-hidden="true" /> : <ChevronDown size={19} aria-hidden="true" />}
                  </button>
                  {isOpen && (
                    <p id={answerId} className="lp-faq-answer">
                      {answer}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="bottom-cta-banner" aria-label="Get started">
        <div className="cta-banner-card">
          <div className="cta-card-content">
            <span className="eyebrow-badge text-white">Get started</span>
            <h2 className="cta-banner-title">Ready to reserve your next appointment?</h2>
            <p className="cta-banner-subtitle">
              Create an account to choose a service, pick an open date in your local timezone, and manage your bookings anytime.
            </p>
            <div className="cta-banner-buttons">
              <Button variant="white" size="lg" onClick={() => go('/signup')}>
                <UserPlus size={18} aria-hidden="true" />
                <span>Create an account</span>
              </Button>
              <Button variant="ghost" size="lg" className="cta-btn-ghost-white" onClick={() => go('/login')}>
                Sign in
              </Button>
            </div>
          </div>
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
              <span className="trust-pill-small"><LockKeyhole size={13} aria-hidden="true" /> Private account access</span>
              <span className="trust-pill-small"><Clock size={13} aria-hidden="true" /> Local timezone display</span>
            </div>
          </div>

          <div className="footer-links-col">
            <h4>Quick Links</h4>
            <button type="button" onClick={() => go('/')}>Home</button>
            <button type="button" onClick={() => scrollToSection('services')}>Services</button>
            <button type="button" onClick={() => scrollToSection('how-it-works')}>How it works</button>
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
            <span className="locale-selector"><Globe size={14} aria-hidden="true" /> English (US)</span>
            <span className="currency-selector">Local time</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
