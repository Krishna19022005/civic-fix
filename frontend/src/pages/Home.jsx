import { useNavigate } from 'react-router-dom';
import { AmberButton, GhostButton, SectionLabel, Reveal } from '../components/ui';
import CityVisualization from '../landing/CityVisualization';
import { LiveStats, IncidentFeed, HowItWorks, EditorialQuote, CTABand } from '../landing/sections';

const CATS = ['ROADS & POTHOLES', 'GARBAGE & SANITATION', 'WATER SUPPLY', 'STREETLIGHTS', 'DRAINAGE', 'PUBLIC INFRASTRUCTURE'];

export default function Home() {
  const navigate = useNavigate();

  return (
    <main>
      {/* HERO */}
      <section className="relative min-h-screen flex items-center pt-28 pb-12 overflow-hidden">
        <div className="ambient w-[600px] h-[600px] bg-amber/10 -top-40 -left-52" />
        <div className="max-w-[1500px] mx-auto px-6 grid lg:grid-cols-[1.05fr_0.95fr] gap-12 lg:gap-8 items-center w-full">
          <div>
            <Reveal>
              <div className="flex items-center gap-2.5 mb-8">
                <span className="w-2 h-2 rounded-full bg-amber animate-[blink_2.4s_infinite] shadow-[0_0_12px_rgba(255,176,46,.8)]" />
                <span className="font-mono text-[11px] tracking-[0.4em] text-amber">THE CITY IS LISTENING</span>
              </div>
            </Reveal>

            <Reveal delay={90}>
              <h1 className="font-display font-bold leading-[0.98] tracking-tight text-[13.5vw] sm:text-6xl lg:text-[5rem]">
                YOUR CITY.<br />
                <span className="font-editorial italic font-light text-amber text-glow">Your voice.</span><br />
                YOUR POWER.
              </h1>
            </Reveal>

            <Reveal delay={180}>
              <p className="text-ivory-mute text-base md:text-lg leading-relaxed mt-8 max-w-md">
                From broken roads to overflowing waste — report civic problems, watch them move through the system, and make accountability visible.
              </p>
            </Reveal>

            <Reveal delay={260}>
              <div className="flex flex-wrap gap-4 mt-12">
                <AmberButton onClick={() => navigate('/report')}>REPORT AN ISSUE →</AmberButton>
                <GhostButton onClick={() => navigate('/explore')}>EXPLORE LIVE ISSUES</GhostButton>
              </div>
            </Reveal>

            <Reveal delay={340}>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 mt-12">
                {['TRANSPARENT REPORTING', 'REAL-TIME TRACKING', 'ACCOUNTABLE RESOLUTION'].map((c) => (
                  <span key={c} className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-ivory-dim">
                    <span className="w-1 h-1 rounded-full bg-amber/70" />{c}
                  </span>
                ))}
              </div>
            </Reveal>
          </div>

          <Reveal delay={200}>
            <CityVisualization />
          </Reveal>
        </div>
      </section>

      {/* category ticker */}
      <div className="border-y border-amber/10 py-4 overflow-hidden bg-obsidian-800/40">
        <div className="flex whitespace-nowrap w-max animate-marquee">
          {[...CATS, ...CATS].map((c, i) => (
            <span key={i} className="flex items-center font-mono text-[11px] tracking-[0.3em] text-ivory-dim">
              <span className="mx-7">{c}</span>
              <span className="text-amber/50">✦</span>
            </span>
          ))}
        </div>
      </div>

      <LiveStats />
      <IncidentFeed />
      <HowItWorks />
      <EditorialQuote />
      <CTABand />
    </main>
  );
}