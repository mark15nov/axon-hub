import { useState } from 'react'
import { DIAGNOSTIC_QUESTIONS } from '../../data/aiQuestions.js'
import { useStore } from '../../lib/store.js'
import { ChevronLeft, ChevronRight, Check } from '../ui/Icons.jsx'

export default function StepQuestions({ clientId }) {
  const diag = useStore(s => s.diagnostics[clientId] || {})
  const setAnswer = useStore(s => s.setAnswer)
  const answers = diag.answers || {}
  const [idx, setIdx] = useState(0)

  const q = DIAGNOSTIC_QUESTIONS[idx]
  const val = answers[q.id] || ''
  const answeredCount = Object.values(answers).filter(v => v && String(v).trim()).length
  const total = DIAGNOSTIC_QUESTIONS.length

  function goNext() {
    if (idx < total - 1) setIdx(idx + 1)
  }

  function goPrev() {
    if (idx > 0) setIdx(idx - 1)
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey && q.kind !== 'textarea') {
      e.preventDefault()
      goNext()
    }
  }

  return (
    <div>
      <p className="onb-hint">
        Preguntas clave para afinar el dictamen.
        <span className="onb-counter">{answeredCount}/{total} respondidas</span>
      </p>

      {/* Question dots */}
      <div className="onb-q-dots">
        {DIAGNOSTIC_QUESTIONS.map((question, i) => {
          const answered = answers[question.id] && String(answers[question.id]).trim()
          return (
            <button
              key={question.id}
              className={`onb-q-dot ${i === idx ? 'active' : ''} ${answered ? 'answered' : ''}`}
              onClick={() => setIdx(i)}
              title={`Pregunta ${i + 1}`}
            />
          )
        })}
      </div>

      {/* Single question */}
      <div className="onb-q-card">
        <div className="onb-q-meta">
          <span className="chip" style={{ fontSize: 10 }}>{q.category}</span>
          <span style={{ fontSize: 11, color: 'var(--fg-4)' }}>{idx + 1} / {total}</span>
        </div>

        <h3 className="onb-q-title">{q.question}</h3>
        <p className="onb-q-hint">{q.hint}</p>

        <div className="mt-12">
          {q.kind === 'textarea' && (
            <textarea
              className="textarea"
              value={val}
              onChange={e => setAnswer(clientId, q.id, e.target.value)}
              onKeyDown={handleKey}
              placeholder="Escribe la respuesta del cliente…"
              autoFocus
            />
          )}
          {q.kind === 'text' && (
            <input
              className="input"
              value={val}
              onChange={e => setAnswer(clientId, q.id, e.target.value)}
              onKeyDown={handleKey}
              placeholder="Respuesta…"
              autoFocus
            />
          )}
          {q.kind === 'number' && (
            <input
              className="input"
              type="number"
              value={val}
              onChange={e => setAnswer(clientId, q.id, e.target.value)}
              onKeyDown={handleKey}
              placeholder="0"
              autoFocus
            />
          )}
          {q.kind === 'select' && (
            <div className="onb-q-options">
              {q.options.map(o => (
                <button
                  key={o}
                  className={`onb-q-option ${val === o ? 'selected' : ''}`}
                  onClick={() => {
                    setAnswer(clientId, q.id, o)
                    if (idx < total - 1) setTimeout(() => setIdx(idx + 1), 200)
                  }}
                >
                  {val === o && <Check size={12} />}
                  {o}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Prev / Next within questions */}
        <div className="onb-q-nav">
          <button className="btn btn-ghost" onClick={goPrev} disabled={idx === 0} style={{ opacity: idx === 0 ? 0.3 : 1, fontSize: 12 }}>
            <ChevronLeft size={12} /> Anterior
          </button>
          {q.kind !== 'textarea' && (
            <span style={{ fontSize: 11, color: 'var(--fg-4)' }}>Enter ↵</span>
          )}
          <button className="btn btn-ghost" onClick={goNext} disabled={idx === total - 1} style={{ opacity: idx === total - 1 ? 0.3 : 1, fontSize: 12 }}>
            Siguiente <ChevronRight size={12} />
          </button>
        </div>
      </div>
    </div>
  )
}
