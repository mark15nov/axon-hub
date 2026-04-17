import { useState } from 'react'
import { useStore } from '../../lib/store.js'
import { Check, ChevronRight, ChevronLeft } from '../ui/Icons.jsx'
import StepContext from './StepContext.jsx'
import StepTools from './StepTools.jsx'
import StepPains from './StepPains.jsx'
import StepQuestions from './StepQuestions.jsx'
import StepDictamen from './StepDictamen.jsx'

const DIAG_KEY = '_new_diagnostic'

const STEPS = [
  { key: 'contexto',  label: 'Perfil',          hint: 'Conocer al prospecto' },
  { key: 'tools',     label: 'Herramientas',     hint: 'Su stack actual' },
  { key: 'pains',     label: 'Dolor operativo',  hint: 'Dónde sangra' },
  { key: 'questions', label: 'Profundización',   hint: 'Preguntas clave' },
  { key: 'dictamen',  label: 'Dictamen',         hint: 'Entregable final' }
]

export default function DiagnosticoView() {
  const [step, setStep] = useState(0)
  const diag = useStore(s => s.diagnostics[DIAG_KEY] || {})

  const StepComponent = [StepContext, StepTools, StepPains, StepQuestions, StepDictamen][step]
  const progress = ((step + 1) / STEPS.length) * 100
  const clientName = diag.clientName || 'Nuevo prospecto'

  return (
    <div className="diag-wrap">
      {/* Header with logo + client name */}
      <div className="onb-header">
        <div className="onb-header-left">
          <img src="/axon-brain.png" alt="AXON" className="onb-logo" />
          <div>
            <div className="onb-header-title">Diagnóstico inteligente</div>
            <div className="onb-header-client">{clientName}</div>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="onb-progress-wrap">
        <div className="onb-progress-bar">
          <div className="onb-progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="onb-progress-steps">
          {STEPS.map((s, i) => (
            <button
              key={s.key}
              className={`onb-step-pill ${i === step ? 'active' : ''} ${i < step ? 'done' : ''}`}
              onClick={() => setStep(i)}
            >
              <span className="onb-step-num">
                {i < step ? <Check size={10} strokeWidth={3} /> : i + 1}
              </span>
              <span className="onb-step-label">{s.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Step header */}
      <div className="onb-step-header">
        <span className="onb-step-tag">Paso {step + 1} — {STEPS[step].hint}</span>
      </div>

      {/* Step content */}
      <StepComponent clientId={DIAG_KEY} />

      {/* Navigation */}
      <div className="mt-24" style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
        <button
          className="btn btn-ghost"
          onClick={() => setStep(s => Math.max(0, s - 1))}
          disabled={step === 0}
          style={{ opacity: step === 0 ? 0.4 : 1 }}
        >
          <ChevronLeft size={14} /> Anterior
        </button>
        <button
          className="btn btn-primary"
          onClick={() => setStep(s => Math.min(STEPS.length - 1, s + 1))}
          disabled={step === STEPS.length - 1}
          style={{ opacity: step === STEPS.length - 1 ? 0.4 : 1 }}
        >
          {step === STEPS.length - 2 ? 'Generar dictamen' : 'Siguiente'} <ChevronRight size={14} />
        </button>
      </div>
    </div>
  )
}
