import { useState } from 'react'
import { useStore } from '../../lib/store.js'
import { Plus, Users, X, Building2, FolderKanban } from '../ui/Icons.jsx'

const ROLES = ['Vendedor', 'Project Manager', 'Programador', 'Diseñador', 'Director', 'Soporte', 'Admin']
const COLORS = ['#F59E0B', '#22C55E', '#38BDF8', '#A855F7', '#EF4444', '#EC4899', '#14B8A6', '#F97316']

function initials(name) {
  return name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase()
}

export default function TeamView() {
  const { team, clients, projects, addTeamMember, deleteTeamMember, updateClient, updateProject } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', role: 'Vendedor', email: '' })

  function handleAdd() {
    if (!form.name) return
    const color = COLORS[team.length % COLORS.length]
    addTeamMember({ ...form, color })
    setForm({ name: '', role: 'Vendedor', email: '' })
    setShowForm(false)
  }

  // Assignments
  function getAssignments(memberId) {
    const assignedClients = clients.filter(c => c.assignedTo === memberId)
    const assignedProjects = projects.filter(p => p.assignedTo === memberId)
    return { clients: assignedClients, projects: assignedProjects }
  }

  return (
    <div style={{ padding: '24px 28px', overflowY: 'auto', height: '100%' }}>
      {/* Stats */}
      <div style={{ display: 'flex', gap: 14, marginBottom: 24 }}>
        {ROLES.filter(r => team.some(m => m.role === r)).map(role => (
          <div key={role} style={{ flex: 1, background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 14, padding: '16px 20px' }}>
            <div style={{ fontSize: 10, color: 'var(--fg-4)', textTransform: 'uppercase', letterSpacing: '.06em', fontWeight: 600 }}>{role}</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--axon)', marginTop: 4 }}>{team.filter(m => m.role === role).length}</div>
          </div>
        ))}
        <div style={{ flex: 1, background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 14, padding: '16px 20px' }}>
          <div style={{ fontSize: 10, color: 'var(--fg-4)', textTransform: 'uppercase', letterSpacing: '.06em', fontWeight: 600 }}>Total equipo</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--axon)', marginTop: 4 }}>{team.length}</div>
        </div>
      </div>

      {/* Action bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Equipo AXON</h2>
        <button className="btn btn-primary" style={{ fontSize: 12 }} onClick={() => setShowForm(!showForm)}>
          <Plus size={12} /> Agregar miembro
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div style={{ background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 14, padding: 18, marginBottom: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 10 }}>
            <input className="input" placeholder="Nombre completo" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <select className="select" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
              {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
            <input className="input" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          </div>
          <button className="btn btn-primary" style={{ fontSize: 12 }} onClick={handleAdd}>Agregar</button>
        </div>
      )}

      {/* Team list */}
      {team.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--fg-4)' }}>
          <Users size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
          <p style={{ fontSize: 14, margin: 0 }}>Agrega miembros del equipo para asignar clientes y proyectos.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {team.map(member => {
            const assigns = getAssignments(member.id)
            return (
              <div key={member.id} style={{ background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 14, padding: '18px 20px' }}>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: 10, display: 'grid', placeItems: 'center',
                    background: member.color + '20', color: member.color, fontWeight: 800, fontSize: 14
                  }}>
                    {initials(member.name)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>{member.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--fg-4)' }}>{member.role} {member.email ? `· ${member.email}` : ''}</div>
                  </div>
                  <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--fg-4)', padding: 4 }} onClick={() => deleteTeamMember(member.id)}><X size={14} /></button>
                </div>

                {/* Assignments */}
                <div style={{ fontSize: 10, color: 'var(--fg-4)', textTransform: 'uppercase', letterSpacing: '.05em', fontWeight: 600, marginBottom: 6 }}>Asignaciones</div>

                {/* Assigned clients */}
                {assigns.clients.length > 0 && assigns.clients.map(c => (
                  <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 0', fontSize: 11, color: 'var(--fg-3)' }}>
                    <Building2 size={10} /> {c.name} <span className="chip" style={{ fontSize: 9, padding: '1px 5px' }}>E{c.stage}</span>
                  </div>
                ))}

                {/* Assigned projects */}
                {assigns.projects.length > 0 && assigns.projects.map(p => (
                  <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 0', fontSize: 11, color: 'var(--fg-3)' }}>
                    <FolderKanban size={10} /> {p.name} <span style={{ fontFamily: "'JetBrains Mono', monospace", color: '#22C55E', fontWeight: 700, fontSize: 10 }}>{p.progress}%</span>
                  </div>
                ))}

                {assigns.clients.length === 0 && assigns.projects.length === 0 && (
                  <div style={{ fontSize: 11, color: 'var(--fg-4)', fontStyle: 'italic' }}>Sin asignaciones</div>
                )}

                {/* Assign buttons */}
                <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                  <select className="select" style={{ fontSize: 10, padding: '3px 6px', flex: 1 }} defaultValue=""
                    onChange={e => { if (e.target.value) { updateClient(e.target.value, { assignedTo: member.id }); e.target.value = '' } }}>
                    <option value="">+ Asignar cliente</option>
                    {clients.filter(c => c.assignedTo !== member.id).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  <select className="select" style={{ fontSize: 10, padding: '3px 6px', flex: 1 }} defaultValue=""
                    onChange={e => { if (e.target.value) { updateProject(e.target.value, { assignedTo: member.id }); e.target.value = '' } }}>
                    <option value="">+ Asignar proyecto</option>
                    {projects.filter(p => p.assignedTo !== member.id).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
