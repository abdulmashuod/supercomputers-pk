import { useState } from 'react';
import { Btn, Badge, PageHead, Field, Select, useToast, Toast } from '../components/ui.jsx';
import { api } from '../api/index.js';
import { useDocTitle } from '../hooks/useDocTitle.js';

export function HowWeWork() {
  useDocTitle('How we work');
  const steps = [['01', 'Understand', 'You describe your software, workload and constraints. The Requirement Builder turns this into a structured summary an engineer can review.', 'Requirement Builder · Site Readiness'], ['02', 'Specify', 'We size the hardware for your workload and configure a system, comparing options by suitability — not just price.', 'Sizing Calculators · Configurator · Compare'], ['03', 'Verify', 'Every component is checked for fit, power and cooling. Failed checks come with compatible alternatives. Your site is assessed before delivery.', 'Compatibility check · Site Readiness Planner'], ['04', 'Build and burn-in', 'Your system is assembled, tested and run under sustained load. You follow each stage and see the results, including drive health.', 'Build & Burn-in Tracker'], ['05', 'Support', 'Warranty, reports, quotations and technical support are kept together in your Client Area, with a ticket system and engineer follow-up.', 'Client Area · Support tickets']];
  return (
    <>
      <PageHead crumbs={[{ to: '/', label: 'Home' }, { label: 'How We Work' }]} title="How we work" lead="Every system follows the same path: understand, specify, verify, build and support — with an engineer involved at each step." />
      <div className="main"><div className="container">
        {steps.map(([n, t, d, l]) => <article key={n} className="card how-step"><span className="num" aria-hidden="true">{n}</span><div style={{ display: 'grid', gap: 10 }}><h2>{t}</h2><p className="lead">{d}</p><p><span className="chipbar" style={{ background: 'var(--bg-tint)', color: 'var(--brand-text)' }}>{l}</span></p></div></article>)}
        <div className="grid cols-3">{[['Fit', 'Physical dimensions, slots, clearances and connectors.'], ['Power', 'Peak draw versus supply capacity and circuit limits.'], ['Cooling', 'Airflow, thermals and the room environment.']].map(([t, d]) => <article key={t} className="card"><Badge kind="ok">Verified</Badge><h3>{t}</h3><p className="secondary">{d}</p></article>)}</div>
        <div className="band"><h2 className="h1">Ready to start? Begin with your workload.</h2><Btn to="/requirement-builder" kind="secondary">Start the requirement builder</Btn></div>
      </div></div>
    </>
  );
}

export function About() {
  useDocTitle('About');
  return (
    <>
      <PageHead crumbs={[{ to: '/', label: 'Home' }, { label: 'About' }]} title="About Supercomputers" lead="An engineering-led provider of workstations, servers and high-performance computing systems in Pakistan." />
      <div className="main"><div className="container">
        <div className="grid cols-2 gap-24" style={{ alignItems: 'center' }}><div className="stack" style={{ '--gap': '16px' }}><h2>Our approach</h2><p className="lead">We do not sell off-the-shelf boxes. We start with the work you do, specify the system for it, verify that it fits, powers and cools, build and test it, and support it for years.</p><p className="muted small">Add the company story, location and history here.</p></div><div className="img-ph" role="img" aria-label="Placeholder for team or workshop photo">Team / workshop photo</div></div>
        <div className="grid cols-4">{[['Engineer-specified', 'Every system is reviewed by an engineer.'], ['Verified before quoting', 'Fit, power and cooling are checked up front.'], ['Built and burn-in tested', 'Sustained load testing before delivery.'], ['Locally supported', 'Warranty and technical support in Pakistan.']].map(([t, d]) => <article key={t} className="card solution"><h3>{t}</h3><p className="small secondary">{d}</p></article>)}</div>
        <h2>Our engineers</h2>
        <div className="grid cols-3">{['Solutions engineer', 'Systems engineer', 'Support lead'].map((r) => <article key={r} className="card"><div className="avatar" role="img" aria-label="Photo placeholder" /><h3 style={{ fontSize: 16 }}>Engineer name</h3><p className="small muted">{r}</p></article>)}</div>
      </div></div>
    </>
  );
}

