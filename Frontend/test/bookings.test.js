import test from 'node:test'
import assert from 'node:assert/strict'
import { cancelledBookings, confirmedBookings, upcomingBookings } from '../src/utils/bookings.js'
import fs from 'node:fs'
import path from 'node:path'

test('booking history separates confirmed and cancelled rows', () => {
  const bookings = [
    { id: 1, status: 'confirmed' },
    { id: 2, status: 'cancelled' },
    { id: 3, status: 'confirmed' },
  ]

  assert.deepEqual(confirmedBookings(bookings).map(({ id }) => id), [1, 3])
  assert.deepEqual(cancelledBookings(bookings).map(({ id }) => id), [2])
})

test('upcoming bookings ignore cancelled, past, and invalid appointments and sort by appointment time', () => {
  const now = Date.parse('2026-12-16T12:00:00Z')
  const bookings = [
    { id: 1, status: 'confirmed', slot: { start_time: '2026-12-18T10:00:00Z' } },
    { id: 2, status: 'confirmed', slot: { start_time: 'not-a-timestamp' } },
    { id: 3, status: 'cancelled', slot: { start_time: '2026-12-17T10:00:00Z' } },
    { id: 4, status: 'confirmed', slot: { start_time: '2026-12-17T10:00:00Z' } },
    { id: 5, status: 'confirmed', slot: { start_time: '2026-12-15T10:00:00Z' } },
  ]

  assert.deepEqual(upcomingBookings(bookings, now).map(({ id }) => id), [4, 1])
})

test('booking conflict clears the selected slot and refreshes availability', () => {
  const source = fs.readFileSync(path.resolve('src/pages/BookingPage.jsx'), 'utf8')
  assert.match(source, /setSlot\(null\)/)
  assert.match(source, /await refreshSlots\(\)\.catch\(\(\) => \{\}\)/)
})

test('booking refresh clears stale errors before and after a successful retry', () => {
  const source = fs.readFileSync(path.resolve('src/hooks/useBookings.js'), 'utf8')
  assert.match(source, /setLoading\(true\)\s*setError\(null\)/)
  assert.match(source, /setBookings\(.*\)\s*setError\(null\)/s)
})
