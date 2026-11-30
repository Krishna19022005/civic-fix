import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import { issueService } from '../services/issueService';
import { StatusChip, PriorityChip, CategoryIcon, LiveBadge, timeAgo } from '../components/ui';

const CATS = ['ALL', 'ROADS', 'SANITATION', 'WATER', 'LIGHTING', 'DRAINAGE', 'INFRASTRUCTURE'];
const STATUSES = ['ALL', 'PENDING', 'ACKNOWLEDGED', 'IN_PROGRESS', 'RESOLVED'];

const markerIcon = (issue) => L.divIcon({
  className: '',
  html: `<div class="map-marker ${issue.status === 'RESOLVED' ? 'is-resolved' : ''} ${issue.priority === 'CRITICAL' && issue.status !== 'RESOLVED' ? 'is-critical' : ''}"><span></span></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

function FlyTo({ target }) {
  const map = useMap();
  useEffect(() => { if (target) map.flyTo([target.lat, target.lng], 15, { duration: 1.4 }); }, [target, map]);
  return null;
}

const FilterPill = ({ active, children, ...props }) => (
  <button {...props}
    className={`font-mono text-[9px] tracking-[0.18em] px-2.5 py-1.5 border rounded-[2px] transition-colors ${
      active ? 'border-amber/60 text-amber bg-amber/10' : 'border-white/10 text-ivory-dim hover:text-ivory-mute'}`}>
    {children}
  </button>
);

function IssueRow({ issue, selected, onHover, onOpen }) {
  return (
    <button onClick={onOpen} onMouseEnter={onHover}
      className={`w-full text-left p-4 border-b border-white/5 transition-colors ${
        selected ? 'bg-amber/[0.06] border-l-2 border-l-amber' : 'hover:bg-white/[0.03]'}`}>
      <div className="flex items-center gap-2.5 mb-2">
        <CategoryIcon category={issue.category} className="w-4 h-4 text-amber/80" />
        <span className="font-mono text-[9px] tracking-[0.2em] text-ivory-dim">{issue.category} · {timeAgo(issue.reportedAt)}</span>
      </div>
      <h3 className="font-display text-[14px] font-medium text-ivory leading-snug line-clamp-2">{issue.title}</h3>
      <div className="flex items-center gap-2 mt-3">
        <span className="font-mono text-[9px] text-amber-champagne/70">{issue.id}</span>
        <span className="ml-auto flex gap-2"><PriorityChip priority={issue.priority} /><StatusChip status={issue.status} /></span>
      </div>
    </button>
  );
}

export default function ExploreIssues() {
  const navigate = useNavigate();
  const [issues, setIssues] = useState(null);
  const [live, setLive] = useState(true);
  const [filters, setFilters] = useState({ q: '', category: 'ALL', status: 'ALL' });
  const [selected, setSelected] = useState(null);
  const [mobileView, setMobileView] = useState('list');

  useEffect(() => {
    issueService.feed().then(({ data, live }) => { setIssues(data); setLive(live); });
  }, []);

  const filtered = useMemo(() => (issues ?? []).filter((i) =>
    (filters.category === 'ALL' || i.category === filters.category) &&
    (filters.status === 'ALL' || i.status === filters.status) &&
    (!filters.q || (i.title + i.ward + i.id).toLowerCase().includes(filters.q.toLowerCase()))
  ), [issues, filters]);

  return (
    <main className="pt-16 min-h-screen">
      {/* filter bar */}
      <div className="sticky top-16 z-30 bg-obsidian/90 backdrop-blur-md border-b border-amber/10">
        <div className="max-w-[1500px] mx-auto px-6 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <h1 className="font-display font-bold text-xl tracking-tight">LIVE ISSUE EXPLORER</h1>
              <LiveBadge live={live} />
            </div>
            <div className="flex gap-2 lg:hidden">
              {['list', 'map'].map((v) => (
                <button key={v} onClick={() => setMobileView(v)}
                  className={`font-mono text-[10px] tracking-[0.2em] px-3 py-1.5 border rounded-[2px] transition-colors ${
                    mobileView === v ? 'border-amber/50 text-amber' : 'border-white/10 text-ivory-dim'}`}>
                  {v.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-4">
            <input value={filters.q} onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
              placeholder="SEARCH ISSUES, WARDS, TICKETS…"
              className="bg-obsidian-700/50 border border-amber/10 focus:border-amber/40 rounded-[3px] px-3.5 py-2 font-mono text-[11px] tracking-wider text-ivory placeholder:text-ivory-dim/70 outline-none w-full sm:w-64 transition-colors" />
            <div className="flex gap-1.5 flex-wrap">
              {CATS.map((c) => <FilterPill key={c} active={filters.category === c} onClick={() => setFilters((f) => ({ ...f, category: c }))}>{c}</FilterPill>)}
            </div>
            <div className="flex gap-1.5 flex-wrap">
              {STATUSES.map((s) => <FilterPill key={s} active={filters.status === s} onClick={() => setFilters((f) => ({ ...f, status: s }))}>{s.replace('_', ' ')}</FilterPill>)}
            </div>
          </div>
        </div>
      </div>

      {/* split: feed | map */}
      <div className="max-w-[1500px] mx-auto grid lg:grid-cols-[420px_1fr]">
        <div className={`${mobileView === 'list' ? '' : 'hidden lg:block'} h-[calc(100vh-190px)] overflow-y-auto agent-scroll border-r border-amber/10`}>
          {issues === null ? (
            <div className="p-4 space-y-3">
              {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-24 rounded-[3px]" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-10 text-center">
              <div className="font-mono text-[10px] tracking-[0.25em] text-ivory-dim">NO ISSUES MATCH THIS FILTER</div>
            </div>
          ) : (
            <>
              {filtered.map((i) => (
                <IssueRow key={i.id} issue={i} selected={selected?.id === i.id}
                  onHover={() => setSelected(i)} onOpen={() => navigate(`/issue/${i.id}`)} />
              ))}
              <div className="p-4 font-mono text-[10px] tracking-[0.2em] text-ivory-dim">{filtered.length} ISSUE(S) ON THE GRID</div>
            </>
          )}
        </div>

        <div className={`${mobileView === 'map' ? '' : 'hidden lg:block'} h-[calc(100vh-190px)] lg:sticky lg:top-[190px]`}>
          <MapContainer key={mobileView} center={[30.901, 75.8573]} zoom={12} className="h-full w-full">
            <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" attribution="&copy; OpenStreetMap &copy; CARTO" />
            <FlyTo target={selected} />
            {(issues ?? []).map((i) => (
              <Marker key={i.id} position={[i.lat, i.lng]} icon={markerIcon(i)}
                eventHandlers={{ click: () => navigate(`/issue/${i.id}`) }} />
            ))}
          </MapContainer>
        </div>
      </div>
    </main>
  );}