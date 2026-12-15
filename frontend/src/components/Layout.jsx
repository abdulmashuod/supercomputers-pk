import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme.js';
import { CATS, FAMILIES, SOLUTIONS, SOLUTION_BLURBS, PROCESS_MENU, solutionSlug } from '../data/machines.js';
import { useAuth } from '../context/Auth.jsx';

const Sprite = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><defs>
    <symbol id="i-doc" viewBox="0 0 16 16"><path d="M3 1h7l3 3v11H3zM6 8h4M6 11h4" /></symbol>
    <symbol id="i-bars" viewBox="0 0 16 16"><path d="M2 14V8M8 14V2M14 14v-4" /></symbol>
    <symbol id="i-chip" viewBox="0 0 16 16"><path d="M4 4h8v8H4zM7 7h2v2H7zM6 1v3M10 1v3M6 12v3M10 12v3M1 6h3M1 10h3M12 6h3M12 10h3" /></symbol>
    <symbol id="i-layers" viewBox="0 0 16 16"><path d="M8 1l7 4-7 4-7-4zM1 8l7 4 7-4M1 11l7 4 7-4" /></symbol>
    <symbol id="i-home" viewBox="0 0 16 16"><path d="M1 8l7-6 7 6M3 7v7h10V7" /></symbol>
    <symbol id="i-check" viewBox="0 0 16 16"><path d="M2 8l4 4 8-9" /></symbol>
    <symbol id="i-sun" viewBox="0 0 16 16"><circle cx="8" cy="8" r="3" /><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6L13 13M13 3l-1.4 1.4M4.4 11.6L3 13" /></symbol>
    <symbol id="i-moon" viewBox="0 0 16 16"><path d="M13.5 9.5A6 6 0 016.5 2.5a6 6 0 107 7z" /></symbol>
    <symbol id="tower-art" viewBox="0 0 120 150"><rect x="10" y="6" width="100" height="138" rx="14" style={{ fill: 'var(--brand)' }} /><rect x="20" y="16" width="80" height="92" rx="8" style={{ fill: 'var(--brand-hover)', stroke: 'var(--accent)', strokeWidth: 1.2 }} /><circle cx="60" cy="42" r="15" fill="none" style={{ stroke: 'var(--accent)' }} strokeWidth="2" /><circle cx="60" cy="82" r="15" fill="none" style={{ stroke: 'var(--accent)' }} strokeWidth="2" /><rect x="42" y="120" width="36" height="5" rx="2.5" style={{ fill: 'var(--accent)' }} /></symbol>
    <symbol id="rack-art" viewBox="0 0 120 150"><rect x="14" y="8" width="92" height="134" rx="12" style={{ fill: 'var(--bg-surface)', stroke: 'var(--brand)', strokeWidth: 2.5 }} />{[0, 1, 2, 3].map((i) => <g key={i}><rect x="24" y={18 + i * 30} width="72" height="24" rx="5" style={{ fill: 'var(--bg-subtle)', stroke: 'var(--border-strong)' }} /><circle cx="34" cy={30 + i * 30} r="3" style={{ fill: 'var(--ok)' }} /><rect x="50" y={27 + i * 30} width="36" height="6" rx="3" style={{ fill: 'var(--brand-2)' }} /></g>)}</symbol>
    <symbol id="grid-art" viewBox="0 0 120 150"><path d="M30 40L60 75 90 40M30 110L60 75 90 110" fill="none" style={{ stroke: 'var(--accent)' }} strokeWidth="2" />{[[15, 14], [75, 14], [15, 100], [75, 100], [45, 57]].map(([x, y]) => <g key={x + '-' + y}><rect x={x} y={y} width="30" height="36" rx="6" style={{ fill: 'var(--brand)' }} /><rect x={x + 6} y={y + 8} width="18" height="4" rx="2" style={{ fill: 'var(--accent)' }} /><rect x={x + 6} y={y + 16} width="18" height="4" rx="2" style={{ fill: 'var(--accent)' }} /></g>)}</symbol>
  </defs></svg>
);

const activeKey = (p) => (p.startsWith('/machines') || p.startsWith('/configurator') || p.startsWith('/compare') ? 'systems' : p.startsWith('/how') || p.startsWith('/about') || p.startsWith('/contact') || p.startsWith('/requirement') || p.startsWith('/sizing') || p.startsWith('/machine-check') || p.startsWith('/site') || p.startsWith('/build') ? 'how' : '');

