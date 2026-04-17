import { useStore } from '../../lib/store.js'
import { TrendingUp, Users, FolderKanban, CircleDollarSign, Activity, ArrowUpRight, Clock, AlertTriangle } from '../ui/Icons.jsx'

function fmt(n) { return '$' + Number(n || 0).toLocaleString('es-MX', { minimumFractionDigits: 0 }) }

function BigStat({ label, value, sub, color, icon: Icon }) {
  return (
    <div style={{ background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 16, padding: '22px 24px', flex: 1, minWidth: 180 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ fontSize: 10, color: 'var(--fg-4)', textTransform: 'uppercase', letterSpacing: '.06em', fontWeight: 600 }}>{label}</div>
          <div style={{ fontSize: 30, fontWeight: 800, color: color || 'var(--axon)', letterSpacing: '-0.03em', marginTop: 6, fontFamily: "'JetBrains Mono', monospace" }}>{value}</div>
          {sub && <div style={{ fontSize: 11, color: 'var(--fg-4)', marginTop: 4 }}>{sub}</div>}
        </div>
        {Icon && <div style={{ width: 40, height: 40, borderRadius: 12, background: (color || 'var(--axon)') + '15', display: 'grid', placeItems: 'center' }}><Icon size={18} style={{ color: color || 'var(--axon)' }} /></div>}
      </div>
    </div>
  )
}

function MiniBar({ label, value, max, color }) {
  const pct = max > 0 ? (value / max) * 100 : 0
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 3 }}>
        <span style={{ color: 'var(--fg-3)' }}>{label}</span>
        <span style={{ fontWeight: 700, color, fontFamily: "'JetBrains Mono', monospace" }}>{value}</span>
      </div>
      <div style={{ height: 5, background: 'var(--bg-3)', borderRadius: 99, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 99, transition: 'width .4s' }} />
      </div>
    </div>
  )
}

