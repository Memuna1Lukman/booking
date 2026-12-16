export function confirmedBookings(bookings = []) {
  return bookings.filter((booking) => booking.status === 'confirmed')
}

export function cancelledBookings(bookings = []) {
  return bookings.filter((booking) => booking.status === 'cancelled')
}

export function bookingTimestamp(booking) {
  const rawTimestamp = booking?.start_time || booking?.slot?.start_time
  if (rawTimestamp) {
    const timestamp = Date.parse(String(rawTimestamp))
    return Number.isNaN(timestamp) ? null : timestamp
  }

  const date = booking?.date || booking?.slot?.date
  const time = booking?.time || booking?.slot?.time
  if (!date || !time) return null
  const timestamp = Date.parse(`${date}T${time}`)
  return Number.isNaN(timestamp) ? null : timestamp
}

export function upcomingBookings(bookings = [], now = Date.now()) {
  return bookings
    .filter((booking) => booking.status !== 'cancelled')
    .map((booking) => ({ booking, timestamp: bookingTimestamp(booking) }))
    .filter(({ timestamp }) => timestamp !== null && timestamp > now)
    .sort((left, right) => left.timestamp - right.timestamp)
    .map(({ booking }) => booking)
}
