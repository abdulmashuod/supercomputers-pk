import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Btn, Badge, PageHead, Field, Select, useToast, Toast, money, Spinner, Notice } from '../components/ui.jsx';
import Modal from '../components/Modal.jsx';
import { CATEGORIES, PARTS, DEFAULT_CONFIG, part, runChecks, total, encodeConfig, decodeConfig } from '../lib/compat.js';
import { findMachineAnywhere, presetFor, presetFromEstimate } from '../data/machines.js';
import { api } from '../api/index.js';
import { useAuth } from '../context/Auth.jsx';
import { useDocTitle } from '../hooks/useDocTitle.js';
import { printReport, rows } from '../lib/print.js';

const B = { ok: ['ok', 'Compatible'], warn: ['warn', 'Check clearance'], err: ['err', 'Incompatible'] };
const DRAFT = 'sc.draft.config';

function Rows({ cfg, res, editing, setEditing, change, readOnly }) {
  return (
    <section className="card" style={{ padding: 8 }}>
      {CATEGORIES.map((c) => {
        const p = part(c.key, cfg[c.key]); const r = res.byCat[c.key]; const [k, l] = B[r.status];
        return (
          <div key={c.key}>
            <div className={`part${r.status === 'err' ? ' part--fail' : ''}`}><dl><dt>{c.label}</dt><dd>{p.name}</dd></dl>
              <div className="row"><Badge kind={k}>{r.label || l}</Badge>{!readOnly && <button className="link-btn" onClick={() => setEditing(editing === c.key ? null : c.key)} aria-expanded={editing === c.key}>{editing === c.key ? 'Done' : 'Change'}</button>}</div></div>
            {r.status === 'warn' && <p className="small secondary" style={{ padding: '0 16px 10px' }}>{r.reason}</p>}
            {editing === c.key && <div style={{ padding: '0 16px 14px' }}><Select label={`Choose ${c.label.toLowerCase()}`} value={cfg[c.key]} onChange={(v) => change(c.key, v)} options={PARTS[c.key].map((o) => ({ value: o.id, label: o.name }))} /></div>}
          </div>
        );
      })}
    </section>
  );
}

