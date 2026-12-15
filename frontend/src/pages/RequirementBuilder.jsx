import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/Auth.jsx';
import { Btn, Badge, PageHead, Field, Select, Chips, Spec, Notice } from '../components/ui.jsx';
import { useDocTitle } from '../hooks/useDocTitle.js';
import { useStore } from '../hooks/useStore.js';
import { SIZE_OPTIONS, estimateFromRequirement } from '../lib/sizing.js';
import { printReport, rows, esc } from '../lib/print.js';
import { api } from '../api/index.js';

const WORKLOADS = ['Structural analysis', 'CFD simulation', 'AI / machine learning', 'Rendering', 'Database & storage', 'Web & application'];
const SOFTWARE = { 'Structural analysis': ['ETABS', 'SAP2000', 'AutoCAD', 'Revit'], 'CFD simulation': ['Ansys Fluent', 'OpenFOAM', 'STAR-CCM+'], 'AI / machine learning': ['PyTorch', 'TensorFlow', 'Local LLMs'], Rendering: ['Blender', '3ds Max', 'Lumion', 'DaVinci Resolve'], 'Database & storage': ['PostgreSQL', 'MySQL', 'Ceph'], 'Web & application': ['Linux / KVM', 'Docker', 'Kubernetes'] };
const PROBLEMS = ['Slow analysis runs', 'Out of memory errors', 'Crashes under load', 'Slow model opening', 'Viewport lag'];
const NEEDS = ['Light — daily work', 'Moderate', 'Heavy — overnight analyses'];
const BUDGETS = ['Under 1.5M', '1.5M – 3.0M', '3.0M – 5.0M', 'Over 5.0M', 'Not sure yet'];
const WHEN = ['Within 2 weeks', 'Within a month', 'Within 3 months', 'Just exploring'];
const STEPS = ['Workload', 'Software', 'Project & users', 'Budget', 'Summary'];
const EMPTY = { workload: '', software: [], size: SIZE_OPTIONS[2], users: '4', needs: NEEDS[2], problems: [], budget: '3.0M – 5.0M', when: 'Within a month', notes: '' };

function Stepper({ cur, go }) {
  return <ol className="steps" aria-label="Progress">{STEPS.map((n, i) => <li key={n} className={i < cur ? 'done' : i === cur ? 'current' : ''} aria-current={i === cur ? 'step' : undefined}><span className="n">{i < cur ? '✓' : i + 1}</span><span className="t">{i < cur ? <button className="link-btn" style={{ color: 'inherit' }} onClick={() => go(i)}>{n}</button> : n}</span></li>)}</ol>;
}

