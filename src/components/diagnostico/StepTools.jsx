import { useState } from 'react'
import { TOOLS, TOOL_CATEGORIES } from '../../data/tools.js'
import { useStore } from '../../lib/store.js'

const CAT_COLORS = {
  'CRM':            { bg: '#F59E0B15', border: '#F59E0B40', text: '#F59E0B' },
  'ERP':            { bg: '#3B82F615', border: '#3B82F640', text: '#3B82F6' },
  'Contabilidad':   { bg: '#22C55E15', border: '#22C55E40', text: '#22C55E' },
  'Almacenamiento': { bg: '#38BDF815', border: '#38BDF840', text: '#38BDF8' },
  'Comunicación':   { bg: '#A855F715', border: '#A855F740', text: '#A855F7' },
  'Productividad':  { bg: '#F9731615', border: '#F9731640', text: '#F97316' },
  'RRHH':           { bg: '#EC489915', border: '#EC489940', text: '#EC4899' },
  'Inventario':     { bg: '#14B8A615', border: '#14B8A640', text: '#14B8A6' },
  'POS / Ventas':   { bg: '#EF444415', border: '#EF444440', text: '#EF4444' },
  'Marketing':      { bg: '#8B5CF615', border: '#8B5CF640', text: '#8B5CF6' },
  'Analítica':      { bg: '#06B6D415', border: '#06B6D440', text: '#06B6D4' },
  'Sistema propio': { bg: '#6B728015', border: '#6B728040', text: '#9CA3AF' }
}

export default function StepTools({ clientId }) {
  const diag = useStore(s => s.diagnostics[clientId] || {})
  const toggleTool = useStore(s => s.toggleTool)
  const selected = diag.tools || []
  const [filter, setFilter] = useState('Todas')

  const categories = ['Todas', ...TOOL_CATEGORIES]
  const visible = filter === 'Todas' ? TOOLS : TOOLS.filter(t => t.cat === filter)

  // Group by category for display
  const grouped = {}
  visible.forEach(t => {
    if (!grouped[t.cat]) grouped[t.cat] = []
    grouped[t.cat].push(t)
  })

  return (
    <div>
      <p className="onb-hint">
        ¿Qué herramientas usa el cliente hoy? AXON se conecta, no reemplaza.
        <span className="onb-counter">{selected.length} seleccionadas</span>
      </p>

      {/* Category filter pills */}
      <div className="onb-cat-filters">
        {categories.map(cat => {
          const catColor = CAT_COLORS[cat]
          const isActive = filter === cat
          return (
            <button
              key={cat}
              className={`onb-cat-pill ${isActive ? 'active' : ''}`}
              style={isActive && catColor ? {
                background: catColor.bg,
                borderColor: catColor.border,
                color: catColor.text
              } : isActive ? {
                background: 'rgba(244,200,40,.1)',
                borderColor: 'rgba(244,200,40,.4)',
                color: 'var(--axon)'
              } : {}}
              onClick={() => setFilter(cat)}
            >
              {cat}
            </button>
          )
        })}
      </div>

      {/* Tools grouped by category */}
      {filter === 'Todas' ? (
        Object.entries(grouped).map(([cat, tools]) => {
          const catColor = CAT_COLORS[cat] || CAT_COLORS['Sistema propio']
          return (
            <div key={cat} className="onb-tool-group">
              <div className="onb-tool-group-label" style={{ color: catColor.text }}>
                <span className="onb-tool-group-dot" style={{ background: catColor.text }} />
                {cat}
              </div>
              <div className="onb-tool-row">
                {tools.map(t => {
                  const on = selected.includes(t.id)
                  return (
                    <button
                      key={t.id}
                      className={`onb-tool-chip ${on ? 'on' : ''}`}
                      style={on ? {
                        background: catColor.bg,
                        borderColor: catColor.border,
                        color: catColor.text
                      } : {}}
                      onClick={() => toggleTool(clientId, t.id)}
                    >
                      <span className="onb-tool-initials" style={on ? { background: catColor.text, color: '#0A0A0B' } : {}}>
                        {t.initials}
                      </span>
                      {t.name}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })
      ) : (
        <div className="onb-tool-row" style={{ marginTop: 12 }}>
          {visible.map(t => {
            const on = selected.includes(t.id)
            const catColor = CAT_COLORS[t.cat] || CAT_COLORS['Sistema propio']
            return (
              <button
                key={t.id}
                className={`onb-tool-chip ${on ? 'on' : ''}`}
                style={on ? {
                  background: catColor.bg,
                  borderColor: catColor.border,
                  color: catColor.text
                } : {}}
                onClick={() => toggleTool(clientId, t.id)}
              >
                <span className="onb-tool-initials" style={on ? { background: catColor.text, color: '#0A0A0B' } : {}}>
                  {t.initials}
                </span>
                {t.name}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
