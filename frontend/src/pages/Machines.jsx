import { Link, useParams, Navigate } from 'react-router-dom';
import { Btn, Art } from '../components/ui.jsx';
import { CATS, FAMILIES, ROWS } from '../data/machines.js';

function Family({ cat, fam }) {
  const [a, b] = fam.machines;
  return (
    <article className="family">
      <figure className="shot"><svg viewBox="0 0 120 150" aria-hidden="true"><use href={`#${cat.art}`} /></svg><figcaption>Product photo</figcaption></figure>
      <div className="family__body">
        <header><p className="caps brand-caps">{fam.workload}</p><h3 className="family__name">{fam.name}</h3><p className="secondary">{fam.blurb}</p></header>
        <table className="spec-table">
          <thead><tr><td /><th scope="col"><span>{a.name}</span></th><th scope="col"><span>{b.name}</span></th></tr></thead>
          <tbody>{ROWS[cat.key].map((r, i) => <tr key={r}><th scope="row">{r}</th><td>{a.specs[i]}</td><td>{b.specs[i]}</td></tr>)}</tbody>
          <tfoot><tr><td />{[a, b].map((m) => <td key={m.id}><div className="row"><Btn to={`/configurator?preset=${m.id}`} sm>{cat.key === 'clusters' ? 'See this cluster' : 'Configure'}</Btn><Btn to="/contact" kind="ghost" sm>Request a quote</Btn></div></td>)}</tr></tfoot>
        </table>
      </div>
    </article>
  );
}

export default function Machines() {
  const { cat } = useParams();
  const active = cat || 'workstations';
  if (cat && !CATS.some((c) => c.key === cat)) return <Navigate to="/machines" replace />;
  const current = CATS.find((c) => c.key === active);
  return (
    <>
      <div className="page-head"><div className="container machines-head">
        <div><p className="crumbs"><Link to="/">Home</Link> / Systems</p><h1>The machines we build</h1><p className="lead">Eight workstations, eight servers and eight clusters, each in two sizes. Every figure comes from the machine’s own parts list.</p></div>
        <dl className="stat-trio"><div><dt>8</dt><dd>Workstations</dd></div><div><dt>8</dt><dd>Servers</dd></div><div><dt>8</dt><dd>Clusters</dd></div></dl>
      </div></div>
      <div className="container">
        <nav className="seg" aria-label="Machine type">
          {CATS.map((c) => <Link key={c.key} to={`/machines/${c.key}`} className={`seg__item${c.key === active ? ' is-active' : ''}`} aria-current={c.key === active ? 'page' : undefined}><strong>{c.name}</strong><span>{c.tag}</span><em>8 systems</em></Link>)}
        </nav>
        <section className="mpanel is-active" id={active}>
          <div className="mpanel__intro"><h2>{current.name}</h2><p className="lead">{current.tag}.</p>{active === 'clusters' && <p className="small muted">Clusters are quoted rather than priced, because a cluster is sized to the room it goes into.</p>}</div>
          <div className="families">{FAMILIES[active].map((f) => <Family key={f.name} cat={current} fam={f} />)}</div>
        </section>
        <div className="band" style={{ marginBlock: 56 }}><div><h2 className="h1">Not sure which size fits?</h2><p className="lead" style={{ color: 'inherit' }}>Describe your workload and an engineer will recommend one.</p></div><Btn to="/requirement-builder" kind="secondary">Start the requirement builder</Btn></div>
      </div>
    </>
  );
}
