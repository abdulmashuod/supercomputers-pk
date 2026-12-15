import { useId } from 'react';
import { Link } from 'react-router-dom';

export const Icon = ({ name }) => <svg className="icon" aria-hidden="true"><use href={`#i-${name}`} /></svg>;
export const Tile = ({ icon }) => <span className="icon-tile"><Icon name={icon} /></span>;
export const Badge = ({ kind = '', children }) => <span className={`badge${kind ? ` badge--${kind}` : ''}`}>{children}</span>;
export const Art = ({ id, w = 86, h = 108 }) => <svg width={w} height={h} viewBox="0 0 120 150" aria-hidden="true"><use href={`#${id}`} /></svg>;

export function Btn({ to, href, kind = 'primary', sm, block, loading, className = '', children, ...rest }) {
  const cls = `btn btn--${kind}${sm ? ' btn--sm' : ''}${block ? ' btn--block' : ''}${loading ? ' btn--loading' : ''} ${className}`;
  if (to) return <Link className={cls} to={to} {...rest}>{children}</Link>;
  if (href) return <a className={cls} href={href} {...rest}>{children}</a>;
  return <button type="button" className={cls} disabled={loading || rest.disabled} {...rest}>{children}</button>;
}

export function Field({ label, value, onChange, type = 'text', help, error, placeholder, area, className = '', ...rest }) {
  const id = useId();
  const Tag = area ? 'textarea' : 'input';
  return (
    <div className={`field${error ? ' field--error' : ''} ${className}`}>
      <label htmlFor={id}>{label}</label>
      <Tag id={id} type={area ? undefined : type} value={value} placeholder={placeholder} aria-invalid={!!error} aria-describedby={`${id}-h`}
        onChange={(e) => onChange?.(type === 'number' && !area ? e.target.value : e.target.value)} {...rest} />
      {(error || help) && <span id={`${id}-h`} className="field__help">{error || help}</span>}
    </div>
  );
}
export function Select({ label, value, onChange, options, help, error, className = '' }) {
  const id = useId();
  return (
    <div className={`field${error ? ' field--error' : ''} ${className}`}>
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error}>
        {options.map((o) => { const v = typeof o === 'string' ? o : o.value; const l = typeof o === 'string' ? o : o.label; return <option key={v} value={v}>{l}</option>; })}
      </select>
      {(error || help) && <span className="field__help">{error || help}</span>}
    </div>
  );
}
// Chips: multiple → value is an array; otherwise a single string (radio behaviour)
export function Chips({ items, value, onChange, multiple = true, name }) {
  const has = (i) => (multiple ? value.includes(i) : value === i);
  const toggle = (i) => (multiple ? onChange(value.includes(i) ? value.filter((x) => x !== i) : [...value, i]) : onChange(i));
  return (
    <div className="chips" role="group">
      {items.map((i) => (
        <label className="chip" key={i}><input type={multiple ? 'checkbox' : 'radio'} name={name} checked={has(i)} onChange={() => toggle(i)} /><span>{i}</span></label>
      ))}
    </div>
  );
}
export const Spec = ({ label, value, note }) => <div className="spec"><span className="caps">{label}</span><span className="spec__value">{value}</span><span className="spec__note">{note}</span></div>;
export const Progress = ({ value, label }) => (
  <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} aria-label={label} style={{ '--value': `${value}%` }}><span /></div>
);
export const Meter = ({ label, value, text }) => <div className="meter"><strong style={{ fontWeight: 500 }}>{label}</strong><Progress value={value} label={label} /><span className="small secondary">{text}</span></div>;
export const Notice = ({ kind = 'tint', children }) => <div className={`notice notice--${kind}`}><div>{children}</div></div>;
export const Spinner = () => <span className="spinner" role="status" aria-label="Loading" />;

export function PageHead({ crumbs = [], title, lead, children }) {
  return (
    <div className="page-head"><div className="container">
      <p className="crumbs">{crumbs.map((c, i) => <span key={i}>{i > 0 && ' / '}{c.to ? <Link to={c.to}>{c.label}</Link> : c.label}</span>)}</p>
      <h1>{title}</h1>{lead && <p className="lead">{lead}</p>}{children}
    </div></div>
  );
}
export function Toast({ toast }) {
  if (!toast) return null;
  return <div className="toast-wrap"><div className="toast" role="status"><Badge kind={toast.kind || 'ok'}>{toast.badge || 'Done'}</Badge><span>{toast.text}</span></div></div>;
}
import { useEffect, useState, useCallback } from 'react';
export function useToast() {
  const [toast, setToast] = useState(null);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3500); return () => clearTimeout(t); }, [toast]);
  return [toast, useCallback((t) => setToast(t), [])];
}
export const money = (n) => `PKR ${(n / 1e6).toFixed(1)}M`;

// Renders loading / error / content for a useApi() result
export function Async({ state, children, skeleton }) {
  if (state.loading && !state.data) return skeleton || <div className="card loading-card" role="status"><Spinner /> Loading…</div>;
  if (state.error) return <div className="card card--err error-card" role="alert"><strong>We couldn’t load this.</strong><span className="small">{state.error.message}</span><button className="btn btn--secondary btn--sm" onClick={state.reload}>Try again</button></div>;
  return children(state.data);
}
export function Empty({ title, text, to, cta }) {
  return <div className="empty card"><div className="icon-tile" style={{ width: 56, height: 56 }} aria-hidden="true" /><strong style={{ fontWeight: 500 }}>{title}</strong><p className="small secondary">{text}</p>{to && <Btn to={to}>{cta}</Btn>}</div>;
}
