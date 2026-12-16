import { loginPathFor } from './access.js'

export function protectedRouteRedirect(route, user, loading) {
  return !loading && !user ? loginPathFor(route) : null
}
