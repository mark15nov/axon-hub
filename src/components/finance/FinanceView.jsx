import { useState } from 'react'
import { useStore } from '../../lib/store.js'
import { Plus, CircleDollarSign, ArrowUpRight, ArrowDownRight, Receipt, Clock } from '../ui/Icons.jsx'

const STATUS_CFG = {
  quoted:   { label: 'Cotizado', color: '#38BDF8' },
  invoiced: { label: 'Facturado', color: '#F59E0B' },
  paid:     { label: 'Cobrado', color: '#22C55E' },
  overdue:  { label: 'Vencido', color: '#EF4444' }
}

function fmt(n) {
  return '$' + Number(n || 0).toLocaleString('es-MX', { minimumFractionDigits: 0 })
}

function StatCard({ label, value, sub, color, icon: Icon }) {
  return (
    <div style={{ background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 14, padding: '18px 20px', flex: 1, minWidth: 160 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: 10, color: 'var(--fg-4)', textTransform: 'uppercase', letterSpacing: '.06em', fontWeight: 600 }}>{label}</div>
        {Icon && <Icon size={16} style={{ color: color || 'var(--fg-4)', opacity: 0.6 }} />}
      </div>
      <div style={{ fontSize: 26, fontWeight: 800, color: color || 'var(--axon)', letterSpacing: '-0.03em', marginTop: 6, fontFamily: "'JetBrains Mono', monospace" }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--fg-4)', marginTop: 4 }}>{sub}</div>}
    </div>
  )
}

