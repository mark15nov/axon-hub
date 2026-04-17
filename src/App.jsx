import { useEffect, useState } from 'react'
import { useStore } from './lib/store.js'
import { supabase } from './lib/supabase.js'
import Login from './components/Login.jsx'
import Sidebar from './components/Sidebar.jsx'
import Topbar from './components/Topbar.jsx'
import DashboardView from './components/dashboard/DashboardView.jsx'
import PipelineView from './components/pipeline/PipelineView.jsx'
import CRMView from './components/crm/CRMView.jsx'
import QuotesView from './components/quotes/QuotesView.jsx'
import ProjectsView from './components/projects/ProjectsView.jsx'
import FinanceView from './components/finance/FinanceView.jsx'
import CalendarView from './components/calendar/CalendarView.jsx'
import TeamView from './components/team/TeamView.jsx'
import SupportView from './components/support/SupportView.jsx'
import ReportsView from './components/reports/ReportsView.jsx'
import DiagnosticoView from './components/diagnostico/DiagnosticoView.jsx'

const VIEWS = {
  dashboard: DashboardView,
  pipeline: PipelineView,
  crm: CRMView,
  quotes: QuotesView,
  projects: ProjectsView,
  finance: FinanceView,
  calendar: CalendarView,
  team: TeamView,
  support: SupportView,
  reports: ReportsView,
  diagnostico: DiagnosticoView
}

const TOPBAR = {
  dashboard:   { title: 'Dashboard CEO', sub: 'Vista ejecutiva de AXON' },
  pipeline:    { title: 'Pipeline', sub: '13 etapas · prospecto a mantenimiento' },
  crm:         { title: 'CRM', sub: 'Relación con clientes' },
  quotes:      { title: 'Cotizador', sub: 'Cotizaciones y propuestas' },
  projects:    { title: 'Proyectos', sub: 'Producción y proveedores' },
  finance:     { title: 'Finanzas', sub: 'Cotizados, cobrados y por cobrar' },
  calendar:    { title: 'Calendario', sub: 'Reuniones, deadlines y pagos' },
  team:        { title: 'Equipo', sub: 'Asignaciones y carga de trabajo' },
  support:     { title: 'Soporte', sub: 'Tickets de clientes en mantenimiento' },
  reports:     { title: 'Reportes', sub: 'Cierre mensual y métricas' },
  diagnostico: { title: 'Diagnóstico', sub: 'Onboarding de prospecto' }
}

export default function App() {
  const { view, user, setUser, loadAll, loading } = useStore()
  const [checking, setChecking] = useState(true)

  // Check existing session on mount
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        setUser(data.session.user)
        loadAll().then(() => setChecking(false))
      } else {
        setChecking(false)
      }
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        setUser(null)
      } else if (session?.user) {
        setUser(session.user)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  // Loading screen
  if (checking) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-0)' }}>
        <div style={{ textAlign: 'center' }}>
          <img src="/axon-brain.png" alt="AXON" style={{ width: 48, height: 48, marginBottom: 12, animation: 'pulse 2s infinite' }} />
          <p style={{ color: 'var(--fg-4)', fontSize: 13 }}>Cargando AXON HUB…</p>
        </div>
      </div>
    )
  }

  // Not logged in
  if (!user) {
    return <Login />
  }

  // Loading data
  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-0)' }}>
        <p style={{ color: 'var(--fg-4)', fontSize: 13 }}>Cargando datos…</p>
      </div>
    )
  }

  const ViewComponent = VIEWS[view] || DashboardView

  return (
    <div className="app">
      <Sidebar />
      <div className="main">
        <Topbar config={TOPBAR[view] || TOPBAR.dashboard} />
        <div className="view">
          <ViewComponent />
        </div>
      </div>
    </div>
  )
}
