import { useMemo } from 'react'
import { useStore } from '../../lib/store.js'
import { TOOLS } from '../../data/tools.js'
import { PAIN_POINTS } from '../../data/painPoints.js'
import { DIAGNOSTIC_QUESTIONS } from '../../data/aiQuestions.js'
import { generateDictamenPDF } from '../../lib/pdf.js'
import { Download, FileText, Sparkles } from '../ui/Icons.jsx'

export default function StepDictamen({ clientId }) {
  const diag = useStore(s => s.diagnostics[clientId] || {})

  // Build a client-like object from diag data
  const client = {
    name: diag.clientName || 'Prospecto',
    industry: diag.industry || '',
    employees: diag.employeeRange || '',
    revenue: diag.revenueRange || '',
    contact: diag.decisor || ''
  }

  const topPains = useMemo(() => {
    return Object.entries(diag.pains || {})
      .filter(([_, sev]) => sev > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, sev]) => ({ ...PAIN_POINTS.find(p => p.id === id), sev }))
      .filter(p => p.id)
  }, [diag.pains])

  const selectedTools = useMemo(() => (
    (diag.tools || []).map(id => TOOLS.find(t => t.id === id)).filter(Boolean)
  ), [diag.tools])

  const toolsByCat = useMemo(() => {
    return selectedTools.reduce((acc, t) => {
      acc[t.cat] = acc[t.cat] || []
      acc[t.cat].push(t)
      return acc
    }, {})
  }, [selectedTools])

  const topAnswers = useMemo(() => {
    return Object.entries(diag.answers || {})
      .filter(([_, v]) => v && String(v).trim())
      .slice(0, 6)
      .map(([id, v]) => ({ q: DIAGNOSTIC_QUESTIONS.find(x => x.id === id), v }))
      .filter(x => x.q)
  }, [diag.answers])

  const download = () => {
    const doc = generateDictamenPDF(client, diag)
    const fileName = `Dictamen_AXON_${(client.name).replace(/\s+/g, '_')}.pdf`
    doc.save(fileName)
  }

  const today = new Date().toLocaleDateString('es-MX', { day: '2-digit', month: 'long', year: 'numeric' })

  const sevLabel = { 1: 'Presente', 3: 'Duele', 5: 'Sangra' }

  return (
    <div className="dictamen-grid">
      <div className="dictamen-preview">
        <div className="dict-head">
          <div className="dict-brand">
            <img src="/axon-brain.png" alt="AXON" className="dict-brand-mark-img" />
            <div>
              <div className="dict-brand-name">AXON</div>
              <div className="dict-brand-sub">Inteligencia empresarial · A la medida</div>
            </div>
          </div>
          <div className="dict-meta">
            <div>Dictamen preparado</div>
            <div>{today}</div>
            <div style={{ marginTop: 4, fontStyle: 'italic' }}>Confidencial</div>
          </div>
        </div>

        <h1 className="dict-h1">Dictamen de Diagnóstico</h1>
        <p className="dict-p" style={{ fontSize: 14 }}>
          <strong>{client.name}</strong> · {client.industry} · {client.employees} empleados · {client.revenue}
        </p>

        <h2 className="dict-h2">01 · Resumen ejecutivo</h2>
        <p className="dict-p">
          {client.name} es una empresa de {client.industry || 'sector identificado'} con {client.employees || 'N/A'} empleados y facturación anual de {client.revenue || 'N/A'}. Tras el diagnóstico inicial, AXON identifica oportunidades claras de unificación de información, automatización de procesos manuales y activación de inteligencia operativa a través de agentes de IA y dashboards personalizados.
        </p>
        {diag.mainPain && <p className="dict-p"><strong>Dolor principal:</strong> {diag.mainPain}</p>}
        {diag.contexto && <p className="dict-p"><strong>Contexto:</strong> {diag.contexto}</p>}
        {diag.objetivos && <p className="dict-p"><strong>Objetivos:</strong> {diag.objetivos}</p>}

        <h2 className="dict-h2">02 · Dolores operativos priorizados</h2>
        {topPains.length === 0 ? (
          <p className="dict-p" style={{ color: '#999', fontStyle: 'italic' }}>Aún no se priorizaron dolores.</p>
        ) : (
          <ul className="dict-ul">
            {topPains.map(p => (
              <li key={p.id}>
                <strong>{p.title}</strong> <span style={{ color: '#B8952C' }}>· {sevLabel[p.sev] || `severidad ${p.sev}/5`}</span>
                <br /><span style={{ color: '#666', fontSize: 11.5 }}>{p.description}</span>
              </li>
            ))}
          </ul>
        )}

        <h2 className="dict-h2">03 · Stack tecnológico detectado</h2>
        {selectedTools.length === 0 ? (
          <p className="dict-p" style={{ color: '#999', fontStyle: 'italic' }}>Aún no se registraron herramientas.</p>
        ) : (
          <>
            <p className="dict-p">
              Se identificaron <strong>{selectedTools.length}</strong> herramientas en uso activo, distribuidas en <strong>{Object.keys(toolsByCat).length}</strong> categorías. AXON se conectará a cada una sin requerir que el equipo migre o cambie su forma de trabajar.
            </p>
            {Object.entries(toolsByCat).map(([cat, tools]) => (
              <p key={cat} className="dict-p" style={{ marginBottom: 6 }}>
                <strong>{cat}:</strong> <span style={{ color: '#666' }}>{tools.map(t => t.name).join(' · ')}</span>
              </p>
            ))}
          </>
        )}

        <h2 className="dict-h2">04 · Respuestas clave</h2>
        {topAnswers.length === 0 ? (
          <p className="dict-p" style={{ color: '#999', fontStyle: 'italic' }}>Aún no hay respuestas registradas.</p>
        ) : (
          <ul className="dict-ul">
            {topAnswers.map(({ q, v }) => (
              <li key={q.id}>
                <strong>{q.question}</strong><br />
                <span style={{ color: '#555' }}>→ {v}</span>
              </li>
            ))}
          </ul>
        )}

        <h2 className="dict-h2">05 · Recomendación AXON</h2>
        <div className="dict-box">
          <h4>Propuesta de intervención</h4>
          <p>
            AXON propone construir un <strong>cerebro central de inteligencia empresarial 100% personalizado</strong> que se conecte a las herramientas actuales del cliente, unifique los datos operativos en una sola capa y active agentes de IA, automatizaciones y dashboards específicos al negocio.
          </p>
        </div>
        <p className="dict-p"><strong>Entregables clave:</strong></p>
        <ul className="dict-ul">
          <li>Visibilidad en tiempo real de la empresa completa</li>
          <li>Operación con accountability por área y persona</li>
          <li>Anticipación inteligente vía agentes de IA</li>
        </ul>

        <h2 className="dict-h2">06 · Proceso AXON (5 pasos)</h2>
        <ul className="dict-ul">
          <li><strong>01. NDA</strong> — Firmamos acuerdo de confidencialidad.</li>
          <li><strong>02. Maqueta Inicial</strong> — Construimos maqueta. Si te gusta → contrato + $50,000 MXN.</li>
          <li><strong>03. Maqueta Final</strong> — Con tu equipo directivo definimos alcance, hosting, IA y mantenimiento.</li>
          <li><strong>04. Cotización + GO</strong> — Si das el GO, entramos a ejecución.</li>
          <li><strong>05. Desarrollo</strong> — 50% anticipo. Entrega con capacitación y mantenimiento mensual.</li>
        </ul>

        <div className="dict-foot">
          <span>AXON · info@axonb2b.ai</span>
          <span>Bosque de Ciruelos 120, P8, Bosques de las Lomas, CDMX</span>
        </div>
      </div>

      {/* Side panel */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="card">
          <div className="card-header">
            <h3><FileText size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 6 }} /> Exportar dictamen</h3>
          </div>
          <div className="card-body">
            <p style={{ margin: 0, fontSize: 13, color: 'var(--fg-3)', lineHeight: 1.55 }}>
              Genera un PDF branded AXON listo para entregar al prospecto.
            </p>
            <button className="btn btn-primary mt-16" style={{ width: '100%', justifyContent: 'center' }} onClick={download}>
              <Download size={14} /> Descargar PDF
            </button>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3><Sparkles size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 6, color: 'var(--axon)' }} /> Resumen</h3>
          </div>
          <div className="card-body" style={{ fontSize: 13, color: 'var(--fg-2)' }}>
            <div className="flex-between mb-8"><span className="text-dim">Herramientas</span><strong className="text-axon">{selectedTools.length}</strong></div>
            <div className="flex-between mb-8"><span className="text-dim">Categorías</span><strong>{Object.keys(toolsByCat).length}</strong></div>
            <div className="flex-between mb-8"><span className="text-dim">Dolores activos</span><strong>{topPains.length}</strong></div>
            <div className="flex-between mb-8"><span className="text-dim">Preguntas</span><strong>{Object.values(diag.answers || {}).filter(v => v && String(v).trim()).length}/{DIAGNOSTIC_QUESTIONS.length}</strong></div>
            {diag.mainPain && (
              <>
                <div style={{ height: 1, background: 'var(--line-soft)', margin: '12px 0' }} />
                <div style={{ fontSize: 12, color: 'var(--fg-4)' }}>
                  Dolor principal: <strong style={{ color: 'var(--axon)' }}>{diag.mainPain}</strong>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
