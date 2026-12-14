import { useState } from 'react';
import { Btn, Badge, PageHead, Chips, Progress, useToast, Toast } from '../components/ui.jsx';
import { printReport, rows } from '../lib/print.js';
import { useStore } from '../hooks/useStore.js';

const CFG = [
  { id: 'A', tag: 'CPU-focused', note: 'Best for CPU-intensive workloads', cpu: 'Threadripper PRO · 32 cores', cores: 32, gpu: 'RTX 4000 Ada · 20 GB', gpuMem: 20, ram: 256, storage: 6, power: 780, cost: 5.9, pros: ['Fastest solver scaling', 'Largest memory capacity', 'Strong multi-user headroom'], cons: ['Lower GPU memory', 'Highest purchase cost'] },
  { id: 'B', tag: 'GPU-focused', note: 'Best for GPU-intensive workloads', cpu: 'Ryzen 9 · 16 cores', cores: 16, gpu: 'RTX 5090 · 32 GB', gpuMem: 32, ram: 128, storage: 2, power: 1050, cost: 5.2, pros: ['Best for AI and GPU solvers', 'Lowest purchase cost'], cons: ['Only 16 CPU cores', 'Highest power draw — needs site check'] },
  { id: 'C', tag: 'Balanced', note: 'Balanced performance', cpu: 'Threadripper · 24 cores', cores: 24, gpu: 'RTX 5080 · 16 GB', gpuMem: 16, ram: 192, storage: 4, power: 920, cost: 5.6, pros: ['Good at CPU and GPU work', 'Moderate power and cost'], cons: ['Not the best at any single task'] },
];
const WEIGHTS = { 'Structural (ETABS)': { cores: 0.5, ram: 0.35, gpuMem: 0.15 }, CFD: { cores: 0.55, ram: 0.35, gpuMem: 0.1 }, 'AI & ML': { gpuMem: 0.75, cores: 0.15, ram: 0.1 } };
const norm = (key) => { const mx = Math.max(...CFG.map((c) => c[key])); return (c) => c[key] / mx; };
const suit = (w) => CFG.map((c) => Math.round(Object.entries(w).reduce((s, [k, wt]) => s + wt * norm(k)(c), 0) * 100));
const ROWS = [['CPU', 'cpu', 'cores', 'max'], ['GPU', 'gpu', 'gpuMem', 'max'], ['RAM', (c) => `${c.ram} GB DDR5${c.id !== 'B' ? ' ECC' : ''}`, 'ram', 'max'], ['Storage', (c) => `${c.storage} TB NVMe`, 'storage', 'max'], ['Power requirement', (c) => `${c.power.toLocaleString()} W`, 'power', 'min'], ['Estimated cost', (c) => `PKR ${c.cost.toFixed(1)}M`, 'cost', 'min']];

export default function Compare() {
  const [opt, setOpt] = useState('CFD'); const [toast, setToast] = useToast(); const [, setSaved] = useStore('sc.compare', null);
  const scores = suit(WEIGHTS[opt]); const bestIdx = scores.indexOf(Math.max(...scores));
  const best = (key, mode) => { const vals = CFG.map((c) => c[key]); const t = mode === 'max' ? Math.max(...vals) : Math.min(...vals); return vals.indexOf(t); };
  const pdf = () => printReport('Configuration comparison', `<h1>Configuration comparison</h1><p class="muted">Optimised for ${opt}</p>${CFG.map((c) => `<h2>${c.id} · ${c.tag}</h2>${rows([['CPU', c.cpu], ['GPU', c.gpu], ['RAM', `${c.ram} GB`], ['Storage', `${c.storage} TB`], ['Power', `${c.power} W`], ['Cost', `PKR ${c.cost}M`]])}`).join('')}`);
  return (
    <>
      <PageHead crumbs={[{ to: '/', label: 'Home' }, { to: '/configurator', label: 'Configurator' }, { label: 'Compare' }]} title="Compare configurations" lead="Understand which configuration suits your workload — not simply which costs more." />
      <Toast toast={toast} />
      <div className="main"><div className="container">
        <div className="row"><strong style={{ fontWeight: 500 }} className="secondary">Optimise for:</strong><Chips items={Object.keys(WEIGHTS)} value={opt} onChange={setOpt} multiple={false} name="opt" /></div>
        <div className="card card--flush scroll-x"><div className="compare" style={{ minWidth: 860 }}>
          <div className="head"><span className="small muted">Compare up to 3</span></div>
          {CFG.map((c, i) => <div key={c.id} className="head" style={i === bestIdx ? { background: 'var(--bg-tint)' } : undefined}><span className="caps">Configuration {c.id}</span><h2>{c.tag}</h2>{i === bestIdx ? <Badge kind="ok">Best match for {opt}</Badge> : <Badge>{c.note}</Badge>}</div>)}
          {ROWS.map(([label, f, key, mode]) => { const b = best(key, mode); return [<div key={label} className="rowlabel">{label}</div>, ...CFG.map((c, i) => <div key={label + c.id} className={i === b ? 'best' : ''}>{typeof f === 'function' ? f(c) : c[f]}</div>)]; })}
          {[['CPU-heavy workloads', { cores: 0.6, ram: 0.4 }], ['GPU-heavy workloads', { gpuMem: 1 }], ['Memory-heavy workloads', { ram: 1 }]].map(([label, w]) => [<div key={label} className="rowlabel">Suitability · {label}</div>, ...suit(w).map((s, i) => <div key={label + i} className="bar"><Progress value={s} label={label} /><span className="small secondary">{s}% suitable</span></div>)])}
        </div></div>
        <div className="grid cols-3">{CFG.map((c) => <article key={c.id} className="card"><h3>{c.id} · {c.tag}</h3><p className="caps" style={{ color: 'var(--ok)' }}>Advantages</p><ul className="small secondary">{c.pros.map((p) => <li key={p}>+  {p}</li>)}</ul><p className="caps" style={{ color: 'var(--warn)' }}>Limitations</p><ul className="small secondary">{c.cons.map((p) => <li key={p}>–  {p}</li>)}</ul></article>)}</div>
        <div className="row btn-stack"><Btn to="/contact">Request review of these options</Btn><Btn kind="secondary" onClick={() => { setSaved({ opt, at: Date.now() }); setToast({ text: 'Comparison saved to your Client Area', badge: 'Saved' }); }}>Save comparison</Btn><Btn kind="ghost" onClick={pdf}>Download as PDF</Btn></div>
      </div></div>
    </>
  );
}
