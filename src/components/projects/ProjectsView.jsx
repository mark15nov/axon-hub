import { useState } from 'react'
import { useStore } from '../../lib/store.js'
import { Plus, Check, FolderKanban, Clock, Activity, ChevronDown, ChevronRight } from '../ui/Icons.jsx'

const STATUS_CFG = {
  planning: { label: 'Planeación', color: '#38BDF8' },
  active:   { label: 'En ejecución', color: '#22C55E' },
  paused:   { label: 'Pausado', color: '#F59E0B' },
  done:     { label: 'Completado', color: '#A855F7' }
}

const DEFAULT_MILESTONES = [
  'Kickoff con cliente',
  'Arquitectura definida',
  'Integraciones conectadas',
  'Dashboard principal listo',
  'Agentes IA activados',
  'QA completado',
  'Capacitación al equipo',
  'Go-live'
]

function StatCard({ label, value, sub, color }) {
  return (
    <div style={{ background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 14, padding: '18px 20px', flex: 1, minWidth: 140 }}>
      <div style={{ fontSize: 10, color: 'var(--fg-4)', textTransform: 'uppercase', letterSpacing: '.06em', fontWeight: 600 }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 800, color: color || 'var(--axon)', letterSpacing: '-0.03em', marginTop: 4 }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--fg-4)', marginTop: 2 }}>{sub}</div>}
    </div>
  )
}