export default function Configurator() {
  const [sp] = useSearchParams(); const loc = useLocation(); const nav = useNavigate(); const { user } = useAuth();
  const found = findMachineAnywhere(sp.get('preset') || ''); const estimate = loc.state?.estimate;
  const draft = useMemo(() => { try { return JSON.parse(sessionStorage.getItem(DRAFT)); } catch { return null; } }, []);
  const [cfg, setCfg] = useState(() => draft?.cfg || (found && presetFor(found.machine.id)) || (estimate && presetFromEstimate(estimate)) || DEFAULT_CONFIG);
  const [name, setName] = useState(() => draft?.name || (found ? `${found.machine.name} – custom` : 'Structural WS – Rev A'));
  const [checking, setChecking] = useState(false); const [editing, setEditing] = useState(null); const [share, setShare] = useState(false); const [saved, setSaved] = useState(null); const [saving, setSaving] = useState(false);
  const [toast, setToast] = useToast();
  useDocTitle('Configurator');
  useEffect(() => { if (draft) { sessionStorage.removeItem(DRAFT); setToast({ text: 'Welcome back — your configuration was restored.', badge: 'Restored' }); } }, []); // eslint-disable-line
  const res = useMemo(() => runChecks(cfg), [cfg]);
  const ok = res.errors.length === 0;
  const recheck = (next) => { setChecking(true); setTimeout(() => { if (next) setCfg(next); setChecking(false); }, 650); };
  const link = `${window.location.origin}/c/${encodeConfig(name, cfg)}`;
  const save = async () => {
    if (!ok) { setToast({ kind: 'err', badge: 'Fix first', text: 'Resolve the compatibility issue before saving.' }); return; }
    if (!user) { sessionStorage.setItem(DRAFT, JSON.stringify({ name, cfg })); nav('/login?next=/configurator'); return; }
    setSaving(true);
    try { const item = await api.saveConfig({ name, config: cfg, cost: total(cfg), ok }); setSaved(item); setToast({ text: `Configuration “${name}” saved`, badge: 'Saved' }); }
    catch (x) { setToast({ kind: 'err', badge: 'Not saved', text: x.message }); }
    setSaving(false);
  };
  const copy = async () => { try { await navigator.clipboard.writeText(link); setToast({ text: 'Link copied to clipboard', badge: 'Copied' }); } catch { setToast({ text: 'Select the link and copy it manually.', badge: 'Copy manually' }); } };
  const pdf = () => printReport(name, `<h1>${name}</h1><p class="muted">Supercomputers.pk configuration · ${new Date().toLocaleDateString()}</p>${rows(CATEGORIES.map((c) => [c.label, part(c.key, cfg[c.key]).name]))}${rows([['Estimated peak draw', `${res.peak} W`], ['Estimated cost', money(total(cfg))], ['Compatibility', ok ? 'All checks passed' : `${res.errors.length} issue(s)`]])}<p class="note">Quotes are issued by an engineer after review.</p>`);
  const review = async () => { try { if (user) await api.addDocument({ kind: 'Technical review request', ref: name }); setToast({ text: 'An engineer will review this configuration.', badge: 'Requested' }); } catch (x) { setToast({ kind: 'err', badge: 'Failed', text: x.message }); } };
  const psu = part('psu', cfg.psu);

  return (
    <>
      <PageHead crumbs={[{ to: '/', label: 'Home' }, { label: 'Systems' }, { label: 'Configurator' }]} title={ok ? 'Configurator — all checks passed' : 'Configurator — compatibility check'} lead="Configure your system. Every selection is verified for fit, power and cooling." />
      <Toast toast={toast} />
      <div className="main"><div className="container"><div className="layout layout--s380">
        <div className="stack" style={{ '--gap': '16px' }}>
          {found && <Notice kind="tint">Starting from <Link to={`/machines/${found.cat}/${found.machine.id}`}>{found.machine.name}</Link>. Adjust any part below — every change is re-checked.</Notice>}
          {estimate && <Notice kind="tint">Starting from your calculator estimate: about {estimate.cores} cores, {estimate.ram} GB RAM and {estimate.gpu} GB GPU memory.</Notice>}
          {checking ? <section className="card" role="status"><div className="row"><Spinner /><strong style={{ fontWeight: 500 }}>Running compatibility check…</strong></div><div className="progress"><span style={{ width: '60%' }} /></div></section>
            : ok ? <section className="card card--ok" style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap' }} role="status"><div><h3 style={{ color: 'var(--ok)' }}>All compatibility checks passed</h3><p className="small secondary">Fit, power, cooling and firmware checks verified · estimated peak draw {res.peak.toLocaleString()} W on a {psu.rated.toLocaleString()} W supply</p></div><Badge kind="ok">Verified</Badge></section> : null}
          {!checking && !ok && (() => { const cat = res.errors[0]; const r = res.byCat[cat.key]; return (
            <section className="card card--err" role="alert"><div className="card-head"><div><h3 style={{ color: 'var(--err)' }}>{cat.label} is not compatible with this build</h3><p className="small secondary">Component: {part(cat.key, cfg[cat.key]).name}</p></div><Badge kind="err">{res.errors.length} {res.errors.length > 1 ? 'issues' : 'issue'} to fix</Badge></div>
              <div className="card" style={{ background: 'var(--bg-surface)', padding: 14, borderRadius: 10 }}><p className="caps">Why it failed</p><p>{r.reason}</p><p className="small muted" style={{ marginTop: 6 }}>Technical detail: {r.tech}</p></div>
              <p className="caps">Compatible alternatives</p>
              {r.alternatives.length ? r.alternatives.map((a) => <div key={a.id} className={`alt${a.recommended ? ' alt--rec' : ''}`}><div><strong style={{ fontWeight: 500 }}>{a.name}</strong><div className="small secondary">{a.note}</div></div><div className="row"><Badge kind="ok">Compatible</Badge><Btn sm kind={a.recommended ? 'primary' : 'secondary'} onClick={() => recheck({ ...cfg, [cat.key]: a.id })}>Replace</Btn></div></div>) : <p className="secondary">No catalogue alternative fits — an engineer will suggest options.</p>}
              <div className="row"><Btn kind="secondary" onClick={() => recheck()}>Re-run compatibility check</Btn><span className="small muted">Re-checks fit, power and cooling after any change.</span></div></section>); })()}
          <Rows cfg={cfg} res={res} editing={editing} setEditing={setEditing} change={(k, v) => setCfg((p) => ({ ...p, [k]: v }))} />
        </div>
        <aside className="card"><p className="caps">Configuration</p><Field label="Configuration name" value={name} onChange={setName} />
          <dl className="kv"><div><dt>Estimated power draw</dt><dd>{res.peak.toLocaleString()} W</dd></div><div><dt>Supply rating</dt><dd>{psu.rated.toLocaleString()} W</dd></div><div><dt>Estimated cost</dt><dd>{money(total(cfg))}</dd></div></dl>
          <div><Badge kind={ok ? 'ok' : 'err'}>{ok ? 'Ready to save' : 'Fix required'}</Badge></div>
          <Btn block onClick={save} loading={saving}>{saving ? 'Saving…' : user ? 'Save configuration' : 'Sign in to save'}</Btn>
          <Btn block kind="secondary" onClick={() => setShare(true)}>Generate share link</Btn><Btn block kind="secondary" onClick={pdf}>Download PDF</Btn><Btn block kind="ghost" onClick={review}>Request technical review</Btn>
          {saved && <p className="small secondary">Saved. <Link to="/client-area/configurations">View in Client Area</Link></p>}
          <p className="small muted">Saved configurations appear in your Client Area. Quotes are issued by an engineer after review.</p></aside>
      </div></div></div>
      <Modal open={share} onClose={() => setShare(false)} title="Share this configuration">
        <p className="small secondary">Anyone you share with can view the specification and compatibility results. They cannot edit it.</p>
        <div className="inline-field"><span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{link}</span><Btn onClick={copy}>Copy link</Btn></div>
        <Field label="Send to team members" placeholder="engineer@firm.com, procurement@firm.com" help="Separate emails with commas" />
        <div className="row" style={{ justifyContent: 'flex-end' }}><Btn kind="ghost" onClick={() => setShare(false)}>Close</Btn><Btn onClick={() => { setShare(false); setToast({ text: 'Link sent to your team', badge: 'Sent' }); }}>Send</Btn></div>
      </Modal>
    </>
  );
}

export function SharedConfig() {
  const { code } = useParams(); const dec = decodeConfig(code); useDocTitle(dec?.name || 'Shared configuration');
  if (!dec) return <><PageHead title="Link not valid" lead="This shared configuration link could not be read." /><div className="main"><div className="container"><Btn to="/configurator">Open the configurator</Btn></div></div></>;
  const res = runChecks(dec.config); const ok = res.errors.length === 0;
  return (
    <>
      <PageHead crumbs={[{ to: '/', label: 'Home' }, { label: 'Shared configuration' }]} title={dec.name} lead="A configuration shared with you. It is view-only." />
      <div className="main"><div className="container"><div className="layout layout--s380"><div className="stack" style={{ '--gap': '16px' }}>
        <section className={`card ${ok ? 'card--ok' : 'card--err'}`}><h3>{ok ? 'All compatibility checks passed' : `${res.errors.length} compatibility issue(s)`}</h3></section>
        <Rows cfg={dec.config} res={res} readOnly /></div>
        <aside className="card"><p className="caps">Summary</p><dl className="kv"><div><dt>Estimated power draw</dt><dd>{res.peak.toLocaleString()} W</dd></div><div><dt>Estimated cost</dt><dd>{money(total(dec.config))}</dd></div></dl><Btn to="/contact" block>Request technical review</Btn><Btn to="/configurator" kind="secondary" block>Build your own</Btn></aside></div></div></div>
    </>
  );
}