export function Contact() {
  useDocTitle('Contact');
  const [f, setF] = useState({ name: '', company: '', email: '', type: 'System specification', msg: '' });
  const [err, setErr] = useState({}); const [busy, setBusy] = useState(false); const [sent, setSent] = useState(false);
  const [slot, setSlot] = useState('Mon 10:00'); const [toast, setToast] = useToast();
  const set = (k) => (v) => { setF((p) => ({ ...p, [k]: v })); setErr((p) => ({ ...p, [k]: undefined })); };
  const submit = async (e) => {
    e.preventDefault();
    const er = {}; if (!f.name.trim()) er.name = 'Please enter your name'; if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Enter a valid email address'; if (f.msg.trim().length < 10) er.msg = 'Tell us a little more (at least 10 characters)';
    setErr(er); if (Object.keys(er).length) return;
    setBusy(true); try { await api.sendEnquiry(f); setSent(true); } catch (x) { setErr({ form: x.message }); } setBusy(false);
  };
  return (
    <>
      <PageHead crumbs={[{ to: '/', label: 'Home' }, { label: 'Contact' }]} title="Contact and engineer consultation" lead="Tell us about your project. An engineer replies within one working day." />
      <Toast toast={toast} />
      <div className="main"><div className="container"><div className="layout layout--s440">
        {sent ? (
          <section className="card card--ok" style={{ padding: 32 }} role="status"><h2>Thank you, {f.name.split(' ')[0]}.</h2><p className="lead" style={{ color: 'inherit' }}>Your enquiry is with our engineers. We reply to {f.email} within one working day.</p><Btn kind="secondary" onClick={() => { setSent(false); setF({ name: '', company: '', email: '', type: 'System specification', msg: '' }); }}>Send another</Btn></section>
        ) : (
          <form className="card" style={{ padding: 32 }} onSubmit={submit} noValidate><h2>Send us your enquiry</h2>{err.form && <div className="notice notice--err" role="alert">{err.form}</div>}
            <div className="form-grid"><Field label="Full name" value={f.name} onChange={set('name')} error={err.name} /><Field label="Company" value={f.company} onChange={set('company')} />
              <Field label="Email" type="email" value={f.email} onChange={set('email')} error={err.email} /><Select label="Enquiry type" value={f.type} onChange={set('type')} options={['System specification', 'Quotation', 'Technical support', 'Site visit']} />
              <Field label="How can we help?" area value={f.msg} onChange={set('msg')} error={err.msg} placeholder="Describe your workload, software and any deadlines…" className="span-2" /></div>
            <div className="row btn-stack"><button className={`btn btn--primary${busy ? ' btn--loading' : ''}`} type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send enquiry'}</button><Btn to="/requirement-builder" kind="secondary">Attach requirement report</Btn></div></form>
        )}
        <aside className="stack" style={{ '--gap': '16px' }}>
          <section className="card"><p className="caps">Engineer consultation</p><h3>Book a 30-minute call</h3><p className="small secondary">Walk through your requirement with an engineer.</p>
            <div className="chips" role="radiogroup" aria-label="Available times">{['Mon 10:00', 'Mon 14:00', 'Tue 11:00'].map((t) => <label className="chip" key={t}><input type="radio" name="slot" checked={slot === t} onChange={() => setSlot(t)} /><span>{t}</span></label>)}</div>
            <Btn block onClick={() => setToast({ text: `Consultation requested for ${slot}. We will confirm by email.`, badge: 'Requested' })}>Book consultation</Btn></section>
          <section className="card"><p className="caps">Contact details</p><dl className="kv"><div><dt>Email</dt><dd>sales@supercomputers.pk</dd></div><div><dt>Phone / WhatsApp</dt><dd>+92 ··· ·······</dd></div><div><dt>Office</dt><dd>Add address</dd></div><div><dt>Hours</dt><dd>Mon – Sat, 9:00 – 18:00</dd></div></dl></section>
        </aside></div></div></div>
    </>
  );
}
