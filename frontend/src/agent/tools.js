import { api } from '../services/api';
import { demoProvider } from '../services/demoProvider';

// Every executor returns { ok, live, data } — `live:false` = demo fallback, visibly badged in the UI.

const wrap = (liveFn, demoFn) => async (args) => {
  try { const { data } = await liveFn(args); return { ok: true, live: true, data }; }
  catch {
    try { return { ok: true, live: false, data: await demoFn(args) }; }
    catch (e) { return { ok: false, live: false, error: e.message }; }
  }
};

export const AGENT_TOOLS = [
  {
    name: 'get_live_city_stats',
    description: 'Get real-time civic statistics: total reports, resolved, in-progress, critical counts, avg resolution time.',
    parameters: { type: 'object', properties: {} },
    execute: wrap(() => api.get('/public/stats'), () => demoProvider.stats()),
  },
  {
    name: 'track_complaint',
    description: 'Track live status, full timeline and assigned department of a complaint by ticket ID (CF-2026-00000).',
    parameters: { type: 'object', properties: { ticketId: { type: 'string' } }, required: ['ticketId'] },
    execute: wrap(
      ({ ticketId }) => api.get(`/complaints/track/${encodeURIComponent(ticketId)}`),
      ({ ticketId }) => demoProvider.track(ticketId),
    ),
  },
  {
    name: 'search_issues',
    description: 'Search reported civic issues by free-text query, category or status.',
    parameters: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        category: { type: 'string', enum: ['ROADS', 'SANITATION', 'WATER', 'LIGHTING', 'DRAINAGE', 'INFRASTRUCTURE'] },
        status: { type: 'string', enum: ['PENDING', 'ACKNOWLEDGED', 'IN_PROGRESS', 'RESOLVED'] },
      },
    },
    execute: wrap((a) => api.get('/public/feed', { params: a }), (a) => demoProvider.search(a)),
  },
  {
    name: 'get_nearby_issues',
    description: 'Find issues reported near the citizen. Uses live device GPS automatically when lat/lng are omitted.',
    parameters: {
      type: 'object',
      properties: { lat: { type: 'number' }, lng: { type: 'number' }, radiusKm: { type: 'number' } },
    },
    execute: async (args, ctx) => {
      let { lat, lng } = args;
      if (lat == null || lng == null) {
        try { const g = await ctx.geolocate(); lat = g.lat; lng = g.lng; }
        catch { lat = 30.901; lng = 75.8573; } // city-centre fallback
      }
      const radiusKm = args.radiusKm || 2;
      try {
        const { data } = await api.get('/public/nearby', { params: { lat, lng, radiusKm } });
        return { ok: true, live: true, data: { lat, lng, radiusKm, issues: data } };
      } catch {
        const issues = await demoProvider.nearby({ lat, lng, radiusKm });
        return { ok: true, live: false, data: { lat, lng, radiusKm, issues } };
      }
    },
  },
  {
    name: 'get_critical_issues',
    description: 'List currently open CRITICAL-priority issues that need immediate attention.',
    parameters: { type: 'object', properties: { limit: { type: 'number', description: 'Max results, default 5' } } },
    execute: wrap(
      (a) => api.get('/public/critical', { params: a }),
      async (a) => {
        const all = await demoProvider.feed();
        return all.filter((i) => i.priority === 'CRITICAL' && i.status !== 'RESOLVED').slice(0, a?.limit || 5);
      },
    ),
  },
  {
    // Client-side tool: prepares a draft, then the UI opens the wizard pre-filled.
    name: 'draft_complaint',
    description: "Prepare a structured complaint draft from a citizen's description of a NEW problem. Does NOT submit anything — the citizen confirms every field in the report wizard.",
    parameters: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        description: { type: 'string' },
        category: { type: 'string', enum: ['ROADS', 'SANITATION', 'WATER', 'LIGHTING', 'DRAINAGE', 'INFRASTRUCTURE'] },
        severity: { type: 'string', enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] },
        locationText: { type: 'string' },
      },
      required: ['title', 'description'],
    },
    execute: async (args) => ({
      ok: true, live: true,
      data: { draft: { ...args, draftId: (crypto.randomUUID?.() || String(Date.now())) } },
    }),
    ui: { type: 'open_report_wizard' },
  },
  {
    // Client-side tool: the agent can drive the interface itself.
    name: 'navigate',
    description: 'Open a screen for the citizen: the live issue explorer, the report wizard, the ticket tracker, or a specific issue detail page.',
    parameters: {
      type: 'object',
      properties: {
        path: { type: 'string', enum: ['/explore', '/report', '/track'] },
        issueId: { type: 'string', description: 'Ticket ID — opens that issue detail page' },
      },
    },
    execute: async ({ path, issueId }, ctx) => {
      const to = issueId ? `/issue/${issueId}` : path;
      if (!to) return { ok: false, live: false, error: 'Provide path or issueId' };
      ctx.navigate(to);
      return { ok: true, live: true, data: { navigated: to } };
    },
  },
];

export const toolDeclarations = () =>
  AGENT_TOOLS.map(({ name, description, parameters }) => ({ name, description, parameters }));

export const executeTool = (call, ctx) => {
  const tool = AGENT_TOOLS.find((t) => t.name === call.name);
  if (!tool) return Promise.resolve({ ok: false, live: false, error: `Unknown tool: ${call.name}` });
  return tool.execute(call.args || {}, ctx);
};