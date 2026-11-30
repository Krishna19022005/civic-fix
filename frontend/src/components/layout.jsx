import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AmberButton } from './ui';

export const GrainOverlay = () => (<><div className="grain" /><div className="vignette" /></>);

const LINKS = [
  { to: '/explore', label: 'LIVE ISSUES' },
  { to: '/track', label: 'TRACK' },
];

const MobileLink = ({ to, children, onClick, accent }) => (
  <Link to={to} onClick={onClick}
    className={`font-display font-bold text-4xl py-3 tracking-tight transition-colors ${accent ? 'text-amber' : 'text-ivory hover:text-amber'}`}>
    {children}
  </Link>
);

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => { document.body.style.overflow = menu ? 'hidden' : ''; }, [menu]);

  return (
    <>
      <header className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${scrolled || menu ? 'bg-obsidian/85 backdrop-blur-md border-b border-amber/10' : 'bg-transparent'}`}>
        <div className="max-w-[1500px] mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <svg viewBox="0 0 32 32" className="w-8 h-8">
              <rect x="1" y="1" width="30" height="30" rx="7" fill="none" stroke="rgba(255,176,46,.4)" strokeWidth="1" />
              <circle cx="16" cy="16" r="2.6" fill="#FFB02E" />
              <circle cx="16" cy="16" r="7" fill="none" stroke="rgba(255,176,46,.35)" strokeWidth="1" strokeDasharray="2 4" />
            </svg>
            <span className="font-display font-bold tracking-[0.18em] text-[15px] text-ivory">
              CIVIC<span className="text-amber">FIX</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            {LINKS.map((l) => (
              <NavLink key={l.to} to={l.to}
                className={({ isActive }) => `font-mono text-[11px] tracking-[0.22em] transition-colors ${isActive ? 'text-amber' : 'text-ivory-mute hover:text-ivory'}`}>
                {l.label}
              </NavLink>
            ))}
            <AmberButton className="!px-5 !py-2.5 !text-[11px]" onClick={() => navigate('/report')}>REPORT AN ISSUE →</AmberButton>
          </nav>

          <button className="md:hidden text-ivory-mute" onClick={() => setMenu((m) => !m)} aria-label="Menu">
            <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5">
              {menu ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M3 7h18M3 12h18M3 17h18" />}
            </svg>
          </button>
        </div>
      </header>

      <div className={`fixed inset-0 z-40 bg-obsidian/95 backdrop-blur-xl transition-opacity duration-500 md:hidden ${menu ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        <div className="h-full flex flex-col justify-center px-8">
          <MobileLink to="/" onClick={() => setMenu(false)}>HOME</MobileLink>
          {LINKS.map((l) => <MobileLink key={l.to} to={l.to} onClick={() => setMenu(false)}>{l.label}</MobileLink>)}
          <MobileLink to="/report" onClick={() => setMenu(false)} accent>REPORT AN ISSUE →</MobileLink>
        </div>
      </div>
    </>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-amber/10">
      <div className="max-w-7xl mx-auto px-6 py-14 grid md:grid-cols-[1fr_auto] gap-10 items-start">
        <div>
          <div className="font-display font-bold tracking-[0.18em] text-[15px] text-ivory">
            CIVIC<span className="text-amber">FIX</span>
          </div>
          <p className="font-editorial italic text-ivory-mute text-sm mt-3">Cities don&rsquo;t fix themselves.</p>
        </div>
        <div className="font-mono text-[10px] tracking-[0.2em] text-ivory-dim space-y-2 md:text-right">
          <div>LUDHIANA GRID · 30.90N 75.85E</div>
          <div>© 2026 CIVICFIX — CIVIC ACCOUNTABILITY PLATFORM</div>
        </div>
      </div>
    </footer>
  );
}