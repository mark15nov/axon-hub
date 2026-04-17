// Las 13 etapas del pipeline AXON
// Checklist item types:
//   check    — simple checkbox
//   date     — needs a date (reunión, deadline)
//   sign     — firma / aprobación
//   payment  — pago con monto
//   evidence — requiere evidencia (nota, link, archivo)

export const STAGES = [
  {
    id: 1,
    key: 'prospecto',
    title: 'Prospecto',
    description: 'Empresa identificada con potencial ICP (50-250 empleados, $50-200M MXN).',
    checklist: [
      { id: 'p1', label: 'Validar tamaño y facturación (ICP)', type: 'check' },
      { id: 'p2', label: 'Identificar decisor (CEO / Dueño / C-level)', type: 'check' },
      { id: 'p3', label: 'Investigar industria y stack tecnológico', type: 'evidence' },
      { id: 'p4', label: 'Preparar ficha de contacto en HUB', type: 'check' }
    ]
  },
  {
    id: 2,
    key: 'reunion-inicial',
    title: 'Reunión Inicial',
    description: 'Se presenta AXON, se escuchan pain points y se valida interés real.',
    checklist: [
      { id: 'r1', label: 'Agendar reunión con decisor', type: 'date' },
      { id: 'r2', label: 'Presentar pitch de 3 tiempos', type: 'check' },
      { id: 'r3', label: 'Mapear dolores emocionales del dueño', type: 'evidence' },
      { id: 'r4', label: 'Confirmar interés de avanzar a NDA', type: 'check' }
    ]
  },
  {
    id: 3,
    key: 'nda',
    title: 'Firma de NDA',
    description: 'Acuerdo de confidencialidad para recibir información sensible.',
    checklist: [
      { id: 'n1', label: 'Enviar NDA al cliente', type: 'date' },
      { id: 'n2', label: 'Firma digital por ambas partes', type: 'sign' },
      { id: 'n3', label: 'Archivar NDA en expediente', type: 'evidence' }
    ]
  },
  {
    id: 4,
    key: 'info',
    title: 'Recibimos Información',
    description: 'El cliente comparte brief, organigrama, stack actual y procesos críticos.',
    checklist: [
      { id: 'i1', label: 'Recibir organigrama y áreas clave', type: 'evidence' },
      { id: 'i2', label: 'Listar herramientas actuales', type: 'check' },
      { id: 'i3', label: 'Identificar procesos manuales y pain points', type: 'evidence' },
      { id: 'i4', label: 'Consolidar brief en HUB AXON', type: 'check' }
    ]
  },
  {
    id: 5,
    key: 'maqueta',
    title: 'Envío de Maquetas',
    description: 'Se entrega maqueta inicial para validar alineación y dirección técnica.',
    checklist: [
      { id: 'm1', label: 'Diseñar maqueta inicial del cerebro central', type: 'check' },
      { id: 'm2', label: 'Presentar maqueta al cliente', type: 'date' },
      { id: 'm3', label: 'Recibir feedback y ajustar', type: 'evidence' },
      { id: 'm4', label: 'Validar alineación visual y funcional', type: 'sign' }
    ]
  },
  {
    id: 6,
    key: 'autorizacion',
    title: 'Autorización + OT',
    description: 'Firma de contrato y pago del FEE INICIAL de $50,000 MXN.',
    checklist: [
      { id: 'a1', label: 'Enviar contrato y orden de trabajo', type: 'date' },
      { id: 'a2', label: 'Firma de contrato', type: 'sign' },
      { id: 'a3', label: 'Recibir FEE INICIAL ($50,000 MXN)', type: 'payment' },
      { id: 'a4', label: 'Kickoff interno con equipo AXON', type: 'date' }
    ]
  },
  {
    id: 7,
    key: 'diagnostico-proveedor',
    title: 'Diagnóstico con Proveedor',
    description: 'El programador asignado hace diagnóstico técnico profundo.',
    checklist: [
      { id: 'dp1', label: 'Asignar programador líder', type: 'check' },
      { id: 'dp2', label: 'Sesiones con áreas clave del cliente', type: 'date' },
      { id: 'dp3', label: 'Definir arquitectura e integraciones', type: 'evidence' },
      { id: 'dp4', label: 'Documentar requerimientos técnicos', type: 'evidence' }
    ]
  },
  {
    id: 8,
    key: 'cotiza-proveedor',
    title: 'Cotiza Proveedor',
    description: 'Cotización técnica detallada con tiempos y recursos.',
    checklist: [
      { id: 'cp1', label: 'Recibir desglose de horas y módulos', type: 'evidence' },
      { id: 'cp2', label: 'Validar tiempos de entrega', type: 'date' },
      { id: 'cp3', label: 'Confirmar tecnologías e infraestructura', type: 'check' }
    ]
  },
  {
    id: 9,
    key: 'cotiza-axon',
    title: 'Cotiza AXON',
    description: 'Cotización final al cliente (desarrollo + mantenimiento mensual).',
    checklist: [
      { id: 'ca1', label: 'Consolidar costos + margen AXON', type: 'check' },
      { id: 'ca2', label: 'Incluir fee de mantenimiento mensual', type: 'check' },
      { id: 'ca3', label: 'Preparar propuesta ejecutiva', type: 'evidence' },
      { id: 'ca4', label: 'Presentar cotización al cliente', type: 'date' }
    ]
  },
  {
    id: 10,
    key: 'aprobacion',
    title: 'Aprobación + 50% Anticipo',
    description: 'EL GO. Cliente firma aprobación y paga 50% de anticipo.',
    checklist: [
      { id: 'ap1', label: 'Recibir firma de aprobación', type: 'sign' },
      { id: 'ap2', label: 'Emitir factura del 50% anticipo', type: 'evidence' },
      { id: 'ap3', label: 'Confirmar pago recibido', type: 'payment' },
      { id: 'ap4', label: 'Iniciar proyecto formalmente', type: 'date' }
    ]
  },
  {
    id: 11,
    key: 'ejecucion',
    title: 'En Ejecución',
    description: 'Construcción del sistema de inteligencia empresarial.',
    checklist: [
      { id: 'e1', label: 'Sprints semanales con cliente', type: 'date' },
      { id: 'e2', label: 'Integración con herramientas actuales', type: 'check' },
      { id: 'e3', label: 'Activación de agentes de IA', type: 'check' },
      { id: 'e4', label: 'Dashboards por área', type: 'check' },
      { id: 'e5', label: 'QA y testing con equipo del cliente', type: 'evidence' }
    ]
  },
  {
    id: 12,
    key: 'liquida',
    title: 'Liquida 50%',
    description: 'Entrega final y pago del 50% restante.',
    checklist: [
      { id: 'l1', label: 'Entrega final del sistema', type: 'sign' },
      { id: 'l2', label: 'Capacitación al equipo del cliente', type: 'date' },
      { id: 'l3', label: 'Emitir factura final 50%', type: 'evidence' },
      { id: 'l4', label: 'Confirmar pago y cierre', type: 'payment' }
    ]
  },
  {
    id: 13,
    key: 'mantenimiento',
    title: 'Mantenimiento Mensual',
    description: 'Soporte, mejoras continuas y evolución del cerebro central.',
    checklist: [
      { id: 'mt1', label: 'Contrato de mantenimiento activo', type: 'sign' },
      { id: 'mt2', label: 'Facturación mensual automática', type: 'payment' },
      { id: 'mt3', label: 'Reunión trimestral de revisión', type: 'date' },
      { id: 'mt4', label: 'Roadmap de mejoras', type: 'evidence' }
    ]
  }
]

export const stageById = (id) => STAGES.find(s => s.id === id)
