export function formatTime(rawTime) {
  if (!rawTime) return ''

  const value = String(rawTime)
  const parsed = new Date(value)
  if (!Number.isNaN(parsed.getTime()) && value.includes('T')) {
    return parsed.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  }

  const match = value.match(/^(\d{1,2}):(\d{2})/)
  if (!match) return value
  const hour = Number(match[1])
  return `${hour % 12 || 12}:${match[2]} ${hour >= 12 ? 'PM' : 'AM'}`
}

export function datePart(rawDateTime) {
  if (!rawDateTime) return ''
  const value = String(rawDateTime)
  return value.includes('T') ? value.slice(0, 10) : value
}

export function formatDate(rawDate, options = {}) {
  if (!rawDate) return ''
  const value = String(rawDate)
  const parsed = new Date(value.includes('T') ? value : `${value}T12:00:00`)
  if (Number.isNaN(parsed.getTime())) return value
  return parsed.toLocaleDateString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...options,
  })
}
