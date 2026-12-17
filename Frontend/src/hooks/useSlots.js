import { useCallback, useEffect, useState } from 'react'
import { getSlots } from '../api/slots'
export function useSlots(serviceId, date) {
  const [slots, setSlots] = useState([]); const [loading, setLoading] = useState(false); const [error, setError] = useState(null)
  const refresh = useCallback(() => {
    if (!serviceId || !date) {
      setSlots([])
      setError(null)
      return Promise.resolve([])
    }
    setLoading(true)
    setError(null)
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
    return getSlots({ serviceId, date, timezone })
      .then((data) => {
        const nextSlots = Array.isArray(data) ? data : data.items || []
        setSlots(nextSlots)
        setError(null)
        return nextSlots
      })
      .catch((err) => { setError(err); throw err })
      .finally(() => setLoading(false))
  }, [serviceId, date])

  useEffect(() => { queueMicrotask(() => { refresh().catch(() => {}) }) }, [refresh])
  return { slots, loading, error, refresh }
}
