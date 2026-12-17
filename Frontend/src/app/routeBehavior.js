import { loginPathFor } from './access.js'

export function protectedRouteRedirect(route, user, loading) {
  if (loading) return null
  if (!user) return loginPathFor(route)
  if (route === '/admin' && !user.is_admin) return '/dashboard'
  return null
}
