import { Link } from 'react-router-dom';
import { Btn, PageHead } from '../components/ui.jsx';
import { useDocTitle } from '../hooks/useDocTitle.js';

export function NotFound() {
  useDocTitle('Page not found');
  return (
    <div className="container" style={{ padding: '96px 0' }}>
      <p className="caps brand-caps">Error 404</p><h1 className="display">We can’t find that page.</h1>
      <p className="lead" style={{ marginTop: 16 }}>The link may be old or mistyped. These might help:</p>
      <div className="row btn-stack" style={{ marginTop: 24 }}><Btn to="/">Go to the home page</Btn><Btn to="/machines" kind="secondary">Browse our machines</Btn><Btn to="/contact" kind="ghost">Talk to an engineer</Btn></div>
    </div>
  );
}
const LEGAL = {
  terms: ['Terms of use', ['These terms govern use of this website and its planning tools.', 'Estimates produced by the tools are for planning only and must be verified by a Supercomputers engineer before a specification is quoted.', 'Replace this placeholder with the company’s legal text.']],
  privacy: ['Privacy policy', ['We collect the details you submit in forms (such as name, email, company and project requirements) to respond to your enquiry and to provide your Client Area.', 'Replace this placeholder with the company’s privacy policy, including retention and contact details.']],
};
export function Legal({ kind }) {
  const [title, paras] = LEGAL[kind]; useDocTitle(title);
  return (<><PageHead crumbs={[{ to: '/', label: 'Home' }, { label: title }]} title={title} lead="Placeholder text — to be supplied by the company." /><div className="main"><div className="container" style={{ maxWidth: 760 }}>{paras.map((p) => <p key={p} className="lead" style={{ fontSize: 16, lineHeight: '26px', marginBottom: 16 }}>{p}</p>)}<Link to="/">Back to the home page</Link></div></div></>);
}
