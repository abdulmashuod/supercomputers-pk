// "Download as PDF": opens a clean printable document; the browser's print dialog offers Save as PDF.
export function printReport(title, bodyHtml) {
  const css = `body{font:14px/1.5 Inter,system-ui,sans-serif;color:#0E1F3D;margin:40px;max-width:820px}h1{font:700 26px Manrope,system-ui;margin:0 0 4px}h2{font:700 17px Manrope,system-ui;margin:24px 0 8px}
  table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #DCE3EC;padding:8px 6px;text-align:left}th{color:#76849A;font-weight:500;width:34%}.muted{color:#76849A;font-size:12px}.note{background:#FAF0DC;color:#A86F14;padding:10px 12px;border-radius:8px;margin-top:18px}`;
  const w = window.open('', '_blank');
  if (!w) { alert('Please allow pop-ups to download the PDF.'); return; }
  w.document.write(`<!doctype html><title>${title}</title><style>${css}</style>${bodyHtml}`);
  w.document.close(); w.focus(); setTimeout(() => w.print(), 250);
}
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const rows = (pairs) => `<table>${pairs.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table>`;
