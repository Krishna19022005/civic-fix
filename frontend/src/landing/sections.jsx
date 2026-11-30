import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { issueService } from '../services/issueService';
import { useInView, useCountUp } from '../hooks';
import { SectionLabel, Reveal, StatusChip, PriorityChip, CategoryIcon, LiveBadge, AmberButton, timeAgo } from '../components/ui';

/* ---------------- LIVE CITY STATS ---------------- */
export function LiveStats() {
  const [stats, setStats] = useState(null);
  const [live, setLive] = useState(true);
  const [ref, inView] = useInView();

  useEffect(() => {
    issueService.stats().then(({ data, live }) => { setStats(data); setLive(live); }).catch(() => {});
  }, []);

  const ready = inView && !!stats;
  const total = useCountUp(stats?.total ?? 0, { start: ready });
  const resolved = useCountUp(stats?.resolved ?? 0, { start: ready });
  const progress = useCountUp(stats?.inProgress ?? 0, { start: ready });
  const critical = useCountUp(stats?.critical ?? 0, { start: ready });

  const items = [
    { label: 'TOTAL REPORTED ISSUES', value: total, tone: 'text-ivory' },
    { label: 'ISSUES RESOLVED', value: resolved, tone: 'text-status-resolved' },
    { label: 'UNDER INVESTIGATION', value: progress, tone: 'text-status-progress' },
    { label: 'CRITICAL REPORTS', value: critical, tone: 'text-status-critical' },
  ];

  return (
    <section ref={ref} className="relative max-w-7xl mx-auto px-6 py-28">
      <SectionLabel>LIVE CITY INTELLIGENCE</SectionLabel>
      <div className="flex flex-wrap items-end justify-between gap-6 mt-6 mb-14">
        <h2 className="font-display font-bold text-4xl md:text-6xl tracking-tight">THE CITY, IN REAL TIME.</h2>
        <LiveBadge live={live} />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-amber/10 border border-amber/10">
        {items.map((s) => (
          <div key={s.label} className="bg-obsidian-800 p-8 md:p-10">
            <div className={`font-display font-bold text-4xl md:text-6xl tabular-nums tracking-tight ${s.tone}`}>
              {stats ? s.value.toLocaleString('en-IN') : '—'}
            </div>
            <div className="font-mono text-[10px] tracking-[0.25em] text-ivory-dim mt-4">{s.label}</div>
          </div>
        ))}
      </div>

      <p className="font-editorial italic text-ivory-mute text-lg mt-6">
        Average resolution —{' '}
        <span className="text-amber not-italic font-mono text-sm">{stats?.avgResolutionHours ?? '—'} hours</span>
        {' '}across {stats?.activeWards ?? '—'} active wards.
      </p>
    </section>
  );
}

/* ---------------- LIVE INCIDENT FEED ---------------- */
function IncidentCard({ issue }) {
  return (
    <Link to={`/issue/${issue.id}`}
      className="snap-start group w-[290px] md:w-[330px] shrink-0 card-surface card-hover rounded-[4px] overflow-hidden">
      <div className="h-28 relative border-b border-amber/10 overflow-hidden">
        <div className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,176,46,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,176,46,.5) 1px, transparent 1px)',
            backgroundSize: '22px 22px',
          }} />
        <div className="absolute -right-6 -bottom-8 text-amber/[0.07] group-hover:text-amber/[0.15] transition-colors duration-700">
          <CategoryIcon category={issue.category} className="w-36 h-36" />
        </div>
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <CategoryIcon category={issue.category} className="w-4 h-4 text-amber" />
          <span className="font-mono text-[9px] tracking-[0.25em] text-ivory-mute">{issue.category}</span>
        </div>
        <span className="absolute top-3 right-3 font-mono text-[9px] text-ivory-dim">{timeAgo(issue.reportedAt)}</span>
      </div>
      <div className="p-4">
        <h3 className="font-display text-[15px] font-medium text-ivory leading-snug line-clamp-2 min-h-[2.6em] group-hover:text-amber-champagne transition-colors">
          {issue.title}
        </h3>
        <div className="font-mono text-[10px] text-ivory-dim mt-2 truncate">{issue.id} · {issue.ward}</div>
        <div className="flex items-center gap-2 mt-4">
          <PriorityChip priority={issue.priority} />
          <StatusChip status={issue.status} />
          <span className="ml-auto font-mono text-[10px] text-amber opacity-0 group-hover:opacity-100 transition-opacity">VIEW →</span>
        </div>
      </div>
    </Link>
  );
}

