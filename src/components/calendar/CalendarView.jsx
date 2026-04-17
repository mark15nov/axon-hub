import { useState, useMemo } from 'react'
import { useStore } from '../../lib/store.js'
import { Plus, ChevronLeft, ChevronRight, Calendar, Clock, Users as UsersIcon, X } from '../ui/Icons.jsx'

const EVENT_TYPES = [
  { value: 'meeting', label: 'Reunión', color: '#A855F7' },
  { value: 'deadline', label: 'Deadline', color: '#EF4444' },
  { value: 'payment', label: 'Pago', color: '#22C55E' },
  { value: 'call', label: 'Llamada', color: '#38BDF8' },
  { value: 'delivery', label: 'Entrega', color: '#F59E0B' },
  { value: 'other', label: 'Otro', color: 'var(--fg-4)' }
]

const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
const DAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

export default function CalendarView() {
  const { events, clients, addEvent, deleteEvent } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', date: new Date().toISOString().slice(0, 10), time: '09:00', type: 'meeting', clientId: '', notes: '' })

  const today = new Date()
  const [viewMonth, setViewMonth] = useState(today.getMonth())
  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [selectedDate, setSelectedDate] = useState(today.toISOString().slice(0, 10))

  // Build calendar grid
  const calendarDays = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1)
    let startDay = firstDay.getDay() - 1
    if (startDay < 0) startDay = 6
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()

    const days = []
    for (let i = 0; i < startDay; i++) days.push(null)
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      days.push({ day: d, date: dateStr })
    }
    return days
  }, [viewMonth, viewYear])

  // Events by date
  const eventsByDate = useMemo(() => {
    const map = {}
    events.forEach(e => { map[e.date] = map[e.date] || []; map[e.date].push(e) })
    return map
  }, [events])

  const selectedEvents = eventsByDate[selectedDate] || []
  const todayStr = today.toISOString().slice(0, 10)

  // Upcoming events (next 7 days)
  const upcoming = useMemo(() => {
    const start = todayStr
    const end = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)
    return events.filter(e => e.date >= start && e.date <= end).sort((a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || ''))
  }, [events, todayStr])

  function handleAdd() {
    if (!form.title || !form.date) return
    addEvent(form)
    setForm({ title: '', date: selectedDate, time: '09:00', type: 'meeting', clientId: '', notes: '' })
    setShowForm(false)
  }

  function prevMonth() {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(viewYear - 1) }
    else setViewMonth(viewMonth - 1)
  }
  function nextMonth() {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(viewYear + 1) }
    else setViewMonth(viewMonth + 1)
  }

  return (
    <div style={{ padding: '24px 28px', overflowY: 'auto', height: '100%' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 20 }}>
        {/* Calendar grid */}
        <div>
          {/* Month nav */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <button className="btn btn-ghost" onClick={prevMonth}><ChevronLeft size={16} /></button>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>{MONTHS[viewMonth]} {viewYear}</h2>
            <button className="btn btn-ghost" onClick={nextMonth}><ChevronRight size={16} /></button>
          </div>

          {/* Day headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2, marginBottom: 4 }}>
            {DAYS.map(d => (
              <div key={d} style={{ textAlign: 'center', fontSize: 10, color: 'var(--fg-4)', fontWeight: 600, padding: '4px 0', textTransform: 'uppercase', letterSpacing: '.05em' }}>{d}</div>
            ))}
          </div>

          {/* Days */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2 }}>
            {calendarDays.map((cell, idx) => {
              if (!cell) return <div key={`e${idx}`} />
              const isToday = cell.date === todayStr
              const isSelected = cell.date === selectedDate
              const dayEvents = eventsByDate[cell.date] || []

              return (
                <button
                  key={cell.date}
                  onClick={() => { setSelectedDate(cell.date); setForm(f => ({ ...f, date: cell.date })) }}
                  style={{
                    padding: '8px 4px', borderRadius: 10, border: 'none', cursor: 'pointer',
                    background: isSelected ? 'rgba(244,200,40,.15)' : isToday ? 'var(--bg-2)' : 'transparent',
                    outline: isSelected ? '2px solid var(--axon)' : isToday ? '1px solid var(--line)' : 'none',
                    minHeight: 56, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
                    transition: 'background .1s'
                  }}
                >
                  <span style={{ fontSize: 13, fontWeight: isToday ? 800 : 500, color: isToday ? 'var(--axon)' : 'var(--fg-2)' }}>{cell.day}</span>
                  {dayEvents.length > 0 && (
                    <div style={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
                      {dayEvents.slice(0, 3).map(ev => {
                        const cfg = EVENT_TYPES.find(t => t.value === ev.type)
                        return <div key={ev.id} style={{ width: 5, height: 5, borderRadius: 99, background: cfg?.color || 'var(--fg-4)' }} />
                      })}
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Right panel */}
        <div>
          {/* Selected date events */}
          <div style={{ background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 14, padding: 18, marginBottom: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div style={{ fontSize: 13, fontWeight: 700 }}>{selectedDate}</div>
              <button className="btn btn-primary" style={{ fontSize: 10, padding: '4px 10px' }} onClick={() => setShowForm(!showForm)}>
                <Plus size={10} /> Evento
              </button>
            </div>

            {showForm && (
              <div style={{ marginBottom: 12, padding: 12, background: 'var(--bg-2)', borderRadius: 10 }}>
                <input className="input" placeholder="Título" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} style={{ marginBottom: 6 }} />
                <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                  <input type="time" className="input" value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} style={{ flex: 1 }} />
                  <select className="select" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} style={{ flex: 1 }}>
                    {EVENT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <select className="select" value={form.clientId} onChange={e => setForm({ ...form, clientId: e.target.value })} style={{ marginBottom: 6 }}>
                  <option value="">— Cliente (opcional) —</option>
                  {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <button className="btn btn-primary" style={{ fontSize: 11, width: '100%', justifyContent: 'center' }} onClick={handleAdd}>Guardar</button>
              </div>
            )}

            {selectedEvents.length === 0 ? (
              <div style={{ fontSize: 12, color: 'var(--fg-4)', textAlign: 'center', padding: '16px 0' }}>Sin eventos</div>
            ) : (
              selectedEvents.map(ev => {
                const cfg = EVENT_TYPES.find(t => t.value === ev.type)
                const client = clients.find(c => c.id === ev.clientId)
                return (
                  <div key={ev.id} style={{ display: 'flex', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--line-soft)', alignItems: 'center' }}>
                    <div style={{ width: 4, height: 28, borderRadius: 99, background: cfg?.color || 'var(--fg-4)', flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>{ev.title}</div>
                      <div style={{ fontSize: 10, color: 'var(--fg-4)' }}>{ev.time || ''} {client ? `· ${client.name}` : ''}</div>
                    </div>
                    <span style={{ fontSize: 9, color: cfg?.color, fontWeight: 600, background: (cfg?.color || '#888') + '18', padding: '2px 6px', borderRadius: 4 }}>{cfg?.label}</span>
                    <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--fg-4)', padding: 2 }} onClick={() => deleteEvent(ev.id)}><X size={11} /></button>
                  </div>
                )
              })
            )}
          </div>

          {/* Upcoming */}
          <div style={{ background: 'var(--bg-1)', border: '1px solid var(--line)', borderRadius: 14, padding: 18 }}>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12 }}>Próximos 7 días</div>
            {upcoming.length === 0 ? (
              <div style={{ fontSize: 12, color: 'var(--fg-4)', textAlign: 'center', padding: '12px 0' }}>Nada agendado</div>
            ) : (
              upcoming.map(ev => {
                const cfg = EVENT_TYPES.find(t => t.value === ev.type)
                return (
                  <div key={ev.id} style={{ display: 'flex', gap: 8, padding: '5px 0', fontSize: 11, borderBottom: '1px solid var(--line-soft)' }}>
                    <span style={{ color: 'var(--fg-4)', fontFamily: "'JetBrains Mono', monospace", minWidth: 70, fontSize: 10 }}>{ev.date}</span>
                    <span style={{ width: 4, height: 4, borderRadius: 99, background: cfg?.color, marginTop: 5, flexShrink: 0 }} />
                    <span style={{ flex: 1, fontWeight: 500 }}>{ev.title}</span>
                    <span style={{ color: 'var(--fg-4)', fontSize: 10 }}>{ev.time}</span>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
