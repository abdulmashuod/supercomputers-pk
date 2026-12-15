import { Link, useParams, Navigate } from 'react-router-dom';
import { Btn, PageHead } from '../components/ui.jsx';
import Product3D from '../components/Product3D.jsx';
import { solutionBySlug, machinesForSolution, CATS } from '../data/machines.js';
import { useDocTitle } from '../hooks/useDocTitle.js';

export default function SolutionPage() {
  const { slug } = useParams(); const sol = solutionBySlug(slug); useDocTitle(sol?.name);
  if (!sol) return <Navigate to="/#solutions" replace />;
  const ms = machinesForSolution(sol);
  return (
    <>
      <PageHead crumbs={[{ to: '/', label: 'Home' }, { to: '/#solutions', label: 'Solutions' }, { label: sol.name }]} title={sol.name} lead={sol.intro} />
      <div className="main"><div className="container">
        <div className="grid cols-2 gap-24" style={{ alignItems: 'start' }}>
          <article className="card"><p className="caps">How we size it</p><p className="lead" style={{ fontSize: 16, lineHeight: '26px' }}>{sol.how}</p>{sol.software.length > 0 && <><p className="caps" style={{ marginTop: 8 }}>Software we plan for</p><ul className="tags">{sol.software.map((s) => <li key={s}>{s}</li>)}</ul></>}</article>
          <article className="card card--tint"><p className="caps">Start here</p><h3>Plan your system</h3><p className="secondary">Use a tool to turn this workload into a specification an engineer can check.</p><div className="row btn-stack"><Btn to={sol.tool.to}>{sol.tool.label}</Btn><Btn to="/contact" kind="secondary">Talk to an engineer</Btn></div></article>
        </div>
        <section><div className="section-head"><h2>Machines for this workload</h2><p className="secondary">{ms.length} systems across workstations, servers and clusters.</p></div>
          <div className="grid cols-3">{ms.map((m) => { const c = CATS.find((x) => x.key === m.cat); return (
            <article key={m.id} className="card machine"><div className="machine__img"><Product3D cat={m.cat} family={m.family} tier={m.tier} size="sm" name={m.name} /></div><div><h3 style={{ fontSize: 17 }}>{m.name}</h3><p className="small secondary">{c.name.slice(0, -1)} · {m.workload}</p></div><div className="row"><Btn to={`/machines/${m.cat}/${m.id}`} sm>View specification</Btn></div></article>); })}</div></section>
      </div></div>
    </>
  );
}
