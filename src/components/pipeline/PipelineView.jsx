import { useState } from 'react'
import { useStore } from '../../lib/store.js'
import KanbanBoard from './KanbanBoard.jsx'
import VerticalView from './VerticalView.jsx'
import AddClientModal from './AddClientModal.jsx'
import { Plus, LayoutGrid, FileText } from '../ui/Icons.jsx'

export default function PipelineView() {
  const { pipelineMode, setPipelineMode, selectClient } = useStore()
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)

  const openClient = (client) => {
    selectClient(client.id)
    setPipelineMode('vertical')
  }

  // Vertical mode: no toolbar, full space
  if (pipelineMode === 'vertical') {
    return (
      <div className="pipeline-wrap">
        <VerticalView onBack={() => setPipelineMode('kanban')} />
      </div>
    )
  }

  return (
    <div className="pipeline-wrap">
      <div className="pipeline-toolbar">
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <input
            className="search-input"
            placeholder="Buscar cliente o industria…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
          <Plus size={14} /> Nuevo cliente
        </button>
      </div>

      <KanbanBoard search={search} onClientOpen={openClient} />
      <AddClientModal open={showAdd} onClose={() => setShowAdd(false)} />
    </div>
  )
}
