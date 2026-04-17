# AXON HUB

HUB interno de AXON — sistema de gestión de pipeline de clientes y diagnóstico inteligente.

> **"Tu empresa ya tiene los datos. Solo le falta el cerebro."**

## ¿Qué incluye?

### 🗂️ Pipeline de clientes (13 etapas)
- **Vista Kanban** con drag & drop entre etapas
- **Vista vertical** por cliente con timeline, checklists de documentos, fechas y progreso
- Agregar nuevos clientes al pipeline
- Búsqueda en tiempo real
- Persistencia automática en localStorage

### 🩺 Diagnóstico inteligente (5 pasos)
1. **Contexto** del cliente (industria, decisor, objetivos)
2. **Herramientas** que usa hoy (40+ herramientas pre-catalogadas)
3. **Dolores** priorizados por severidad
4. **Preguntas generadas por IA AXON** (12 preguntas contextuales)
5. **Dictamen final** con preview en vivo y **exportación a PDF** branded AXON

## Stack técnico
- React 18 + Vite 5
- Zustand (state + persist)
- @dnd-kit (drag & drop)
- jsPDF (generación de dictamen)
- Lucide React (iconografía)

## Cómo correr

```bash
npm install
npm run dev
```

Abre http://localhost:5173

## Build para producción

```bash
npm run build
npm run preview
```

## Estructura

```
src/
├── App.jsx                    # Shell principal
├── main.jsx                   # Entry point
├── styles/global.css          # Design system AXON completo
├── lib/
│   ├── store.js               # Zustand (clients + diagnostics + view state)
│   └── pdf.js                 # Generador de dictamen PDF branded AXON
├── data/
│   ├── stages.js              # Las 13 etapas del pipeline con checklists
│   ├── clients.js             # Clientes demo
│   ├── tools.js               # Catálogo de herramientas
│   ├── painPoints.js          # 7 dolores operativos AXON
│   └── aiQuestions.js         # 12 preguntas de diagnóstico
└── components/
    ├── Sidebar.jsx
    ├── Topbar.jsx
    ├── ui/Icons.jsx
    ├── pipeline/
    │   ├── PipelineView.jsx
    │   ├── KanbanBoard.jsx
    │   ├── KanbanColumn.jsx
    │   ├── ClientCard.jsx
    │   ├── VerticalView.jsx
    │   └── AddClientModal.jsx
    └── diagnostico/
        ├── DiagnosticoView.jsx
        ├── StepContext.jsx
        ├── StepTools.jsx
        ├── StepPains.jsx
        ├── StepQuestions.jsx
        └── StepDictamen.jsx
```

## Marca

- **Color primario:** `#F4C828` (amarillo AXON)
- **Base:** Dark charcoal `#0A0A0B`
- **Tipografía:** Inter (UI) · JetBrains Mono (código)
- **Contacto:** info@axonb2b.ai
- **Oficina:** Bosque de Ciruelos 120, Piso 8, Bosques de las Lomas, 11700, CDMX

## Las 13 etapas del pipeline

1. Prospecto
2. Reunión Inicial
3. Firma de NDA
4. Recibimos Información
5. Envío de Maquetas
6. Autorización + OT (FEE INICIAL $50,000)
7. Diagnóstico con Proveedor
8. Cotiza Proveedor
9. Cotiza AXON
10. Aprobación + 50% Anticipo ("EL GO")
11. En Ejecución
12. Liquida 50%
13. Mantenimiento Mensual

---

**AXON** · No reemplazamos sistemas. Los conectamos.