export default function ProjectsView() {
  const { projects, clients, addProject, toggleMilestone, updateProject } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ clientId: '', name: '', startDate: new Date().toISOString().slice(0, 10), providerName: '', providerContact: '', providerCost: '' })
  const [expandedProject, setExpandedProject] = useState(null)

  // Stats
  const active = projects.filter(p => p.status === 'active').length
  const planning = projects.filter(p => p.status === 'planning').length
  const done = projects.filter(p => p.status === 'done').length
  const avgProgress = projects.length ? Math.round(projects.reduce((s, p) => s + (p.progress || 0), 0) / projects.length) : 0

  function handleAdd() {
    if (!form.clientId || !form.name) return
    addProject({
      clientId: form.clientId,
      name: form.name,
      status: 'planning',
      startDate: form.startDate,
      endDate: '',
      notes: '',
      provider: { name: form.providerName, contact: form.providerContact, cost: form.providerCost },
      milestones: DEFAULT_MILESTONES.map((label, i) => ({ id: 'ms_' + Date.now() + '_' + i, label, done: false, date: '' }))
    })
    setForm({ clientId: '', name: '', startDate: new Date().toISOString().slice(0, 10), providerName: '', providerContact: '', providerCost: '' })
    setShowForm(false)
  }

  return (
    <div style={{ padding: '24px 28px', overflowY: 'auto', height: '100%' }}>
      {/* Stats */}
      <div style={{ display: 'flex', gap: 14, marginBottom: 24 }}>
        <StatCard label="Activos" value={active} sub="En ejecución" color="#22C55E" />
        <StatCard label="Planeación" value={planning} color="#38BDF8" />
        <StatCard label="Completados" value={done} color="#A855F7" />
        <StatCard label="Progreso prom." value={`${avgProgress}%`} sub="Todos los proyectos" />
      </div>

      {/* Action bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Proyectos</h2>
        <button className="btn btn-primary" style={{ fontSize: 12 }} onClick={() => setShowForm(!showForm)}>
          <Plus size={12} /> Nuevo proyecto
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div style={{ background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 14, padding: 18, marginBottom: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 10 }}>
            <select className="select" value={form.clientId} onChange={e => setForm({ ...form, clientId: e.target.value })}>
              <option value="">— Cliente —</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <input className="input" placeholder="Nombre del proyecto" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <input type="date" className="input" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} />
          </div>
          <div style={{ fontSize: 10, color: 'var(--fg-4)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.05em', margin: '10px 0 6px' }}>Proveedor / Programador</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 10 }}>
            <input className="input" placeholder="Nombre del proveedor" value={form.providerName} onChange={e => setForm({ ...form, providerName: e.target.value })} />
            <input className="input" placeholder="Contacto" value={form.providerContact} onChange={e => setForm({ ...form, providerContact: e.target.value })} />
            <input className="input" placeholder="Costo acordado" value={form.providerCost} onChange={e => setForm({ ...form, providerCost: e.target.value })} />
          </div>
          <button className="btn btn-primary" style={{ fontSize: 12 }} onClick={handleAdd}>Crear proyecto</button>
        </div>
      )}

      {/* Projects list */}
      {projects.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--fg-4)' }}>
          <FolderKanban size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
          <p style={{ fontSize: 14, margin: 0 }}>Crea un proyecto para empezar a trackear el progreso.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {projects.map(project => {
            const client = clients.find(c => c.id === project.clientId)
            const cfg = STATUS_CFG[project.status] || STATUS_CFG.planning
            const isOpen = expandedProject === project.id
            const milestoneDone = project.milestones?.filter(m => m.done).length || 0
            const milestoneTotal = project.milestones?.length || 0

            return (
              <div key={project.id} style={{
                background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 14,
                overflow: 'hidden', transition: 'border-color .12s'
              }}>
                {/* Project header */}
                <div
                  style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer' }}
                  onClick={() => setExpandedProject(isOpen ? null : project.id)}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                      <span style={{ fontSize: 14, fontWeight: 700 }}>{project.name}</span>
                      <span style={{ fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 5, background: cfg.color + '18', color: cfg.color }}>
                        {cfg.label}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--fg-4)' }}>
                      {client?.name || '—'} · Inicio: {project.startDate || '—'}
                      {project.provider?.name && <span> · Proveedor: <strong style={{ color: 'var(--fg-3)' }}>{project.provider.name}</strong></span>}
                      {project.provider?.cost && <span> · {project.provider.cost}</span>}
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div style={{ width: 180, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ flex: 1, height: 6, background: 'var(--bg-3)', borderRadius: 99, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${project.progress || 0}%`, background: cfg.color, borderRadius: 99, transition: 'width .3s' }} />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700, color: cfg.color, fontFamily: "'JetBrains Mono', monospace", minWidth: 32, textAlign: 'right' }}>
                      {project.progress || 0}%
                    </span>
                  </div>

                  <span style={{ color: 'var(--fg-4)' }}>
                    {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  </span>
                </div>

                {/* Expanded: milestones */}
                {isOpen && (
                  <div style={{ padding: '0 20px 20px', borderTop: '1px solid var(--line-soft)' }}>
                    {/* Status switch */}
                    <div style={{ display: 'flex', gap: 6, marginTop: 14, marginBottom: 14 }}>
                      {Object.entries(STATUS_CFG).map(([key, val]) => (
                        <button
                          key={key}
                          className={`chip ${project.status === key ? '' : ''}`}
                          style={{
                            cursor: 'pointer', fontSize: 10,
                            background: project.status === key ? val.color + '18' : 'var(--bg-2)',
                            color: project.status === key ? val.color : 'var(--fg-4)',
                            border: project.status === key ? `1px solid ${val.color}40` : '1px solid transparent'
                          }}
                          onClick={() => updateProject(project.id, { status: key })}
                        >
                          {val.label}
                        </button>
                      ))}
                    </div>

                    <div style={{ fontSize: 11, color: 'var(--fg-4)', marginBottom: 10 }}>
                      Milestones: {milestoneDone}/{milestoneTotal}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {project.milestones?.map((ms, idx) => (
                        <div
                          key={ms.id}
                          style={{
                            display: 'flex', alignItems: 'center', gap: 10,
                            padding: '8px 12px', borderRadius: 8, background: 'var(--bg-2)',
                            cursor: 'pointer', opacity: ms.done ? 0.5 : 1
                          }}
                          onClick={() => toggleMilestone(project.id, ms.id)}
                        >
                          <div style={{
                            width: 18, height: 18, borderRadius: 5, flexShrink: 0,
                            border: ms.done ? 'none' : '2px solid var(--line)',
                            background: ms.done ? cfg.color : 'transparent',
                            display: 'grid', placeItems: 'center'
                          }}>
                            {ms.done && <Check size={10} strokeWidth={3} color="#0A0A0B" />}
                          </div>
                          <span style={{ flex: 1, fontSize: 12, textDecoration: ms.done ? 'line-through' : 'none', color: ms.done ? 'var(--fg-4)' : 'var(--fg-2)' }}>
                            {ms.label}
                          </span>
                          {ms.done && ms.date && (
                            <span style={{ fontSize: 10, color: 'var(--fg-4)', fontFamily: "'JetBrains Mono', monospace" }}>{ms.date}</span>
                          )}
                          {/* Progress line */}
                          <div style={{ width: 40, height: 3, background: 'var(--bg-4)', borderRadius: 99, overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: ms.done ? '100%' : '0%', background: cfg.color, borderRadius: 99 }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
