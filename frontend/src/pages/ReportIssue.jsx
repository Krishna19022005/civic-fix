import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { issueService } from '../services/issueService';
import { AmberButton, GhostButton, CategoryIcon, LiveBadge, SectionLabel } from '../components/ui';
import MapPicker from '../components/MapPicker';

const STEPS = ['CATEGORY', 'DETAILS', 'EVIDENCE', 'LOCATION', 'REVIEW'];
const CATEGORIES = [
  { id: 'ROADS', name: 'Roads & Potholes', desc: 'Broken surface, craters, unsafe stretches' },
  { id: 'SANITATION', name: 'Garbage & Sanitation', desc: 'Overflowing bins, uncollected waste' },
  { id: 'WATER', name: 'Water Supply', desc: 'Leaks, bursts, contaminated supply' },
  { id: 'LIGHTING', name: 'Streetlights', desc: 'Dead rows, dark unsafe stretches' },
  { id: 'DRAINAGE', name: 'Drainage', desc: 'Backflow, blocked sewers, flooding' },
  { id: 'INFRASTRUCTURE', name: 'Public Infrastructure', desc: 'Walls, parks, signage, civic property' },
];
const inputCls = 'w-full bg-obsidian-700/50 border border-amber/10 focus:border-amber/50 rounded-[3px] px-4 py-3 text-sm text-ivory placeholder:text-ivory-dim/70 outline-none transition-colors';