const activeKey0 = null;
function Header({ dark, setDark, navOpen, setNavOpen }) {
  const { pathname } = useLocation(); const { user } = useAuth();
  const key = activeKey(pathname);
  const cur = (k) => (key === k ? { 'aria-current': 'true' } : {});
  return (
    <header className="site-header"><div className="bar">
      <Link className="brand" to="/"><span className="brand__mark" aria-hidden="true"><i /><i /><i /><i /></span>Supercomputers</Link>
      <nav className="nav" aria-label="Main">
        <div className="menu"><Link className="menu__trigger" to="/#solutions" aria-haspopup="true" {...cur('solutions')}>Solutions</Link>
          <div className="menu__panel"><div className="menu__inner">{SOLUTIONS.map((s) => <Link key={s.name} to={`/solutions/${solutionSlug(s.name)}`}><strong>{s.name}</strong><span>{SOLUTION_BLURBS[s.name]}</span></Link>)}</div></div></div>
        <div className="menu menu--mega"><Link className="menu__trigger" to="/machines" aria-haspopup="true" {...cur('systems')}>Systems</Link>
          <div className="menu__panel"><div className="mega"><ul className="mega__cats">
            {CATS.map((c) => (
              <li className="mega__cat" key={c.key}><Link className="mega__catlink" to={`/machines/${c.key}`}>{c.name}</Link>
                <div className="mega__sub"><p className="mega__tag">{c.tag}</p><ul className="mega__grid">
                  {FAMILIES[c.key].flatMap((f) => f.machines.map((m) => ({ ...m, wl: f.workload }))).map((m) => <li key={m.id}><Link to={`/machines/${c.key}/${m.id}`}><strong>{m.name}</strong><span>{m.wl}</span></Link></li>)}
                </ul></div></li>
            ))}</ul><Link className="mega__all" to="/machines">All systems <span aria-hidden="true">→</span></Link></div></div></div>
        <div className="menu"><Link className="menu__trigger" to="/how-we-work" aria-haspopup="true" {...cur('how')}>How we work</Link>
          <div className="menu__panel"><div className="menu__inner">
            {PROCESS_MENU.map((p) => <Link key={p.to} to={p.to}><strong>{p.label}</strong><span>{p.desc}</span></Link>)}
            <div className="menu__sep" />
            <Link to="/client-area"><strong>Client Area</strong><span>Reports, builds, warranty and support</span></Link>
            <Link to="/about"><strong>About</strong><span>Who we are</span></Link>
            <Link to="/contact"><strong>Contact</strong><span>Talk to an engineer</span></Link>
          </div></div></div>
        <Link className="nav-extra" to="/configurator">Configure</Link><Link className="nav-extra" to="/client-area">Client Area</Link>{!user && <Link className="nav-extra" to="/login">Sign in</Link>}
      </nav>
      <div className="actions">
        <label className="theme-toggle" htmlFor="theme-switch" title="Switch light / dark theme"><span className="sr-only">Toggle dark mode</span><svg className="sun" viewBox="0 0 16 16"><use href="#i-sun" /></svg><svg className="moon" viewBox="0 0 16 16"><use href="#i-moon" /></svg></label>
        {user ? <Link className="user-chip" to="/client-area" aria-label="Your Client Area"><i aria-hidden="true">{user.name.trim()[0]?.toUpperCase()}</i><span>Client Area</span></Link> : <Link className="btn btn--ghost btn--sm" to="/login">Sign in</Link>}
        <Link className="btn btn--secondary btn--sm" to="/configurator">Configure</Link>
        <Link className="btn btn--primary btn--sm" to="/contact">Talk to an engineer</Link>
        <label className="nav-burger" htmlFor="nav-toggle" aria-label="Menu"><i /><i /><i /></label>
      </div>
    </div></header>
  );
}

function Footer() {
  return (
    <footer className="site-footer"><div className="container"><div className="inner">
      <div><Link className="brand" to="/"><span className="brand__mark" aria-hidden="true"><i /><i /><i /><i /></span>Supercomputers.pk</Link>
        <p className="small secondary" style={{ marginTop: 14, maxWidth: '34ch' }}>High-performance computing solutions, workstations and servers, specified for your work and verified before we quote.</p></div>
      <div><h4>Solutions</h4><ul>{SOLUTIONS.slice(0, 4).map((s) => <li key={s.name}><Link to={`/solutions/${solutionSlug(s.name)}`}>{s.name}</Link></li>)}</ul></div>
      <div><h4>Systems</h4><ul>{CATS.map((c) => <li key={c.key}><Link to={`/machines/${c.key}`}>{c.name}</Link></li>)}<li><Link to="/configurator">Configurator</Link></li></ul></div>
      <div><h4>Tools</h4><ul><li><Link to="/requirement-builder">Requirement Builder</Link></li><li><Link to="/sizing-calculators">Sizing Calculators</Link></li><li><Link to="/machine-check">Machine Check</Link></li><li><Link to="/site-readiness">Site Readiness</Link></li></ul></div>
      <div><h4>Company</h4><ul><li><Link to="/about">About</Link></li><li><Link to="/how-we-work">How We Work</Link></li><li><Link to="/client-area">Client Area</Link></li><li><Link to="/contact">Contact</Link></li></ul></div>
    </div><div className="legal">© 2026 Supercomputers. Every configuration is quoted individually and verified by an engineer. · <Link to="/terms">Terms</Link> · <Link to="/privacy">Privacy</Link></div></div></footer>
  );
}

export default function Layout() {
  const [dark, setDark] = useTheme();
  const [navOpen, setNavOpen] = useState(false);
  const { pathname, hash } = useLocation();
  useEffect(() => {
    setNavOpen(false);
    if (hash) setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 30);
    else { window.scrollTo(0, 0); document.getElementById('main')?.focus({ preventScroll: true }); } // move keyboard/screen-reader focus to the new page
  }, [pathname, hash]);
  return (
    <>
      <input type="checkbox" id="theme-switch" checked={dark} onChange={(e) => setDark(e.target.checked)} aria-label="Dark mode" />
      <input type="checkbox" id="nav-toggle" checked={navOpen} onChange={(e) => setNavOpen(e.target.checked)} aria-label="Open menu" />
      <a className="skip-link" href="#main">Skip to content</a>
      <Sprite />
      <Header dark={dark} setDark={setDark} navOpen={navOpen} setNavOpen={setNavOpen} />
      <main id="main" tabIndex={-1}><Outlet /></main>
      <Footer />
    </>
  );
}
