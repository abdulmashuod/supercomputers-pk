import { useMemo, useState } from 'react';
import { Btn, Badge, PageHead, Chips, Progress, Select, useToast, Toast } from '../components/ui.jsx';
import { FAMILIES, WS_NUM } from '../data/machines.js';
import { useDocTitle } from '../hooks/useDocTitle.js';
import { printReport, rows } from '../lib/print.js';
import { useStore } from '../hooks/useStore.js';

const WS = FAMILIES.workstations.flatMap((f) => f.machines.map((m) => ({ ...m, workload: f.workload, ...WS_NUM[m.id] })));
const WEIGHTS = { 'Structural (ETABS)': { cores: 0.5, ram: 0.35, gpuMem: 0.15 }, CFD: { cores: 0.55, ram: 0.35, gpuMem: 0.1 }, 'AI & ML': { gpuMem: 0.75, cores: 0.15, ram: 0.1 } };
const ROWS = [['Processor', (c) => c.specs[0], 'cores', 'max'], ['Graphics', (c) => c.specs[2], 'gpuMem', 'max'], ['Memory', (c) => c.specs[1], 'ram', 'max'], ['Storage', (c) => c.specs[3], 'storage', 'max'], ['Power requirement', (c) => c.specs[4], 'power', 'min'], ['Estimated cost', (c) => `PKR ${c.cost.toFixed(1)}M`, 'cost', 'min']];
const LABELS = { cores: 'CPU cores', ram: 'memory', gpuMem: 'GPU memory', storage: 'storage', power: 'power draw', cost: 'cost' };
const SEL = WS.map((m) => ({ value: m.id, label: m.name }));