export default function ReportIssue() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ category: '', title: '', description: '', photos: [], location: null, addressText: '' });
  const [errors, setErrors] = useState({});
  const [drag, setDrag] = useState(false);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [listening, setListening] = useState(false);
  const recRef = useRef(null);
  const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);

  // Agent can pre-fill the wizard: navigate('/report', { state: { draft } })
  useEffect(() => {
    if (state?.draft) {
      const d = state.draft;
      setForm((f) => ({
        ...f,
        category: d.category || f.category,
        title: d.title || f.title,
        description: d.description || f.description,
        addressText: d.locationText || f.addressText,
      }));
      if (d.category) setStep(1);
    }
  }, [state]);

  const toggleVoice = () => {
    if (!SR) return;
    if (listening) { recRef.current?.stop(); setListening(false); return; }
    const rec = new SR();
    rec.lang = 'en-IN';
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (e) => {
      const t = Array.from(e.results).slice(-1)[0][0].transcript.trim();
      setForm((f) => ({ ...f, description: (f.description ? f.description + ' ' : '') + t }));
    };
    rec.onend = () => setListening(false);
    rec.start();
    recRef.current = rec;
    setListening(true);
  };

  const validate = () => {
    const e = {};
    if (step === 0 && !form.category) e.category = 'Choose a category to continue';
    if (step === 1) {
      if (form.title.trim().length < 8) e.title = 'Give it a clear title — 8+ characters';
      if (form.description.trim().length < 20) e.description = 'Describe what&rsquo;s broken — 20+ characters';
    }
    if (step === 3 && !form.location && form.addressText.trim().length < 6)
      e.location = 'Pin the map, use GPS, or type the address';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const next = () => { if (validate()) setStep((s) => Math.min(s + 1, 4)); };

  const addPhotos = (files) => {
    const imgs = [...files].filter((f) => f.type.startsWith('image/')).slice(0, 4 - form.photos.length);
    setForm((f) => ({ ...f, photos: [...f.photos, ...imgs.map((file) => ({ file, url: URL.createObjectURL(file) }))] }));
  };

  const locate = () => {
    setLocating(true);
    navigator.geolocation?.getCurrentPosition(
      (p) => {
        setForm((f) => ({ ...f, location: { lat: p.coords.latitude, lng: p.coords.longitude } }));
        setErrors((e) => ({ ...e, location: null }));
        setLocating(false);
      },
      () => { setErrors((e) => ({ ...e, location: 'GPS unavailable — type the address instead' })); setLocating(false); },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  };

  const submit = async () => {
    setSubmitting(true);
    try {
      const { data, live } = await issueService.create({ ...form, photos: form.photos.length });
      setResult({ ...data, live });
    } catch {
      setErrors({ submit: 'Submission failed — check your connection and try again.' });
    }
    setSubmitting(false);
  };

  /* ---------- SUCCESS ---------- */
  if (result) {
    return (
      <main className="min-h-screen grid place-items-center px-6 pt-24 pb-16">
        <div className="text-center max-w-lg">
          <div className="relative w-28 h-28 mx-auto mb-10">
            <span className="absolute inset-0 rounded-full border border-amber/30 animate-pulse-ring" />
            <span className="absolute inset-4 rounded-full border border-amber/50 grid place-items-center">
              <svg viewBox="0 0 24 24" className="w-8 h-8 text-amber" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </span>
          </div>
          <h1 className="font-display font-bold text-3xl md:text-5xl tracking-tight">YOUR VOICE HAS BEEN REGISTERED.</h1>
          <p className="text-ivory-mute text-sm mt-6 leading-relaxed">
            Your report is on the grid. Keep this ticket — it is your handle on accountability.
          </p>
          <div className="mt-10 inline-block card-surface rounded-[4px] px-8 py-5">
            <div className="font-mono text-[9px] tracking-[0.3em] text-ivory-dim">TICKET ID</div>
            <div className="font-mono text-2xl text-amber-champagne mt-2 tracking-wider">{result.id}</div>
            <div className="mt-3 flex justify-center"><LiveBadge live={result.live} /></div>
          </div>
          <div className="flex flex-wrap gap-3 justify-center mt-10">
            <AmberButton onClick={() => navigate(`/issue/${result.id}`)}>TRACK THIS REPORT →</AmberButton>
            <GhostButton onClick={() => navigate('/')}>BACK TO THE CITY</GhostButton>
          </div>
        </div>
      </main>
    );
  }

  /* ---------- WIZARD ---------- */
  return (
    <main className="max-w-3xl mx-auto px-6 pt-28 pb-24">
      <SectionLabel>CIVIC REPORT CONSOLE</SectionLabel>
      <h1 className="font-display font-bold text-4xl md:text-5xl tracking-tight mt-6">REPORT AN ISSUE.</h1>

      <div className="mt-12">
        <div className="flex gap-2 mb-3">
          {STEPS.map((s, i) => (
            <div key={s} className={`h-1 flex-1 rounded-full transition-colors duration-500 ${i < step ? 'bg-amber/60' : i === step ? 'bg-amber' : 'bg-white/10'}`} />
          ))}
        </div>
        <div className="font-mono text-[10px] tracking-[0.25em] text-ivory-dim">
          STEP {String(step + 1).padStart(2, '0')} / 05 — {STEPS[step]}
        </div>
      </div>

      <div key={step} className="step-in mt-10">
        {/* 01 — CATEGORY */}
        {step === 0 && (
          <div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {CATEGORIES.map((c) => (
                <button key={c.id} type="button" onClick={() => { setForm((f) => ({ ...f, category: c.id })); setErrors({}); }}
                  className={`text-left p-5 rounded-[4px] border transition-all duration-300 ${
                    form.category === c.id
                      ? 'border-amber/60 bg-amber/[0.06] shadow-[0_0_30px_-10px_rgba(255,176,46,.4)]'
                      : 'border-amber/10 bg-obsidian-800 hover:border-amber/30'}`}>
                  <CategoryIcon category={c.id} className={`w-6 h-6 ${form.category === c.id ? 'text-amber' : 'text-ivory-mute'}`} />
                  <div className="font-display text-sm font-medium mt-4">{c.name}</div>
                  <div className="text-[11px] text-ivory-dim mt-1.5 leading-relaxed">{c.desc}</div>
                </button>
              ))}
            </div>
            {errors.category && <Err>{errors.category}</Err>}
          </div>
        )}

        {/* 02 — DETAILS */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <Label>TITLE</Label>
              <input className={inputCls} value={form.title} placeholder="e.g. Deep pothole near the market turn"
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
              {errors.title && <Err>{errors.title}</Err>}
            </div>
            <div>
              <div className="flex items-center justify-between">
                <Label>DESCRIPTION</Label>
                {SR && (
                  <button type="button" onClick={toggleVoice}
                    className={`flex items-center gap-2 font-mono text-[9px] tracking-[0.2em] px-2.5 py-1.5 border rounded-[2px] transition-colors ${
                      listening ? 'border-amber/60 text-amber bg-amber/10' : 'border-white/10 text-ivory-dim hover:text-ivory-mute'}`}>
                    <svg viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v4" /></svg>
                    {listening ? 'LISTENING…' : 'VOICE'}
                  </button>
                )}
              </div>
              <textarea rows={5} className={`${inputCls} resize-none`} value={form.description}
                placeholder="What&rsquo;s broken, since when, who is affected…"
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
              {errors.description && <Err>{errors.description}</Err>}
            </div>
          </div>
        )}

        {/* 03 — EVIDENCE */}
        {step === 2 && (
          <div>
            <label
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); addPhotos(e.dataTransfer.files); }}
              className={`flex flex-col items-center justify-center gap-3 h-44 rounded-[4px] border border-dashed cursor-pointer transition-colors ${
                drag ? 'border-amber/60 bg-amber/5' : 'border-amber/20 hover:border-amber/40'}`}>
              <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => addPhotos(e.target.files)} />
              <svg viewBox="0 0 24 24" className="w-7 h-7 text-amber/60" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 16V4m0 0L8 8m4-4 4 4M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" /></svg>
              <div className="font-mono text-[10px] tracking-[0.25em] text-ivory-mute">DROP EVIDENCE OR BROWSE</div>
              <div className="text-[10px] text-ivory-dim">JPG · PNG · UP TO 4 FRAMES</div>
            </label>
            {form.photos.length > 0 && (
              <div className="grid grid-cols-4 gap-2 mt-3">
                {form.photos.map((p, i) => (
                  <div key={i} className="relative group">
                    <img src={p.url} alt="" className="w-full h-20 object-cover rounded-[3px] border border-amber/10" />
                    <button onClick={() => setForm((f) => ({ ...f, photos: f.photos.filter((_, j) => j !== i) }))}
                      className="absolute top-1 right-1 w-5 h-5 grid place-items-center bg-obsidian/80 border border-white/10 rounded-[2px] text-[10px] text-ivory-mute hover:text-status-critical transition-colors">×</button>
                  </div>
                ))}
              </div>
            )}
            <p className="font-mono text-[9px] tracking-[0.2em] text-ivory-dim mt-4">EVIDENCE IS OPTIONAL — BUT IT ACCELERATES VERIFICATION.</p>
          </div>
        )}

        {/* 04 — LOCATION */}
        {step === 3 && (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-5">
              <div>
                <Label>PIN THE LOCATION</Label>
                <GhostButton type="button" onClick={locate} className="w-full justify-center !py-3">
                  {locating ? 'LOCATING…' : 'USE MY GPS'}
                </GhostButton>
                {form.location && (
                  <div className="font-mono text-[11px] text-amber-champagne mt-3">
                    {form.location.lat.toFixed(4)}°N · {form.location.lng.toFixed(4)}°E
                  </div>
                )}
              </div>
              <div>
                <Label>OR DESCRIBE IT</Label>
                <textarea rows={3} className={`${inputCls} resize-none`} value={form.addressText}
                  placeholder="Street, landmark, sector, ward…"
                  onChange={(e) => setForm((f) => ({ ...f, addressText: e.target.value }))} />
              </div>
              {errors.location && <Err>{errors.location}</Err>}
            </div>
            <div>
              {form.location ? (
                <MapPicker position={form.location} onPin={(pos) => setForm((f) => ({ ...f, location: pos }))} />
              ) : (
                <div className="h-64 grid place-items-center card-surface rounded-[4px] border-dashed">
                  <div className="text-center">
                    <svg viewBox="0 0 24 24" className="w-8 h-8 mx-auto text-ivory-dim" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>
                    <div className="font-mono text-[9px] tracking-[0.2em] text-ivory-dim mt-3">MAP APPEARS ONCE PINNED</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 05 — REVIEW */}
        {step === 4 && (
          <div>
            <div className="card-surface rounded-[4px] divide-y divide-white/5">
              {[
                ['CATEGORY', CATEGORIES.find((c) => c.id === form.category)?.name || '—'],
                ['TITLE', form.title],
                ['DESCRIPTION', form.description],
                ['EVIDENCE', `${form.photos.length} frame(s)`],
                ['LOCATION', form.location ? `${form.location.lat.toFixed(4)}°N · ${form.location.lng.toFixed(4)}°E` : form.addressText],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[130px_1fr] gap-4 p-4">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-ivory-dim pt-0.5">{k}</span>
                  <span className="text-sm text-ivory-mute leading-relaxed">{v}</span>
                </div>
              ))}
            </div>
            {errors.submit && <Err>{errors.submit}</Err>}
          </div>
        )}
      </div>

      {/* wizard controls */}
      <div className="flex gap-3 mt-12">
        <GhostButton onClick={() => (step === 0 ? navigate('/') : setStep((s) => s - 1))}>← BACK</GhostButton>
        {step < 4 ? (
          <AmberButton onClick={next} className="flex-1 justify-center">CONTINUE →</AmberButton>
        ) : (
          <AmberButton onClick={submit} disabled={submitting} className="flex-1 justify-center">
            {submitting ? 'FILING…' : 'FILE THE REPORT →'}
          </AmberButton>
        )}
      </div>
    </main>
  );
}

const Label = ({ children }) => <div className="font-mono text-[10px] tracking-[0.25em] text-ivory-dim mb-2.5">{children}</div>;
const Err = ({ children }) => <div className="font-mono text-[10px] tracking-[0.15em] text-status-critical mt-3">{children}</div>;