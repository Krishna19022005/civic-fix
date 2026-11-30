import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { runAgent, toHistory } from './agentLoop';
import { CategoryIcon } from '../components/ui';

const INTRO = 'City grid online. I can track tickets, scan live incidents near you, pull city stats, or draft a new report. What do you need?';

const SUGGESTIONS = [
  "What's broken near me right now?",
  'Track CF-2026-00041',
  'Show me critical open issues',
  'I want to report a pothole',
];

const FLOW = ['REPORTED', 'ACKNOWLEDGED', 'IN_PROGRESS', 'RESOLVED'];
const ABORTS = ['AbortError', 'CanceledError', 'Cancel'];

// Backtick-quoted spans render as amber mono — ticket IDs pop.
const fmt = (text) =>
  text.split(/(`[^`]+`)/g).map((part, i) =>
    part.startsWith('`')
      ? <span key={i} className="font-mono text-[11px] text-amber-champagne bg-amber/10 px-1.5 py-0.5 rounded-[2px]">{part.slice(1, -1)}</span>
      : <span key={i}>{part}</span>);

function ThinkingDots() {
  return (
    <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.25em] text-amber/70">
      {[0, 1, 2].map((i) => (
        <span key={i} className="w-1 h-1 rounded-full bg-amber animate-[blink_1.2s_infinite]" style={{ animationDelay: `${i * 0.2}s` }} />
      ))}
      REASONING
    </div>
  );
}

