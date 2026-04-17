import { useState, useMemo } from 'react'
import { useStore } from '../../lib/store.js'
import { FileText, Download, Calendar } from '../ui/Icons.jsx'

function fmt(n) { return '$' + Number(n || 0).toLocaleString('es-MX', { minimumFractionDigits: 0 }) }

const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']

export default function ReportsView() {
  const { clients, projects, invoices, interactions, tickets, quotes } = useStore()
  const today = new Date()
  const [month, setMonth] = useState(today.getMonth())
  const [year, setYear] = useState(today.getFullYear())

  const monthStr = `${year}-${String(month + 1).padStart(2, '0')}`

  const report = useMemo(() => {
    const monthInvoices = invoices.filter(i => i.date?.startsWith(monthStr))
    const monthInteractions = interactions.filter(i => i.date?.startsWith(monthStr))
    const monthQuotes = quotes.filter(q => q.date?.startsWith(monthStr))
    const monthTickets = tickets.filter(t => t.createdAt?.startsWith(monthStr))

    const paid = monthInvoices.filter(i => i.status === 'paid').reduce((s, i) => s + Number(i.amount || 0), 0)
    const invoiced = monthInvoices.filter(i => i.status === 'invoiced').reduce((s, i) => s + Number(i.amount || 0), 0)
    const quoted = monthQuotes.reduce((s, q) => s + Number(q.total || 0), 0)

    const activeProjects = projects.filter(p => p.status === 'active')
    const newClients = clients.filter(c => c.createdAt?.startsWith(monthStr))

    // Clients moved stages this month
    const movedClients = clients.filter(c => c.updatedAt?.startsWith(monthStr))

    return {
      paid, invoiced, quoted,
      totalInteractions: monthInteractions.length,
      totalQuotes: monthQuotes.length,
      quotesApproved: monthQuotes.filter(q => q.status === 'approved').length,
      activeProjectCount: activeProjects.length,
      avgProgress: activeProjects.length ? Math.round(activeProjects.reduce((s, p) => s + (p.progress || 0), 0) / activeProjects.length) : 0,
      newClients: newClients.length,
      movedClients: movedClients.length,
      ticketsCreated: monthTickets.length,
      ticketsClosed: monthTickets.filter(t => t.status === 'closed').length,
      monthInvoices, monthInteractions, monthQuotes, activeProjects
    }
  }, [monthStr, clients, projects, invoices, interactions, quotes, tickets])

  function Section({ title, children }) {
    return (
      <div style={{ background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 14, padding: '20px 24px', marginBottom: 14 }}>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 4, height: 16, borderRadius: 2, background: 'var(--axon)' }} />
          {title}
        </div>
        {children}
      </div>
    )
  }

  function Row({ label, value, color }) {
    return (
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid var(--line-soft)', fontSize: 12 }}>
        <span style={{ color: 'var(--fg-3)' }}>{label}</span>
        <span style={{ fontWeight: 700, color: color || 'var(--fg)', fontFamily: "'JetBrains Mono', monospace" }}>{value}</span>
      </div>
    )
  }

  return (
    <div style={{ padding: '24px 28px', overflowY: 'auto', height: '100%' }}>
      {/* Month selector */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <Calendar size={18} style={{ color: 'var(--axon)' }} />
        <select className="select" style={{ width: 160 }} value={month} onChange={e => setMonth(Number(e.target.value))}>
          {MONTHS.map((m, i) => <option key={i} value={i}>{m}</option>)}
        </select>
        <input className="input" type="number" style={{ width: 90 }} value={year} onChange={e => setYear(Number(e.target.value))} />
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: 22, fontWeight: 800, color: 'var(--axon)' }}>{MONTHS[month]} {year}</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        {/* Finance */}
        <Section title="Finanzas">
          <Row label="Cobrado" value={fmt(report.paid)} color="#22C55E" />
          <Row label="Facturado pendiente" value={fmt(report.invoiced)} color="#F59E0B" />
          <Row label="Cotizado" value={fmt(report.quoted)} color="#38BDF8" />
          <Row label="Total movimiento" value={fmt(report.paid + report.invoiced + report.quoted)} color="var(--axon)" />
        </Section>

        {/* Pipeline */}
        <Section title="Pipeline">
          <Row label="Clientes nuevos" value={report.newClients} />
          <Row label="Clientes con movimiento" value={report.movedClients} />
          <Row label="Total en pipeline" value={clients.length} />
          <Row label="Valor total pipeline" value={fmt(clients.reduce((s, c) => s + (c.value || 0), 0))} color="var(--axon)" />
        </Section>

        {/* Cotizaciones */}
        <Section title="Cotizaciones">
          <Row label="Enviadas" value={report.totalQuotes} />
          <Row label="Aprobadas" value={report.quotesApproved} color="#22C55E" />
          <Row label="Tasa de conversión" value={report.totalQuotes > 0 ? `${Math.round((report.quotesApproved / report.totalQuotes) * 100)}%` : '—'} />
          <Row label="Monto cotizado" value={fmt(report.quoted)} color="#38BDF8" />
        </Section>

        {/* Proyectos */}
        <Section title="Proyectos">
          <Row label="Activos" value={report.activeProjectCount} color="#22C55E" />
          <Row label="Progreso promedio" value={`${report.avgProgress}%`} />
          <Row label="Total proyectos" value={projects.length} />
          {report.activeProjectCount > 0 && (
            <div style={{ marginTop: 8 }}>
              {projects.filter(p => p.status === 'active').map(p => {
                const client = clients.find(c => c.id === p.clientId)
                return (
                  <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0', fontSize: 11 }}>
                    <span style={{ flex: 1, color: 'var(--fg-3)' }}>{p.name} ({client?.name})</span>
                    <span style={{ fontWeight: 700, color: '#22C55E', fontFamily: "'JetBrains Mono', monospace" }}>{p.progress}%</span>
                  </div>
                )
              })}
            </div>
          )}
        </Section>

        {/* CRM */}
        <Section title="CRM / Interacciones">
          <Row label="Total interacciones" value={report.totalInteractions} />
          <Row label="Clientes contactados" value={new Set(report.monthInteractions.map(i => i.clientId)).size} />
          <Row label="Promedio por cliente" value={clients.length > 0 ? (report.totalInteractions / clients.length).toFixed(1) : '—'} />
        </Section>

        {/* Soporte */}
        <Section title="Soporte">
          <Row label="Tickets creados" value={report.ticketsCreated} />
          <Row label="Tickets cerrados" value={report.ticketsClosed} color="#22C55E" />
          <Row label="Tasa de cierre" value={report.ticketsCreated > 0 ? `${Math.round((report.ticketsClosed / report.ticketsCreated) * 100)}%` : '—'} />
        </Section>
      </div>
    </div>
  )
}
