import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AmberButton, SectionLabel } from '../components/ui';

const SAMPLES = ['CF-2026-00041', 'CF-2026-00031', 'CF-2026-00028'];

export default function Track() {
  const navigate = useNavigate();
  const [ticket, setTicket] = useState('');
  const [error, setError] = useState('');

  const go = (e) => {
    e?.preventDefault();
    const t = ticket.trim().toUpperCase();
    if (!/^CF-\d{4}-\d{4,6}$/.test(t)) { setError('TICKET FORMAT — CF-2026-00000'); return; }
    navigate(`/issue/${t}`);
  };

  return (
    <main className="min-h-screen grid place-items-center px-6 pt-24 pb-16">
      <div className="w-full max-w-lg">
        <SectionLabel>TRACK A REPORT</SectionLabel>
        <h1 className="font-display font-bold text-4xl md:text-5xl tracking-tight mt-6">HOLD THE THREAD.</h1>
        <p className="text-ivory-mute text-sm mt-5 leading-relaxed">
          Every report carries a ticket. Enter it and watch its full timeline — no account needed.
        </p>
        <form onSubmit={go} className="mt-10">
          <input
            value={ticket}
            onChange={(e) => { setTicket(e.target.value); setError(''); }}
            placeholder="CF-2026-00000"
            className="w-full bg-obsidian-800 border border-amber/15 focus:border-amber/50 rounded-[3px] px-5 py-4 font-mono text-lg tracking-widest text-amber-champagne placeholder:text-ivory-dim/50 outline-none transition-colors"
          />
          {error && <div className="font-mono text-[10px] tracking-[0.2em] text-status-critical mt-3">{error}</div>}
          <div className="mt-5">
            <AmberButton type="submit" className="w-full justify-center">TRACK IT →</AmberButton>
          </div>
        </form>
        <div className="flex flex-wrap items-center gap-2 mt-8">
          <span className="font-mono text-[9px] tracking-[0.2em] text-ivory-dim mr-1">TRY:</span>
          {SAMPLES.map((s) => (
            <button key={s} onClick={() => setTicket(s)}
              className="font-mono text-[10px] text-amber/80 hover:text-amber border border-amber/20 hover:border-amber/50 rounded-[2px] px-3 py-1.5 transition-colors">
              {s}
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}