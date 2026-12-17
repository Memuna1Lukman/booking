import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {
  PROTECTED_ROUTES,
  PUBLIC_NAV_ITEMS,
  PUBLIC_SERVICE_CTA,
  canAccessRoute,
  getPostAuthPath,
  isProtectedRoute,
  loginPathFor,
} from '../src/app/access.js'
import { protectedRouteRedirect } from '../src/app/routeBehavior.js'

test('signed-out users cannot access customer routes', () => {
  assert.deepEqual(PROTECTED_ROUTES, ['/dashboard', '/book', '/bookings', '/admin'])
  assert.equal(isProtectedRoute('/book'), true)
  assert.equal(isProtectedRoute('/bookings'), true)
  assert.equal(isProtectedRoute('/admin'), true)
  assert.equal(canAccessRoute('/book', null), false)
  assert.equal(canAccessRoute('/bookings', undefined), false)
  assert.equal(canAccessRoute('/admin', { id: 1, is_admin: false }), false)
  assert.equal(canAccessRoute('/admin', { id: 1, is_admin: true }), true)
  assert.equal(canAccessRoute('/book', { id: 1 }), true)
})

test('protected route redirects preserve the requested page', () => {
  assert.equal(loginPathFor('/book'), '/login?returnTo=%2Fbook')
  assert.equal(getPostAuthPath('?returnTo=%2Fbook'), '/book')
  assert.equal(getPostAuthPath('?returnTo=%2Fbookings'), '/bookings')
  assert.equal(getPostAuthPath(''), '/dashboard')
})

test('the protected route behavior redirects signed-out users and allows signed-in users', () => {
  assert.equal(protectedRouteRedirect('/book', null, false), '/login?returnTo=%2Fbook')
  assert.equal(protectedRouteRedirect('/bookings', null, false), '/login?returnTo=%2Fbookings')
  assert.equal(protectedRouteRedirect('/admin', null, false), '/login?returnTo=%2Fadmin')
  assert.equal(protectedRouteRedirect('/admin', { id: 1, is_admin: false }, false), '/dashboard')
  assert.equal(protectedRouteRedirect('/admin', { id: 1, is_admin: true }, false), null)
  assert.equal(protectedRouteRedirect('/book', { id: 1 }, false), null)
  assert.equal(protectedRouteRedirect('/bookings', { id: 1 }, false), null)
  assert.equal(protectedRouteRedirect('/book', null, true), null)
})

test('public navigation exposes no direct booking action', () => {
  assert.deepEqual(PUBLIC_NAV_ITEMS.map(({ label }) => label), ['Home', 'Services', 'How it works'])
  assert.equal(PUBLIC_NAV_ITEMS.some(({ path }) => ['/book', '/bookings'].includes(path)), false)
  assert.equal(PUBLIC_SERVICE_CTA, 'Create account to book')
})

test('the rendered public navigation and homepage contain no direct guest booking control', () => {
  const appSource = fs.readFileSync(path.resolve('src/App.jsx'), 'utf8')
  const homeSource = fs.readFileSync(path.resolve('src/pages/HomePage.jsx'), 'utf8')
  const adminSource = fs.readFileSync(path.resolve('src/pages/AdminServicesPage.jsx'), 'utf8')

  assert.match(appSource, /navItems = user\s*\?/)
  assert.match(appSource, /protectedRouteRedirect\(route, user, loading\)/)
  assert.match(appSource, /if \(redirectPath\) go\(redirectPath\)/)
  assert.doesNotMatch(homeSource, /go\(['"]\/book(?:['"]|[?])/)
  assert.doesNotMatch(homeSource, /Book Now|Book an appointment|Book an Appointment/)
  assert.match(homeSource, /id="how-it-works"/)
  assert.match(adminSource, /updateService/)
  assert.match(adminSource, /deleteService/)
  assert.match(adminSource, /updateSlot/)
  assert.match(adminSource, /deleteSlot/)
})
