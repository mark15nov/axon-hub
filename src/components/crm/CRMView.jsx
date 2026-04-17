import { useState } from 'react'
import { useStore } from '../../lib/store.js'
import { Users, Phone, MessageSquare, Mail, Calendar, Plus, Building2, UserPlus, Clock, Eye } from '../ui/Icons.jsx'

const INTERACTION_TYPES = [
  { value: 'call', label: 'Llamada', icon: Phone, color: '#38BDF8' },
  { value: 'meeting', label: 'Reunión', icon: Calendar, color: '#A855F7' },
  { value: 'email', label: 'Email', icon: Mail, color: '#22C55E' },
  { value: 'note', label: 'Nota', icon: MessageSquare, color: '#F59E0B' }
]

function StatCard({ label, value, sub, color }) {
  return (
    <div style={{ background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 14, padding: '18px 20px', flex: 1, minWidth: 160 }}>
      <div style={{ fontSize: 10, color: 'var(--fg-4)', textTransform: 'uppercase', letterSpacing: '.06em', fontWeight: 600 }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 800, color: color || 'var(--axon)', letterSpacing: '-0.03em', marginTop: 4 }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--fg-4)', marginTop: 2 }}>{sub}</div>}
    </div>
  )
}

export default function CRMView() {
  const { clients, interactions, addInteraction, selectClient, setView } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ clientId: '', type: 'call', note: '', date: new Date().toISOString().slice(0, 10) })

  // Stats
  const totalClients = clients.length
  const activeClients = clients.filter(c => c.stage >= 6 && c.stage <= 12).length
  const prospects = clients.filter(c => c.stage <= 5).length
  const thisMonthInteractions = interactions.filter(i => i.date?.startsWith(new Date().toISOString().slice(0, 7))).length

  // Last interactions per client
  const clientInteractions = {}
  interactions.forEach(i => {
    if (!clientInteractions[i.clientId] || i.date > clientInteractions[i.clientId].date) {
      clientInteractions[i.clientId] = i
    }
  })

  // Sort clients by last interaction (most recent first), then by those without
  const sortedClients = [...clients].sort((a, b) => {
    const aDate = clientInteractions[a.id]?.date || '0'
    const bDate = clientInteractions[b.id]?.date || '0'
    return bDate.localeCompare(aDate)
  })

  function handleSubmit() {
    if (!form.clientId || !form.note) return
    addInteraction(form)
    setForm({ clientId: '', type: 'call', note: '', date: new Date().toISOString().slice(0, 10) })
    setShowForm(false)
  }

  function daysSince(dateStr) {
    if (!dateStr) return null
    const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000)
    if (diff === 0) return 'Hoy'
    if (diff === 1) return 'Ayer'
    return `Hace ${diff}d`
  }

  return (
    <div style={{ padding: '24px 28px', overflowY: 'auto', height: '100%' }}>
      {/* Stats row */}
      <div style={{ display: 'flex', gap: 14, marginBottom: 24 }}>
        <StatCard label="Total clientes" value={totalClients} sub="En el pipeline" />
        <StatCard label="Prospectos" value={prospects} sub="Etapas 1-5" color="#38BDF8" />
        <StatCard label="Activos" value={activeClients} sub="En ejecución" color="#22C55E" />
        <StatCard label="Interacciones" value={thisMonthInteractions} sub="Este mes" color="#A855F7" />
      </div>

      {/* Action bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Clientes</h2>
        <button className="btn btn-primary" style={{ fontSize: 12 }} onClick={() => setShowForm(!showForm)}>
          <Plus size={12} /> Registrar interacción
        </button>
      </div>

      {/* Quick form */}
      {showForm && (
        <div style={{ background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 14, padding: 18, marginBottom: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 10 }}>
            <select className="select" value={form.clientId} onChange={e => setForm({ ...form, clientId: e.target.value })}>
              <option value="">— Cliente —</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select className="select" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
              {INTERACTION_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            <input type="date" className="input" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <input className="input" style={{ flex: 1 }} placeholder="Nota de la interacción…" value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} onKeyDown={e => e.key === 'Enter' && handleSubmit()} />
            <button className="btn btn-primary" style={{ fontSize: 12 }} onClick={handleSubmit}>Guardar</button>
          </div>
        </div>
      )}

      {/* Client list */}
      {clients.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--fg-4)' }}>
          <UserPlus size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
          <p style={{ fontSize: 14, margin: 0 }}>Agrega clientes desde el Pipeline para verlos aquí.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {sortedClients.map(client => {
            const lastInt = clientInteractions[client.id]
            const lastIntType = lastInt ? INTERACTION_TYPES.find(t => t.value === lastInt.type) : null
            const clientInts = interactions.filter(i => i.clientId === client.id)

            return (
              <div key={client.id} style={{
                background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 12,
                padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14,
                transition: 'border-color .12s', cursor: 'pointer'
              }}
                onClick={() => { selectClient(client.id); setView('pipeline') }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--axon-dim)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--line)'}
              >
                {/* Avatar */}
                <div className="client-avatar" style={{ width: 36, height: 36, fontSize: 12, borderRadius: 10, flexShrink: 0 }}>
                  {client.name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()}
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>{client.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--fg-4)', display: 'flex', gap: 8, marginTop: 2 }}>
                    <span>{client.industry}</span>
                    <span>·</span>
                    <span>{client.contact}</span>
                  </div>
                </div>

                {/* Stage */}
                <span className="chip chip-yellow" style={{ fontSize: 10, padding: '2px 8px' }}>Etapa {client.stage}</span>

                {/* Interactions count */}
                <div style={{ textAlign: 'center', minWidth: 50 }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--axon)' }}>{clientInts.length}</div>
                  <div style={{ fontSize: 9, color: 'var(--fg-4)' }}>contactos</div>
                </div>

                {/* Last interaction */}
                <div style={{ minWidth: 100, textAlign: 'right' }}>
                  {lastInt ? (
                    <>
                      <div style={{ fontSize: 11, color: lastIntType?.color || 'var(--fg-3)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'flex-end' }}>
                        {lastIntType && <lastIntType.icon size={10} />}
                        {lastIntType?.label}
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--fg-4)', marginTop: 2 }}>{daysSince(lastInt.date)}</div>
                    </>
                  ) : (
                    <div style={{ fontSize: 10, color: 'var(--fg-4)' }}>Sin contacto</div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Recent activity */}
      {interactions.length > 0 && (
        <div style={{ marginTop: 28 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Actividad reciente</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {[...interactions].reverse().slice(0, 10).map(int => {
              const client = clients.find(c => c.id === int.clientId)
              const typeCfg = INTERACTION_TYPES.find(t => t.value === int.type)
              const Icon = typeCfg?.icon || MessageSquare
              return (
                <div key={int.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 12px', borderRadius: 8, background: 'var(--bg-1)' }}>
                  <div style={{ width: 26, height: 26, borderRadius: 7, background: (typeCfg?.color || '#888') + '18', color: typeCfg?.color, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <Icon size={12} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ fontSize: 12, fontWeight: 600 }}>{client?.name || '—'}</span>
                    <span style={{ fontSize: 12, color: 'var(--fg-3)', marginLeft: 8 }}>{int.note}</span>
                  </div>
                  <span style={{ fontSize: 10, color: 'var(--fg-4)', flexShrink: 0 }}>{int.date}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
