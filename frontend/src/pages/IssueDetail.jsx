import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { issueService } from '../services/issueService';
import { AmberButton, GhostButton, StatusChip, PriorityChip, CategoryIcon, LiveBadge, SectionLabel, timeAgo, fmtDate } from '../components/ui';

const FLOW = ['REPORTED', 'ACKNOWLEDGED', 'IN_PROGRESS', 'RESOLVED'];

function Timeline({ events, status }) {
  const currentStatus = status === 'PENDING' ? 'REPORTED' : status;
  const reached = FLOW.indexOf(currentStatus);
  return (
    <div className="relative pl-7">
      <div className="absolute left-[5.5px] top-2 bottom-3 w-px bg-gradient-to-b from-amber/50 via-amber/20 to-transparent" />
      {FLOW.map((s, i) => {
        const ev = events?.find((e) => e.status === s && e.at);
        const current = i === reached && s !== 'RESOLVED';
        return (
          <div key={s} className={`relative pb-8 last:pb-0 ${!ev && 'opacity-40'}`}>
            <span className={`absolute -left-7 top-1 w-3 h-3 rounded-full border ${
              ev ? 'bg-amber border-amber shadow-[0_0_12px_rgba(255,176,46,.6)]' : 'bg-obsidian-700 border-ivory-dim/40'} ${current ? 'animate-[blink_2s_infinite]' : ''}`} />
            <div className="font-mono text-[10px] tracking-[0.2em] text-ivory-mute">
              {s.replace('_', ' ')}
              {current && <span className="text-amber ml-2">● CURRENT</span>}
            </div>
            {ev && <div className="text-[11px] text-ivory-dim mt-1.5 leading-relaxed">{fmtDate(ev.at)} — {ev.note}</div>}
          </div>
        );
      })}
    </div>
  );
}

export default function IssueDetail() {
  const { ticketId } = useParams();
  const [issue, setIssue] = useState(null);
  const [live, setLive] = useState(true);
  const [error, setError] = useState('');
  const [backed, setBacked] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    issueService.track(ticketId)
      .then(({ data, live }) => { setIssue(data); setLive(live); })
      .catch((e) => setError(e.message || 'Report not found.'));
  }, [ticketId]);

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title: `CivicFix ${issue.id}`, url }); } catch { /* dismissed */ }
    } else {
      navigator.clipboard?.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (error) {
    return (
      <main className="min-h-screen grid place-items-center px-6 pt-24">
        <div className="text-center">
          <h1 className="font-display font-bold text-3xl">THREAD NOT FOUND.</h1>
          <p className="font-mono text-[11px] text-ivory-dim mt-4">{error}</p>
          <Link to="/track" className="inline-block mt-8 font-mono text-[11px] tracking-[0.2em] text-amber hover:text-amber-champagne transition-colors">TRY ANOTHER TICKET →</Link>
        </div>
      </main>
    );
  }

  if (!issue) {
    return (
      <main className="min-h-screen grid place-items-center pt-24">
        <div className="w-10 h-10 rounded-full border-2 border-amber/20 border-t-amber animate-spin" />
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-6 pt-28 pb-24">
      <div className="flex items-center justify-between">
        <Link to="/explore" className="font-mono text-[10px] tracking-[0.2em] text-ivory-dim hover:text-amber transition-colors">← BACK TO EXPLORER</Link>
        <LiveBadge live={live} />
      </div>

      <div className="flex items-center gap-3 mt-8">
        <CategoryIcon category={issue.category} className="w-5 h-5 text-amber" />
        <span className="font-mono text-[10px] tracking-[0.3em] text-amber">{issue.category}</span>
        <span className="font-mono text-[10px] tracking-[0.2em] text-ivory-dim">{issue.id}</span>
      </div>
      <h1 className="font-display font-bold text-3xl md:text-4xl tracking-tight mt-4 leading-tight max-w-3xl">{issue.title}</h1>
      <div className="flex gap-2 mt-5">
        <PriorityChip priority={issue.priority} />
        <StatusChip status={issue.status} />
        <span className="font-mono text-[10px] text-ivory-dim self-center ml-2">REPORTED {timeAgo(issue.reportedAt).toUpperCase()}</span>
      </div>

      <div className="grid lg:grid-cols-[1.15fr_1fr] gap-10 mt-12">
        {/* LEFT — evidence + description */}
        <div>
          <div className="relative h-56 md:h-72 card-surface rounded-[4px] overflow-hidden">
            <div className="absolute inset-0 opacity-[0.06]"
              style={{
                backgroundImage: 'linear-gradient(rgba(255,176,46,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,176,46,.5) 1px, transparent 1px)',
                backgroundSize: '26px 26px',
              }} />
            <div className="absolute inset-0 grid place-items-center text-amber/[0.08]">
              <CategoryIcon category={issue.category} className="w-28 h-28" />
            </div>
            <span className="absolute bottom-3 left-3 font-mono text-[9px] tracking-[0.2em] text-ivory-dim">
              {live ? 'CITIZEN EVIDENCE' : 'EVIDENCE VISUAL — DEMO RECORD'}
            </span>
          </div>

          <p className="text-ivory-mute text-[15px] leading-relaxed mt-8">{issue.description}</p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-amber/10 border border-amber/10 mt-10">
            {[
              ['WARD', issue.ward],
              ['DEPARTMENT', issue.dept || '—'],
              ['REPORTED', fmtDate(issue.reportedAt)],
              ['COVERAGE', `${issue.upvotes ?? 0} CITIZENS`],
            ].map(([k, v]) => (
              <div key={k} className="bg-obsidian-800 p-4">
                <div className="font-mono text-[8px] tracking-[0.25em] text-ivory-dim">{k}</div>
                <div className="text-[12px] text-ivory-mute mt-1.5 leading-snug">{v}</div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT — timeline + actions */}
        <div>
          <SectionLabel>STATUS TIMELINE</SectionLabel>
          <div className="mt-8">
            <Timeline events={issue.timeline} status={issue.status} />
          </div>

          <div className="flex flex-wrap gap-2.5 mt-12">
            <AmberButton onClick={() => window.dispatchEvent(
              new CustomEvent('cf:agent', { detail: { prompt: `Track ${issue.id} and brief me on its current status and next steps.` } })
            )}>ASK THE AGENT</AmberButton>
            <GhostButton onClick={() => setBacked(true)} disabled={backed} className="!px-5">
              {backed ? 'BACKED ✓' : `BACK THIS · ${(issue.upvotes ?? 0) + (backed ? 1 : 0)}`}
            </GhostButton>
            <GhostButton onClick={share} className="!px-5">{copied ? 'LINK COPIED' : 'SHARE'}</GhostButton>
          </div>
        </div>
      </div>
    </main>
  );
}