import { useState } from 'react';
import { Link, NavLink, useParams, Navigate } from 'react-router-dom';
import { Btn, Badge, Field, Select, Spec, Progress, Notice, useToast, Toast, money } from '../components/ui.jsx';
import { useStore } from '../hooks/useStore.js';
import { api, SEED } from '../lib/api.js';

const NAV = [['Overview', '/client-area'], ['Profile', '/client-area/profile'], ['Saved configurations', '/client-area/configurations'], ['Requirement reports', '/client-area/requirements'], ['Verification reports', '/client-area/verification'], ['Quotations', '/client-area/quotations'], ['Build progress', '/build-tracker'], ['Warranty', '/client-area/warranty'], ['Support tickets', '/client-area/support'], ['Maintenance', '/client-area/maintenance']];
const STATUS = { Open: 'warn', 'In progress': 'info', Resolved: 'ok' };

function Empty({ title, text, to, cta }) { return <div className="empty card"><div className="icon-tile" style={{ width: 56, height: 56 }} /><strong style={{ fontWeight: 500 }}>{title}</strong><p className="small secondary">{text}</p>{to && <Btn to={to}>{cta}</Btn>}</div>; }

function Overview() {
  const [configs] = useStore('sc.configs', SEED.configs); const [docs] = useStore('sc.documents', SEED.documents); const [tickets] = useStore('sc.tickets', SEED.tickets); const b = api.getBuild();
  const open = tickets.filter((t) => t.status !== 'Resolved').length;
  return (
    <>
      <div className="grid cols-4"><Spec label="Active builds" value="1" note="Burn-in 75% complete" /><Spec label="Saved configurations" value={configs.length} note="1 shared with team" /><Spec label="Open tickets" value={open} note="Reply within 1 working day" /><Spec label="Warranty" value="Active" note="Until 14 Dec 2029" /></div>
      <div className="layout layout--s400"><div className="stack" style={{ '--gap': '24px' }}>
        <section className="card"><div className="card-head"><h3>Build in progress · {b.name}</h3><Badge kind="info">Burn-in</Badge></div><Progress value={71} label="Build progress" /><div className="row row--between small secondary"><span>Stage 5 of 7 · Burn-in testing</span><span>Expected {b.expected.replace(', 2026', '')}</span></div><Link className="link-arrow" to="/build-tracker">View full tracker</Link></section>
        <section className="card"><p className="caps">Saved configurations</p>{configs.length ? <div className="rows">{configs.slice(0, 4).map((c) => <div key={c.id}><div><strong style={{ fontWeight: 500 }}>{c.name}</strong><div className="small muted">Updated {c.updated} · {money(c.cost)}</div></div><div className="row"><Badge kind={c.ok ? 'ok' : 'warn'}>{c.ok ? 'Verified' : 'Needs fix'}</Badge><Link to="/configurator">Open</Link></div></div>)}</div> : <Empty title="No saved configurations yet" text="Configure a system and save it to see it here." to="/configurator" cta="Open configurator" />}</section></div>
        <div className="stack" style={{ '--gap': '24px' }}>
          <section className="card"><p className="caps">Reports and documents</p><div className="rows">{docs.slice(0, 4).map((d) => <div key={d.id}><div><strong style={{ fontWeight: 500 }}>{d.kind}</strong><div className="small muted">{d.ref} · {d.date}</div></div><button className="link-btn">PDF ↓</button></div>)}</div></section>
          <section className="card"><p className="caps">Recent tickets</p><div className="rows">{tickets.slice(0, 3).map((t) => <div key={t.id}><strong style={{ fontWeight: 500 }}>{t.id} · {t.subject}</strong><Badge kind={STATUS[t.status]}>{t.status}</Badge></div>)}</div><Btn to="/client-area/support" kind="secondary" block>New support ticket</Btn></section>
          <section className="card"><p className="caps">Maintenance</p><p className="small secondary">Next recommended service: dust clean and thermal check — due 14 Jun 2027.</p></section></div></div>
    </>
  );
}

