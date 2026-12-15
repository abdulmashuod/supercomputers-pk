import { Link, useParams, Navigate } from 'react-router-dom';
import { Btn, Badge, PageHead } from '../components/ui.jsx';
import Product3D from '../components/Product3D.jsx';
import { findMachine, ROWS, CATS, solutionSlug, SOLUTION_PAGES } from '../data/machines.js';
import { useDocTitle } from '../hooks/useDocTitle.js';
import { printReport, rows } from '../lib/print.js';

export default function MachineDetail() {
  const { cat, id } = useParams(); const found = findMachine(cat, id);
  useDocTitle(found?.machine.name);
  if (!found) return <Navigate to={`/machines/${CATS.some((c) => c.key === cat) ? cat : ''}`} replace />;
  const { machine: m, family: fam, sibling, tier } = found; const c = CATS.find((x) => x.key === cat); const labels = ROWS[cat];
  const sol = SOLUTION_PAGES.find((s) => s.match.test(fam.workload));
  const configurable = cat === 'workstations';
  const sheet = () => printReport(`${m.name} specification`, `<h1>${m.name}</h1><p class="muted">${fam.workload} · ${c.name.slice(0, -1)}</p><h2>Specification</h2>${rows(labels.map((l, i) => [l, m.specs[i]]))}<p class="note">Specification sheet. Figures come from the machine's parts list. Quotes are issued by an engineer.</p>`);
  return (
    <>
      <PageHead crumbs={[{ to: '/', label: 'Home' }, { to: '/machines', label: 'Systems' }, { to: `/machines/${cat}`, label: c.name }, { label: m.name }]} title={m.name} lead={fam.blurb} />
      <div className="main"><div className="container">
        <div className="detail">
          <figure className="shot shot--3d"><Product3D cat={cat} family={fam.name} tier={tier} id={m.id} size="lg" interactive name={m.name} /><figcaption>{m.name} · drag to rotate</figcaption></figure>
          <div className="stack" style={{ '--gap': '20px' }}>
            <div className="row"><Badge kind="info">{fam.workload}</Badge><Badge>{c.name.slice(0, -1)} · size {tier}</Badge></div>
            <section className="card" style={{ padding: 24 }}><p className="caps">Specification</p>
              <table className="spec-table" style={{ marginTop: 8 }}><thead><tr><td /><th scope="col"><span>{m.name}</span></th><th scope="col"><span className="muted" style={{ fontWeight: 500 }}>{sibling.name}</span></th></tr></thead>
                <tbody>{labels.map((l, i) => <tr key={l}><th scope="row">{l}</th><td>{m.specs[i]}</td><td className="muted">{sibling.specs[i]}</td></tr>)}</tbody></table>
              <p className="small muted" style={{ marginTop: 12 }}>{cat === 'clusters' ? 'Clusters are quoted rather than priced, because a cluster is sized to the room it goes into.' : 'Figures come from the machine’s parts list. A quote is issued by an engineer.'}</p></section>
            <div className="row btn-stack">
              {configurable ? <Btn to={`/configurator?preset=${m.id}`}>Configure this machine</Btn> : <Btn to="/contact">Request a quote</Btn>}
              {configurable && <Btn to="/contact" kind="secondary">Request a quote</Btn>}
              <Btn kind="ghost" onClick={sheet}>Download spec sheet (PDF)</Btn></div>
          </div>
        </div>
        <section className="grid cols-2 gap-24" style={{ alignItems: 'start' }}>
          <article className="card"><p className="caps">Recommended for</p><h3>{fam.workload}</h3><p className="secondary">{fam.blurb}</p>{sol && <Link className="link-arrow" to={`/solutions/${sol.slug}`}>About {sol.name} solutions</Link>}</article>
          <article className="card"><p className="caps">Size {tier === 200 ? 300 : 200} in this family</p><h3>{sibling.name}</h3><p className="secondary">{tier === 200 ? 'More capacity for larger jobs, shared use and growth.' : 'A smaller, lower-cost option for lighter or single-user work.'}</p><Link className="link-arrow" to={`/machines/${cat}/${sibling.id}`}>View {sibling.name}</Link></article>
        </section>
        <div className="band"><div><h2 className="h1">Not sure this is the right size?</h2><p className="lead" style={{ color: 'inherit' }}>Describe your workload and an engineer will recommend one.</p></div><Btn to="/requirement-builder" kind="secondary">Start the requirement builder</Btn></div>
      </div></div>
    </>
  );
}
