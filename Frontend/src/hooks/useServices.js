import { useCallback, useEffect, useState } from 'react'
import { getServices } from '../api/services'
export function useServices() {
  const [services, setServices] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(null)
  const refresh = useCallback(() => {
    setLoading(true)
    setError(null)
    return getServices()
      .then((data) => {
        const nextServices = Array.isArray(data) ? data : data.items || []
        setServices(nextServices)
        setError(null)
        return nextServices
      })
      .catch((err) => { setError(err); throw err })
      .finally(() => setLoading(false))
  }, [])
  useEffect(() => { queueMicrotask(() => { refresh() }) }, [refresh])
  return { services, loading, error, refresh }
}
