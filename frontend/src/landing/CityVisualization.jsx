import { useParallax } from '../hooks';

const TONES = { amber: '#FFB02E', critical: '#D96C55', resolved: '#7DBB87' };
const MARKERS = [
  { x: 120, y: 152, tone: 'amber' },
  { x: 252, y: 96, tone: 'amber' },
  { x: 205, y: 268, tone: 'critical' },
  { x: 88, y: 292, tone: 'resolved' },
  { x: 314, y: 210, tone: 'amber' },
];
const BLOCKS = [
  [30, 30, 44, 62], [92, 40, 34, 44], [244, 30, 58, 56], [318, 62, 40, 34],
  [42, 232, 40, 52], [112, 252, 50, 40], [252, 240, 42, 58], [330, 252, 34, 44],
  [162, 62, 50, 34], [62, 132, 28, 40], [282, 132, 44, 28], [168, 322, 56, 34],
];

export default function CityVisualization() {
  const [ref, p] = useParallax(14);

  const grid = [];
  for (let i = 24; i < 400; i += 24) {
    grid.push(<line key={`v${i}`} x1={i} y1="0" x2={i} y2="400" stroke="rgba(255,255,255,0.03)" strokeWidth="0.6" />);
    grid.push(<line key={`h${i}`} x1="0" y1={i} x2="400" y2={i} stroke="rgba(255,255,255,0.03)" strokeWidth="0.6" />);
  }

  return (
    <div ref={ref} className="relative w-full h-[440px] md:h-[560px] select-none" aria-hidden="true">
      <div className="ambient w-[380px] h-[380px] bg-amber/10 -top-10 right-4" />
      <div className="ambient w-[260px] h-[260px] bg-amber-deep/10 bottom-0 left-6" />

      {/* ground glow beneath the tilted grid */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[72%] h-[72%] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(ellipse, rgba(255,176,46,0.09), transparent 65%)' }} />

      {/* tilted city intelligence grid */}
      <div className="absolute inset-x-2 inset-y-10 md:inset-8" style={{ perspective: '1200px' }}>
        <div className="w-full h-full" style={{ transform: 'rotateX(55deg) rotateZ(-40deg)', transformStyle: 'preserve-3d' }}>
          <svg viewBox="0 0 400 400" className="w-full h-full overflow-visible">
            <defs>
              <filter id="ag" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="2.4" result="b" />
                <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>

            {grid}
            <path d="M0 200 L400 200" stroke="rgba(255,176,46,0.15)" strokeWidth="1.6" />
            <path d="M200 0 L200 400" stroke="rgba(255,176,46,0.10)" strokeWidth="1.4" />
            <path d="M0 118 L400 322" stroke="rgba(255,255,255,0.05)" strokeWidth="1.2" />
            <path d="M86 0 L316 400" stroke="rgba(255,255,255,0.05)" strokeWidth="1.2" />

            {BLOCKS.map(([x, y, w, h], i) => (
              <g key={i}>
                <rect x={x} y={y} width={w} height={h} fill={i % 3 === 0 ? '#16140F' : '#121009'} stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" />
                {i % 3 === 0 && (
                  <>
                    <rect x={x + 6} y={y + 7} width="2.4" height="2.4" fill="#FFB02E" opacity="0.75" className="animate-flicker" style={{ animationDelay: `${i * 0.6}s` }} />
                    <rect x={x + w - 9} y={y + h - 11} width="2.4" height="2.4" fill="#FFC857" opacity="0.45" />
                  </>
                )}
              </g>
            ))}

            <path d="M120 152 L252 96 L314 210 L205 268 L88 292" fill="none"
              stroke="#FFB02E" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="3 7" className="animate-dash-flow" />

            {MARKERS.map((m, i) => (
              <g key={i} transform={`translate(${m.x} ${m.y})`}>
                <circle r="10" fill="none" stroke={TONES[m.tone]} strokeOpacity="0.16" strokeWidth="1" />
                <circle r="8.5" fill="none" stroke={TONES[m.tone]} strokeOpacity="0.7" strokeWidth="1" className="svg-pulse" style={{ animationDelay: `${i * 0.55}s` }} />
                <circle r="3" fill={TONES[m.tone]} filter="url(#ag)" />
              </g>
            ))}
          </svg>
        </div>

        {/* scan sweep across the grid */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] bottom-[-10%] w-28 bg-gradient-to-r from-transparent via-amber/10 to-transparent"
            style={{ animation: 'sweep 8s ease-in-out infinite' }} />
        </div>
      </div>

      {/* floating intelligence cards — untiled, parallax layers */}
      <div className="absolute top-[2%] left-0 w-[228px] md:w-[248px]" style={{ transform: `translate3d(${-p.x * 0.5}px, ${-p.y * 0.5}px, 0)` }}>
        <div className="card-surface rounded-[4px] p-4 animate-floaty">
          <div className="flex items-center justify-between mb-2.5">
            <span className="font-mono text-[9px] tracking-[0.25em] text-amber">ROAD DAMAGE DETECTED</span>
            <span className="w-1.5 h-1.5 rounded-full bg-amber animate-[blink_2s_infinite]" />
          </div>
          <div className="font-display text-sm font-medium text-ivory">Sector 04 · Model Town</div>
          <div className="font-mono text-[10px] text-ivory-dim mt-1">CF-2026-00041</div>
          <div className="flex items-center gap-4 mt-3 pt-3 border-t border-white/5">
            <span className="font-mono text-[8px] tracking-widest text-ivory-dim">STATUS <span className="text-status-progress">UNDER REVIEW</span></span>
            <span className="font-mono text-[8px] tracking-widest text-ivory-dim">PRIO <span className="text-amber">HIGH</span></span>
          </div>
        </div>
      </div>

      <div className="absolute top-[44%] right-0 hidden sm:block" style={{ transform: `translate3d(${-p.x * 0.9}px, ${-p.y * 0.9}px, 0)` }}>
        <div className="card-surface rounded-[4px] px-4 py-3 animate-floaty" style={{ animationDelay: '1.4s' }}>
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-status-resolved" />
            <div>
              <div className="font-mono text-[9px] tracking-[0.2em] text-status-resolved">RESOLVED</div>
              <div className="font-mono text-[9px] text-ivory-dim mt-0.5">WATER LINE · CIVIL LINES</div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-[2%] left-[10%]" style={{ transform: `translate3d(${-p.x * 0.3}px, ${-p.y * 0.3}px, 0)` }}>
        <div className="flex items-center gap-2.5 bg-obsidian-800/90 border border-amber/15 rounded-full px-4 py-2">
          <span className="w-1.5 h-1.5 rounded-full bg-amber animate-[blink_2s_infinite]" />
          <span className="font-mono text-[9px] tracking-[0.25em] text-ivory-mute">12,847 REPORTS · 9,031 RESOLVED</span>
        </div>
      </div>
    </div>
  );
}