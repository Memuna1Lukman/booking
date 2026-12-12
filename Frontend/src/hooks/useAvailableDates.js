import { useEffect, useState } from 'react'
import { getSlots } from '../api/slots'

function dateKey(value) {
  return String(value || '').slice(0, 10)
}

export function useAvailableDates(serviceId) {
  const [availableDates, setAvailableDates] = useState([])

  useEffect(() => {
    let active = true
    if (!serviceId) {
      queueMicrotask(() => { if (active) setAvailableDates([]) })
      return () => { active = false }
    }

    getSlots({ serviceId })
      .then((slots) => {
        if (active) setAvailableDates([...new Set((Array.isArray(slots) ? slots : []).map((slot) => dateKey(slot.start_time)))])
      })
      .catch(() => { if (active) setAvailableDates([]) })

    return () => { active = false }
  }, [serviceId])

  return availableDates
}
