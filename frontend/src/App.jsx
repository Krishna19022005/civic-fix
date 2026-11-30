import { useEffect } from 'react';
import { Routes, Route, useLocation, Link } from 'react-router-dom';
import { Navbar, Footer, GrainOverlay } from './components/layout';
import AgentWidget from './agent/AgentWidget';
import Home from './pages/Home';
import ExploreIssues from './pages/ExploreIssues';
import IssueDetail from './pages/IssueDetail';
import ReportIssue from './pages/ReportIssue';
import Track from './pages/Track';

const NotFound = () => (
  <main className="min-h-screen grid place-items-center pt-24 text-center">
    <div>
      <h1 className="font-display font-bold text-5xl">OFF THE GRID.</h1>
      <Link to="/" className="inline-block mt-6 font-mono text-[11px] tracking-[0.2em] text-amber">RETURN TO THE CITY →</Link>
    </div>
  </main>
);

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0 }); }, [pathname]);

  return (
    <div className="min-h-screen bg-obsidian text-ivory">
      <GrainOverlay />
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<ExploreIssues />} />
        <Route path="/issue/:ticketId" element={<IssueDetail />} />
        <Route path="/report" element={<ReportIssue />} />
        <Route path="/track" element={<Track />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      {pathname !== '/report' && <Footer />}
      <AgentWidget />
    </div>
  );
}