import { useCallback, useEffect, useState } from 'react'
import { createService, deleteService, updateService } from '../api/services'
import { createSlot, deleteSlot, getSlots, updateSlot } from '../api/slots'
import { useServices } from '../hooks/useServices'
import { useAuth } from '../hooks/useAuth'
import { Button } from '../components/ui/Button'
import { PlusCircle, Calendar, CheckCircle2, AlertCircle, ShieldAlert, Pencil, Trash2, X } from 'lucide-react'

function localSlotFields(slot) {
  const start = new Date(slot.start_time)
  if (Number.isNaN(start.getTime())) return { service_id: String(slot.service_id), date: '', start_time: '' }
  const pad = (value) => String(value).padStart(2, '0')
  return {
    service_id: String(slot.service_id),
    date: `${start.getFullYear()}-${pad(start.getMonth() + 1)}-${pad(start.getDate())}`,
    start_time: `${pad(start.getHours())}:${pad(start.getMinutes())}`,
  }
}

function slotPayload(values, services) {
  const selectedService = services.find((item) => String(item.id) === String(values.service_id))
  const start = new Date(`${values.date}T${values.start_time}:00`)
  if (!values.service_id || Number.isNaN(start.getTime())) throw new Error('Choose a valid service, date, and start time.')
  const duration = Number(selectedService?.duration_minutes || 60)
  return {
    service_id: Number(values.service_id),
    start_time: start.toISOString(),
    end_time: new Date(start.getTime() + duration * 60 * 1000).toISOString(),
  }
}

