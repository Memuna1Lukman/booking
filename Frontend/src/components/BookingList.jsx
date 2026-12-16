import { BookingCard } from './BookingCard'
import { CalendarX, Sparkles } from 'lucide-react'

export function BookingList({ bookings, onCancel, emptyTitle = 'No upcoming bookings found', emptyText = 'When you reserve time with our team, your upcoming appointments will appear here.', showBookAction = true }) {
  if (!bookings || !bookings.length) {
    return (
      <div className="empty-bookings-panel">
        <div className="empty-icon-circle">
          <CalendarX size={36} />
        </div>
        <h3>{emptyTitle}</h3>
        <p>{emptyText}</p>
        {showBookAction && <a href="#/book" className="btn btn-primary" style={{ marginTop: '16px' }}>
          <Sparkles size={16} />
          <span>Book an Appointment</span>
        </a>}
      </div>
    )
  }

  return (
    <div className="reservation-cards-stack">
      {bookings.map((booking) => (
        <BookingCard key={booking.id} booking={booking} onCancel={onCancel} />
      ))}
    </div>
  )
}
