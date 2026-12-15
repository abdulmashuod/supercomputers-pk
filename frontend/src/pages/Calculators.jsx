import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDocTitle } from '../hooks/useDocTitle.js';
import { Btn, Badge, PageHead, Field, Select, Spec, Meter, Notice } from '../components/ui.jsx';
import { sizeEtabs, sizeCfd, sizeAi, level, ETABS_ANALYSIS, CFD_PHYSICS, AI_METHODS, estimateNumbers } from '../lib/sizing.js';
import { printReport, rows } from '../lib/print.js';

const TABS = [['etabs', 'ETABS structural'], ['cfd', 'CFD simulation'], ['ai', 'AI & machine learning']];
const DEF = { etabs: { storeys: '40', elements: '120000', analysis: 'Nonlinear time-history', loadCases: '180' }, cfd: { cells: '40', physics: CFD_PHYSICS[0], software: 'Ansys Fluent', runs: '6' }, ai: { params: '13', method: 'LoRA fine-tuning', dataset: '200', framework: 'PyTorch' } };
const num = (v) => Number(String(v).replace(/,/g, ''));

function Panel({ kind }) {
  const nav = useNavigate(); const [v, setV] = useState(DEF[kind]); const [errs, setErrs] = useState({}); const [out, setOut] = useState(() => compute(kind, DEF[kind])); const [busy, setBusy] = useState(false);
  const set = (k) => (x) => { setV((p) => ({ ...p, [k]: x })); setErrs((p) => ({ ...p, [k]: undefined })); };
  function compute(k, s) {
    if (k === 'etabs') return sizeEtabs({ storeys: num(s.storeys), elements: num(s.elements), analysis: s.analysis, loadCases: num(s.loadCases) });
    if (k === 'cfd') return sizeCfd({ cells: num(s.cells), physics: s.physics, runs: num(s.runs) });
    return sizeAi({ params: num(s.params), method: s.method, dataset: num(s.dataset) });
  }
  const required = { etabs: ['storeys', 'elements', 'loadCases'], cfd: ['cells', 'runs'], ai: ['params', 'dataset'] }[kind];
  const calc = () => {
    const e = {}; required.forEach((k) => { if (!(num(v[k]) > 0)) e[k] = 'Enter a number greater than 0'; }); setErrs(e);
    if (Object.keys(e).length) return;
    setBusy(true); setTimeout(() => { setOut(compute(kind, v)); setBusy(false); }, 450);
  };
  const title = TABS.find((t) => t[0] === kind)[1];
  const pdf = () => printReport(`${title} estimate`, `<h1>${title} — hardware estimate</h1><p class="muted">Supercomputers.pk · ${new Date().toLocaleDateString()}</p><h2>Inputs</h2>${rows(Object.entries(v).map(([k, x]) => [k, x]))}<h2>Estimated requirements</h2>${rows(out.results.map(([k, x, n]) => [k, `${x} — ${n}`]))}<p class="note">Planning estimate only. Must be verified by an engineer.</p>`);
  return (
    <div className="layout layout--side-400">
      <form className="card" style={{ padding: 28, gap: 18, display: 'grid' }} onSubmit={(e) => { e.preventDefault(); calc(); }} noValidate>
        <p className="caps">Project inputs</p><h3>{kind === 'etabs' ? 'ETABS structural model' : kind === 'cfd' ? 'CFD simulation' : 'AI and machine learning'}</h3>
        {kind === 'etabs' && <><Field label="Number of storeys" type="number" value={v.storeys} onChange={set('storeys')} error={errs.storeys} /><Field label="Number of frame elements" type="number" value={v.elements} onChange={set('elements')} error={errs.elements} /><Select label="Analysis type" value={v.analysis} onChange={set('analysis')} options={Object.keys(ETABS_ANALYSIS)} /><Field label="Load cases / combinations" type="number" value={v.loadCases} onChange={set('loadCases')} error={errs.loadCases} /></>}
        {kind === 'cfd' && <><Field label="Mesh size (millions of cells)" type="number" value={v.cells} onChange={set('cells')} error={errs.cells} /><Select label="Solver / physics" value={v.physics} onChange={set('physics')} options={CFD_PHYSICS} /><Select label="Software" value={v.software} onChange={set('software')} options={['Ansys Fluent', 'OpenFOAM', 'STAR-CCM+']} /><Field label="Runs per week" type="number" value={v.runs} onChange={set('runs')} error={errs.runs} /></>}
        {kind === 'ai' && <><Field label="Model size (billions of parameters)" type="number" value={v.params} onChange={set('params')} error={errs.params} /><Select label="Training method" value={v.method} onChange={set('method')} options={AI_METHODS} /><Field label="Dataset size (GB)" type="number" value={v.dataset} onChange={set('dataset')} error={errs.dataset} /><Select label="Framework" value={v.framework} onChange={set('framework')} options={['PyTorch', 'TensorFlow', 'JAX']} /></>}
        <button className={`btn btn--primary btn--block${busy ? ' btn--loading' : ''}`} type="submit" disabled={busy}>{busy ? 'Calculating…' : 'Calculate estimate'}</button>
      </form>
      <div className="stack" style={{ '--gap': '20px' }} aria-live="polite">
        <div className="estimate-banner"><div><p className="caps">Estimated hardware requirements</p><h2>Recommended starting point</h2></div><Badge kind="warn">Estimate · engineer verification required</Badge></div>
        <div className="grid cols-4">{out.results.map(([l, x, n]) => <Spec key={l} label={l} value={x} note={n} />)}</div>
        <section className="card" style={{ padding: 24 }}><h3>Workload profile</h3><p className="small secondary">Where this workload puts the most demand on the system.</p><div className="meters">{out.profile.map(([k, p]) => <Meter key={k} label={k} value={p} text={level(p)} />)}</div></section>
        <Notice kind="warn">These figures are planning estimates only. Actual requirements depend on model complexity, software version and workflow, and must be verified by an engineer.</Notice>
        <div className="row btn-stack"><Btn to="/contact">Send to an engineer</Btn><Btn kind="secondary" onClick={() => nav('/configurator', { state: { estimate: estimateNumbers(out.results) } })}>Use in configurator</Btn><Btn kind="ghost" onClick={pdf}>Download estimate (PDF)</Btn></div>
      </div>
    </div>
  );
}

export default function Calculators() {
  useDocTitle('Workload sizing calculators');
  const [tab, setTab] = useState('etabs');
  return (
    <>
      <PageHead crumbs={[{ to: '/', label: 'Home' }, { label: 'Solutions' }, { label: 'Sizing Calculators' }]} title="Workload sizing calculators" lead="Enter your project details and get an estimated hardware requirement to start the conversation with an engineer." />
      <div className="main"><div className="container">
        <div className="tabs" role="tablist">{TABS.map(([k, l]) => <button key={k} role="tab" className="tab-btn" aria-selected={tab === k} onClick={() => setTab(k)}>{l}</button>)}</div>
        <div style={{ marginTop: 24 }}><Panel key={tab} kind={tab} /></div>
      </div></div>
    </>
  );
}
