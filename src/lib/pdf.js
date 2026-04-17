import jsPDF from 'jspdf'
import { TOOLS } from '../data/tools.js'
import { PAIN_POINTS } from '../data/painPoints.js'
import { DIAGNOSTIC_QUESTIONS } from '../data/aiQuestions.js'

// Paleta AXON
const AXON = '#F4C828'
const BLACK = '#0A0A0B'
const GRAY = '#555555'
const LIGHT = '#888888'

export function generateDictamenPDF(client, diag) {
  const doc = new jsPDF({ unit: 'pt', format: 'letter' })
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()
  const M = 48 // margin

  let y = M

  const line = (color = '#DDDDDD', yy = y) => {
    doc.setDrawColor(color)
    doc.setLineWidth(0.5)
    doc.line(M, yy, W - M, yy)
  }

  const ensureSpace = (needed) => {
    if (y + needed > H - M) {
      doc.addPage()
      y = M
    }
  }

  // ---------- HEADER ----------
  doc.setFillColor(BLACK)
  doc.rect(M, y, 44, 44, 'F')
  doc.setTextColor(AXON)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(22)
  doc.text('A', M + 22, y + 30, { align: 'center' })

  doc.setTextColor(BLACK)
  doc.setFontSize(24)
  doc.text('AXON', M + 58, y + 22)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.setTextColor(LIGHT)
  doc.text('INTELIGENCIA EMPRESARIAL · A LA MEDIDA', M + 58, y + 36)

  doc.setFontSize(9)
  doc.setTextColor(GRAY)
  const today = new Date().toLocaleDateString('es-MX', { day: '2-digit', month: 'long', year: 'numeric' })
  doc.text(`Dictamen preparado · ${today}`, W - M, y + 22, { align: 'right' })
  doc.text('Confidencial — Uso exclusivo del cliente', W - M, y + 34, { align: 'right' })

  y += 60
  doc.setDrawColor(AXON)
  doc.setLineWidth(2.5)
  doc.line(M, y, W - M, y)
  y += 20

  // ---------- TITLE ----------
  doc.setTextColor(BLACK)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(22)
  doc.text('Dictamen de Diagnóstico', M, y)
  y += 22
  doc.setFontSize(13)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(GRAY)
  doc.text(client.name || 'Cliente', M, y)
  y += 18
  doc.setFontSize(10)
  doc.setTextColor(LIGHT)
  doc.text(`${client.industry || ''} · ${client.employees || '—'} empleados · ${client.revenue || '—'}`, M, y)
  y += 24

  // ---------- 1. RESUMEN EJECUTIVO ----------
  sectionTitle(doc, '01 · Resumen Ejecutivo', y); y += 20
  const resumen = `${client.name} es una empresa de ${client.industry || 'sector identificado'} con ${client.employees || 'N/A'} empleados y facturación anual de ${client.revenue || 'N/A'}. Tras el diagnóstico inicial, AXON identifica oportunidades claras de unificación de información, automatización de procesos manuales y activación de inteligencia operativa a través de agentes de IA y dashboards personalizados.`
  y = paragraph(doc, resumen, M, y, W - M*2) + 8

  if (diag?.contexto) {
    y = paragraph(doc, 'Contexto del cliente: ' + diag.contexto, M, y, W - M*2) + 8
  }
  if (diag?.objetivos) {
    y = paragraph(doc, 'Objetivos declarados: ' + diag.objetivos, M, y, W - M*2) + 8
  }
  y += 10

  // ---------- 2. PAIN POINTS ----------
  ensureSpace(120)
  sectionTitle(doc, '02 · Dolores Operativos Priorizados', y); y += 20

  const pains = Object.entries(diag?.pains || {})
    .filter(([_, sev]) => sev > 0)
    .sort((a,b) => b[1] - a[1])
    .slice(0, 5)

  if (pains.length === 0) {
    y = paragraph(doc, 'No se registraron dolores priorizados en esta sesión.', M, y, W - M*2, LIGHT) + 8
  } else {
    pains.forEach(([id, sev], idx) => {
      const p = PAIN_POINTS.find(x => x.id === id)
      if (!p) return
      ensureSpace(50)
      doc.setFillColor(AXON)
      doc.rect(M, y - 2, 3, 16, 'F')
      doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(BLACK)
      doc.text(`${idx + 1}. ${p.title}`, M + 10, y + 8)
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(GRAY)
      doc.text(`Severidad: ${sev}/5`, W - M, y + 8, { align: 'right' })
      y += 16
      y = paragraph(doc, p.description, M + 10, y, W - M*2 - 10, GRAY, 9) + 8
    })
  }
  y += 6

  // ---------- 3. STACK ACTUAL ----------
  ensureSpace(120)
  sectionTitle(doc, '03 · Stack Tecnológico Detectado', y); y += 20
  const selectedTools = (diag?.tools || []).map(id => TOOLS.find(t => t.id === id)).filter(Boolean)
  if (selectedTools.length === 0) {
    y = paragraph(doc, 'No se registraron herramientas en esta sesión.', M, y, W - M*2, LIGHT) + 8
  } else {
    y = paragraph(doc, `Se identificaron ${selectedTools.length} herramientas en uso activo, distribuidas en ${new Set(selectedTools.map(t => t.cat)).size} categorías. AXON se conectará a cada una sin requerir que el equipo migre o cambie su forma de trabajar.`, M, y, W - M*2) + 10

    const byCat = selectedTools.reduce((acc, t) => {
      acc[t.cat] = acc[t.cat] || []; acc[t.cat].push(t.name); return acc
    }, {})
    Object.entries(byCat).forEach(([cat, names]) => {
      ensureSpace(22)
      doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(BLACK)
      doc.text(cat.toUpperCase(), M, y)
      doc.setFont('helvetica', 'normal'); doc.setTextColor(GRAY)
      const txt = names.join(' · ')
      y = paragraph(doc, txt, M + 90, y - 8, W - M*2 - 90, GRAY, 9) + 6
    })
  }
  y += 8

  // ---------- 4. INSIGHTS AI ----------
  ensureSpace(120)
  sectionTitle(doc, '04 · Respuestas Clave del Diagnóstico', y); y += 20
  const answers = Object.entries(diag?.answers || {}).filter(([_, v]) => v && String(v).trim())
  if (answers.length === 0) {
    y = paragraph(doc, 'No se registraron respuestas en esta sesión.', M, y, W - M*2, LIGHT) + 8
  } else {
    answers.slice(0, 8).forEach(([qid, val]) => {
      const q = DIAGNOSTIC_QUESTIONS.find(x => x.id === qid)
      if (!q) return
      ensureSpace(40)
      doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(BLACK)
      y = paragraph(doc, q.question, M, y, W - M*2, BLACK, 9, 'bold') + 2
      doc.setFont('helvetica', 'normal'); doc.setTextColor(GRAY)
      y = paragraph(doc, '→ ' + String(val), M + 10, y, W - M*2 - 10, GRAY, 9) + 8
    })
  }
  y += 8

  // ---------- 5. RECOMENDACIÓN ----------
  ensureSpace(200)
  sectionTitle(doc, '05 · Recomendación AXON', y); y += 20

  // Caja amarilla destacada
  const boxStart = y
  doc.setFillColor(249, 246, 235)
  doc.rect(M, y, W - M*2, 110, 'F')
  doc.setFillColor(AXON)
  doc.rect(M, y, 4, 110, 'F')
  doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(BLACK)
  doc.text('PROPUESTA DE INTERVENCIÓN', M + 14, y + 18)
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(GRAY)
  const rec = 'AXON propone construir un cerebro central de inteligencia empresarial 100% personalizado que se conecte a las herramientas actuales del cliente, unifique los datos operativos en una sola capa y active agentes de IA, automatizaciones y dashboards específicos al negocio.'
  paragraph(doc, rec, M + 14, y + 26, W - M*2 - 24, GRAY, 9)

  doc.setFont('helvetica', 'bold'); doc.setTextColor(BLACK); doc.setFontSize(9)
  doc.text('Entregables clave:', M + 14, y + 74)
  doc.setFont('helvetica', 'normal'); doc.setTextColor(GRAY)
  doc.text('•  Visibilidad en tiempo real de la empresa completa', M + 22, y + 86)
  doc.text('•  Operación con accountability por área y persona', M + 22, y + 96)
  doc.text('•  Anticipación inteligente vía agentes de IA', M + 22, y + 106)
  y = boxStart + 120

  // ---------- 6. PROCESO ----------
  ensureSpace(130)
  sectionTitle(doc, '06 · Proceso AXON (5 pasos)', y); y += 20
  const steps = [
    { n: '01', t: 'NDA', d: 'Firmamos acuerdo de confidencialidad para recibir tu información con total seguridad.' },
    { n: '02', t: 'Maqueta Inicial', d: 'Construimos una maqueta para validar alineación. Si te gusta → contrato + $50,000 MXN.' },
    { n: '03', t: 'Maqueta Final', d: 'Desarrollamos la maqueta final con tu equipo directivo y definimos alcance, hosting, IA y mantenimiento.' },
    { n: '04', t: 'Cotización + GO', d: 'Cotización y tiempos. Si das el GO, entramos a ejecución.' },
    { n: '05', t: 'Desarrollo', d: 'Anticipo del 50% y arrancamos el desarrollo. Entrega con capacitación y mantenimiento mensual.' }
  ]
  steps.forEach(s => {
    ensureSpace(40)
    doc.setFont('helvetica', 'bold'); doc.setTextColor(AXON); doc.setFontSize(11)
    doc.text(s.n, M, y + 8)
    doc.setTextColor(BLACK); doc.setFontSize(10)
    doc.text(s.t, M + 24, y + 8)
    doc.setFont('helvetica', 'normal'); doc.setTextColor(GRAY); doc.setFontSize(9)
    y = paragraph(doc, s.d, M + 24, y + 12, W - M*2 - 24, GRAY, 9) + 10
  })

  // ---------- FOOTER en cada página ----------
  const pageCount = doc.internal.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setDrawColor('#EEEEEE')
    doc.setLineWidth(0.5)
    doc.line(M, H - 36, W - M, H - 36)
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(LIGHT)
    doc.text('AXON · info@axonb2b.ai · Bosque de Ciruelos 120, Piso 8, Bosques de las Lomas, CDMX', M, H - 22)
    doc.text(`Página ${i} de ${pageCount}`, W - M, H - 22, { align: 'right' })
  }

  return doc
}

function sectionTitle(doc, text, y) {
  const W = doc.internal.pageSize.getWidth()
  const M = 48
  doc.setFillColor(AXON)
  doc.rect(M, y - 4, 4, 18, 'F')
  doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.setTextColor(BLACK)
  doc.text(text, M + 12, y + 8)
  doc.setDrawColor('#EEEEEE')
  doc.setLineWidth(0.3)
  doc.line(M, y + 16, W - M, y + 16)
}

function paragraph(doc, text, x, y, maxWidth, color = GRAY, size = 10, weight = 'normal') {
  doc.setFont('helvetica', weight); doc.setFontSize(size); doc.setTextColor(color)
  const lines = doc.splitTextToSize(text, maxWidth)
  lines.forEach((ln, i) => doc.text(ln, x, y + 12 + i * (size * 1.3)))
  return y + 12 + lines.length * (size * 1.3)
}
