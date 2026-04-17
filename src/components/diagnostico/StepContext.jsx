import { useStore } from '../../lib/store.js'

const EMPLOYEE_RANGES = ['1 – 10', '11 – 50', '51 – 200', '201 – 500', '500+']
const REVENUE_RANGES = ['Menos de $5M MXN', '$5M – $20M', '$20M – $50M', '$50M – $150M', '$150M+', 'Prefiero no decir']
const INDUSTRIES = [
  'Manufactura', 'Retail / Comercio', 'Servicios profesionales', 'Tecnología',
  'Salud / Farmacéutica', 'Construcción / Inmobiliaria', 'Logística / Distribución',
  'Alimentos y bebidas', 'Educación', 'Automotriz', 'Financiero / Seguros', 'Otro'
]
const AREAS = [
  { id: 'ventas', label: 'Ventas', color: '#F59E0B' },
  { id: 'finanzas', label: 'Finanzas', color: '#22C55E' },
  { id: 'operaciones', label: 'Operaciones', color: '#F97316' },
  { id: 'rrhh', label: 'RRHH', color: '#3B82F6' },
  { id: 'marketing', label: 'Marketing', color: '#A855F7' },
  { id: 'ti', label: 'TI', color: '#38BDF8' },
  { id: 'logistica', label: 'Logística', color: '#EF4444' },
  { id: 'legal', label: 'Legal / Compliance', color: '#6B7280' },
  { id: 'compras', label: 'Compras', color: '#14B8A6' },
  { id: 'atencion', label: 'Atención al cliente', color: '#EC4899' }
]
const TOP_PAINS = [
  'Todo depende del dueño',
  'Información regada en muchos sistemas',
  'No hay visibilidad en tiempo real',
  'Errores por procesos manuales',
  'Áreas desconectadas entre sí',
  'Datos sin análisis ni inteligencia',
  'Creciendo sin estructura'
]

export default function StepContext({ clientId }) {
  const diag = useStore(s => s.diagnostics[clientId] || {})
  const update = useStore(s => s.updateDiagnostic)
  const coveredAreas = diag.coveredAreas || []

  function toggleArea(areaId) {
    const next = coveredAreas.includes(areaId)
      ? coveredAreas.filter(a => a !== areaId)
      : [...coveredAreas, areaId]
    update(clientId, { coveredAreas: next })
  }

  return (
    <div>
      {/* Row 1: Name + Industry */}
      <div className="diag-grid">
        <div>
          <label className="label">Empresa</label>
          <input
            className="input"
            value={diag.clientName || ''}
            onChange={e => update(clientId, { clientName: e.target.value })}
            placeholder="Nombre de la empresa"
          />
        </div>
        <div>
          <label className="label">Industria</label>
          <select
            className="select"
            value={diag.industry || ''}
            onChange={e => update(clientId, { industry: e.target.value })}
          >
            <option value="">— Selecciona —</option>
            {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
          </select>
        </div>
      </div>

      {/* Row 2: Contact + Employees + Revenue */}
      <div className="diag-grid-3 mt-16">
        <div>
          <label className="label">Contacto / Decisor</label>
          <input
            className="input"
            value={diag.decisor || ''}
            onChange={e => update(clientId, { decisor: e.target.value })}
            placeholder="Nombre del decisor"
          />
        </div>
        <div>
          <label className="label">Empleados</label>
          <select
            className="select"
            value={diag.employeeRange || ''}
            onChange={e => update(clientId, { employeeRange: e.target.value })}
          >
            <option value="">— Rango —</option>
            {EMPLOYEE_RANGES.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Facturación anual aprox.</label>
          <select
            className="select"
            value={diag.revenueRange || ''}
            onChange={e => update(clientId, { revenueRange: e.target.value })}
          >
            <option value="">— Rango —</option>
            {REVENUE_RANGES.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
      </div>

      {/* Pain selector */}
      <div className="mt-16">
        <label className="label">¿Qué es lo que más le duele al cliente?</label>
        <div className="onb-pill-grid">
          {TOP_PAINS.map(pain => {
            const on = diag.mainPain === pain
            return (
              <button
                key={pain}
                className={`onb-pill ${on ? 'selected' : ''}`}
                onClick={() => update(clientId, { mainPain: on ? '' : pain })}
              >
                {pain}
              </button>
            )
          })}
        </div>
      </div>

      {/* Areas covered */}
      <div className="mt-16">
        <label className="label">¿Qué áreas tiene estructuradas?</label>
        <div className="onb-area-grid">
          {AREAS.map(area => {
            const on = coveredAreas.includes(area.id)
            return (
              <button
                key={area.id}
                className={`onb-area-chip ${on ? 'on' : ''}`}
                style={on ? {
                  background: area.color + '15',
                  borderColor: area.color,
                  color: area.color
                } : {}}
                onClick={() => toggleArea(area.id)}
              >
                <span className="onb-area-dot" style={{ background: area.color }} />
                {area.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Context + objectives */}
      <div className="diag-grid mt-16">
        <div>
          <label className="label">Contexto del negocio</label>
          <textarea
            className="textarea"
            value={diag.contexto || ''}
            onChange={e => update(clientId, { contexto: e.target.value })}
            placeholder="Qué hace la empresa, cómo gana dinero, momento actual."
          />
        </div>
        <div>
          <label className="label">Objetivos con AXON</label>
          <textarea
            className="textarea"
            value={diag.objetivos || ''}
            onChange={e => update(clientId, { objetivos: e.target.value })}
            placeholder="¿Qué quiere lograr? ¿En 3 meses? ¿En 12 meses?"
          />
        </div>
      </div>
    </div>
  )
}