export default function RequirementBuilder() {
  useDocTitle('Requirement builder');
  const [req, setReq] = useStore('sc.req', EMPTY);
  const [step, setStep] = useStore('sc.req.step', 0);
  const { user } = useAuth(); const nav = useNavigate();
  const [err, setErr] = useState({}); const [busy, setBusy] = useState(false); const [done, setDone] = useState(null); const [subErr, setSubErr] = useState('');
  const set = (k) => (v) => { setReq((p) => ({ ...p, [k]: v })); setErr((p) => ({ ...p, [k]: undefined })); };
  const validate = () => {
    const e = {};
    if (step === 0 && !req.workload) e.workload = 'Choose the workload that best describes your work';
    if (step === 2) { if (!(Number(req.users) >= 1)) e.users = 'Enter at least 1 user'; if (Number(req.users) > 200) e.users = 'For more than 200 users, talk to an engineer'; }
    setErr(e); return !Object.keys(e).length;
  };
  const next = () => { if (validate()) setStep(step + 1); };
  const estimate = estimateFromRequirement({ ...req, users: Number(req.users) || 1 });
  const reset = () => { setReq(EMPTY); setStep(0); setDone(null); };
  const submit = async () => { if (!user) { nav('/login?next=/requirement-builder'); return; } setBusy(true); setSubErr(''); try { setDone(await api.submitRequirement(req, estimate)); } catch (x) { setSubErr(x.message); } setBusy(false); };
  const pdf = () => printReport('Requirement summary', `<h1>Requirement summary</h1><p class="muted">Supercomputers.pk · ${new Date().toLocaleDateString()}</p><h2>Your answers</h2>${rows([['Workload', req.workload], ['Software', req.software.join(', ') || '—'], ['Project size', req.size], ['Users', req.users], ['Computing needs', req.needs], ['Problems', req.problems.join(', ') || '—'], ['Budget (PKR)', req.budget], ['Timeline', req.when]])}<h2>Estimated requirements</h2>${rows(estimate.map(([k, v, n]) => [k, `${v} — ${n}`]))}<p class="note">Estimate only. Must be verified by a Supercomputers engineer before a specification is quoted.</p>${req.notes ? `<h2>Notes</h2><p>${esc(req.notes)}</p>` : ''}`);

  if (step === 4) {
    return (
      <>
        <PageHead crumbs={[{ to: '/', label: 'Home' }, { to: '/requirement-builder', label: 'Requirement Builder' }, { label: 'Summary' }]} title="Your requirement summary" lead="Generated from your answers. Review it, download a copy, or send it to an engineer." />
        <div className="main"><div className="container"><div className="layout">
          <article className="card" style={{ padding: 36, gap: 24, display: 'grid' }}>
            <div className="card-head"><div><p className="caps">Requirement summary{done ? ` · Ref ${done.ref}` : ''}</p><h2 style={{ marginTop: 4 }}>{req.workload || 'Computing'} system</h2></div>{done ? <Badge kind="ok">Submitted to engineer</Badge> : <Badge kind="info">Draft</Badge>}</div>
            <div className="grid cols-4">{[['Workload', req.workload, req.software.join(' · ') || 'No software chosen'], ['Project size', req.size.split(' — ')[0], req.size.split(' — ')[1] || ''], ['Users', req.users, req.needs.split(' — ')[0] + ' workload'], ['Budget', `PKR ${req.budget}`, req.when]].map(([l, v, n]) => <div key={l} className="spec" style={{ background: 'var(--bg-subtle)', border: 0 }}><span className="caps">{l}</span><span className="h3">{v}</span><span className="spec__note">{n}</span></div>)}</div>
            <h3>Expected computing requirements (estimate)</h3>
            <div className="grid cols-4">{estimate.map(([l, v, n]) => <Spec key={l} label={l} value={v} note={n} />)}</div>
            <h3>Reported problems</h3>
            <div className="row">{req.problems.length ? req.problems.map((p) => <Badge key={p} kind="warn">{p}</Badge>) : <span className="muted small">None reported</span>}</div>
            <p className="small muted">This summary is an estimate based on your answers and must be verified by a Supercomputers engineer before a specification is quoted.</p>
          </article>
          <aside className="card"><p className="caps">What happens next</p>
            <ol className="timeline"><li className="done"><span className="dot" /><div><strong>Summary generated</strong><span className="small muted">Your answers are structured</span></div></li><li className={done ? 'done' : 'current'}><span className="dot" /><div><strong>{done ? 'Sent to engineer' : 'Engineer review'}</strong><span className="small muted">{done ? 'Reply within 1 working day' : 'Submit to start'}</span></div></li><li className={done ? 'current' : ''}><span className="dot" /><div><strong>Specification</strong><span className="small muted">Configured and verified</span></div></li></ol>
            {done ? <><Notice kind="tint">Saved to your Client Area as <strong>{done.ref}</strong>.</Notice><Btn to="/client-area/requirements" block>View in Client Area</Btn></> : <>{subErr && <div className="notice notice--err" role="alert">{subErr}</div>}<Btn block onClick={submit} loading={busy}>{busy ? 'Submitting…' : user ? 'Submit to engineer' : 'Sign in to submit'}</Btn></>}
            <Btn kind="secondary" block onClick={pdf}>Download as PDF</Btn>
            {done ? <Btn kind="ghost" block onClick={reset}>Start a new requirement</Btn> : <Btn kind="ghost" block onClick={() => setStep(0)}>Edit answers</Btn>}
          </aside></div></div></div>
      </>
    );
  }
  return (
    <>
      <PageHead crumbs={[{ to: '/', label: 'Home' }, { label: 'Tools' }, { label: 'Requirement Builder' }]} title="Guided Requirement Builder" lead="Answer a few simple questions. We turn your answers into a structured requirement an engineer can act on." />
      <div className="main"><div className="container"><div className="layout">
        <form className="card" style={{ padding: 32, gap: 28, display: 'grid' }} onSubmit={(e) => { e.preventDefault(); next(); }} noValidate>
          <Stepper cur={step} go={setStep} />
          <div><p className="caps brand-caps">Step {step + 1} of 5 · {STEPS[step]}</p>
            <h2 style={{ marginTop: 6 }}>{['What kind of work will the system do?', 'Which software do you use?', 'Tell us about the project and the people using the system', 'Budget and timing'][step]}</h2></div>
          {step === 0 && <div className="field"><span className="label">Choose the closest match</span><Chips items={WORKLOADS} value={req.workload} onChange={(v) => { set('workload')(v); setReq((p) => ({ ...p, workload: v, software: [] })); }} multiple={false} name="workload" />{err.workload && <span className="field__help" style={{ color: 'var(--err)' }}>{err.workload}</span>}</div>}
          {step === 1 && <div className="field"><span className="label">Select all that apply for {req.workload.toLowerCase()}</span><Chips items={SOFTWARE[req.workload] || []} value={req.software} onChange={set('software')} /><span className="field__help">Skip if you are not sure — an engineer will ask.</span></div>}
          {step === 2 && <><div className="form-grid"><Select label="Project size" value={req.size} onChange={set('size')} options={SIZE_OPTIONS} help="Approximate size of your largest model" /><Field label="Number of users" type="number" min="1" value={req.users} onChange={set('users')} error={err.users} help="People who will use this system" />
            <Select label="Expected computing needs" value={req.needs} onChange={set('needs')} options={NEEDS} help="How demanding is a typical job?" /></div>
            <fieldset style={{ border: 0, padding: 0, margin: 0 }}><legend style={{ fontWeight: 500, marginBottom: 10, padding: 0 }}>Current performance problems</legend><Chips items={PROBLEMS} value={req.problems} onChange={set('problems')} /></fieldset></>}
          {step === 3 && <><div className="form-grid"><Select label="Estimated budget (PKR)" value={req.budget} onChange={set('budget')} options={BUDGETS} help="Optional. Helps us size options" /><Select label="When do you need it?" value={req.when} onChange={set('when')} options={WHEN} /></div><Field label="Anything else we should know?" area value={req.notes} onChange={set('notes')} placeholder="Deadlines, site constraints, existing equipment…" /></>}
          <div className="row row--between">{step > 0 ? <Btn kind="secondary" onClick={() => setStep(step - 1)}>←  Previous</Btn> : <span />}
            <div className="row"><span className="small muted">Progress saved automatically</span><button className="btn btn--primary" type="submit">{step === 3 ? 'See my summary  →' : 'Next  →'}</button></div></div>
        </form>
        <aside className="card"><p className="caps">Your requirement so far</p>
          <dl className="kv">{[['Workload', req.workload || '—'], ['Software', req.software.join(', ') || '—'], ['Project size', req.size.split(' — ')[0]], ['Users', req.users || '—'], ['Problems', req.problems.join(', ') || '—']].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <Notice kind="tint"><strong style={{ fontWeight: 500 }}>Not sure about an answer?</strong><br />Skip it. An engineer will clarify with you.</Notice>
          <button className="link-btn small" onClick={reset}>Clear and start over</button></aside>
      </div></div></div>
    </>
  );
}
