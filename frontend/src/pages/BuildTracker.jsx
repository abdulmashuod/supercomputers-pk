import { Link } from 'react-router-dom';
import { Badge, PageHead, Spec, Progress, Async, Empty } from '../components/ui.jsx';
import { useApi } from '../hooks/useApi.js';
import { useDocTitle } from '../hooks/useDocTitle.js';
import { api } from '../api/index.js';

const STAGES = [['Configuration approved', '06 Dec'], ['Components prepared', '08 Dec'], ['System assembly', '10 Dec'], ['Hardware verification', '11 Dec'], ['Burn-in testing', 'In progress'], ['Quality approval', 'Pending'], ['Ready for deployment', 'Pending']];
function Tracker({ b }) {
  const pct = Math.round(((b.stage + b.burnHours / b.burnTotal) / STAGES.length) * 100); const burnPct = Math.round((b.burnHours / b.burnTotal) * 100); const left = b.burnTotal - b.burnHours;
  return (
    <>
      <section className="card" style={{ padding: 28, gap: 24, display: 'grid' }}>
        <div className="card-head"><div><p className="caps">Order {b.order}</p><h2>{b.name}</h2></div>
          <div className="row" style={{ gap: 32 }}><div><span className="small muted">Current stage</span><br /><strong style={{ fontWeight: 500 }}>{b.stage + 1} of 7 · {STAGES[b.stage][0].split(' ')[0]}</strong></div><div><span className="small muted">Expected completion</span><br /><strong style={{ fontWeight: 500 }}>{b.expected}</strong></div><Badge kind="info">In burn-in</Badge></div></div>
        <ol className="stages" aria-label="Build stages">{STAGES.map(([n, d], i) => { const c = i < b.stage ? 'done' : i === b.stage ? 'current' : 'todo'; return <li key={n} className={c} aria-current={c === 'current' ? 'step' : undefined}>{n}<small>{d}</small></li>; })}</ol>
        <Progress value={pct} label="Overall build progress" />
      </section>
      <div className="grid cols-2 gap-24" style={{ alignItems: 'start' }}>
        <section className="card"><p className="caps">Verification results</p><div className="rows">{[['POST and firmware check', 'All components detected'], ['Memory test (24 h)', '0 errors across 192 GB'], ['GPU stress test', 'Stable at 100% load'], ['Thermal validation', 'Max CPU 74 °C · GPU 71 °C'], ['Power delivery test', 'Peak 1,020 W, within PSU limit']].map(([k, v]) => <div key={k}><div><strong style={{ fontWeight: 500 }}>{k}</strong><div className="small secondary">{v}</div></div><Badge kind="ok">Passed</Badge></div>)}</div></section>
        <div className="stack" style={{ '--gap': '24px' }}>
          <section className="card"><p className="caps">Burn-in test summary</p><div className="grid cols-3"><Spec label="Elapsed" value={`${b.burnHours} / ${b.burnTotal} h`} note="Combined load" /><Spec label="Errors" value="0" note="No faults logged" /><Spec label="Max temp" value="74 °C" note="Within safe range" /></div><Progress value={burnPct} label="Burn-in progress" /><p className="small secondary">{burnPct}% of the {b.burnTotal}-hour burn-in complete. About {left} hours remaining.</p></section>
          <section className="card"><p className="caps">Drive health and endurance</p><div className="rows">{[['NVMe Gen4 · 4 TB (system)', '0.2% of rated endurance used · 36 h powered on'], ['NVMe Gen4 · 4 TB (data)', '0.1% of rated endurance used · 36 h powered on']].map(([n, d]) => <div key={n}><div><strong style={{ fontWeight: 500 }}>{n}</strong><div className="small secondary">{d}</div></div><Badge kind="ok">Health 100%</Badge></div>)}</div></section>
        </div></div>
    </>
  );
}
export default function BuildTracker() {
  useDocTitle('Build and burn-in tracker'); const st = useApi(() => api.getBuild(), []);
  return (
    <>
      <PageHead crumbs={[{ to: '/', label: 'Home' }, { to: '/client-area', label: 'Client Area' }, { label: 'Build progress' }]} title="Build and burn-in tracker" lead="Follow your system through assembly, verification and burn-in testing before it ships." />
      <div className="main"><div className="container">
        <Async state={st}>{(b) => (b ? <Tracker b={b} /> : <Empty title="No active build yet" text="When an engineer approves a configuration and assembly starts, you can follow every stage here." to="/configurator" cta="Open the configurator" />)}</Async>
        <p className="small muted">Questions about a build? <Link to="/client-area/support">Open a support ticket</Link>.</p>
      </div></div>
    </>
  );
}
