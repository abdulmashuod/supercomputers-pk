import { Link } from 'react-router-dom';
import { Btn, Tile, Badge } from '../components/ui.jsx';
import Product3D from '../components/Product3D.jsx';
import { SOLUTIONS, CATS, FAMILIES, solutionSlug } from '../data/machines.js';
import { useDocTitle } from '../hooks/useDocTitle.js';

const HOME_FAMILY = { workstations: 'Fusion AI', servers: 'Fusion Rack AI', clusters: 'Fusion Grid AI' };
const PROCESS = [['01', 'Understand', 'Describe your workload, software and constraints.', 'Requirement builder', '/requirement-builder'], ['02', 'Specify', 'Size the hardware and configure a system.', 'Sizing calculators', '/sizing-calculators'], ['03', 'Verify', 'Compatibility and site readiness are checked.', 'Site readiness', '/site-readiness'], ['04', 'Track', 'Follow assembly, burn-in and quality approval.', 'Build tracker', '/build-tracker'], ['05', 'Support', 'Warranty, reports and engineer help in one place.', 'Client area', '/client-area']];
const TOOLS = [['doc', 'Guided Requirement Builder', 'Answer a few simple questions and receive a structured requirement summary.', '/requirement-builder'], ['bars', 'Workload Sizing Calculators', 'Estimate CPU, RAM, GPU memory and storage for ETABS, CFD and AI workloads.', '/sizing-calculators'], ['chip', 'Existing Machine Check', 'Find bottlenecks in your current system and see upgrade options.', '/machine-check'], ['layers', 'Configurator & Trade-offs', 'Configure, compare, save and share designs with compatibility fixes.', '/compare'], ['home', 'Site Readiness Planner', 'Check power, cooling, UPS and rack space before installation.', '/site-readiness'], ['check', 'Build & Burn-in Tracker', 'See assembly, testing and quality approval in real time.', '/build-tracker']];

export default function Home() {
  useDocTitle('');
  return (
    <>
      <section className="container hero"><div>
        <p className="caps brand-caps">High-performance computing solutions</p>
        <h1 className="display">Computing systems, specified for the work you do.</h1>
        <p className="lead">Tell us your software and workload. We specify the machine, verify that it fits, powers and cools, build and burn-in test it, and support it here in Pakistan.</p>
        <div className="row btn-stack"><Btn to="/requirement-builder">Start the requirement builder</Btn><Btn to="/configurator" kind="secondary">Open the configurator</Btn></div>
        <ul className="trust"><li>Verified before we quote</li><li>Built and burn-in tested</li><li>Engineer support in Pakistan</li></ul>
      </div><div className="hero__art hero__art--3d"><div className="hero__duo"><Product3D cat="servers" family="Fusion Rack AI" tier={300} size="hero" name="Fusion Rack AI" /><Product3D cat="workstations" family="Fusion AI" tier={300} size="hero" name="Fusion AI" /></div></div></section>

      <section className="section section--surface"><div className="container">
        <div className="section-head"><p className="caps brand-caps">How it works</p><h2 className="h1">From requirement to a supported system.</h2><p className="lead">Five steps, each with a tool that makes it clear and verifiable.</p></div>
        <ol className="grid cols-5">{PROCESS.map(([n, t, d, l, to]) => <li key={n} className="card process-step"><span className="num">{n}</span><h3>{t}</h3><p className="small secondary">{d}</p><Link className="link-arrow" to={to}>{l}</Link></li>)}</ol>
      </div></section>

      <section className="section"><div className="container">
        <div className="section-head"><p className="caps brand-caps">Planning tools</p><h2 className="h1">Everything you need before you buy.</h2><p className="lead">Interactive tools that turn “what do I need?” into a verified specification.</p></div>
        <div className="grid cols-3">{TOOLS.map(([i, t, d, to]) => <article key={t} className="card"><Tile icon={i} /><h3>{t}</h3><p className="secondary">{d}</p><Link className="link-arrow" to={to}>Open tool</Link></article>)}</div>
      </div></section>

      <section className="section section--surface" id="solutions"><div className="container">
        <div className="section-head"><p className="caps brand-caps">Solutions</p><h2 className="h1">Computing solutions by workload.</h2></div>
        <div className="grid cols-3">{SOLUTIONS.map((s) => <article key={s.name} className="card solution" style={{ background: 'var(--bg-page)' }}><h3>{s.name}</h3><p className="small secondary">{s.desc}</p>{s.tags.length > 0 && <ul className="tags">{s.tags.map((t) => <li key={t}>{t}</li>)}</ul>}<Link className="link-arrow" to={`/solutions/${solutionSlug(s.name)}`}>See {s.name.split(' ')[0].toLowerCase() === 'ai' ? 'AI' : s.name.split(' ')[0]} systems</Link></article>)}</div>
      </div></section>

      <section className="section" id="systems"><div className="container">
        <div className="section-head"><p className="caps brand-caps">Systems</p><h2 className="h1">The machines we build.</h2><p className="lead">16 workstations and servers, and eight clusters. Every figure comes from the machine’s own parts list.</p></div>
        <div className="grid cols-3">{CATS.map((c) => {
          const names = FAMILIES[c.key].flatMap((f) => f.machines).slice(0, 4);
          return (
            <article key={c.key} className="card card--flush"><div className="system__img"><Product3D cat={c.key} family={HOME_FAMILY[c.key]} tier={300} size="md" name={c.name} /></div>
              <div className="system__body"><div className="row row--between"><h3>{c.name}</h3><Badge kind="info">8 machines</Badge></div><p className="small secondary">{c.tag}</p>
                <ul className="small secondary dot-list" style={{ '--d': 'var(--brand-2)' }}>{names.map((m) => <li key={m.id}><Link to={`/machines/${c.key}/${m.id}`}>{m.name}</Link></li>)}</ul>
                <div className="row"><Btn to={`/machines/${c.key}`}>Browse {c.name.toLowerCase()}</Btn><Btn to="/configurator" kind="ghost">Configure</Btn></div></div></article>
          );
        })}</div>
        <p style={{ marginTop: 24 }}><Link className="link-arrow" to="/machines">See all 24 systems</Link></p>
      </div></section>

      <section className="container" style={{ paddingBlock: 24 }}><div className="band"><div><h2 className="h1">Not sure what you need? Start with your workload.</h2><p className="lead" style={{ color: 'inherit' }}>An engineer reviews every requirement and replies within one working day.</p></div><Btn to="/requirement-builder" kind="secondary">Start the requirement builder</Btn></div></section>
    </>
  );
}
