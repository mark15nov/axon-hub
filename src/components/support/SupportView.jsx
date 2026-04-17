import { useState } from 'react'
import { useStore } from '../../lib/store.js'
import { Plus, AlertTriangle, Check, Clock, MessageSquare } from '../ui/Icons.jsx'

const PRIORITY_CFG = {
  low:    { label: 'Bajo', color: '#38BDF8' },
  medium: { label: 'Medio', color: '#F59E0B' },
  high:   { label: 'Alto', color: '#F97316' },
  urgent: { label: 'Urgente', color: '#EF4444' }
}

const STATUS_CFG = {
  open:        { label: 'Abierto', color: '#38BDF8' },
  in_progress: { label: 'En progreso', color: '#F59E0B' },
  waiting:     { label: 'Esperando', color: '#A855F7' },
  closed:      { label: 'Cerrado', color: '#22C55E' }
}

function StatCard({ label, value, color }) {
  return (
    <div style={{ flex: 1, background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 14, padding: '16px 20px' }}>
      <div style={{ fontSize: 10, color: 'var(--fg-4)', textTransform: 'uppercase', letterSpacing: '.06em', fontWeight: 600 }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 800, color: color || 'var(--axon)', marginTop: 4 }}>{value}</div>
    </div>
  )
}

export default function SupportView() {
  const { tickets, clients, team, addTicket, updateTicket } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ clientId: '', title: '', description: '', priority: 'medium', assignedTo: '' })
  const [filter, setFilter] = useState('all')

  // Stats
  const open = tickets.filter(t => t.status !== 'closed').length
  const urgent = tickets.filter(t => t.priority === 'urgent' && t.status !== 'closed').length
  const inProgress = tickets.filter(t => t.status === 'in_progress').length
  const closed = tickets.filter(t => t.status === 'closed').length

  // Only maintenance clients (stage 13)
  const maintenanceClients = clients.filter(c => c.stage >= 11)

  const filteredTickets = filter === 'all' ? tickets : tickets.filter(t => t.status === filter)

  function handleAdd() {
    if (!form.clientId || !form.title) return
    addTicket({ ...form, status: 'open' })
    setForm({ clientId: '', title: '', description: '', priority: 'medium', assignedTo: '' })
    setShowForm(false)
  }

  function cycleStatus(ticket) {
    const order = ['open', 'in_progress', 'waiting', 'closed']
    const idx = order.indexOf(ticket.status)
    const next = order[(idx + 1) % order.length]
    updateTicket(ticket.id, { status: next, ...(next === 'closed' ? { resolvedAt: new Date().toISOString().slice(0, 10) } : {}) })
  }

  return (
    <div style={{ padding: '24px 28px', overflowY: 'auto', height: '100%' }}>
      {/* Stats */}
      <div style={{ display: 'flex', gap: 14, marginBottom: 24 }}>
        <StatCard label="Abiertos" value={open} color="#38BDF8" />
        <StatCard label="Urgentes" value={urgent} color="#EF4444" />
        <StatCard label="En progreso" value={inProgress} color="#F59E0B" />
        <StatCard label="Cerrados" value={closed} color="#22C55E" />
      </div>

      {/* Action bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 6 }}>
          {[
            { key: 'all', label: 'Todos' },
            ...Object.entries(STATUS_CFG).map(([k, v]) => ({ key: k, label: v.label, color: v.color }))
          ].map(f => (
            <button
              key={f.key}
              className="chip"
              style={{
                cursor: 'pointer', fontSize: 10,
                background: filter === f.key ? (f.color || 'var(--axon)') + '18' : 'var(--bg-2)',
                color: filter === f.key ? (f.color || 'var(--axon)') : 'var(--fg-4)',
                border: filter === f.key ? `1px solid ${f.color || 'var(--axon)'}40` : '1px solid transparent'
              }}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <button className="btn btn-primary" style={{ fontSize: 12 }} onClick={() => setShowForm(!showForm)}>
          <Plus size={12} /> Nuevo ticket
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div style={{ background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 14, padding: 18, marginBottom: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 10 }}>
            <select className="select" value={form.clientId} onChange={e => setForm({ ...form, clientId: e.target.value })}>
              <option value="">— Cliente —</option>
              {(maintenanceClients.length > 0 ? maintenanceClients : clients).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select className="select" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
              {Object.entries(PRIORITY_CFG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
            <select className="select" value={form.assignedTo} onChange={e => setForm({ ...form, assignedTo: e.target.value })}>
              <option value="">— Asignar a —</option>
              {team.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
          <input className="input" placeholder="Título del ticket" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} style={{ marginBottom: 8 }} />
          <textarea className="textarea" placeholder="Descripción del problema…" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ marginBottom: 10 }} />
          <button className="btn btn-primary" style={{ fontSize: 12 }} onClick={handleAdd}>Crear ticket</button>
        </div>
      )}

      {/* Ticket list */}
      {tickets.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--fg-4)' }}>
          <MessageSquare size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
          <p style={{ fontSize: 14, margin: 0 }}>Sin tickets de soporte. Los clientes en mantenimiento te lo agradecen.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {[...filteredTickets].reverse().map(ticket => {
            const client = clients.find(c => c.id === ticket.clientId)
            const prCfg = PRIORITY_CFG[ticket.priority] || PRIORITY_CFG.medium
            const stCfg = STATUS_CFG[ticket.status] || STATUS_CFG.open
            const assignee = team.find(m => m.id === ticket.assignedTo)

            return (
              <div key={ticket.id} style={{
                background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 12,
                padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14,
                borderLeft: `3px solid ${prCfg.color}`
              }}>
                {/* Priority indicator */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, minWidth: 40 }}>
                  <AlertTriangle size={14} style={{ color: prCfg.color }} />
                  <span style={{ fontSize: 9, color: prCfg.color, fontWeight: 600 }}>{prCfg.label}</span>
                </div>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>{ticket.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--fg-4)', marginTop: 2 }}>
                    {client?.name || '—'} · {ticket.createdAt}
                    {assignee && <span> · <span style={{ color: assignee.color }}>{assignee.name}</span></span>}
                  </div>
                  {ticket.description && <div style={{ fontSize: 11, color: 'var(--fg-3)', marginTop: 4, lineHeight: 1.4 }}>{ticket.description}</div>}
                </div>

                {/* Status button */}
                <button
                  style={{
                    fontSize: 10, fontWeight: 600, padding: '4px 12px', borderRadius: 6, cursor: 'pointer',
                    background: stCfg.color + '18', color: stCfg.color, border: `1px solid ${stCfg.color}30`
                  }}
                  onClick={() => cycleStatus(ticket)}
                  title="Click para avanzar status"
                >
                  {ticket.status === 'closed' ? <Check size={10} /> : <Clock size={10} />}
                  {' '}{stCfg.label}
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