export function IncidentFeed() {
  const [issues, setIssues] = useState(null);
  const [live, setLive] = useState(true);

  useEffect(() => {
    issueService.feed().then(({ data, live }) => { setIssues(data); setLive(live); });
  }, []);

  return (
    <section className="max-w-7xl mx-auto px-6 py-24">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
        <div>
          <SectionLabel>LIVE INCIDENT FEED</SectionLabel>
          <h2 className="font-display font-bold text-3xl md:text-5xl tracking-tight mt-5">WHAT THE CITY IS REPORTING.</h2>
        </div>
        <div className="flex items-center gap-6">
          <LiveBadge live={live} />
          <Link to="/explore" className="font-mono text-[11px] tracking-[0.2em] text-amber hover:text-amber-champagne transition-colors">VIEW ALL →</Link>
        </div>
      </div>

      {!issues ? (
        <div className="flex gap-4">{[...Array(3)].map((_, i) => <div key={i} className="skeleton w-[330px] h-52 rounded-[4px] shrink-0" />)}</div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4 snap-x agent-scroll">
          {issues.map((issue) => <IncidentCard key={issue.id} issue={issue} />)}
        </div>
      )}
    </section>
  );
}

/* ---------------- HOW IT WORKS ---------------- */
const STEPS = [
  { n: '01', title: 'CAPTURE', body: 'Snap it, pin it, say it. A report takes thirty seconds — photo, voice, your language.' },
  { n: '02', title: 'ROUTE', body: 'The agent classifies severity, checks the duplicate radar, and routes it to the right desk — with an SLA clock running.' },
  { n: '03', title: 'RESOLVE', body: 'Field proof goes on record. Before-and-after, verified, published. Accountability you can point to.' },
];

export function HowItWorks() {
  return (
    <section className="max-w-7xl mx-auto px-6 py-28">
      <SectionLabel>HOW ACCOUNTABILITY WORKS</SectionLabel>
      <h2 className="font-display font-bold text-4xl md:text-6xl tracking-tight mt-6 mb-14">THREE MOVES.<br />ZERO EXCUSES.</h2>
      <div className="grid md:grid-cols-3 gap-px bg-amber/10 border border-amber/10">
        {STEPS.map((s, i) => (
          <Reveal key={s.n} delay={i * 120} className="bg-obsidian-800 p-10">
            <div className="font-editorial italic text-6xl text-amber/20">{s.n}</div>
            <div className="font-display font-semibold tracking-[0.2em] text-lg mt-6 text-amber">{s.title}</div>
            <p className="text-ivory-mute text-sm leading-relaxed mt-4">{s.body}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------------- EDITORIAL STATEMENT ---------------- */
export function EditorialQuote() {
  return (
    <section className="relative max-w-5xl mx-auto px-6 py-32 text-center overflow-hidden">
      <div className="ambient w-[500px] h-[300px] bg-amber/10 left-1/2 -translate-x-1/2 top-20" />
      <Reveal>
        <p className="font-editorial italic font-light text-3xl md:text-5xl leading-tight text-ivory">
          &ldquo;Cities don&rsquo;t fix themselves.<br />
          <span className="text-amber text-glow">People make them accountable.&rdquo;</span>
        </p>
      </Reveal>
    </section>
  );
}

/* ---------------- CTA BAND ---------------- */
export function CTABand() {
  const navigate = useNavigate();
  return (
    <section className="max-w-7xl mx-auto px-6 pb-32">
      <Reveal>
        <div className="relative card-surface rounded-[6px] overflow-hidden px-8 py-16 md:py-24 text-center">
          <div className="ambient w-[420px] h-[300px] bg-amber/10 left-1/2 -translate-x-1/2 -top-20" />
          <SectionLabel className="justify-center">SEE SOMETHING BROKEN?</SectionLabel>
          <h2 className="font-display font-bold text-4xl md:text-6xl tracking-tight mt-6">REPORT IT. TRACK IT.<br />HOLD THE LINE.</h2>
          <div className="mt-10">
            <AmberButton onClick={() => navigate('/report')}>REPORT AN ISSUE →</AmberButton>
          </div>
        </div>
      </Reveal>
    </section>
  );}