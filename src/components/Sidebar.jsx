import { LayoutGrid, Stethoscope, Users, FolderKanban, CircleDollarSign, Calendar, FileText, MessageSquare, BarChart3, Activity, Receipt } from './ui/Icons.jsx'
import { useStore } from '../lib/store.js'

const SECTIONS = [
  { id: 'dashboard',   label: 'Dashboard',    icon: Activity },
  null, // separator
  { id: 'pipeline',    label: 'Pipeline',     icon: LayoutGrid },
  { id: 'crm',         label: 'CRM',          icon: Users },
  { id: 'quotes',      label: 'Cotizador',    icon: Receipt },
  { id: 'diagnostico', label: 'Diagnóstico',  icon: Stethoscope },
  null,
  { id: 'projects',    label: 'Proyectos',    icon: FolderKanban },
  { id: 'calendar',    label: 'Calendario',   icon: Calendar },
  { id: 'team',        label: 'Equipo',       icon: Users },
  null,
  { id: 'finance',     label: 'Finanzas',     icon: CircleDollarSign },
  { id: 'reports',     label: 'Reportes',     icon: BarChart3 },
  null,
  { id: 'support',     label: 'Soporte',      icon: MessageSquare }
]

export default function Sidebar() {
  const { view, setView, clients, projects, invoices, tickets } = useStore()

  const counts = {
    pipeline: clients.length,
    crm: clients.length,
    projects: projects.length,
    finance: invoices.length,
    support: tickets.filter(t => t.status !== 'closed').length
  }

  return (
    <aside className="sidebar">
      <div className="brand">
        <img src="/axon-brain.png" alt="AXON" className="brand-mark-img" />
        <div className="brand-text">
          <span className="brand-name">AXON</span>
          <span className="brand-sub">HUB INTERNO</span>
        </div>
      </div>

      {SECTIONS.map((s, i) => {
        if (!s) return <div key={`sep-${i}`} style={{ height: 1, background: 'var(--line-soft)', margin: '6px 10px' }} />
        const Icon = s.icon
        const count = counts[s.id]
        return (
          <button
            key={s.id}
            className={`nav-item ${view === s.id ? 'active' : ''}`}
            onClick={() => setView(s.id)}
          >
            <Icon size={16} />
            <span className="nav-label">{s.label}</span>
            {count > 0 && <span className="nav-count">{count}</span>}
          </button>
        )
      })}

      <div className="sidebar-foot">
        <button
          onClick={() => useStore.getState().signOut()}
          style={{
            background: 'none', border: '1px solid var(--line)', borderRadius: 8,
            color: 'var(--fg-4)', cursor: 'pointer', fontSize: 11, padding: '6px 12px',
            width: '100%', marginBottom: 10, transition: 'border-color .12s'
          }}
          onMouseEnter={e => e.target.style.borderColor = 'var(--err)'}
          onMouseLeave={e => e.target.style.borderColor = 'var(--line)'}
        >
          Cerrar sesión
        </button>
        <strong>AXON</strong><br />
        Tu empresa ya tiene los datos.<br />
        Solo le falta el cerebro.
      </div>
    </aside>
  )
}
