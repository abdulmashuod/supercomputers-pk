import { useState } from 'react';
import { useDocTitle } from '../hooks/useDocTitle.js';
import { Btn, Badge, PageHead, Field, Select, Chips, Tile, Progress, Notice } from '../components/ui.jsx';
import { CPUS, GPUS, STORAGES, WORKLOADS, SOFTWARE, ISSUES, analyse } from '../lib/machineCheck.js';

const DEF = { cpu: 'Intel Core i7-9700K · 8 cores', gpu: 'NVIDIA GTX 1660 · 6 GB', ram: '16', storage: '512 GB SATA SSD', workload: 'Structural analysis', software: ['ETABS', 'AutoCAD'], issues: ['Out of memory', 'Slow runs'] };
export default function MachineCheck() {
  useDocTitle('Existing machine check');
  const [v, setV] = useState(DEF); const [res, setRes] = useState(() => analyse({ ...DEF, ram: 16 })); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const set = (k) => (x) => { setV((p) => ({ ...p, [k]: x })); setErr(''); };
  const run = (e) => { e.preventDefault(); if (!(Number(v.ram) > 0)) { setErr('Enter the installed memory in GB'); return; } setBusy(true); setTimeout(() => { setRes(analyse({ ...v, ram: Number(v.ram) })); setBusy(false); }, 500); };
  return (
    <>
      <PageHead crumbs={[{ to: '/', label: 'Home' }, { label: 'Tools' }, { label: 'Existing Machine Check' }]} title="Existing machine check" lead="Tell us what you run today. We show where it is held back and what to upgrade — to be confirmed by an engineer." />
      <div className="main"><div className="container"><div className="layout layout--side-400">
        <form className="card" style={{ padding: 28, gap: 18, display: 'grid' }} onSubmit={run} noValidate><p className="caps">Your current system</p>
          <Select label="Processor" value={v.cpu} onChange={set('cpu')} options={Object.keys(CPUS)} /><Select label="Graphics card" value={v.gpu} onChange={set('gpu')} options={Object.keys(GPUS)} />
          <Field label="Memory (RAM, GB)" type="number" value={v.ram} onChange={set('ram')} error={err} /><Select label="Storage" value={v.storage} onChange={set('storage')} options={Object.keys(STORAGES)} /><Select label="Type of workload" value={v.workload} onChange={set('workload')} options={Object.keys(WORKLOADS)} />
          <div className="field"><span className="label">Software used</span><Chips items={SOFTWARE} value={v.software} onChange={set('software')} /></div>
          <div className="field"><span className="label">Current performance issues</span><Chips items={ISSUES} value={v.issues} onChange={set('issues')} /></div>
          <button className={`btn btn--primary btn--block${busy ? ' btn--loading' : ''}`} type="submit" disabled={busy}>{busy ? 'Analysing…' : 'Analyse my system'}</button></form>
        <div className="stack" style={{ '--gap': '20px' }} aria-live="polite">
          <section className="card"><p className="caps">System overview</p><div className="grid cols-4">{res.overview.map((o) => <div key={o.k} className="spec" style={{ background: 'var(--bg-subtle)', border: 0 }}><span className="caps">{o.k}</span><strong style={{ fontWeight: 500 }}>{o.v}</strong><Badge kind={o.kind}>{o.label}</Badge></div>)}</div></section>
          <section className="card"><p className="caps">Bottleneck analysis</p>{res.items.map((i) => <div className="rows" key={i.key}><div className="bn-row"><Tile icon={i.icon} /><div><strong style={{ fontWeight: 500 }}>{i.name}</strong><div className="small muted">{i.note}</div></div><Progress value={i.pct} label={i.name} /><Badge kind={i.kind}>{i.label}</Badge></div></div>)}</section>
          <section className="card"><p className="caps">Hardware limitations</p>{res.limitations.length ? <ul className="dot-list">{res.limitations.map((l) => <li key={l}>{l}</li>)}</ul> : <p className="secondary">No significant limitations found for this workload.</p>}</section>
          <section className="card"><p className="caps">Suggested upgrade options</p>{res.upgrades.length ? <div className="grid cols-3">{res.upgrades.map((u) => <div key={u.t} className="upgrade"><Badge kind="info">{u.impact}</Badge><h3>{u.t}</h3><p className="small secondary">{u.d}</p></div>)}</div> : <p className="secondary">Your system suits this workload. No upgrades suggested.</p>}</section>
          <Notice kind="tint"><span style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}><span>This is an automated assessment. An engineer should verify it before you buy.</span><Btn to="/contact">Request engineer verification</Btn></span></Notice>
        </div></div></div></div>
    </>
  );
}