function Support() {
  const [tickets] = useStore('sc.tickets', SEED.tickets); const [sel, setSel] = useState(tickets[0]?.id); const [f, setF] = useState({ category: 'Hardware fault', subject: '', description: '', files: [] });
  const [err, setErr] = useState({}); const [busy, setBusy] = useState(false); const [reply, setReply] = useState(''); const [toast, setToast] = useToast();
  const set = (k) => (v) => { setF((p) => ({ ...p, [k]: v })); setErr((p) => ({ ...p, [k]: undefined })); };
  const cur = tickets.find((t) => t.id === sel) || tickets[0];
  const submit = async (e) => { e.preventDefault(); const er = {}; if (!f.subject.trim()) er.subject = 'Add a short subject'; if (f.description.trim().length < 10) er.description = 'Describe the problem (at least 10 characters)'; setErr(er); if (Object.keys(er).length) return;
    setBusy(true); const t = await api.createTicket(f); setBusy(false); setSel(t.id); setF({ category: 'Hardware fault', subject: '', description: '', files: [] }); setToast({ text: `Ticket ${t.id} created. We reply within one working day.`, badge: 'Submitted' }); };
  const send = (e) => { e.preventDefault(); if (!reply.trim()) return; api.replyTicket(cur.id, reply.trim()); setReply(''); };
  return (
    <>
      <Toast toast={toast} />
      <div className="layout layout--s520">
        <form className="card" style={{ padding: 28, gap: 18, display: 'grid' }} onSubmit={submit} noValidate><h2>Submit a new ticket</h2>
          <div className="form-grid"><Select label="Issue category" value={f.category} onChange={set('category')} options={['Hardware fault', 'Software / drivers', 'Performance', 'Warranty', 'Other']} /><Select label="System" value="Structural WS – Rev A" onChange={() => {}} options={['Structural WS – Rev A', 'CFD Compute Node']} />
            <Field label="Subject" value={f.subject} onChange={set('subject')} error={err.subject} className="span-2" /><Field label="Describe the problem" area value={f.description} onChange={set('description')} error={err.description} className="span-2" /></div>
          <div className="dropzone"><strong style={{ fontWeight: 500 }}>Attach files</strong><span className="small muted">Screenshots, logs or photos · up to 25 MB each</span><input type="file" multiple aria-label="Attach files" onChange={(e) => set('files')([...e.target.files].map((x) => x.name))} /></div>
          {f.files.length > 0 && <div className="chips">{f.files.map((n) => <span key={n} className="badge badge--info">{n}</span>)}</div>}
          <div className="row"><button className={`btn btn--primary${busy ? ' btn--loading' : ''}`} type="submit" disabled={busy}>{busy ? 'Submitting…' : 'Submit ticket'}</button></div></form>
        <div className="stack" style={{ '--gap': '24px' }}>
          <section className="card"><p className="caps">Your tickets</p>{tickets.length ? tickets.map((t) => <button key={t.id} className={`ticket${t.id === cur?.id ? ' ticket--active' : ''}`} onClick={() => setSel(t.id)} style={{ width: '100%', border: 0, background: t.id === cur?.id ? undefined : 'transparent', textAlign: 'left', font: 'inherit', color: 'inherit', cursor: 'pointer' }}><div><strong style={{ fontWeight: 500 }}>{t.id} · {t.subject}</strong><div className="small muted">Updated {t.updated}</div></div><Badge kind={STATUS[t.status]}>{t.status}</Badge></button>) : <Empty title="No tickets yet" text="Submit your first ticket using the form." />}</section>
          {cur && <section className="card"><p className="caps">{cur.id} · conversation</p>{cur.messages.map((m, i) => <div key={i} className={`msg msg--${m.from === 'me' ? 'me' : 'them'}`}><span className="small muted">{m.from === 'me' ? 'You' : 'Support engineer'} · {m.at}</span><p>{m.text}</p></div>)}
            <form className="inline-field" onSubmit={send}><input style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-strong)' }} aria-label="Reply" placeholder="Write a reply…" value={reply} onChange={(e) => setReply(e.target.value)} /><button className="btn btn--primary" type="submit">Send</button></form></section>}</div></div>
    </>
  );
}

function List({ title, items, empty }) { return <section className="card"><p className="caps">{title}</p>{items.length ? <div className="rows">{items}</div> : empty}</section>; }

