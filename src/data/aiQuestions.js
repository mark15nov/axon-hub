// Preguntas de diagnóstico generadas por la "IA AXON"
// Estas preguntas se activan contextualmente según herramientas e industria
export const DIAGNOSTIC_QUESTIONS = [
  {
    id: 'q1',
    category: 'Operación',
    question: '¿Cuántas veces al día el dueño/CEO recibe llamadas para aprobar cosas operativas?',
    hint: 'Mide qué tanto depende la operación del decisor.',
    kind: 'text'
  },
  {
    id: 'q2',
    category: 'Operación',
    question: 'Si el dueño se va una semana de viaje sin señal, ¿qué se cae primero?',
    hint: 'Identifica el proceso crítico no-delegado.',
    kind: 'text'
  },
  {
    id: 'q3',
    category: 'Sistemas',
    question: '¿Cuántas herramientas / sistemas distintos usa la empresa hoy?',
    hint: 'Cuenta Excel, CRM, WhatsApp, ERP, Drive, sistemas propios, etc.',
    kind: 'number'
  },
  {
    id: 'q4',
    category: 'Sistemas',
    question: '¿Cuáles son los 3 procesos donde más se pierde información?',
    hint: 'Lista los puntos ciegos actuales.',
    kind: 'textarea'
  },
  {
    id: 'q5',
    category: 'Datos',
    question: '¿En cuánto tiempo puede saber cuánto vendió ayer, por producto y por vendedor?',
    hint: 'Mide la latencia actual de información.',
    kind: 'select',
    options: ['Tiempo real', 'En minutos', 'En horas', 'Al día siguiente', 'Varios días', 'No se puede saber']
  },
  {
    id: 'q6',
    category: 'Datos',
    question: '¿Qué decisión importante tomó esta semana sin tener todos los datos?',
    hint: 'Revela el costo real de la falta de visibilidad.',
    kind: 'textarea'
  },
  {
    id: 'q7',
    category: 'Accountability',
    question: '¿Cómo mide hoy el desempeño de cada área?',
    hint: 'KPIs actuales, si existen.',
    kind: 'textarea'
  },
  {
    id: 'q8',
    category: 'Accountability',
    question: '¿Cuándo fue la última vez que un error humano costó dinero real? ¿Cuánto?',
    hint: 'Cuantifica el dolor operativo.',
    kind: 'textarea'
  },
  {
    id: 'q9',
    category: 'Anticipación',
    question: '¿Qué problema recurrente le estalla cada mes que ya debería poder prevenir?',
    hint: 'Identifica candidatos obvios para IA predictiva.',
    kind: 'textarea'
  },
  {
    id: 'q10',
    category: 'Anticipación',
    question: 'Si un agente de IA pudiera alertarle de UNA cosa antes de que pase, ¿qué sería?',
    hint: 'Dibuja el primer agente AXON que se va a construir.',
    kind: 'textarea'
  },
  {
    id: 'q11',
    category: 'Negocio',
    question: '¿Cuál es el área que más le quita tiempo hoy y menos le genera?',
    hint: 'Prioriza dónde AXON genera ROI más rápido.',
    kind: 'text'
  },
  {
    id: 'q12',
    category: 'Negocio',
    question: '¿Qué pasaría si mañana pudiera ver su empresa entera en un solo tablero?',
    hint: 'Ancla la visión AXON en un deseo concreto.',
    kind: 'textarea'
  }
]

export const CATEGORIES = ['Operación', 'Sistemas', 'Datos', 'Accountability', 'Anticipación', 'Negocio']
