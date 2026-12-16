export function confirmedBookings(bookings = []) {
  return bookings.filter((booking) => booking.status === 'confirmed')
}

export function cancelledBookings(bookings = []) {
  return bookings.filter((booking) => booking.status === 'cancelled')
}