function Section({ id }) {
  const [docs] = useStore('sc.documents', SEED.documents); const [configs, setConfigs] = useStore('sc.configs', SEED.configs);
  const [profile, setProfile] = useState(api.getProfile()); const [toast, setToast] = useToast(); const [busy, setBusy] = useState(false);
  const doc = (kind) => docs.filter((d) => d.kind.toLowerCase().includes(kind));
  const docRow = (d) => <div key={d.id}><div><strong style={{ fontWeight: 500 }}>{d.kind}</strong><div className="small muted">{d.ref} · {d.date}</div></div><button className="link-btn">PDF ↓</button></div>;
  if (id === 'configurations') return <List title="Saved configurations" items={configs.map((c) => <div key={c.id}><div><strong style={{ fontWeight: 500 }}>{c.name}</strong><div className="small muted">Updated {c.updated} · {money(c.cost)}</div></div><div className="row"><Badge kind={c.ok ? 'ok' : 'warn'}>{c.ok ? 'Verified' : 'Needs fix'}</Badge>{c.config && <Link to={`/c/${btoa(unescape(encodeURIComponent(JSON.stringify({ n: c.name, c: c.config }))))}`}>View</Link>}<button className="link-btn" onClick={() => setConfigs((p) => p.filter((x) => x.id !== c.id))}>Delete</button></div></div>)} empty={<Empty title="No saved configurations yet" text="Configure a system and save it to see it here." to="/configurator" cta="Open configurator" />} />;
  if (id === 'requirements') return <List title="Requirement reports" items={doc('requirement').map(docRow)} empty={<Empty title="No requirement reports yet" text="Complete the requirement builder and submit it to an engineer." to="/requirement-builder" cta="Start the builder" />} />;
  if (id === 'verification') return <List title="Verification reports" items={[...doc('verification'), ...doc('site-readiness')].map(docRow)} empty={<Empty title="Nothing here yet" text="Verification reports appear after an engineer checks your configuration." />} />;
  if (id === 'quotations') return <List title="Quotations" items={doc('quotation').map(docRow)} empty={<Empty title="No quotations yet" text="Quotations are issued by an engineer after review." to="/contact" cta="Talk to an engineer" />} />;
  if (id === 'warranty') return <List title="Warranty records" items={[<div key="w"><div><strong style={{ fontWeight: 500 }}>Structural WS – Rev A</strong><div className="small muted">Order SC-2026-0184 · 3-year warranty</div></div><Badge kind="ok">Active until 14 Dec 2029</Badge></div>]} />;
  if (id === 'maintenance') return <List title="Maintenance" items={[<div key="m"><div><strong style={{ fontWeight: 500 }}>Dust clean and thermal check</strong><div className="small muted">Recommended every 6 months</div></div><Badge kind="info">Due 14 Jun 2027</Badge></div>]} />;
  if (id === 'profile') return (
    <form className="card" style={{ padding: 28, gap: 18, display: 'grid', maxWidth: 640 }} onSubmit={async (e) => { e.preventDefault(); setBusy(true); await api.saveProfile(profile); setBusy(false); setToast({ text: 'Profile updated', badge: 'Saved' }); }}><Toast toast={toast} /><p className="caps">Customer profile</p>
      <div className="form-grid"><Field label="Full name" value={profile.name} onChange={(v) => setProfile({ ...profile, name: v })} /><Field label="Company" value={profile.company} onChange={(v) => setProfile({ ...profile, company: v })} /><Field label="Email" type="email" value={profile.email} onChange={(v) => setProfile({ ...profile, email: v })} /><Field label="Phone" value={profile.phone} onChange={(v) => setProfile({ ...profile, phone: v })} /></div>
      <div className="row"><button className={`btn btn--primary${busy ? ' btn--loading' : ''}`} type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button></div></form>);
  return null;
}

const TITLES = { '': ['Welcome back, Ahmed', 'Your systems, reports and support in one place.'], profile: ['Profile', 'Your contact details.'], configurations: ['Saved configurations', 'Designs you saved from the configurator.'], requirements: ['Requirement reports', 'Summaries from the requirement builder.'], verification: ['Verification reports', 'Compatibility and site-readiness reports.'], quotations: ['Quotations', 'Quotes issued by our engineers.'], warranty: ['Warranty', 'Your warranty records.'], support: ['Support tickets', 'Submit an issue, track its status and talk to our technical team.'], maintenance: ['Maintenance', 'Recommended service for your systems.'] };
export default function ClientArea() {
  const { section = '' } = useParams();
  if (!(section in TITLES)) return <Navigate to="/client-area" replace />;
  const [h, lead] = TITLES[section];
  return (
    <div className="client">
      <aside className="sidebar"><div className="me"><i /><div><strong style={{ fontWeight: 500 }}>Ahmed Khan</strong><div className="small muted">Structural Dynamics Ltd</div></div></div>
        <nav aria-label="Client area">{NAV.map(([n, to]) => <NavLink key={n} to={to} end aria-current={undefined} className={({ isActive }) => (isActive ? 'is-current' : '')}>{n}</NavLink>)}</nav></aside>
      <div className="client__main"><div><h1>{h}</h1><p className="lead">{lead}</p></div>
        {section === '' ? <Overview /> : section === 'support' ? <Support /> : <Section id={section} />}</div>
    </div>
  );
}
