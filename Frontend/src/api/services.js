import api from './axios'
export const getServices = () => api.get('/services')
export const getService = (id) => api.get(`/services/${id}`)
export const createService = (service) => api.post('/services', service)
export const updateService = (id, service) => api.patch(`/services/${id}`, service)
export const deleteService = (id) => api.delete(`/services/${id}`)
