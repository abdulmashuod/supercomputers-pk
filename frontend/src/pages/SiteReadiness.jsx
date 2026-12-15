import { useMemo } from 'react';
import { Btn, Badge, PageHead, Field, Select, Progress, useToast, Toast } from '../components/ui.jsx';
import { CHECKS, DEFAULTS, evaluate } from '../lib/readiness.js';
import { useDocTitle } from '../hooks/useDocTitle.js';
import { useStore } from '../hooks/useStore.js';
import { printReport, rows } from '../lib/print.js';
import { api } from '../api/index.js';

const SYM = { ok: '✓', warn: '!', err: '×' }; const BADGE = { ok: ['ok', 'Complete'], warn: ['warn', 'Warning'], err: ['err', 'Incomplete'] };
export default function SiteReadiness() {
  useDocTitle('Site readiness planner');
  const [a, setA] = useStore('sc.site', DEFAULTS); const [toast, setToast] = useToast();
  const r = useMemo(() => evaluate(a), [a]);
  const set = (k) => (v) => setA((p) => ({ ...p, [k]: v }));
  const pdf = () => { api.addDocument({ kind: 'Site-readiness report', ref: `SR-${r.score}` }).catch(() => {}); printReport('Site readiness report', `<h1>Site readiness report</h1><p class="muted">Supercomputers.pk · ${new Date().toLocaleDateString()}</p><h2>Overall readiness: ${r.score}% — ${r.ready ? 'ready' : 'not ready yet'}</h2>${rows(r.list.map((l) => [l.title, `${l.status === 'ok' ? 'Complete' : l.status === 'warn' ? 'Warning' : 'Incomplete'} — ${l.detail}`]))}${r.improvements.length ? `<h2>Required improvements</h2><ul>${r.improvements.map((i) => `<li>${i}</li>`).join('')}</ul>` : ''}`); };
  return (
    <>
      <PageHead crumbs={[{ to: '/', label: 'Home' }, { label: 'Tools' }, { label: 'Site Readiness Planner' }]} title="Site readiness planner" lead="Check that your location is ready before the system arrives — power, backup, cooling and space." />
      <Toast toast={toast} />
      <div className="main"><div className="container"><div className="layout layout--s400">
        <div className="stack" style={{ '--gap': '14px' }}>
          {r.list.map((l) => { const [k, t] = BADGE[l.status]; return (
            <article key={l.key} className="check" style={{ gridTemplateColumns: '28px 1fr', alignItems: 'start' }}><span className={`state ${l.status}`} aria-hidden="true">{SYM[l.status]}</span>
              <div style={{ display: 'grid', gap: 10 }}><div className="row row--between"><strong style={{ fontWeight: 500 }}>{l.title}</strong><Badge kind={k}>{t}</Badge></div>
                {l.type === 'select' ? <Select label="Your situation" value={a[l.key]} onChange={set(l.key)} options={l.options} /> : <Field label="Value" type="number" value={a[l.key]} onChange={set(l.key)} />}
                <p className="small secondary">{l.detail}</p></div></article>); })}
        </div>
        <aside className="card" aria-live="polite"><p className="caps">Overall readiness</p><div className="row"><span className="big-number">{r.score}%</span><Badge kind={r.ready ? 'ok' : r.err ? 'err' : 'warn'}>{r.ready ? 'Ready' : 'Not ready yet'}</Badge></div><Progress value={r.score} label="Overall readiness" />
          <div className="grid cols-3" style={{ gap: 10 }}>{[[r.ok, 'Complete'], [r.warn, 'Warnings'], [r.err, 'Incomplete']].map(([n, l]) => <div key={l} className="spec" style={{ background: 'var(--bg-subtle)', border: 0, padding: 12 }}><span className="h2">{n}</span><span className="small secondary">{l}</span></div>)}</div>
          <p className="caps">Required improvements</p>{r.improvements.length ? <ul className="dot-list">{r.improvements.map((i) => <li key={i}>{i}</li>)}</ul> : <p className="secondary">Nothing required — your site is ready.</p>}
          <Btn block onClick={pdf}>Download site-readiness report (PDF)</Btn><Btn block kind="secondary" onClick={() => setToast({ text: 'An engineer will contact you to arrange a site survey.', badge: 'Requested' })}>Request a site survey</Btn>
          <button className="link-btn small" onClick={() => setA(DEFAULTS)}>Reset answers</button></aside>
      </div></div></div>
    </>
  );
}
