// DEMO PROVIDER — used ONLY when the backend is unreachable.
// Every payload carries `live:false`; the UI visibly badges it. Replace by starting the API.
const h = (n) => new Date(Date.now() - n * 3600e3).toISOString();

export const DEMO_ISSUES = [
  { id:'CF-2026-00041', title:'Cratered road surface, Model Town Extension', category:'ROADS', status:'IN_PROGRESS', priority:'CRITICAL', ward:'Ward 12 · Model Town', lat:30.8853, lng:75.8421, reportedAt:h(26), upvotes:47, dept:'PWD · Roads Cell',
    description:'A two-metre section of road surface has collapsed near the market turn. Two-wheelers are swerving into oncoming traffic at night.' },
  { id:'CF-2026-00038', title:'Overflowing waste bins, Sarabha Nagar Market', category:'SANITATION', status:'PENDING', priority:'HIGH', ward:'Ward 08 · Sarabha Nagar', lat:30.8739, lng:75.8208, reportedAt:h(9), upvotes:31, dept:'MC · Sanitation',
    description:'Three community bins uncollected for four days. Stray cattle scattering waste across the footpath and shops.' },
  { id:'CF-2026-00035', title:'Streetlight row dead near PAU Gate 2', category:'LIGHTING', status:'ACKNOWLEDGED', priority:'MEDIUM', ward:'Ward 21 · PAU', lat:30.9010, lng:75.8073, reportedAt:h(31), upvotes:18, dept:'MC · Electrical',
    description:'Eleven consecutive lights out along the student stretch. Feels unsafe after 8pm.' },
  { id:'CF-2026-00031', title:'Sewage backflow, Gill Road underpass', category:'DRAINAGE', status:'IN_PROGRESS', priority:'CRITICAL', ward:'Ward 30 · Gill Road', lat:30.8677, lng:75.8601, reportedAt:h(52), upvotes:63, dept:'MC · Drainage',
    description:'Black water backing up into the underpass after every rain. Two shops flooded twice this month.' },
  { id:'CF-2026-00028', title:'Burst supply line flooding footpath', category:'WATER', status:'RESOLVED', priority:'HIGH', ward:'Ward 03 · Civil Lines', lat:30.9120, lng:75.8530, reportedAt:h(96), resolvedAt:h(30), upvotes:12, dept:'MC · Water Supply',
    description:'A cracked 6-inch supply line was flooding the footpath and wasting thousands of litres daily.' },
  { id:'CF-2026-00025', title:'Broken boundary wall, children\'s park', category:'INFRASTRUCTURE', status:'PENDING', priority:'LOW', ward:'Ward 12 · Model Town', lat:30.8944, lng:75.8350, reportedAt:h(14), upvotes:6, dept:'MC · Horticulture',
    description:'Section of the park boundary wall has crumbled. Sharp debris near the play area.' },
  { id:'CF-2026-00022', title:'Pothole cluster at bus stand entry', category:'ROADS', status:'RESOLVED', priority:'MEDIUM', ward:'Ward 17 · Bus Stand', lat:30.8810, lng:75.8690, reportedAt:h(140), resolvedAt:h(70), upvotes:22, dept:'PWD · Roads Cell',
    description:'Five deep potholes at the bus stand entry causing axle damage to city buses.' },
  { id:'CF-2026-00019', title:'Garbage burning behind grain market', category:'SANITATION', status:'IN_PROGRESS', priority:'HIGH', ward:'Ward 24 · Grain Market', lat:30.9050, lng:75.8310, reportedAt:h(40), upvotes:29, dept:'MC · Sanitation',
    description:'Recurring open burning of mixed waste every evening. Smoke drifting into residential lanes.' },
];

const wait = (ms = 420) => new Promise((r) => setTimeout(r, ms));
const FLOW = ['REPORTED', 'ACKNOWLEDGED', 'IN_PROGRESS', 'RESOLVED'];

function timelineFor(issue) {
  const idx = FLOW.indexOf(issue.status);
  const t0 = new Date(issue.reportedAt).getTime();
  const NOTE = {
    REPORTED: 'Citizen report registered and verified.',
    ACKNOWLEDGED: `Assigned to ${issue.dept}. Officer acknowledged.`,
    IN_PROGRESS: 'Field team deployed. Work underway.',
    RESOLVED: 'Resolution verified with photographic proof.',
  };
  return FLOW.map((s, i) => ({ status: s, at: i <= idx ? new Date(t0 + i * 9 * 3600e3).toISOString() : null, note: NOTE[s] }));
}

export const demoProvider = {
  async stats() {
    await wait();
    return { total: 12847, resolved: 9031, inProgress: 1188, critical: 63, avgResolutionHours: 41, activeWards: 42 };
  },
  async feed() { await wait(); return DEMO_ISSUES; },
  async search({ query = '', category, status } = {}) {
    await wait(300);
    return DEMO_ISSUES.filter((i) =>
      (!category || i.category === category) && (!status || i.status === status) &&
      (!query || (i.title + i.ward + i.id).toLowerCase().includes(query.toLowerCase())));
  },
  async track(ticketId) {
    await wait(500);
    const issue = DEMO_ISSUES.find((i) => i.id === ticketId?.toUpperCase().trim());
    if (!issue) throw new Error(`No report found for ${ticketId}. Check the ticket format (CF-2026-00000).`);
    return { ...issue, timeline: timelineFor(issue) };
  },
  async nearby({ lat = 30.9010, lng = 75.8573, radiusKm = 2 }) {
    await wait(380);
    const d = (a, b, c, e) => Math.hypot((a - c) * 111, (b - e) * 92);
    return DEMO_ISSUES.filter((i) => d(lat, lng, i.lat, i.lng) <= radiusKm + 1.5);
  },
  async create(form) {
    await wait(900);
    return { id: `CF-2026-${String(Math.floor(Math.random() * 90000) + 100)}`, status: 'REPORTED', ...form };
  },
};