export function AdminServicesPage() {
  const { user } = useAuth()
  const { services, loading: servicesLoading, refresh } = useServices()
  const [adminSlots, setAdminSlots] = useState([])
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [isSuccess, setIsSuccess] = useState(true)
  const [service, setService] = useState({ name: '', duration_minutes: 60, price: '' })
  const [slot, setSlot] = useState({ service_id: '', date: '', start_time: '' })
  const [editingServiceId, setEditingServiceId] = useState(null)
  const [editingService, setEditingService] = useState(null)
  const [editingSlotId, setEditingSlotId] = useState(null)
  const [editingSlot, setEditingSlot] = useState(null)
  const [submittingService, setSubmittingService] = useState(false)
  const [submittingSlot, setSubmittingSlot] = useState(false)
  const [savingId, setSavingId] = useState(null)

  const loadSlots = useCallback(async (currentServices = services) => {
    if (!currentServices.length) {
      setAdminSlots([])
      return
    }
    setSlotsLoading(true)
    try {
      const results = await Promise.all(currentServices.map((item) => getSlots({ serviceId: item.id })))
      setAdminSlots(results.flat().filter((item) => item?.id))
    } catch (err) {
      setIsSuccess(false)
      setMessage(err.message || 'Failed to load availability slots.')
    } finally {
      setSlotsLoading(false)
    }
  }, [services])

  useEffect(() => {
    if (user?.is_admin) queueMicrotask(() => { loadSlots().catch(() => {}) })
  }, [loadSlots, user?.is_admin])

  if (!user?.is_admin) {
    return (
      <section className="page-standard-container">
        <div className="alert-banner alert-warning" style={{ marginTop: '40px' }}>
          <ShieldAlert size={24} />
          <div className="alert-content"><strong>Access Restricted</strong><p>This management dashboard is available to administrators only.</p></div>
        </div>
      </section>
    )
  }

  const showError = (err, fallback) => {
    setIsSuccess(false)
    setMessage(err.message || fallback)
  }

  const addService = async (event) => {
    event.preventDefault(); setSubmittingService(true); setMessage('')
    try {
      await createService({ ...service, price: Number(service.price || 0) })
      setService({ name: '', duration_minutes: 60, price: '' }); await refresh()
      setIsSuccess(true); setMessage('Service published successfully!')
    } catch (err) { showError(err, 'Failed to create service.') } finally { setSubmittingService(false) }
  }

  const addSlot = async (event) => {
    event.preventDefault(); setSubmittingSlot(true); setMessage('')
    try {
      await createSlot(slotPayload(slot, services))
      setSlot({ service_id: '', date: '', start_time: '' }); await loadSlots()
      setIsSuccess(true); setMessage('Availability slot opened successfully!')
    } catch (err) { showError(err, 'Failed to open slot.') } finally { setSubmittingSlot(false) }
  }

  const saveService = async (event) => {
    event.preventDefault(); setSavingId(`service-${editingServiceId}`); setMessage('')
    try {
      await updateService(editingServiceId, { ...editingService, duration_minutes: Number(editingService.duration_minutes), price: Number(editingService.price || 0) })
      setEditingServiceId(null); setEditingService(null); await refresh()
      setIsSuccess(true); setMessage('Service updated successfully!')
    } catch (err) { showError(err, 'Failed to update service.') } finally { setSavingId(null) }
  }

  const removeService = async (item) => {
    if (!window.confirm(`Delete “${item.name}”? This is only allowed when it has no availability or booking history.`)) return
    setSavingId(`delete-service-${item.id}`); setMessage('')
    try { await deleteService(item.id); await refresh(); setIsSuccess(true); setMessage('Service deleted successfully.') }
    catch (err) { showError(err, 'Failed to delete service.') } finally { setSavingId(null) }
  }

  const saveSlot = async (event) => {
    event.preventDefault(); setSavingId(`slot-${editingSlotId}`); setMessage('')
    try {
      await updateSlot(editingSlotId, slotPayload(editingSlot, services))
      setEditingSlotId(null); setEditingSlot(null); await loadSlots()
      setIsSuccess(true); setMessage('Availability slot updated successfully!')
    } catch (err) { showError(err, 'Failed to update availability slot.') } finally { setSavingId(null) }
  }

  const removeSlot = async (item) => {
    if (!window.confirm('Delete this availability slot? Slots with booking history cannot be deleted.')) return
    setSavingId(`delete-slot-${item.id}`); setMessage('')
    try { await deleteSlot(item.id); await loadSlots(); setIsSuccess(true); setMessage('Availability slot deleted successfully.') }
    catch (err) { showError(err, 'Failed to delete availability slot.') } finally { setSavingId(null) }
  }

  return (
    <section className="page-standard-container">
      <div className="page-hero-header"><div><span className="eyebrow-badge">Admin Dashboard</span><h1 className="page-main-heading">Manage Availability &amp; Services</h1><p className="page-subheading">Configure consultation offerings, set durations and prices, and open real-time calendar slots.</p></div></div>
      {message && <div className={`alert-banner ${isSuccess ? 'alert-success' : 'alert-warning'}`} style={{ marginBottom: '24px' }}>{isSuccess ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}<div className="alert-content"><strong>{isSuccess ? 'Success' : 'Error'}</strong><p>{message}</p></div></div>}

      <div className="admin-grid-layout">
        <form className="admin-dashboard-card" onSubmit={addService}>
          <div className="admin-card-header"><PlusCircle size={20} className="text-primary" /><div><h3>Add New Service Offering</h3><p>Define a new appointment type for clients to book</p></div></div>
          <div className="form-group"><label className="input-label" htmlFor="svc-name">Service Title</label><input id="svc-name" className="text-input" value={service.name} onChange={(e) => setService({ ...service, name: e.target.value })} required /></div>
          <div className="form-row-2"><div className="form-group"><label className="input-label" htmlFor="svc-duration">Duration (Minutes)</label><input id="svc-duration" type="number" min="5" step="5" className="text-input" value={service.duration_minutes} onChange={(e) => setService({ ...service, duration_minutes: Number(e.target.value) })} required /></div><div className="form-group"><label className="input-label" htmlFor="svc-price">Price ($ USD)</label><input id="svc-price" type="number" min="0" step="0.01" className="text-input" value={service.price} onChange={(e) => setService({ ...service, price: e.target.value })} /></div></div>
          <Button type="submit" variant="primary" disabled={submittingService}>{submittingService ? 'Publishing…' : 'Publish Service'}</Button>
        </form>

        <form className="admin-dashboard-card" onSubmit={addSlot}>
          <div className="admin-card-header"><Calendar size={20} className="text-primary" /><div><h3>Open Calendar Time Slot</h3><p>Add available booking times for authenticated customers</p></div></div>
          <div className="form-group"><label className="input-label" htmlFor="slot-service">Select Service</label><select id="slot-service" className="text-input" value={slot.service_id} onChange={(e) => setSlot({ ...slot, service_id: e.target.value })} required><option value="">Choose a service…</option>{services.map((item) => <option key={item.id} value={item.id}>{item.name} ({item.duration_minutes || 60} min)</option>)}</select></div>
          <div className="form-row-2"><div className="form-group"><label className="input-label" htmlFor="slot-date">Date</label><input id="slot-date" type="date" min={new Date().toISOString().slice(0, 10)} className="text-input" value={slot.date} onChange={(e) => setSlot({ ...slot, date: e.target.value })} required /></div><div className="form-group"><label className="input-label" htmlFor="slot-time">Start Time</label><input id="slot-time" type="time" className="text-input" value={slot.start_time} onChange={(e) => setSlot({ ...slot, start_time: e.target.value })} required /></div></div>
          <Button type="submit" variant="primary" disabled={submittingSlot || !services.length}>{submittingSlot ? 'Opening Slot…' : 'Open Time Slot'}</Button>
        </form>
      </div>

      <div style={{ display: 'grid', gap: '20px', marginTop: '28px' }}>
        <section className="admin-dashboard-card"><div className="admin-card-header"><Pencil size={20} className="text-primary" /><div><h3>Published Services</h3><p>Edit or remove services that do not have confirmed booking dependencies.</p></div></div>{servicesLoading ? <p>Loading services…</p> : !services.length ? <p>No services have been published.</p> : services.map((item) => editingServiceId === item.id ? <form key={item.id} onSubmit={saveService} style={{ display: 'grid', gap: '10px' }}><input className="text-input" aria-label="Service name" value={editingService.name} onChange={(e) => setEditingService({ ...editingService, name: e.target.value })} required /><div className="form-row-2"><input className="text-input" aria-label="Service duration" type="number" min="5" value={editingService.duration_minutes} onChange={(e) => setEditingService({ ...editingService, duration_minutes: e.target.value })} required /><input className="text-input" aria-label="Service price" type="number" min="0" step="0.01" value={editingService.price} onChange={(e) => setEditingService({ ...editingService, price: e.target.value })} required /></div><div><Button type="submit" variant="primary" size="sm" disabled={savingId === `service-${item.id}`}>Save</Button> <Button type="button" variant="ghost" size="sm" onClick={() => { setEditingServiceId(null); setEditingService(null) }}><X size={14} /> Cancel</Button></div></form> : <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'center', borderBottom: '1px solid var(--slate-100)', padding: '10px 0' }}><div><strong>{item.name}</strong><div className="dashboard-muted-copy">{item.duration_minutes} minutes · ${item.price}</div></div><div><Button type="button" variant="ghost" size="sm" onClick={() => { setEditingServiceId(item.id); setEditingService({ name: item.name, duration_minutes: item.duration_minutes, price: item.price }) }}><Pencil size={14} /> Edit</Button><Button type="button" variant="ghost" size="sm" className="btn-danger" disabled={savingId === `delete-service-${item.id}`} onClick={() => removeService(item)}><Trash2 size={14} /> Delete</Button></div></div>)}</section>

        <section className="admin-dashboard-card"><div className="admin-card-header"><Calendar size={20} className="text-primary" /><div><h3>Open Availability Slots</h3><p>Only future open slots are listed. The API blocks edits or deletion when booking history makes them unsafe.</p></div></div>{slotsLoading ? <p>Loading availability…</p> : !adminSlots.length ? <p>No future open slots are currently available.</p> : adminSlots.map((item) => { const itemForm = editingSlotId === item.id ? editingSlot : null; return itemForm ? <form key={item.id} onSubmit={saveSlot} style={{ display: 'grid', gap: '10px' }}><select className="text-input" aria-label="Slot service" value={itemForm.service_id} onChange={(e) => setEditingSlot({ ...itemForm, service_id: e.target.value })}>{services.map((svc) => <option key={svc.id} value={svc.id}>{svc.name}</option>)}</select><div className="form-row-2"><input className="text-input" aria-label="Slot date" type="date" min={new Date().toISOString().slice(0, 10)} value={itemForm.date} onChange={(e) => setEditingSlot({ ...itemForm, date: e.target.value })} required /><input className="text-input" aria-label="Slot start time" type="time" value={itemForm.start_time} onChange={(e) => setEditingSlot({ ...itemForm, start_time: e.target.value })} required /></div><div><Button type="submit" variant="primary" size="sm" disabled={savingId === `slot-${item.id}`}>Save</Button> <Button type="button" variant="ghost" size="sm" onClick={() => { setEditingSlotId(null); setEditingSlot(null) }}><X size={14} /> Cancel</Button></div></form> : <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'center', borderBottom: '1px solid var(--slate-100)', padding: '10px 0' }}><div><strong>{services.find((svc) => svc.id === item.service_id)?.name || 'Service'}</strong><div className="dashboard-muted-copy">{new Date(item.start_time).toLocaleString()} – {new Date(item.end_time).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</div></div><div><Button type="button" variant="ghost" size="sm" onClick={() => { setEditingSlotId(item.id); setEditingSlot(localSlotFields(item)) }}><Pencil size={14} /> Edit</Button><Button type="button" variant="ghost" size="sm" className="btn-danger" disabled={savingId === `delete-slot-${item.id}`} onClick={() => removeSlot(item)}><Trash2 size={14} /> Delete</Button></div></div> })}</section>
      </div>
    </section>
  )
}