export default function FinanceView() {
  const { invoices, clients, addInvoice, updateInvoice } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ clientId: '', concept: '', amount: '', status: 'quoted', date: new Date().toISOString().slice(0, 10), dueDate: '' })

  // Calculations
  const quoted = invoices.filter(i => i.status === 'quoted').reduce((s, i) => s + Number(i.amount || 0), 0)
  const invoiced = invoices.filter(i => i.status === 'invoiced').reduce((s, i) => s + Number(i.amount || 0), 0)
  const paid = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + Number(i.amount || 0), 0)
  const overdue = invoices.filter(i => i.status === 'overdue').reduce((s, i) => s + Number(i.amount || 0), 0)
  const total = quoted + invoiced + paid + overdue
  const pendingTotal = quoted + invoiced + overdue

  // Bar chart data (by client)
  const clientTotals = {}
  invoices.forEach(i => {
    if (!clientTotals[i.clientId]) clientTotals[i.clientId] = { quoted: 0, paid: 0, pending: 0 }
    if (i.status === 'paid') clientTotals[i.clientId].paid += Number(i.amount || 0)
    else if (i.status === 'quoted') clientTotals[i.clientId].quoted += Number(i.amount || 0)
    else clientTotals[i.clientId].pending += Number(i.amount || 0)
  })
  const maxClientTotal = Math.max(1, ...Object.values(clientTotals).map(v => v.quoted + v.paid + v.pending))

  function handleAdd() {
    if (!form.clientId || !form.concept || !form.amount) return
    addInvoice({ ...form, amount: Number(form.amount) })
    setForm({ clientId: '', concept: '', amount: '', status: 'quoted', date: new Date().toISOString().slice(0, 10), dueDate: '' })
    setShowForm(false)
  }

  return (
    <div style={{ padding: '24px 28px', overflowY: 'auto', height: '100%' }}>
      {/* Stats */}
      <div style={{ display: 'flex', gap: 14, marginBottom: 24 }}>
        <StatCard label="Cotizado" value={fmt(quoted)} icon={Receipt} color="#38BDF8" sub={`${invoices.filter(i => i.status === 'quoted').length} cotizaciones`} />
        <StatCard label="Por cobrar" value={fmt(invoiced + overdue)} icon={Clock} color="#F59E0B" sub={overdue > 0 ? `${fmt(overdue)} vencidos` : 'Al corriente'} />
        <StatCard label="Cobrado" value={fmt(paid)} icon={ArrowUpRight} color="#22C55E" sub={`${invoices.filter(i => i.status === 'paid').length} pagos`} />
        <StatCard label="Total pipeline" value={fmt(total)} icon={CircleDollarSign} sub={`${fmt(pendingTotal)} pendiente`} />
      </div>

      {/* Breakdown bar */}
      {total > 0 && (
        <div style={{ background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 14, padding: '18px 20px', marginBottom: 24 }}>
          <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 10 }}>Distribución</div>
          <div style={{ display: 'flex', height: 12, borderRadius: 99, overflow: 'hidden', background: 'var(--bg-3)' }}>
            {paid > 0 && <div style={{ width: `${(paid / total) * 100}%`, background: '#22C55E', transition: 'width .3s' }} />}
            {invoiced > 0 && <div style={{ width: `${(invoiced / total) * 100}%`, background: '#F59E0B', transition: 'width .3s' }} />}
            {quoted > 0 && <div style={{ width: `${(quoted / total) * 100}%`, background: '#38BDF8', transition: 'width .3s' }} />}
            {overdue > 0 && <div style={{ width: `${(overdue / total) * 100}%`, background: '#EF4444', transition: 'width .3s' }} />}
          </div>
          <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
            {[
              { label: 'Cobrado', color: '#22C55E', val: paid },
              { label: 'Facturado', color: '#F59E0B', val: invoiced },
              { label: 'Cotizado', color: '#38BDF8', val: quoted },
              { label: 'Vencido', color: '#EF4444', val: overdue }
            ].filter(x => x.val > 0).map(x => (
              <div key={x.label} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--fg-3)' }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: x.color }} />
                {x.label}: {fmt(x.val)}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Per-client bars */}
      {Object.keys(clientTotals).length > 0 && (
        <div style={{ background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 14, padding: '18px 20px', marginBottom: 24 }}>
          <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 14 }}>Por cliente</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {Object.entries(clientTotals).map(([cid, vals]) => {
              const client = clients.find(c => c.id === cid)
              const clientTotal = vals.quoted + vals.paid + vals.pending
              return (
                <div key={cid}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4 }}>
                    <span style={{ fontWeight: 600 }}>{client?.name || '—'}</span>
                    <span style={{ color: 'var(--fg-4)', fontFamily: "'JetBrains Mono', monospace" }}>{fmt(clientTotal)}</span>
                  </div>
                  <div style={{ display: 'flex', height: 8, borderRadius: 99, overflow: 'hidden', background: 'var(--bg-3)' }}>
                    <div style={{ width: `${(vals.paid / maxClientTotal) * 100}%`, background: '#22C55E' }} />
                    <div style={{ width: `${(vals.pending / maxClientTotal) * 100}%`, background: '#F59E0B' }} />
                    <div style={{ width: `${(vals.quoted / maxClientTotal) * 100}%`, background: '#38BDF8' }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Action bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Movimientos</h2>
        <button className="btn btn-primary" style={{ fontSize: 12 }} onClick={() => setShowForm(!showForm)}>
          <Plus size={12} /> Nuevo movimiento
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div style={{ background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 14, padding: 18, marginBottom: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 10, marginBottom: 10 }}>
            <select className="select" value={form.clientId} onChange={e => setForm({ ...form, clientId: e.target.value })}>
              <option value="">— Cliente —</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <input className="input" placeholder="Concepto" value={form.concept} onChange={e => setForm({ ...form, concept: e.target.value })} />
            <input className="input" type="number" placeholder="Monto" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} />
            <select className="select" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
              {Object.entries(STATUS_CFG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <input type="date" className="input" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
            <input type="date" className="input" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} placeholder="Fecha límite" />
            <button className="btn btn-primary" style={{ fontSize: 12 }} onClick={handleAdd}>Guardar</button>
          </div>
        </div>
      )}

      {/* Invoice list */}
      {invoices.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--fg-4)' }}>
          <CircleDollarSign size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
          <p style={{ fontSize: 14, margin: 0 }}>Agrega cotizaciones, facturas y pagos para trackear las finanzas.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {/* Header */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 120px 100px 80px', gap: 10, padding: '8px 16px', fontSize: 10, color: 'var(--fg-4)', textTransform: 'uppercase', letterSpacing: '.05em', fontWeight: 600 }}>
            <span>Cliente</span><span>Concepto</span><span>Monto</span><span>Fecha</span><span>Status</span>
          </div>
          {[...invoices].reverse().map(inv => {
            const client = clients.find(c => c.id === inv.clientId)
            const cfg = STATUS_CFG[inv.status] || STATUS_CFG.quoted
            return (
              <div key={inv.id} style={{
                display: 'grid', gridTemplateColumns: '1fr 1fr 120px 100px 80px', gap: 10,
                padding: '10px 16px', borderRadius: 8, background: 'var(--bg-1)', alignItems: 'center',
                border: '1px solid var(--line-soft)'
              }}>
                <span style={{ fontSize: 12, fontWeight: 600 }}>{client?.name || '—'}</span>
                <span style={{ fontSize: 12, color: 'var(--fg-3)' }}>{inv.concept}</span>
                <span style={{ fontSize: 12, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", color: cfg.color }}>{fmt(inv.amount)}</span>
                <span style={{ fontSize: 11, color: 'var(--fg-4)' }}>{inv.date}</span>
                <button
                  style={{
                    fontSize: 10, fontWeight: 600, padding: '3px 8px', borderRadius: 5, cursor: 'pointer',
                    background: cfg.color + '18', color: cfg.color, border: `1px solid ${cfg.color}30`
                  }}
                  onClick={() => {
                    const order = ['quoted', 'invoiced', 'paid']
                    const next = order[order.indexOf(inv.status) + 1]
                    if (next) updateInvoice(inv.id, { status: next, ...(next === 'paid' ? { paidDate: new Date().toISOString().slice(0, 10) } : {}) })
                  }}
                >
                  {cfg.label}
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
