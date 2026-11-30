import React, { useEffect, useRef, useState } from 'react';

// --- Embedded InView Hook for UI Components ---
function useInView({ threshold = 0.2, once = true } = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setInView(true);
        if (once) obs.disconnect();
      }
    }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold, once]);
  return [ref, inView];
}

// --- Visual Primitives ---
export const SectionLabel = ({ children, className = '' }) => (
  <div className={`flex items-center gap-3 ${className}`}>
    <span className="w-1.5 h-1.5 bg-amber rounded-full shadow-[0_0_10px_rgba(255,176,46,.9)]" />
    <span className="font-mono text-[10px] tracking-[0.35em] text-amber uppercase">{children}</span>
  </div>
);

export const Reveal = ({ children, delay = 0, className = '' }) => {
  const [ref, inView] = useInView();
  return (
    <div
      ref={ref}
      className={`reveal ${inView ? 'is-visible' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
};

export const AmberButton = ({ children, className = '', ...props }) => (
  <button
    className={`group inline-flex items-center gap-3 bg-amber text-obsidian font-display font-semibold text-[13px] tracking-[0.08em] uppercase px-7 py-3.5 rounded-[3px]
      transition-all duration-300 hover:bg-amber-champagne hover:shadow-[0_0_40px_-6px_rgba(255,176,46,.55)] active:scale-[0.97] disabled:opacity-40 cursor-pointer ${className}`}
    {...props}
  >
    {children}
  </button>
);

export const GhostButton = ({ children, className = '', ...props }) => (
  <button
    className={`inline-flex items-center gap-3 border border-amber/20 text-ivory-mute hover:text-ivory hover:border-amber/50 hover:bg-amber/5 font-display text-[13px] tracking-[0.08em] uppercase px-7 py-3.5 rounded-[3px] transition-all duration-300 active:scale-[0.97] cursor-pointer disabled:opacity-40 ${className}`}
    {...props}
  >
    {children}
  </button>
);

export const StatusChip = ({ status = 'PENDING' }) => {
  const S = {
    REPORTED: 'border-ivory-dim/40 text-ivory-mute',
    PENDING: 'border-status-pending/40 text-status-pending',
    ACKNOWLEDGED: 'border-status-pending/40 text-status-pending',
    IN_PROGRESS: 'border-status-progress/50 text-status-progress',
    RESOLVED: 'border-status-resolved/40 text-status-resolved',
  };
  return (
    <span className={`font-mono text-[9px] tracking-[0.18em] px-2 py-1 border rounded-[2px] whitespace-nowrap ${S[status] || S.PENDING}`}>
      {status.replace('_', ' ')}
    </span>
  );
};

export const PriorityChip = ({ priority = 'MEDIUM' }) => {
  const P = {
    CRITICAL: 'text-status-critical border-status-critical/40',
    HIGH: 'text-amber border-amber/30',
    MEDIUM: 'text-ivory-mute border-ivory-dim/30',
    LOW: 'text-ivory-dim border-ivory-dim/20',
  };
  return (
    <span className={`font-mono text-[9px] tracking-[0.18em] px-2 py-1 border rounded-[2px] whitespace-nowrap ${P[priority] || P.MEDIUM}`}>
      {priority}
    </span>
  );
};

export const LiveBadge = ({ live = true }) => (
  <span className={`inline-flex items-center gap-1.5 font-mono text-[9px] tracking-[0.2em] ${live ? 'text-status-resolved/80' : 'text-ivory-dim'}`}>
    <span className={`w-1.5 h-1.5 rounded-full ${live ? 'bg-status-resolved animate-[blink_2s_infinite]' : 'bg-ivory-dim'}`} />
    {live ? 'LIVE' : 'DEMO DATA'}
  </span>
);

export const Spinner = ({ className = 'w-4 h-4' }) => (
  <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" />
    <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const ICON_PATHS = {
  ROADS: 'M3 19l5-9 4 6 3-5 5 8M3 19h17',
  SANITATION: 'M5 7h14l-1.2 12.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 7zm3 0V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6',
  WATER: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z',
  LIGHTING: 'M9 18h6M10 21h4M12 3a6 6 0 0 1 4 10.5c-.6.5-1 1.2-1 2h-6c0-.8-.4-1.5-1-2A6 6 0 0 1 12 3z',
  DRAINAGE: 'M3 12c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 17c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 7c2-2 4-2 6 0s4 2 6 0 4-2 6 0',
  INFRASTRUCTURE: 'M4 21V8l5-4v17M9 21V8M4 12h5M15 21V10l5 3v8M15 21V10',
};

export const CategoryIcon = ({ category = 'INFRASTRUCTURE', className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d={ICON_PATHS[category] || ICON_PATHS.INFRASTRUCTURE} />
  </svg>
);

export const timeAgo = (iso) => {
  if (!iso) return 'recently';
  const h = Math.floor((Date.now() - new Date(iso).getTime()) / 3600e3);
  if (h < 1) return 'just now';
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
};

export const fmtDate = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
};