export default function DashboardView() {
  const { clients, projects, invoices, interactions, tickets, quotes, team } = useStore()

  // Pipeline
  const totalPipelineValue = clients.reduce((s, c) => s + (c.value || 0), 0)
  const activeProjects = projects.filter(p => p.status === 'active').length
  const prospects = clients.filter(c => c.stage <= 5).length
  const inExecution = clients.filter(c => c.stage >= 10 && c.stage <= 12).length

  // Finance
  const paid = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + Number(i.amount || 0), 0)
  const pending = invoices.filter(i => ['quoted', 'invoiced'].includes(i.status)).reduce((s, i) => s + Number(i.amount || 0), 0)
  const overdue = invoices.filter(i => i.status === 'overdue').reduce((s, i) => s + Number(i.amount || 0), 0)
  const quotedTotal = quotes.filter(q => q.status === 'sent' || q.status === 'draft').reduce((s, q) => s + Number(q.total || 0), 0)

  // CRM
  const thisMonth = new Date().toISOString().slice(0, 7)
  const monthInteractions = interactions.filter(i => i.date?.startsWith(thisMonth)).length

  // Tickets
  const openTickets = tickets.filter(t => t.status !== 'closed').length
  const urgentTickets = tickets.filter(t => t.priority === 'urgent' && t.status !== 'closed').length

  // Pipeline by stage
  const stageGroups = [
    { label: 'Prospectos (1-5)', count: clients.filter(c => c.stage >= 1 && c.stage <= 5).length, color: '#38BDF8' },
    { label: 'Negociación (6-9)', count: clients.filter(c => c.stage >= 6 && c.stage <= 9).length, color: '#F59E0B' },
    { label: 'Ejecución (10-12)', count: clients.filter(c => c.stage >= 10 && c.stage <= 12).length, color: '#22C55E' },
    { label: 'Mantenimiento (13)', count: clients.filter(c => c.stage === 13).length, color: '#A855F7' }
  ]
  const maxStage = Math.max(1, ...stageGroups.map(s => s.count))

  // Recent activity
  const recentInts = [...interactions].sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 5)

  return (
    <div style={{ padding: '24px 28px', overflowY: 'auto', height: '100%' }}>
      {/* Row 1: Big stats */}
      <div style={{ display: 'flex', gap: 14, marginBottom: 20 }}>
        <BigStat label="Pipeline total" value={fmt(totalPipelineValue)} sub={`${clients.length} clientes`} icon={TrendingUp} />
        <BigStat label="Cobrado" value={fmt(paid)} sub={overdue > 0 ? `${fmt(overdue)} vencido` : 'Al corriente'} color="#22C55E" icon={CircleDollarSign} />
        <BigStat label="Por cobrar" value={fmt(pending)} sub={`${fmt(quotedTotal)} en cotizaciones`} color="#F59E0B" icon={Clock} />
        <BigStat label="Proyectos activos" value={activeProjects} sub={`${projects.length} total`} color="#38BDF8" icon={FolderKanban} />
      </div>

      {/* Row 2: Secondary stats */}
      <div style={{ display: 'flex', gap: 14, marginBottom: 24 }}>
        <BigStat label="Interacciones" value={monthInteractions} sub="Este mes" color="#A855F7" icon={Activity} />
        <BigStat label="Equipo" value={team.length} sub="Miembros activos" color="var(--axon)" icon={Users} />
        <BigStat label="Tickets abiertos" value={openTickets} sub={urgentTickets > 0 ? `${urgentTickets} urgentes` : 'Sin urgentes'} color={urgentTickets > 0 ? '#EF4444' : '#22C55E'} icon={AlertTriangle} />
        <BigStat label="Prospectos" value={prospects} sub={`${inExecution} en ejecución`} color="#38BDF8" icon={ArrowUpRight} />
      </div>

      {/* Row 3: Two panels */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 24 }}>
        {/* Pipeline funnel */}
        <div style={{ background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 16, padding: '20px 24px' }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 16 }}>Pipeline por fase</div>
          {stageGroups.map(sg => (
            <MiniBar key={sg.label} label={sg.label} value={sg.count} max={maxStage} color={sg.color} />
          ))}
        </div>

        {/* Finance breakdown */}
        <div style={{ background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 16, padding: '20px 24px' }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 16 }}>Finanzas</div>
          {[
            { label: 'Cobrado', value: paid, color: '#22C55E' },
            { label: 'Facturado pendiente', value: pending, color: '#F59E0B' },
            { label: 'Cotizaciones abiertas', value: quotedTotal, color: '#38BDF8' },
            { label: 'Vencido', value: overdue, color: '#EF4444' }
          ].map(f => (
            <MiniBar key={f.label} label={f.label} value={fmt(f.value)} max={1} color={f.color} />
          ))}
          {/* Stacked bar */}
          {(paid + pending + quotedTotal + overdue) > 0 && (
            <div style={{ display: 'flex', height: 10, borderRadius: 99, overflow: 'hidden', background: 'var(--bg-3)', marginTop: 12 }}>
              {paid > 0 && <div style={{ width: `${(paid / (paid + pending + quotedTotal + overdue)) * 100}%`, background: '#22C55E' }} />}
              {pending > 0 && <div style={{ width: `${(pending / (paid + pending + quotedTotal + overdue)) * 100}%`, background: '#F59E0B' }} />}
              {quotedTotal > 0 && <div style={{ width: `${(quotedTotal / (paid + pending + quotedTotal + overdue)) * 100}%`, background: '#38BDF8' }} />}
              {overdue > 0 && <div style={{ width: `${(overdue / (paid + pending + quotedTotal + overdue)) * 100}%`, background: '#EF4444' }} />}
            </div>
          )}
        </div>
      </div>

      {/* Row 4: Projects + Recent activity */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        {/* Active projects */}
        <div style={{ background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 16, padding: '20px 24px' }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 14 }}>Proyectos en ejecución</div>
          {projects.filter(p => p.status === 'active').length === 0 ? (
            <div style={{ fontSize: 12, color: 'var(--fg-4)', padding: '20px 0', textAlign: 'center' }}>Sin proyectos activos</div>
          ) : (
            projects.filter(p => p.status === 'active').map(p => {
              const client = clients.find(c => c.id === p.clientId)
              return (
                <div key={p.id} style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                    <span style={{ fontWeight: 600 }}>{p.name}</span>
                    <span style={{ color: '#22C55E', fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 11 }}>{p.progress}%</span>
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--fg-4)', marginBottom: 4 }}>{client?.name || '—'}</div>
                  <div style={{ height: 4, background: 'var(--bg-3)', borderRadius: 99, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${p.progress}%`, background: '#22C55E', borderRadius: 99 }} />
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Recent activity */}
        <div style={{ background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 16, padding: '20px 24px' }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 14 }}>Actividad reciente</div>
          {recentInts.length === 0 ? (
            <div style={{ fontSize: 12, color: 'var(--fg-4)', padding: '20px 0', textAlign: 'center' }}>Sin actividad registrada</div>
          ) : (
            recentInts.map(int => {
              const client = clients.find(c => c.id === int.clientId)
              return (
                <div key={int.id} style={{ display: 'flex', gap: 10, padding: '6px 0', borderBottom: '1px solid var(--line-soft)' }}>
                  <div style={{ fontSize: 10, color: 'var(--fg-4)', fontFamily: "'JetBrains Mono', monospace", minWidth: 70, paddingTop: 2 }}>{int.date}</div>
                  <div style={{ flex: 1 }}>
                    <span style={{ fontSize: 12, fontWeight: 600 }}>{client?.name || '—'}</span>
                    <span style={{ fontSize: 11, color: 'var(--fg-3)', marginLeft: 6 }}>{int.note}</span>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