export default function Compare() {
  useDocTitle('Compare configurations');
  const [ids, setIds] = useState(['fusion-sim-300', 'fusion-ai-300', 'fusion-fury-200']); const [opt, setOpt] = useState('CFD'); const [toast, setToast] = useToast(); const [, setSaved] = useStore('sc.compare', null);
  const cfg = useMemo(() => ids.map((id) => WS.find((m) => m.id === id)), [ids]);
  const norm = (key) => { const mx = Math.max(...cfg.map((c) => c[key])); return (c) => c[key] / mx; };
  const suit = (w) => cfg.map((c) => Math.round(Object.entries(w).reduce((s, [k, wt]) => s + wt * norm(k)(c), 0) * 100));
  const scores = suit(WEIGHTS[opt]); const bestIdx = scores.indexOf(Math.max(...scores));
  const dup = new Set(ids).size < ids.length;
  const tag = (c) => { const a = c.cores / Math.max(...cfg.map((x) => x.cores)); const g = c.gpuMem / Math.max(...cfg.map((x) => x.gpuMem)); return a - g > 0.2 ? 'CPU-focused' : g - a > 0.2 ? 'GPU-focused' : 'Balanced'; };
  const best = (key, mode) => { const vals = cfg.map((c) => c[key]); const t = mode === 'max' ? Math.max(...vals) : Math.min(...vals); return vals.map((v) => v === t); };
  const pc = (c, i) => {
    const pros = [], cons = [];
    for (const [key, mode] of [['cores', 'max'], ['ram', 'max'], ['gpuMem', 'max'], ['storage', 'max'], ['power', 'min'], ['cost', 'min']]) {
      const b = best(key, mode); const worst = cfg.map((x) => x[key]); const w = mode === 'max' ? Math.min(...worst) : Math.max(...worst);
      if (b[i] && new Set(worst).size > 1) pros.push(mode === 'max' ? `Most ${LABELS[key]} (${c.specs[{ cores: 0, ram: 1, gpuMem: 2, storage: 3 }[key]]})` : `Lowest ${LABELS[key]}`);
      if (c[key] === w && new Set(worst).size > 1) cons.push(mode === 'max' ? `Least ${LABELS[key]}` : `Highest ${LABELS[key]}`);
    }
    return { pros: pros.slice(0, 3), cons: cons.slice(0, 3) };
  };
  const pdf = () => printReport('Configuration comparison', `<h1>Configuration comparison</h1><p class="muted">Optimised for ${opt}</p>${cfg.map((c) => `<h2>${c.name} · ${tag(c)}</h2>${rows(ROWS.map(([l, f]) => [l, f(c)]))}`).join('')}`);
  return (
    <>
      <PageHead crumbs={[{ to: '/', label: 'Home' }, { to: '/configurator', label: 'Configurator' }, { label: 'Compare' }]} title="Compare configurations" lead="Understand which configuration suits your workload — not simply which costs more." />
      <Toast toast={toast} />
      <div className="main"><div className="container">
        <div className="row"><strong style={{ fontWeight: 500 }} className="secondary">Optimise for:</strong><Chips items={Object.keys(WEIGHTS)} value={opt} onChange={setOpt} multiple={false} name="opt" /></div>
        <div className="grid cols-3">{ids.map((id, i) => <Select key={i} label={`Configuration ${'ABC'[i]}`} value={id} onChange={(v) => setIds((p) => p.map((x, j) => (j === i ? v : x)))} options={SEL} />)}</div>
        {dup && <div className="notice notice--warn" role="status">Two columns show the same machine. Pick different machines to compare them.</div>}
        <div className="card card--flush scroll-x"><div className="compare" style={{ minWidth: 860 }}>
          <div className="head"><span className="small muted">Compare 3 workstations</span></div>
          {cfg.map((c, i) => <div key={i} className="head" style={i === bestIdx ? { background: 'var(--bg-tint)' } : undefined}><span className="caps">Configuration {'ABC'[i]}</span><h2>{c.name}</h2><Badge kind={i === bestIdx ? 'ok' : ''}>{i === bestIdx ? `Best match for ${opt}` : tag(c)}</Badge></div>)}
          {ROWS.map(([label, f, key, mode]) => { const b = best(key, mode); const same = new Set(cfg.map((c) => c[key])).size === 1; return [<div key={label} className="rowlabel">{label}</div>, ...cfg.map((c, i) => <div key={label + i} className={b[i] && !same ? 'best' : ''}>{f(c)}</div>)]; })}
          {[['CPU-heavy workloads', { cores: 0.6, ram: 0.4 }], ['GPU-heavy workloads', { gpuMem: 1 }], ['Memory-heavy workloads', { ram: 1 }]].map(([label, w]) => [<div key={label} className="rowlabel">Suitability · {label}</div>, ...suit(w).map((s, i) => <div key={label + i} className="bar"><Progress value={s} label={label} /><span className="small secondary">{s}% suitable</span></div>)])}
        </div></div>
        <div className="grid cols-3">{cfg.map((c, i) => { const { pros, cons } = pc(c, i); return <article key={i} className="card"><h3>{c.name} · {tag(c)}</h3><p className="caps" style={{ color: 'var(--ok)' }}>Advantages</p>{pros.length ? <ul className="small secondary">{pros.map((p) => <li key={p}>+  {p}</li>)}</ul> : <p className="small secondary">Balanced across the board.</p>}<p className="caps" style={{ color: 'var(--warn)' }}>Limitations</p>{cons.length ? <ul className="small secondary">{cons.map((p) => <li key={p}>–  {p}</li>)}</ul> : <p className="small secondary">No clear weaknesses against these choices.</p>}</article>; })}</div>
        <div className="row btn-stack"><Btn to="/contact">Request review of these options</Btn><Btn kind="secondary" onClick={() => { setSaved({ ids, opt, at: Date.now() }); setToast({ text: 'Comparison saved in this browser', badge: 'Saved' }); }}>Save comparison</Btn><Btn kind="ghost" onClick={pdf}>Download as PDF</Btn></div>
      </div></div>
    </>
  );
}
