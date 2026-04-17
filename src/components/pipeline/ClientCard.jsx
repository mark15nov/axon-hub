import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { STAGES } from '../../data/stages.js'
import { GripVertical } from '../ui/Icons.jsx'

function initials(name) {
  return name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase()
}

function formatMoney(n) {
  if (!n) return '—'
  return '$' + n.toLocaleString('es-MX')
}

export default function ClientCard({ client, onClick }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: client.id,
    data: { client }
  })

  const style = transform ? {
    transform: CSS.Translate.toString(transform),
    zIndex: 9999
  } : undefined

  // Global progress: checks done vs total across all stages
  const totalChecks = STAGES.reduce((acc, s) => acc + s.checklist.length, 0)
  const done = client.completedChecks.length
  const pct = Math.round((done / totalChecks) * 100)

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`client-card ${isDragging ? 'dragging' : ''}`}
      onClick={(e) => {
        if (!isDragging) onClick?.(client)
      }}
    >
      <div className="client-card-top">
        <div className="client-avatar">{initials(client.name)}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="client-name" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {client.name}
          </div>
          <div className="client-industry">{client.industry}</div>
        </div>
        <button
          {...attributes}
          {...listeners}
          style={{ color: 'var(--fg-4)', padding: 4, cursor: 'grab' }}
          onClick={(e) => e.stopPropagation()}
          aria-label="Arrastrar"
        >
          <GripVertical size={14} />
        </button>
      </div>

      <div className="client-value">{formatMoney(client.value)}</div>

      <div className="client-card-meta">
        <span className="mono">{client.contact?.split(' ').slice(-1)[0] || '—'}</span>
        <div className="client-progress">
          <div className="progress-bar"><div className="progress-fill" style={{ width: pct + '%' }} /></div>
          <span>{pct}%</span>
        </div>
      </div>
    </div>
  )
}
