import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Btn, Field, Notice } from '../components/ui.jsx';
import { useAuth } from '../context/Auth.jsx';
import { useDocTitle } from '../hooks/useDocTitle.js';
import { DEMO_LOGIN, isMock } from '../api/index.js';

const emailOk = (v) => /^\S+@\S+\.\S+$/.test(v);
const safeNext = (n) => (n && n.startsWith('/') && !n.startsWith('//') ? n : '/client-area');

function Shell({ title, lead, children, foot }) {
  return (
    <div className="auth"><div className="auth__card card">
      <Link className="brand" to="/"><span className="brand__mark" aria-hidden="true"><i /><i /><i /><i /></span>Supercomputers</Link>
      <div><h1 className="h2">{title}</h1><p className="secondary" style={{ marginTop: 6 }}>{lead}</p></div>
      {children}<p className="small secondary auth__foot">{foot}</p>
    </div></div>
  );
}

export function Login() {
  useDocTitle('Sign in'); const { login } = useAuth(); const nav = useNavigate(); const [sp] = useSearchParams();
  const [f, setF] = useState({ email: '', password: '' }); const [err, setErr] = useState({}); const [busy, setBusy] = useState(false); const [formErr, setFormErr] = useState('');
  const set = (k) => (v) => { setF((p) => ({ ...p, [k]: v })); setErr((p) => ({ ...p, [k]: undefined })); setFormErr(''); };
  const submit = async (e) => {
    e.preventDefault(); const er = {};
    if (!emailOk(f.email)) er.email = 'Enter a valid email address'; if (!f.password) er.password = 'Enter your password'; setErr(er); if (Object.keys(er).length) return;
    setBusy(true); try { await login(f); nav(safeNext(sp.get('next')), { replace: true }); } catch (x) { setFormErr(x.message); setBusy(false); }
  };
  return (
    <Shell title="Sign in to your Client Area" lead="Saved configurations, reports, build progress and support in one place." foot={<>New to Supercomputers? <Link to={`/register${sp.get('next') ? `?next=${encodeURIComponent(sp.get('next'))}` : ''}`}>Create an account</Link></>}>
      <form className="auth__form" onSubmit={submit} noValidate>
        {formErr && <div className="notice notice--err" role="alert">{formErr}</div>}
        <Field label="Email" type="email" value={f.email} onChange={set('email')} error={err.email} autoComplete="email" />
        <Field label="Password" type="password" value={f.password} onChange={set('password')} error={err.password} autoComplete="current-password" />
        <div className="row row--between"><span /><Link className="small" to="/forgot-password">Forgot password?</Link></div>
        <button className={`btn btn--primary btn--block${busy ? ' btn--loading' : ''}`} type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
      {isMock && <Notice kind="tint"><strong style={{ fontWeight: 500 }}>Demo account</strong><br /><span className="small">{DEMO_LOGIN.email} / {DEMO_LOGIN.password}</span> <button className="link-btn small" onClick={() => setF(DEMO_LOGIN)}>Fill in</button></Notice>}
    </Shell>
  );
}

export function Register() {
  useDocTitle('Create account'); const { register } = useAuth(); const nav = useNavigate(); const [sp] = useSearchParams();
  const [f, setF] = useState({ name: '', company: '', email: '', password: '', agree: false }); const [err, setErr] = useState({}); const [busy, setBusy] = useState(false); const [formErr, setFormErr] = useState('');
  const set = (k) => (v) => { setF((p) => ({ ...p, [k]: v })); setErr((p) => ({ ...p, [k]: undefined })); setFormErr(''); };
  const submit = async (e) => {
    e.preventDefault(); const er = {};
    if (!f.name.trim()) er.name = 'Enter your name'; if (!emailOk(f.email)) er.email = 'Enter a valid email address';
    if (f.password.length < 8 || !/\d/.test(f.password) || !/[a-zA-Z]/.test(f.password)) er.password = 'Use at least 8 characters with letters and numbers';
    if (!f.agree) er.agree = 'Please accept the terms to continue'; setErr(er); if (Object.keys(er).length) return;
    setBusy(true); try { await register({ name: f.name.trim(), company: f.company.trim(), email: f.email, password: f.password }); nav(safeNext(sp.get('next')), { replace: true }); } catch (x) { setErr((p) => ({ ...p, ...(x.fields || {}) })); setFormErr(x.message); setBusy(false); }
  };
  return (
    <Shell title="Create your account" lead="Save designs, track your build and get engineer support." foot={<>Already registered? <Link to="/login">Sign in</Link></>}>
      <form className="auth__form" onSubmit={submit} noValidate>
        {formErr && <div className="notice notice--err" role="alert">{formErr}</div>}
        <Field label="Full name" value={f.name} onChange={set('name')} error={err.name} autoComplete="name" />
        <Field label="Company (optional)" value={f.company} onChange={set('company')} autoComplete="organization" />
        <Field label="Email" type="email" value={f.email} onChange={set('email')} error={err.email} autoComplete="email" />
        <Field label="Password" type="password" value={f.password} onChange={set('password')} error={err.password} help="At least 8 characters, with letters and numbers" autoComplete="new-password" />
        <div className={`field${err.agree ? ' field--error' : ''}`}><label className="check-line"><input type="checkbox" checked={f.agree} onChange={(e) => set('agree')(e.target.checked)} /> <span>I agree to the <Link to="/terms">Terms</Link> and <Link to="/privacy">Privacy Policy</Link></span></label>{err.agree && <span className="field__help">{err.agree}</span>}</div>
        <button className={`btn btn--primary btn--block${busy ? ' btn--loading' : ''}`} type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
      </form>
    </Shell>
  );
}

export function Forgot() {
  useDocTitle('Reset password'); const [email, setEmail] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [sent, setSent] = useState(false);
  const submit = async (e) => { e.preventDefault(); if (!emailOk(email)) { setErr('Enter a valid email address'); return; } setBusy(true); try { await (await import('../api/index.js')).api.forgot({ email }); setSent(true); } catch (x) { setErr(x.message); } setBusy(false); };
  return (
    <Shell title="Reset your password" lead="Enter your email and we will send you a link to choose a new password." foot={<><Link to="/login">Back to sign in</Link></>}>
      {sent ? <div className="notice notice--ok" role="status"><div>If an account exists for <strong>{email}</strong>, a reset link is on its way. Check your inbox and spam folder.</div></div> : (
        <form className="auth__form" onSubmit={submit} noValidate><Field label="Email" type="email" value={email} onChange={(v) => { setEmail(v); setErr(''); }} error={err} autoComplete="email" />
          <button className={`btn btn--primary btn--block${busy ? ' btn--loading' : ''}`} type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button></form>)}
    </Shell>
  );
}
