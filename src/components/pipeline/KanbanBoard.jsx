import { useState } from 'react'
import { DndContext, PointerSensor, useSensor, useSensors, DragOverlay } from '@dnd-kit/core'
import { STAGES } from '../../data/stages.js'
import { useStore } from '../../lib/store.js'
import KanbanColumn from './KanbanColumn.jsx'
import ClientCard from './ClientCard.jsx'

export default function KanbanBoard({ search, onClientOpen }) {
  const { clients, moveClientToStage } = useStore()
  const [activeClient, setActiveClient] = useState(null)

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }))

  const filtered = clients.filter(c =>
    !search || c.name.toLowerCase().includes(search.toLowerCase())
    || c.industry?.toLowerCase().includes(search.toLowerCase())
  )

  const handleDragStart = (e) => {
    const client = clients.find(c => c.id === e.active.id)
    setActiveClient(client)
  }

  const handleDragEnd = (e) => {
    setActiveClient(null)
    const { active, over } = e
    if (!over) return
    const stageId = over.data.current?.stageId
    if (stageId) moveClientToStage(active.id, stageId)
  }

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="kanban">
        <div className="kanban-inner">
          {STAGES.map(stage => (
            <KanbanColumn
              key={stage.id}
              stage={stage}
              clients={filtered.filter(c => c.stage === stage.id)}
              onCardClick={onClientOpen}
            />
          ))}
        </div>
      </div>
      <DragOverlay>
        {activeClient ? <ClientCard client={activeClient} /> : null}
      </DragOverlay>
    </DndContext>
  )
}
