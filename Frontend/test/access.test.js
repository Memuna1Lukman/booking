import test from 'node:test'
import assert from 'node:assert/strict'
import {
  PROTECTED_ROUTES,
  PUBLIC_NAV_ITEMS,
  PUBLIC_SERVICE_CTA,
  canAccessRoute,
  getPostAuthPath,
  isProtectedRoute,
  loginPathFor,
} from '../src/app/access.js'

test('signed-out users cannot access customer routes', () => {
  assert.deepEqual(PROTECTED_ROUTES, ['/dashboard', '/book', '/bookings'])
  assert.equal(isProtectedRoute('/book'), true)
  assert.equal(isProtectedRoute('/bookings'), true)
  assert.equal(canAccessRoute('/book', null), false)
  assert.equal(canAccessRoute('/bookings', undefined), false)
  assert.equal(canAccessRoute('/book', { id: 1 }), true)
})

test('protected route redirects preserve the requested page', () => {
  assert.equal(loginPathFor('/book'), '/login?returnTo=%2Fbook')
  assert.equal(getPostAuthPath('?returnTo=%2Fbook'), '/book')
  assert.equal(getPostAuthPath('?returnTo=%2Fbookings'), '/bookings')
  assert.equal(getPostAuthPath(''), '/dashboard')
})

test('public navigation exposes no direct booking action', () => {
  assert.deepEqual(PUBLIC_NAV_ITEMS.map(({ label }) => label), ['Home', 'Services', 'How it works'])
  assert.equal(PUBLIC_NAV_ITEMS.some(({ path }) => ['/book', '/bookings'].includes(path)), false)
  assert.equal(PUBLIC_SERVICE_CTA, 'Create account to book')
})
