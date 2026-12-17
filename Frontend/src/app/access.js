export const PROTECTED_ROUTES = ['/dashboard', '/book', '/bookings', '/admin']

export function isProtectedRoute(route) {
  return PROTECTED_ROUTES.includes(route)
}

export function canAccessRoute(route, user) {
  if (!isProtectedRoute(route)) return true
  if (!user) return false
  return route !== '/admin' || Boolean(user.is_admin)
}

export function loginPathFor(route) {
  return `/login?returnTo=${encodeURIComponent(route)}`
}

export function getPostAuthPath(search = '') {
  const returnTo = new URLSearchParams(search).get('returnTo')
  if (returnTo && returnTo.startsWith('/') && !returnTo.startsWith('//')) {
    return returnTo
  }
  return '/dashboard'
}

export const PUBLIC_NAV_ITEMS = [
  { label: 'Home', path: '/' },
  { label: 'Services', path: '/#services' },
  { label: 'How it works', path: '/#how-it-works' },
]

export const PUBLIC_SERVICE_CTA = 'Create account to book'