function Trace({ t, navigate }) {
  const args =
    t.name === 'track_complaint' ? t.args?.ticketId
    : t.name === 'search_issues' ? [t.args?.category, t.args?.status, t.args?.query].filter(Boolean).join(' · ')
    : '';
  const rows = Array.isArray(t.data) ? t.data : t.data?.issues;

  return (
    <div className="py-1.5">
      <div className="flex items-center gap-2 font-mono text-[10px]">
        <span className={`w-1.5 h-1.5 rounded-full ${t.status === 'running' ? 'bg-amber animate-pulse' : t.status === 'error' ? 'bg-status-critical' : 'bg-status-resolved'}`} />
        <span className="text-ivory-mute">{t.name}</span>
        {args && <span className="text-ivory-dim truncate max-w-[110px]">{args}</span>}
        {t.status === 'running' && <span className="text-amber/60">running…</span>}
        {t.status === 'done' && (
          <span className={`text-[8px] tracking-[0.2em] px-1.5 py-px border ${t.live ? 'text-status-resolved/80 border-status-resolved/30' : 'text-ivory-dim border-white/10'}`}>
            {t.live ? 'LIVE' : 'DEMO'}
          </span>
        )}
      </div>

      {/* tool results rendered as live cards — the agent SHOWS the city, not just words */}
      {t.status === 'done' && t.name === 'track_complaint' && t.data && !t.error && (
        <button onClick={() => navigate(`/issue/${t.data.id}`)} className="mt-1.5 w-full text-left card-surface rounded-[3px] p-3 hover:border-amber/30 transition-colors">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] text-amber-champagne">{t.data.id}</span>
            <span className="font-mono text-[8px] tracking-widest text-status-progress">{t.data.status?.replace('_', ' ')}</span>
          </div>
          <p className="text-[11px] text-ivory-mute mt-1 line-clamp-1">{t.data.title}</p>
          <div className="flex gap-1.5 mt-2.5">
            {FLOW.map((s) => {
              const done = t.data.timeline?.some((e) => e.status === s && e.at);
              return <span key={s} className={`h-1 flex-1 rounded-full ${done ? 'bg-amber' : 'bg-white/10'}`} />;
            })}
          </div>
        </button>
      )}

      {t.status === 'done' && ['search_issues', 'get_nearby_issues', 'get_critical_issues'].includes(t.name) && Array.isArray(rows) && rows.length > 0 && (
        <div className="mt-1.5 space-y-1">
          {rows.slice(0, 3).map((i) => (
            <button key={i.id} onClick={() => navigate(`/issue/${i.id}`)}
              className="w-full flex items-center gap-2.5 text-left px-3 py-2 rounded-[3px] border border-white/5 hover:border-amber/30 hover:bg-amber/5 transition-colors">
              <CategoryIcon category={i.category} className="w-3.5 h-3.5 text-amber/70 shrink-0" />
              <span className="text-[11px] text-ivory-mute line-clamp-1 flex-1">{i.title}</span>
              <span className="font-mono text-[8px] text-ivory-dim shrink-0">{i.status?.replace('_', ' ')}</span>
            </button>
          ))}
          {rows.length > 3 && <div className="font-mono text-[8px] text-ivory-dim px-3 pt-0.5">+{rows.length - 3} MORE</div>}
        </div>
      )}

      {t.status === 'done' && t.name === 'get_live_city_stats' && t.data && (
        <div className="mt-1.5 flex gap-5 card-surface rounded-[3px] p-3">
          {[['TOTAL', t.data.total], ['RESOLVED', t.data.resolved], ['CRITICAL', t.data.critical]].map(([k, v]) => (
            <div key={k}>
              <div className="font-display text-base">{(v ?? 0).toLocaleString('en-IN')}</div>
              <div className="font-mono text-[7px] tracking-[0.2em] text-ivory-dim">{k}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AgentWidget() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([{ role: 'agent', text: INTRO, traces: [] }]);
  const messagesRef = useRef(messages);
  const abortRef = useRef(null);
  const scrollRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => { messagesRef.current = messages; }, [messages]);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, open]);

  const updateLast = (fn) =>
    setMessages((m) => { const c = [...m]; c[c.length - 1] = fn({ ...c[c.length - 1] }); return c; });

  const reveal = (text) => new Promise((resolve) => {
    const words = text.split(/\s+/);
    let i = 0;
    const iv = setInterval(() => {
      i += 2;
      updateLast((a) => ({ ...a, text: words.slice(0, i).join(' ') }));
      if (i >= words.length) { clearInterval(iv); resolve(); }
    }, 24);
  });

  const run = useCallback(async (text) => {
    text = text?.trim();
    if (!text || busy) return;
    setOpen(true);
    setBusy(true);
    setInput('');
    setMessages((m) => [...m, { role: 'user', text }, { role: 'agent', text: '', traces: [], streaming: true }]);
    abortRef.current = new AbortController();

    const clientCtx = {
      navigate,
      geolocate: () => new Promise((res, rej) =>
        navigator.geolocation?.getCurrentPosition(
          (p) => res({ lat: p.coords.latitude, lng: p.coords.longitude }),
          rej, { timeout: 7000, enableHighAccuracy: true })),
    };

    try {
      for await (const evt of runAgent({
        message: text,
        history: toHistory(messagesRef.current),
        clientCtx,
        agentContext: { page: location.pathname, city: 'Ludhiana' },
        signal: abortRef.current.signal,
      })) {
        if (evt.type === 'tool_call') {
          updateLast((a) => ({ ...a, traces: [...a.traces, { id: evt.id, name: evt.name, args: evt.args, status: 'running' }] }));
        } else if (evt.type === 'tool_result') {
          updateLast((a) => ({
            ...a,
            traces: a.traces.map((t) => (t.id === evt.id
              ? { ...t, status: evt.ok ? 'done' : 'error', live: evt.live, data: evt.data, error: evt.error }
              : t)),
          }));
        } else if (evt.type === 'ui_action' && evt.action.type === 'open_report_wizard') {
          const draft = evt.payload?.draft;
          setTimeout(() => navigate('/report', { state: draft ? { draft } : {} }), 900);
        } else if (evt.type === 'final') {
          if (evt.text) await reveal(evt.text);
        } else if (evt.type === 'error') {
          updateLast((a) => ({ ...a, text: evt.message, error: true }));
        }
      }
    } catch (e) {
      if (!ABORTS.includes(e?.name)) updateLast((a) => ({ ...a, text: 'Connection interrupted. Try again.', error: true }));
    }
    updateLast((a) => ({ ...a, streaming: false }));
    setBusy(false);
  }, [busy, navigate, location.pathname]);

  // Any page can summon the agent: window.dispatchEvent(new CustomEvent('cf:agent', { detail: { prompt } }))
  useEffect(() => {
    const handler = (e) => run(e.detail?.prompt);
    window.addEventListener('cf:agent', handler);
    return () => window.removeEventListener('cf:agent', handler);
  }, [run]);

  return (
    <>
      {/* FAB */}
      {!open && (
        <button onClick={() => setOpen(true)} className="fixed bottom-6 right-6 z-[60] group">
          <span className="absolute inset-0 rounded-full border border-amber/30 animate-pulse-ring" />
          <span className="relative flex items-center gap-2.5 bg-obsidian-700/95 backdrop-blur border border-amber/25 rounded-full pl-4 pr-5 py-2.5 amber-glow transition-colors group-hover:border-amber/50">
            <span className="w-2 h-2 rounded-full bg-amber animate-[blink_2s_infinite]" />
            <span className="font-display text-[11px] font-semibold tracking-[0.3em] text-ivory">AGENT</span>
          </span>
        </button>
      )}

      {/* Console */}
      <div
        className={`fixed z-[60] inset-x-0 bottom-0 md:inset-x-auto md:bottom-6 md:right-6 w-full md:w-[420px] flex flex-col
          bg-obsidian-800/97 backdrop-blur-xl border md:border border-amber/15 md:rounded-[5px] overflow-hidden
          transition-all duration-500 origin-bottom ${open ? 'opacity-100 translate-y-0' : 'opacity-0 pointer-events-none translate-y-4'}`}
        style={{ height: 'min(72vh, 640px)' }}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-amber/10 bg-obsidian-700/40 shrink-0">
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-amber animate-[blink_2s_infinite]" />
            <span className="font-display text-[11px] font-semibold tracking-[0.3em] text-ivory">CIVICFIX AGENT</span>
            <span className="hidden sm:inline font-mono text-[8px] tracking-[0.2em] text-ivory-dim">GEMINI · TOOL-CALLING</span>
          </div>
          <button onClick={() => setOpen(false)} className="text-ivory-dim hover:text-ivory transition-colors" aria-label="Close agent">
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>

        <div ref={scrollRef} className="agent-scroll flex-1 overflow-y-auto px-4 py-4 space-y-5">
          {messages.map((m, i) => (
            <div key={i}>
              {m.role === 'user' && (
                <div className="flex justify-end">
                  <div className="bg-amber/10 border border-amber/20 rounded-[3px] rounded-tr-none px-3.5 py-2.5 max-w-[85%] text-[13px] text-ivory">{m.text}</div>
                </div>
              )}
              {m.role === 'agent' && (
                <div className="trace-line border-l-2 border-amber/40 pl-3">
                  {m.traces.map((t) => <Trace key={t.id} t={t} navigate={navigate} />)}
                  {m.streaming && !m.text && m.traces.length === 0 && <ThinkingDots />}
                  {m.text && <p className={`text-[13px] leading-relaxed mt-1 ${m.error ? 'text-status-critical font-mono text-[11px]' : 'text-ivory-mute'}`}>{fmt(m.text)}</p>}
                </div>
              )}
            </div>
          ))}

          {!busy && messages.length <= 1 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => run(s)}
                  className="text-left text-[11px] text-ivory-mute hover:text-amber border border-amber/15 hover:border-amber/40 rounded-[3px] px-2.5 py-1.5 transition-colors">
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); run(input); }}
          className="flex items-center gap-2 border-t border-amber/10 p-3 shrink-0"
        >
          <input
            value={input} onChange={(e) => setInput(e.target.value)}
            placeholder="Ask the city anything…"
            className="flex-1 bg-obsidian-700/50 border border-amber/10 focus:border-amber/40 rounded-[3px] px-3.5 py-2.5 text-[13px] text-ivory placeholder:text-ivory-dim outline-none transition-colors"
          />
          {busy ? (
            <button type="button" onClick={() => abortRef.current?.abort()}
              className="font-mono text-[9px] tracking-[0.2em] text-status-critical border border-status-critical/30 hover:border-status-critical/60 rounded-[3px] px-3 h-10 transition-colors">
              STOP
            </button>
          ) : (
            <button type="submit" disabled={!input.trim()}
              className="w-10 h-10 grid place-items-center bg-amber text-obsidian rounded-[3px] hover:bg-amber-champagne disabled:opacity-30 transition-all active:scale-95">
              <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
            </button>
          )}
        </form>
      </div>
    </>
  );
}