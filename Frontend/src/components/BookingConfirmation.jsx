import { Calendar, Clock, Video, ShieldCheck, ArrowRight } from 'lucide-react'
import { Button } from './ui/Button'
import { Spinner } from './ui/Spinner'
import { formatTime } from '../utils/dateTime'

export function BookingConfirmation({ service, date, slot, onConfirm, loading }) {
  const isComplete = Boolean(service && date && slot)
  const duration = service?.duration_minutes || service?.duration || 60
  const price = service?.price ? `$${service.price}` : 'Free'

  const formattedDate = date
    ? new Date(`${date}T12:00:00`).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null

  const formattedTime = slot ? formatTime(slot.start_time || slot.time || slot.start) : null

  return (
    <aside className="reservation-summary-card">
      <div className="summary-card-header">
        <div className="host-mini-badge">
          <div>
            <span className="host-eyebrow">Ready to review</span>
            <strong className="host-name">Appointment details</strong>
          </div>
        </div>
        <h3 className="summary-title">Reservation Details</h3>
      </div>

      <div className="summary-items-list">
        <div className="summary-row">
          <div className="summary-row-label">
            <Video size={16} className="summary-icon text-muted" />
            <span>Service</span>
          </div>
          <strong className="summary-row-value">
            {service?.name || <span className="text-placeholder">Select a service</span>}
          </strong>
        </div>

        {service && (
          <div className="summary-row">
            <div className="summary-row-label">
              <Clock size={16} className="summary-icon text-muted" />
              <span>Duration</span>
            </div>
            <strong className="summary-row-value">{duration} minutes</strong>
          </div>
        )}

        <div className="summary-row">
          <div className="summary-row-label">
            <Calendar size={16} className="summary-icon text-muted" />
            <span>Date</span>
          </div>
          <strong className="summary-row-value">
            {formattedDate || <span className="text-placeholder">Pick a date</span>}
          </strong>
        </div>

        <div className="summary-row">
          <div className="summary-row-label">
            <Clock size={16} className="summary-icon text-muted" />
            <span>Time</span>
          </div>
          <strong className="summary-row-value">
            {formattedTime || <span className="text-placeholder">Choose a time slot</span>}
          </strong>
        </div>

        <div className="summary-divider" />

        <div className="summary-price-breakdown">
          <div className="summary-price-row">
            <span>Session Fee</span>
            <span>{price}</span>
          </div>
          <div className="summary-price-row total-row">
            <strong>Total</strong>
            <strong className="total-amount">{price}</strong>
          </div>
        </div>
      </div>

      <div className="summary-actions">
        <Button variant="primary" className="confirm-booking-btn" onClick={onConfirm} disabled={!isComplete || loading}>
          {loading ? <><Spinner size="sm" /><span>Reserving slot…</span></> : <><span>Confirm reservation</span><ArrowRight size={16} /></>}
        </Button>
      </div>

      <div className="summary-guarantee-note">
        <ShieldCheck size={16} className="guarantee-icon" />
        <span>Instant confirmation · Free cancellation anytime</span>
      </div>
    </aside>
  )
}
