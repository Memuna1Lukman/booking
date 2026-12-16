import api from './axios'
export const getSlots = ({ serviceId, date, timezone } = {}) => {
  const query = new URLSearchParams()
  if (serviceId) query.set('service_id', serviceId)
  if (date) query.set('date_filter', date)
  if (timezone) query.set('timezone', timezone)
  return api.get(`/slots${query.size ? `?${query}` : ''}`)
}
export const getSlot = (id) => api.get(`/slots/${id}`)
export const createSlot = (slot) => api.post('/slots', slot)
export const updateSlot = (id, slot) => api.patch(`/slots/${id}`, slot)
export const deleteSlot = (id) => api.delete(`/slots/${id}`)
