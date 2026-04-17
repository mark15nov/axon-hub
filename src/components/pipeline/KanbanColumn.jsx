import { useDroppable } from '@dnd-kit/core'
import ClientCard from './ClientCard.jsx'

export default function KanbanColumn({ stage, clients, onCardClick, isCurrentFocus }) {
  const { isOver, setNodeRef } = useDroppable({ id: 'stage-' + stage.id, data: { stageId: stage.id } })

  return (
    <div ref={setNodeRef} className={`kanban-column ${isOver ? 'over' : ''}`}>
      <div className={`col-header ${isCurrentFocus ? 'stage-active' : ''}`}>
        <span className="col-index">{stage.id}</span>
        <span className="col-title">{stage.title}</span>
        <span className="col-count">{clients.length}</span>
      </div>
      <div className="col-body">
        {clients.length === 0 && (
          <div style={{ color: 'var(--fg-4)', fontSize: 12, textAlign: 'center', padding: '20px 10px' }}>
            Arrastra clientes aquí
          </div>
        )}
        {clients.map(c => (
          <ClientCard key={c.id} client={c} onClick={onCardClick} />
        ))}
      </div>
    </div>
  )
}
