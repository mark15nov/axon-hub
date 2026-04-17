import { useState } from 'react'
import { X } from '../ui/Icons.jsx'
import { useStore } from '../../lib/store.js'

export default function AddClientModal({ open, onClose }) {
  const addClient = useStore(s => s.addClient)
  const [form, setForm] = useState({
    name: '', industry: '', contact: '', role: '', employees: '', revenue: '', value: '', notes: ''
  })

  if (!open) return null

  const submit = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    addClient({
      ...form,
      employees: parseInt(form.employees) || 0,
      value: parseInt(form.value) || 0
    })
    onClose()
    setForm({ name: '', industry: '', contact: '', role: '', employees: '', revenue: '', value: '', notes: '' })
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Nuevo cliente en pipeline</h3>
          <button className="btn btn-ghost" onClick={onClose} style={{ padding: 6 }}><X size={16} /></button>
        </div>
        <form onSubmit={submit}>
          <div className="modal-body">
            <div className="diag-grid">
              <div>
                <label className="label">Nombre de la empresa *</label>
                <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div>
                <label className="label">Industria</label>
                <input className="input" value={form.industry} onChange={e => setForm({ ...form, industry: e.target.value })} placeholder="Ej. Manufactura" />
              </div>
              <div>
                <label className="label">Contacto decisor</label>
                <input className="input" value={form.contact} onChange={e => setForm({ ...form, contact: e.target.value })} placeholder="Nombre completo" />
              </div>
              <div>
                <label className="label">Rol</label>
                <input className="input" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} placeholder="CEO / Dueño" />
              </div>
              <div>
                <label className="label">Empleados</label>
                <input className="input" type="number" value={form.employees} onChange={e => setForm({ ...form, employees: e.target.value })} />
              </div>
              <div>
                <label className="label">Facturación anual</label>
                <input className="input" value={form.revenue} onChange={e => setForm({ ...form, revenue: e.target.value })} placeholder="$80M MXN" />
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <label className="label">Valor estimado del deal (MXN)</label>
                <input className="input" type="number" value={form.value} onChange={e => setForm({ ...form, value: e.target.value })} placeholder="500000" />
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <label className="label">Notas</label>
                <textarea className="textarea" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-primary">Agregar al pipeline</button>
          </div>
        </form>
      </div>
    </div>
  )
}
