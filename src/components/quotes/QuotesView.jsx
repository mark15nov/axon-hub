import { useState } from 'react'
import { useStore } from '../../lib/store.js'
import { Plus, Check, X, FileText, ArrowUpRight, Download } from '../ui/Icons.jsx'

function fmt(n) { return '$' + Number(n || 0).toLocaleString('es-MX', { minimumFractionDigits: 0 }) }

const STATUS_CFG = {
  draft:    { label: 'Borrador', color: 'var(--fg-4)' },
  sent:     { label: 'Enviada', color: '#38BDF8' },
  approved: { label: 'Aprobada', color: '#22C55E' },
  rejected: { label: 'Rechazada', color: '#EF4444' }
}

export default function QuotesView() {
  const { quotes, clients, addQuote, updateQuote, approveQuote, deleteQuote } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ clientId: '', title: '', items: [{ description: '', amount: '' }], notes: '', validUntil: '' })

  const total = form.items.reduce((s, i) => s + Number(i.amount || 0), 0)

  // Stats
  const drafts = quotes.filter(q => q.status === 'draft').length
  const sent = quotes.filter(q => q.status === 'sent').length
  const approved = quotes.filter(q => q.status === 'approved').length
  const totalQuoted = quotes.filter(q => ['draft', 'sent'].includes(q.status)).reduce((s, q) => s + Number(q.total || 0), 0)

  function addItem() { setForm({ ...form, items: [...form.items, { description: '', amount: '' }] }) }
  function removeItem(idx) { setForm({ ...form, items: form.items.filter((_, i) => i !== idx) }) }
  function updateItem(idx, patch) { setForm({ ...form, items: form.items.map((item, i) => i === idx ? { ...item, ...patch } : item) }) }

  function handleSave(status) {
    if (!form.clientId || !form.title) return
    addQuote({ clientId: form.clientId, title: form.title, items: form.items.filter(i => i.description), total, status, date: new Date().toISOString().slice(0, 10), validUntil: form.validUntil, notes: form.notes })
    setForm({ clientId: '', title: '', items: [{ description: '', amount: '' }], notes: '', validUntil: '' })
    setShowForm(false)
  }

  return (
    <div style={{ padding: '24px 28px', overflowY: 'auto', height: '100%' }}>
      {/* Stats */}
      <div style={{ display: 'flex', gap: 14, marginBottom: 24 }}>
        {[
          { label: 'Borradores', value: drafts, color: 'var(--fg-4)' },
          { label: 'Enviadas', value: sent, color: '#38BDF8' },
          { label: 'Aprobadas', value: approved, color: '#22C55E' },
          { label: 'Total abierto', value: fmt(totalQuoted), color: 'var(--axon)' }
        ].map(s => (
          <div key={s.label} style={{ flex: 1, background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 14, padding: '16px 20px' }}>
            <div style={{ fontSize: 10, color: 'var(--fg-4)', textTransform: 'uppercase', letterSpacing: '.06em', fontWeight: 600 }}>{s.label}</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: s.color, marginTop: 4 }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Cotizaciones</h2>
        <button className="btn btn-primary" style={{ fontSize: 12 }} onClick={() => setShowForm(!showForm)}>
          <Plus size={12} /> Nueva cotización
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div style={{ background: 'var(--bg-1)', border: '1px solid var(--axon)', borderRadius: 16, padding: 24, marginBottom: 20, boxShadow: '0 0 0 1px rgba(244,200,40,.2)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 14 }}>
            <select className="select" value={form.clientId} onChange={e => setForm({ ...form, clientId: e.target.value })}>
              <option value="">— Cliente —</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <input className="input" placeholder="Título de la cotización" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            <input type="date" className="input" value={form.validUntil} onChange={e => setForm({ ...form, validUntil: e.target.value })} />
          </div>

          {/* Line items */}
          <div style={{ fontSize: 11, color: 'var(--fg-4)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 8 }}>Conceptos</div>
          {form.items.map((item, idx) => (
            <div key={idx} style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
              <input className="input" style={{ flex: 1 }} placeholder="Descripción" value={item.description} onChange={e => updateItem(idx, { description: e.target.value })} />
              <input className="input" style={{ width: 140 }} type="number" placeholder="Monto" value={item.amount} onChange={e => updateItem(idx, { amount: e.target.value })} />
              {form.items.length > 1 && <button className="btn btn-ghost" style={{ padding: '4px 8px' }} onClick={() => removeItem(idx)}><X size={12} /></button>}
            </div>
          ))}
          <button className="btn btn-ghost" style={{ fontSize: 11, marginBottom: 14 }} onClick={addItem}><Plus size={10} /> Agregar concepto</button>

          <textarea className="textarea" placeholder="Notas adicionales…" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} style={{ marginBottom: 14 }} />

          {/* Total + actions */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--line)', paddingTop: 14 }}>
            <div>
              <span style={{ fontSize: 11, color: 'var(--fg-4)' }}>Total: </span>
              <span style={{ fontSize: 22, fontWeight: 800, color: 'var(--axon)', fontFamily: "'JetBrains Mono', monospace" }}>{fmt(total)}</span>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-ghost" style={{ fontSize: 12 }} onClick={() => handleSave('draft')}>Guardar borrador</button>
              <button className="btn btn-primary" style={{ fontSize: 12 }} onClick={() => handleSave('sent')}>Guardar y enviar</button>
            </div>
          </div>
        </div>
      )}

      {/* List */}
      {quotes.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--fg-4)' }}>
          <FileText size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
          <p style={{ fontSize: 14, margin: 0 }}>Crea tu primera cotización.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[...quotes].reverse().map(q => {
            const client = clients.find(c => c.id === q.clientId)
            const cfg = STATUS_CFG[q.status] || STATUS_CFG.draft
            return (
              <div key={q.id} style={{ background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 12, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>{q.title || 'Sin título'}</div>
                  <div style={{ fontSize: 11, color: 'var(--fg-4)', marginTop: 2 }}>{client?.name || '—'} · {q.date} {q.validUntil ? `· Vigente hasta ${q.validUntil}` : ''}</div>
                  {q.items?.length > 0 && <div style={{ fontSize: 10, color: 'var(--fg-4)', marginTop: 4 }}>{q.items.filter(i => i.description).map(i => i.description).join(' · ')}</div>}
                </div>
                <span style={{ fontSize: 18, fontWeight: 800, fontFamily: "'JetBrains Mono', monospace", color: cfg.color }}>{fmt(q.total)}</span>
                <span style={{ fontSize: 10, fontWeight: 600, padding: '3px 10px', borderRadius: 6, background: cfg.color + '18', color: cfg.color, border: `1px solid ${cfg.color}30` }}>{cfg.label}</span>
                {q.status === 'sent' && (
                  <button className="btn btn-ghost" style={{ fontSize: 10, padding: '4px 10px', color: '#22C55E' }} onClick={() => approveQuote(q.id)}>
                    <Check size={10} /> Aprobar
                  </button>
                )}
                {q.status === 'draft' && (
                  <button className="btn btn-ghost" style={{ fontSize: 10, padding: '4px 10px', color: '#38BDF8' }} onClick={() => updateQuote(q.id, { status: 'sent' })}>
                    <ArrowUpRight size={10} /> Enviar
                  </button>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
