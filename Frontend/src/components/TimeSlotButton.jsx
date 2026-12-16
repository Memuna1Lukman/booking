import { Clock, Check } from 'lucide-react'
import { formatTime } from '../utils/dateTime'

export function TimeSlotButton({ slot, selected, onClick }) {
  const time = slot.start_time || slot.time || slot.start
  const formatted = formatTime(time)

  return (
    <button
      type="button"
      className={`time-slot-pill ${selected ? 'is-selected' : ''}`}
      onClick={onClick}
      aria-pressed={selected}
    >
      <Clock size={14} className="slot-clock-icon" />
      <span className="slot-time-text">{formatted}</span>
      {selected && <Check size={14} className="slot-check-icon" />}
    </button>
  )
}
