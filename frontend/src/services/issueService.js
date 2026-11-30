import { api } from './api';
import { demoProvider } from './demoProvider';

// Live-first: try the real API; on failure fall back to demo data and SAY SO.
async function liveOrDemo(liveCall, demoCall) {
  try { const { data } = await liveCall(); return { data, live: true }; }
  catch { return { data: await demoCall(), live: false }; }
}

export const issueService = {
  stats:  ()        => liveOrDemo(() => api.get('/public/stats'), () => demoProvider.stats()),
  feed:   ()        => liveOrDemo(() => api.get('/public/feed'), () => demoProvider.feed()),
  search: (f)       => liveOrDemo(() => api.get('/public/feed', { params: f }), () => demoProvider.search(f)),
  track:  (id)      => liveOrDemo(() => api.get(`/complaints/track/${encodeURIComponent(id)}`), () => demoProvider.track(id)),
  nearby: (c)       => liveOrDemo(() => api.get('/public/nearby', { params: c }), () => demoProvider.nearby(c)),
  create: (form)    => liveOrDemo(() => api.post('/complaints', form), () => demoProvider.create(form)),
};