import { create } from 'zustand'
import { supabase } from './supabase.js'

// Helper: generate IDs like before
const genId = (prefix) => `${prefix}_${Date.now()}`
const today = () => new Date().toISOString().slice(0, 10)

export const useStore = create((set, get) => ({
  // ---------- State ----------
  view: 'dashboard',
  pipelineMode: 'kanban',
  selectedClientId: null,
  loading: true,
  user: null,

  clients: [],
  projects: [],
  invoices: [],
  quotes: [],
  interactions: [],
  events: [],
  team: [],
  tickets: [],
  diagnostics: {},

  // ---------- Auth ----------
  setUser: (user) => set({ user }),

  signIn: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return { error }
    set({ user: data.user })
    await get().loadAll()
    return { data }
  },

  signUp: async (email, password) => {
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) return { error }
    return { data }
  },

  signOut: async () => {
    await supabase.auth.signOut()
    set({ user: null, clients: [], projects: [], invoices: [], quotes: [], interactions: [], events: [], team: [], tickets: [], diagnostics: {} })
  },

  // ---------- Load all data ----------
  loadAll: async () => {
    set({ loading: true })
    const [clients, projects, invoices, quotes, interactions, events, team, tickets, diagnostics] = await Promise.all([
      supabase.from('clients').select('*').order('created_at', { ascending: false }),
      supabase.from('projects').select('*').order('created_at', { ascending: false }),
      supabase.from('invoices').select('*'),
      supabase.from('quotes').select('*').order('date', { ascending: false }),
      supabase.from('interactions').select('*'),
      supabase.from('events').select('*'),
      supabase.from('team').select('*'),
      supabase.from('tickets').select('*').order('created_at', { ascending: false }),
      supabase.from('diagnostics').select('*')
    ])

    // Convert diagnostics array to object keyed by 'key'
    const diagObj = {}
    ;(diagnostics.data || []).forEach(d => { diagObj[d.key] = d.data })

    // Map DB columns to JS camelCase
    const mapClient = (c) => ({
      ...c,
      completedChecks: c.completed_checks || [],
      checkData: c.check_data || {},
      assignedTo: c.assigned_to,
      createdAt: c.created_at,
      updatedAt: c.updated_at
    })
    const mapProject = (p) => ({
      ...p,
      clientId: p.client_id,
      startDate: p.start_date,
      endDate: p.end_date,
      assignedTo: p.assigned_to,
      createdAt: p.created_at
    })
    const mapInvoice = (i) => ({
      ...i,
      clientId: i.client_id,
      dueDate: i.due_date,
      paidDate: i.paid_date
    })
    const mapQuote = (q) => ({
      ...q,
      clientId: q.client_id,
      validUntil: q.valid_until
    })
    const mapInteraction = (i) => ({ ...i, clientId: i.client_id })
    const mapEvent = (e) => ({ ...e, clientId: e.client_id })
    const mapTicket = (t) => ({
      ...t,
      clientId: t.client_id,
      assignedTo: t.assigned_to,
      createdAt: t.created_at,
      resolvedAt: t.resolved_at
    })

    set({
      clients: (clients.data || []).map(mapClient),
      projects: (projects.data || []).map(mapProject),
      invoices: (invoices.data || []).map(mapInvoice),
      quotes: (quotes.data || []).map(mapQuote),
      interactions: (interactions.data || []).map(mapInteraction),
      events: (events.data || []).map(mapEvent),
      team: team.data || [],
      tickets: (tickets.data || []).map(mapTicket),
      diagnostics: diagObj,
      loading: false
    })
  },

  // ---------- Views ----------
  setView: (view) => set({ view }),
  setPipelineMode: (mode) => set({ pipelineMode: mode }),
  selectClient: (id) => set({ selectedClientId: id }),

  // ---------- Clients ----------
  addClient: async (client) => {
    const id = genId('c')
    const row = {
      id,
      name: client.name,
      industry: client.industry || '',
      contact: client.contact || '',
      role: client.role || '',
      employees: client.employees || null,
      revenue: client.revenue || '',
      stage: 1,
      value: client.value || 0,
      completed_checks: [],
      check_data: {},
      notes: client.notes || '',
      created_at: today(),
      updated_at: today()
    }
    await supabase.from('clients').insert(row)
    set(s => ({ clients: [{ ...row, completedChecks: [], checkData: {}, createdAt: row.created_at, updatedAt: row.updated_at }, ...s.clients] }))
  },

  updateClient: async (clientId, patch) => {
    const dbPatch = {}
    if (patch.name !== undefined) dbPatch.name = patch.name
    if (patch.industry !== undefined) dbPatch.industry = patch.industry
    if (patch.contact !== undefined) dbPatch.contact = patch.contact
    if (patch.role !== undefined) dbPatch.role = patch.role
    if (patch.employees !== undefined) dbPatch.employees = patch.employees
    if (patch.revenue !== undefined) dbPatch.revenue = patch.revenue
    if (patch.stage !== undefined) dbPatch.stage = patch.stage
    if (patch.value !== undefined) dbPatch.value = patch.value
    if (patch.notes !== undefined) dbPatch.notes = patch.notes
    if (patch.assignedTo !== undefined) dbPatch.assigned_to = patch.assignedTo
    dbPatch.updated_at = today()
    await supabase.from('clients').update(dbPatch).eq('id', clientId)
    set(s => ({ clients: s.clients.map(c => c.id === clientId ? { ...c, ...patch, updatedAt: today() } : c) }))
  },

  moveClientToStage: async (clientId, stageId) => {
    await supabase.from('clients').update({ stage: stageId, updated_at: today() }).eq('id', clientId)
    set(s => ({ clients: s.clients.map(c => c.id === clientId ? { ...c, stage: stageId, updatedAt: today() } : c) }))
  },

  toggleCheck: async (clientId, checkId) => {
    const client = get().clients.find(c => c.id === clientId)
    if (!client) return
    const has = client.completedChecks.includes(checkId)
    const next = has ? client.completedChecks.filter(x => x !== checkId) : [...client.completedChecks, checkId]
    await supabase.from('clients').update({ completed_checks: next, updated_at: today() }).eq('id', clientId)
    set(s => ({ clients: s.clients.map(c => c.id === clientId ? { ...c, completedChecks: next, updatedAt: today() } : c) }))
  },

  setCheckData: async (clientId, checkId, patch) => {
    const client = get().clients.find(c => c.id === clientId)
    if (!client) return
    const checkData = { ...(client.checkData || {}), [checkId]: { ...(client.checkData?.[checkId] || {}), ...patch } }
    await supabase.from('clients').update({ check_data: checkData }).eq('id', clientId)
    set(s => ({ clients: s.clients.map(c => c.id === clientId ? { ...c, checkData } : c) }))
  },

  // ---------- Diagnóstico ----------
  updateDiagnostic: async (key, patch) => {
    const current = get().diagnostics[key] || {}
    const next = { ...current, ...patch }
    await supabase.from('diagnostics').upsert({ key, data: next })
    set(s => ({ diagnostics: { ...s.diagnostics, [key]: next } }))
  },

  setPainSeverity: async (key, painId, sev) => {
    const current = get().diagnostics[key] || {}
    const next = { ...current, pains: { ...(current.pains || {}), [painId]: sev } }
    await supabase.from('diagnostics').upsert({ key, data: next })
    set(s => ({ diagnostics: { ...s.diagnostics, [key]: next } }))
  },

  toggleTool: async (key, toolId) => {
    const current = get().diagnostics[key] || {}
    const tools = current.tools || []
    const next = { ...current, tools: tools.includes(toolId) ? tools.filter(t => t !== toolId) : [...tools, toolId] }
    await supabase.from('diagnostics').upsert({ key, data: next })
    set(s => ({ diagnostics: { ...s.diagnostics, [key]: next } }))
  },

  setAnswer: async (key, qId, value) => {
    const current = get().diagnostics[key] || {}
    const next = { ...current, answers: { ...(current.answers || {}), [qId]: value } }
    await supabase.from('diagnostics').upsert({ key, data: next })
    set(s => ({ diagnostics: { ...s.diagnostics, [key]: next } }))
  },

  // ---------- Projects ----------
  addProject: async (p) => {
    const id = genId('proj')
    const row = {
      id,
      client_id: p.clientId,
      name: p.name,
      status: p.status || 'planning',
      start_date: p.startDate || null,
      end_date: p.endDate || null,
      progress: 0,
      milestones: p.milestones || [],
      provider: p.provider || {},
      notes: p.notes || '',
      created_at: today()
    }
    await supabase.from('projects').insert(row)
    set(s => ({ projects: [{ ...row, clientId: row.client_id, startDate: row.start_date, endDate: row.end_date, createdAt: row.created_at }, ...s.projects] }))
  },

  updateProject: async (id, patch) => {
    const dbPatch = {}
    if (patch.status !== undefined) dbPatch.status = patch.status
    if (patch.progress !== undefined) dbPatch.progress = patch.progress
    if (patch.milestones !== undefined) dbPatch.milestones = patch.milestones
    if (patch.assignedTo !== undefined) dbPatch.assigned_to = patch.assignedTo
    if (patch.notes !== undefined) dbPatch.notes = patch.notes
    if (patch.endDate !== undefined) dbPatch.end_date = patch.endDate
    await supabase.from('projects').update(dbPatch).eq('id', id)
    set(s => ({ projects: s.projects.map(p => p.id === id ? { ...p, ...patch } : p) }))
  },

  toggleMilestone: async (projectId, milestoneId) => {
    const project = get().projects.find(p => p.id === projectId)
    if (!project) return
    const ms = project.milestones.map(m => m.id === milestoneId ? { ...m, done: !m.done, date: !m.done ? today() : '' } : m)
    const progress = Math.round((ms.filter(m => m.done).length / ms.length) * 100) || 0
    await supabase.from('projects').update({ milestones: ms, progress }).eq('id', projectId)
    set(s => ({ projects: s.projects.map(p => p.id === projectId ? { ...p, milestones: ms, progress } : p) }))
  },

  // ---------- Invoices ----------
  addInvoice: async (inv) => {
    const id = genId('inv')
    const row = { id, client_id: inv.clientId, concept: inv.concept, amount: inv.amount, status: inv.status || 'quoted', date: inv.date || today(), due_date: inv.dueDate || null, paid_date: inv.paidDate || null }
    await supabase.from('invoices').insert(row)
    set(s => ({ invoices: [...s.invoices, { ...row, clientId: row.client_id, dueDate: row.due_date, paidDate: row.paid_date }] }))
  },

  updateInvoice: async (id, patch) => {
    const dbPatch = {}
    if (patch.status !== undefined) dbPatch.status = patch.status
    if (patch.paidDate !== undefined) dbPatch.paid_date = patch.paidDate
    if (patch.amount !== undefined) dbPatch.amount = patch.amount
    await supabase.from('invoices').update(dbPatch).eq('id', id)
    set(s => ({ invoices: s.invoices.map(i => i.id === id ? { ...i, ...patch } : i) }))
  },

  // ---------- Quotes ----------
  addQuote: async (q) => {
    const id = genId('qt')
    const row = { id, client_id: q.clientId, title: q.title, items: q.items, total: q.total, status: q.status || 'draft', date: q.date || today(), valid_until: q.validUntil || null, notes: q.notes || '' }
    await supabase.from('quotes').insert(row)
    set(s => ({ quotes: [{ ...row, clientId: row.client_id, validUntil: row.valid_until }, ...s.quotes] }))
  },

  updateQuote: async (id, patch) => {
    const dbPatch = {}
    if (patch.status !== undefined) dbPatch.status = patch.status
    await supabase.from('quotes').update(dbPatch).eq('id', id)
    set(s => ({ quotes: s.quotes.map(q => q.id === id ? { ...q, ...patch } : q) }))
  },

  deleteQuote: async (id) => {
    await supabase.from('quotes').delete().eq('id', id)
    set(s => ({ quotes: s.quotes.filter(q => q.id !== id) }))
  },

  approveQuote: async (quoteId) => {
    const q = get().quotes.find(x => x.id === quoteId)
    if (!q) return
    // Update quote status
    await supabase.from('quotes').update({ status: 'approved' }).eq('id', quoteId)
    // Create invoice
    const invId = genId('inv')
    const invRow = { id: invId, client_id: q.clientId, concept: `Cotización: ${q.title || 'Sin título'}`, amount: q.total, status: 'invoiced', date: today() }
    await supabase.from('invoices').insert(invRow)
    set(s => ({
      quotes: s.quotes.map(x => x.id === quoteId ? { ...x, status: 'approved' } : x),
      invoices: [...s.invoices, { ...invRow, clientId: invRow.client_id }]
    }))
  },

  // ---------- CRM ----------
  addInteraction: async (int) => {
    const id = genId('int')
    const row = { id, client_id: int.clientId, type: int.type, date: int.date || today(), note: int.note }
    await supabase.from('interactions').insert(row)
    set(s => ({ interactions: [...s.interactions, { ...row, clientId: row.client_id }] }))
  },

  // ---------- Calendar ----------
  addEvent: async (ev) => {
    const id = genId('ev')
    const row = { id, title: ev.title, date: ev.date, time: ev.time, type: ev.type, client_id: ev.clientId || null, notes: ev.notes || '' }
    await supabase.from('events').insert(row)
    set(s => ({ events: [...s.events, { ...row, clientId: row.client_id }] }))
  },

  deleteEvent: async (id) => {
    await supabase.from('events').delete().eq('id', id)
    set(s => ({ events: s.events.filter(e => e.id !== id) }))
  },

  // ---------- Team ----------
  addTeamMember: async (m) => {
    const id = genId('tm')
    const row = { id, name: m.name, role: m.role, email: m.email || '', color: m.color || '#F4C828' }
    await supabase.from('team').insert(row)
    set(s => ({ team: [...s.team, row] }))
  },

  deleteTeamMember: async (id) => {
    await supabase.from('team').delete().eq('id', id)
    set(s => ({ team: s.team.filter(m => m.id !== id) }))
  },

  // ---------- Tickets ----------
  addTicket: async (t) => {
    const id = genId('tk')
    const row = { id, client_id: t.clientId, title: t.title, description: t.description || '', priority: t.priority || 'medium', status: 'open', assigned_to: t.assignedTo || null, created_at: today() }
    await supabase.from('tickets').insert(row)
    set(s => ({ tickets: [{ ...row, clientId: row.client_id, assignedTo: row.assigned_to, createdAt: row.created_at }, ...s.tickets] }))
  },

  updateTicket: async (id, patch) => {
    const dbPatch = {}
    if (patch.status !== undefined) dbPatch.status = patch.status
    if (patch.resolvedAt !== undefined) dbPatch.resolved_at = patch.resolvedAt
    if (patch.assignedTo !== undefined) dbPatch.assigned_to = patch.assignedTo
    await supabase.from('tickets').update(dbPatch).eq('id', id)
    set(s => ({ tickets: s.tickets.map(t => t.id === id ? { ...t, ...patch } : t) }))
  }
}))
