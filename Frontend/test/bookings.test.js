import test from 'node:test'
import assert from 'node:assert/strict'
import { cancelledBookings, confirmedBookings } from '../src/utils/bookings.js'

test('booking history separates confirmed and cancelled rows', () => {
  const bookings = [
    { id: 1, status: 'confirmed' },
    { id: 2, status: 'cancelled' },
    { id: 3, status: 'confirmed' },
  ]

  assert.deepEqual(confirmedBookings(bookings).map(({ id }) => id), [1, 3])
  assert.deepEqual(cancelledBookings(bookings).map(({ id }) => id), [2])
})
