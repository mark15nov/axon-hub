import { PAIN_POINTS } from '../../data/painPoints.js'
import { useStore } from '../../lib/store.js'

const SEVERITY_LEVELS = [
  { value: 0, label: 'No aplica', emoji: '—',  color: 'var(--fg-4)' },
  { value: 1, label: 'Presente',  emoji: '🟡', color: '#FBBF24' },
  { value: 3, label: 'Duele',     emoji: '🟠', color: '#F97316' },
  { value: 5, label: 'Sangra',    emoji: '🔴', color: '#EF4444' }
]

export default function StepPains({ clientId }) {
  const diag = useStore(s => s.diagnostics[clientId] || {})
  const setSev = useStore(s => s.setPainSeverity)
  const pains = diag.pains || {}

  const activePains = Object.values(pains).filter(v => v > 0).length

  return (
    <div>
      <p className="onb-hint">
        Para cada punto, indica qué tanto le afecta al cliente hoy.
        <span className="onb-counter">{activePains} identificados</span>
      </p>

      {/* Legend */}
      <div className="onb-legend">
        {SEVERITY_LEVELS.map(l => (
          <span key={l.value} className="onb-legend-item" style={{ color: l.color }}>
            {l.emoji} {l.label}
          </span>
        ))}
      </div>

      <div className="onb-pain-stack">
        {PAIN_POINTS.map((p) => {
          const sev = pains[p.id] || 0
          const activeSev = SEVERITY_LEVELS.find(l => l.value === sev)

          return (
            <div key={p.id} className={`onb-pain-row ${sev > 0 ? 'active' : ''}`}>
              <div className="onb-pain-info">
                <strong>{p.title}</strong>
                <span className="onb-pain-desc">{p.description}</span>
              </div>
              <div className="onb-pain-btns">
                {SEVERITY_LEVELS.filter(l => l.value > 0).map(level => (
                  <button
                    key={level.value}
                    className={`onb-pain-btn ${sev === level.value ? 'active' : ''}`}
                    style={sev === level.value ? {
                      background: level.color + '18',
                      borderColor: level.color,
                      color: level.color
                    } : {}}
                    onClick={() => setSev(clientId, p.id, sev === level.value ? 0 : level.value)}
                    title={level.label}
                  >
                    {level.emoji}
                    <span className="onb-pain-btn-label">{level.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
