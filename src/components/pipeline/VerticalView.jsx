import { useMemo, useState } from 'react'
import { useStore } from '../../lib/store.js'
import { STAGES } from '../../data/stages.js'
import { Check, ArrowLeft, Building2, Users, ChevronDown, ChevronRight, Calendar, FileText, DollarSign } from '../ui/Icons.jsx'

function initials(name) {
  return name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase()
}

const TYPE_CFG = {
  check:    { label: '',          color: '' },
  date:     { label: 'Fecha',     color: '#38BDF8' },
  sign:     { label: 'Firma',     color: '#A855F7' },
  payment:  { label: 'Pago',      color: '#22C55E' },
  evidence: { label: 'Evidencia', color: '#F59E0B' }
}

export default function VerticalView({ onBack }) {
  const { clients, selectedClientId, toggleCheck, moveClientToStage, setCheckData } = useStore()
  const client = useMemo(() => clients.find(c => c.id === selectedClientId) || clients[0], [clients, selectedClientId])
  const [openStage, setOpenStage] = useState(null)

  if (!client) return null

  const totalChecks = STAGES.reduce((acc, s) => acc + s.checklist.length, 0)
  const doneChecks = client.completedChecks.length
  const progress = Math.round((doneChecks / totalChecks) * 100)
  const checkData = client.checkData || {}
  const activeOpen = openStage !== null ? openStage : client.stage

  function stageChecked(stage) {
    return stage.checklist.filter(i => client.completedChecks.includes(i.id)).length
  }

  return (
    <div style={{ position: 'absolute', inset: 0, display: 'grid', gridTemplateColumns: '300px 1fr', overflow: 'hidden' }}>

      {/* ===== LEFT PANEL ===== */}
      <div style={{ borderRight: '1px solid var(--line)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* Client info */}
        <div style={{ padding: 20, borderBottom: '1px solid var(--line-soft)' }}>
          <button className="btn btn-ghost" onClick={onBack} style={{ fontSize: 11, marginBottom: 14, padding: '4px 8px' }}>
            <ArrowLeft size={12} /> Pipeline
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
            <div className="client-avatar" style={{ width: 40, height: 40, fontSize: 14, borderRadius: 10 }}>
              {initials(client.name)}
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: '-0.02em' }}>{client.name}</div>
              <div style={{ fontSize: 11, color: 'var(--fg-3)', display: 'flex', gap: 8, marginTop: 2 }}>
                <span>{client.industry}</span>
                <span>·</span>
                <span>{client.employees} emp</span>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            {[
              { label: 'Etapa', value: `${client.stage}/13` },
              { label: 'Progreso', value: `${progress}%` },
              { label: 'Valor', value: `$${(client.value || 0).toLocaleString('es-MX')}` }
            ].map(s => (
              <div key={s.label} style={{ background: 'var(--bg-2)', borderRadius: 8, padding: '8px 10px', textAlign: 'center' }}>
                <div style={{ fontSize: 9, color: 'var(--fg-4)', textTransform: 'uppercase', letterSpacing: '.05em' }}>{s.label}</div>
                <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--axon)', marginTop: 2 }}>{s.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Stage nav */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 10px' }}>
          {STAGES.map(stage => {
            const state = client.stage > stage.id ? 'complete' : client.stage === stage.id ? 'current' : 'pending'
            const done = stageChecked(stage)
            const isActive = activeOpen === stage.id
            return (
              <button
                key={stage.id}
                onClick={() => setOpenStage(stage.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8, width: '100%',
                  padding: '7px 10px', borderRadius: 8, border: 'none', cursor: 'pointer',
                  background: isActive ? 'rgba(244,200,40,.1)' : 'transparent',
                  textAlign: 'left', marginBottom: 2,
                  transition: 'background .1s'
                }}
              >
                <div style={{
                  width: 20, height: 20, borderRadius: 5, fontSize: 9, fontWeight: 700,
                  display: 'grid', placeItems: 'center', flexShrink: 0,
                  background: state === 'complete' ? 'var(--axon)' : state === 'current' ? 'transparent' : 'var(--bg-3)',
                  color: state === 'complete' ? '#0A0A0B' : state === 'current' ? 'var(--axon)' : 'var(--fg-4)',
                  border: state === 'current' ? '2px solid var(--axon)' : 'none'
                }}>
                  {state === 'complete' ? <Check size={9} strokeWidth={3} /> : stage.id}
                </div>
                <span style={{
                  flex: 1, fontSize: 11, fontWeight: isActive ? 600 : 500, minWidth: 0,
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                  color: state === 'current' ? 'var(--fg)' : state === 'complete' ? 'var(--fg-3)' : 'var(--fg-4)'
                }}>
                  {stage.title}
                </span>
                <span style={{ fontSize: 10, color: 'var(--fg-4)', fontFamily: "'JetBrains Mono', monospace" }}>
                  {done}/{stage.checklist.length}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* ===== RIGHT PANEL ===== */}
      <div style={{ overflowY: 'auto', padding: '24px 32px' }}>
        {STAGES.filter(s => s.id === activeOpen).map(stage => {
          const state = client.stage > stage.id ? 'complete' : client.stage === stage.id ? 'current' : 'pending'
          const done = stageChecked(stage)

          return (
            <div key={stage.id}>
              {/* Stage header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 8 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 10, fontSize: 14, fontWeight: 800,
                  display: 'grid', placeItems: 'center',
                  background: state === 'complete' ? 'var(--axon)' : state === 'current' ? 'transparent' : 'var(--bg-3)',
                  color: state === 'complete' ? '#0A0A0B' : state === 'current' ? 'var(--axon)' : 'var(--fg-4)',
                  border: state === 'current' ? '2px solid var(--axon)' : 'none',
                  boxShadow: state === 'current' ? '0 0 0 4px rgba(244,200,40,.15)' : 'none'
                }}>
                  {state === 'complete' ? <Check size={16} strokeWidth={3} /> : stage.id}
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, letterSpacing: '-0.02em' }}>{stage.title}</h2>
                  <p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--fg-3)' }}>{stage.description}</p>
                </div>
                {state === 'current' && (
                  <span style={{ marginLeft: 'auto', fontSize: 10, fontWeight: 600, color: 'var(--axon)', background: 'rgba(244,200,40,.1)', padding: '3px 10px', borderRadius: 99 }}>
                    Etapa actual
                  </span>
                )}
              </div>

              {/* Progress */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '16px 0 20px', fontSize: 11, color: 'var(--fg-4)' }}>
                <div style={{ flex: 1, height: 3, background: 'var(--bg-3)', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${(done / stage.checklist.length) * 100}%`, background: 'var(--axon)', borderRadius: 99, transition: 'width .3s' }} />
                </div>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 600 }}>{done}/{stage.checklist.length}</span>
              </div>

              {/* Checklist items */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {stage.checklist.map(item => {
                  const isDone = client.completedChecks.includes(item.id)
                  const type = item.type || 'check'
                  const cfg = TYPE_CFG[type]
                  const data = checkData[item.id] || {}

                  return (
                    <div key={item.id} style={{
                      background: 'var(--bg-1)', border: '1px solid var(--line)',
                      borderRadius: 12, padding: '14px 16px',
                      opacity: isDone ? 0.55 : 1, transition: 'opacity .15s'
                    }}>
                      {/* Row 1: checkbox + label + type badge */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
                        onClick={() => toggleCheck(client.id, item.id)}>
                        <div style={{
                          width: 18, height: 18, borderRadius: 5, flexShrink: 0,
                          border: isDone ? 'none' : '2px solid var(--line)',
                          background: isDone ? 'var(--axon)' : 'transparent',
                          display: 'grid', placeItems: 'center'
                        }}>
                          {isDone && <Check size={11} strokeWidth={3} color="#0A0A0B" />}
                        </div>
                        <span style={{
                          flex: 1, fontSize: 13, fontWeight: 500,
                          textDecoration: isDone ? 'line-through' : 'none',
                          color: isDone ? 'var(--fg-4)' : 'var(--fg-2)'
                        }}>
                          {item.label}
                        </span>
                        {cfg.label && (
                          <span style={{
                            fontSize: 10, fontWeight: 600, padding: '2px 8px', borderRadius: 5,
                            background: cfg.color + '18', color: cfg.color, border: `1px solid ${cfg.color}30`,
                            flexShrink: 0
                          }}>
                            {cfg.label}
                          </span>
                        )}
                      </div>

                      {/* Row 2: extra fields */}
                      {type !== 'check' && (
                        <div style={{ display: 'flex', gap: 8, marginTop: 10, paddingLeft: 28, flexWrap: 'wrap' }}>
                          {(type === 'date' || type === 'sign' || type === 'payment') && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                              <label style={{ fontSize: 10, color: 'var(--fg-4)', fontWeight: 600 }}>
                                {type === 'date' ? 'Fecha' : type === 'sign' ? 'Fecha de firma' : 'Fecha de pago'}
                              </label>
                              <input
                                type="date"
                                value={data.date || ''}
                                onChange={e => { e.stopPropagation(); setCheckData(client.id, item.id, { date: e.target.value }) }}
                                onClick={e => e.stopPropagation()}
                                style={{
                                  background: 'var(--bg-2)', border: '1px solid var(--line)', borderRadius: 6,
                                  padding: '5px 8px', fontSize: 11, color: 'var(--fg-2)',
                                  fontFamily: "'JetBrains Mono', monospace", outline: 'none'
                                }}
                              />
                            </div>
                          )}
                          {type === 'payment' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                              <label style={{ fontSize: 10, color: 'var(--fg-4)', fontWeight: 600 }}>Monto</label>
                              <input
                                value={data.amount || ''}
                                onChange={e => { e.stopPropagation(); setCheckData(client.id, item.id, { amount: e.target.value }) }}
                                onClick={e => e.stopPropagation()}
                                placeholder="$0.00"
                                style={{
                                  background: 'var(--bg-2)', border: '1px solid var(--line)', borderRadius: 6,
                                  padding: '5px 8px', fontSize: 11, color: 'var(--fg-2)', width: 120, outline: 'none'
                                }}
                              />
                            </div>
                          )}
                          {type === 'sign' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 1, minWidth: 150 }}>
                              <label style={{ fontSize: 10, color: 'var(--fg-4)', fontWeight: 600 }}>Firmado por</label>
                              <input
                                value={data.note || ''}
                                onChange={e => { e.stopPropagation(); setCheckData(client.id, item.id, { note: e.target.value }) }}
                                onClick={e => e.stopPropagation()}
                                placeholder="Nombre del firmante"
                                style={{
                                  background: 'var(--bg-2)', border: '1px solid var(--line)', borderRadius: 6,
                                  padding: '5px 8px', fontSize: 11, color: 'var(--fg-2)', outline: 'none'
                                }}
                              />
                            </div>
                          )}
                          {type === 'evidence' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 1, minWidth: 200 }}>
                              <label style={{ fontSize: 10, color: 'var(--fg-4)', fontWeight: 600 }}>Evidencia (link o nota)</label>
                              <input
                                value={data.note || ''}
                                onChange={e => { e.stopPropagation(); setCheckData(client.id, item.id, { note: e.target.value }) }}
                                onClick={e => e.stopPropagation()}
                                placeholder="Pega un link de Drive, nota, etc."
                                style={{
                                  background: 'var(--bg-2)', border: '1px solid var(--line)', borderRadius: 6,
                                  padding: '5px 8px', fontSize: 11, color: 'var(--fg-2)', outline: 'none'
                                }}
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>

              {/* Stage action */}
              {state === 'current' && done === stage.checklist.length && (
                <button
                  className="btn btn-primary"
                  style={{ marginTop: 16, fontSize: 12 }}
                  onClick={() => moveClientToStage(client.id, stage.id + 1)}
                >
                  Completar etapa y avanzar <ChevronRight size={12} />
                </button>
              )}
              {state === 'pending' && (
                <button
                  className="btn btn-ghost"
                  style={{ marginTop: 16, fontSize: 11 }}
                  onClick={() => moveClientToStage(client.id, stage.id)}
                >
                  Mover a esta etapa
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
