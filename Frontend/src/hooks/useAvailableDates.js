import { useEffect, useState } from 'react'
import { getSlots } from '../api/slots'

function dateKey(value, timeZone) {
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return ''
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(parsed)
}

export function useAvailableDates(serviceId) {
  const [availableDates, setAvailableDates] = useState([])

  useEffect(() => {
    let active = true
    if (!serviceId) {
      queueMicrotask(() => { if (active) setAvailableDates([]) })
      return () => { active = false }
    }

    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
    getSlots({ serviceId, timezone: timeZone })
      .then((slots) => {
        if (active) setAvailableDates([...new Set((Array.isArray(slots) ? slots : []).map((slot) => dateKey(slot.start_time, timeZone)).filter(Boolean))])
      })
      .catch(() => { if (active) setAvailableDates([]) })

    return () => { active = false }
  }, [serviceId])

  return availableDates
}
