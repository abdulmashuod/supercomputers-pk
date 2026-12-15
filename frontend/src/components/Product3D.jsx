import { useRef, useState, useCallback } from 'react';

/* Interactive 3D product models built from CSS 3D boxes (no image files needed).
   - Hover / touch: the model tilts toward the pointer and its parts separate (exploded view).
   - Drag (detail page): rotate freely.
   - Parts are labelled so a visitor can tell what they are looking at.
   Drop-in real photos: put /public/images/<machine-id>.jpg and it is shown instead (see `photo` prop). */

// Family profiles: what each model looks like. Tier 300 shows more of everything.
const PROFILES = {
  'fusion studio': { accent: '#2f9bff', gpus: 1, fans: 2, drives: 1, ram: 4 },
  'fusion sim': { accent: '#a78bfa', gpus: 1, fans: 3, drives: 2, ram: 6 },
  'fusion ai': { accent: '#34d399', gpus: 2, fans: 3, drives: 2, ram: 4 },
  'fusion fury': { accent: '#fb923c', gpus: 1, fans: 4, drives: 2, ram: 8 },
  'fusion rack ai': { accent: '#34d399', gpus: 2, fans: 4, drives: 4, ram: 4, u: 4 },
  'fusion rack fury': { accent: '#fb923c', gpus: 1, fans: 4, drives: 2, ram: 8, u: 4 },
  'fusion rack data': { accent: '#38bdf8', gpus: 0, fans: 3, drives: 10, ram: 4, u: 2 },
  'fusion rack web': { accent: '#f472b6', gpus: 0, fans: 3, drives: 4, ram: 4, u: 1 },
  'fusion grid sim': { accent: '#a78bfa', nodes: 4, kind: 'compute' },
  'fusion grid ai': { accent: '#34d399', nodes: 4, kind: 'gpu' },
  'fusion grid cloud': { accent: '#38bdf8', nodes: 5, kind: 'cloud' },
  'fusion grid vault': { accent: '#f59e0b', nodes: 5, kind: 'storage' },
};
const DEFAULTS = { workstations: PROFILES['fusion studio'], servers: PROFILES['fusion rack ai'], clusters: PROFILES['fusion grid sim'] };

const Face = ({ cls, style, children }) => <div className={`p3-face ${cls}`} style={style}>{children}</div>;
// Box with explicit w/h/d (px). Position by wrapping in .p3-part with translate3d.
function Box({ w, h, d, cls = '', front, back, left, right, top, bottom, style }) {
  return (
    <div className={`p3-box ${cls}`} style={{ width: w, height: h, transformStyle: 'preserve-3d', ...style }}>
      <Face cls="f" style={{ width: w, height: h, transform: `translateZ(${d / 2}px)` }}>{front}</Face>
      <Face cls="b" style={{ width: w, height: h, transform: `rotateY(180deg) translateZ(${d / 2}px)` }}>{back}</Face>
      <Face cls="l" style={{ width: d, height: h, left: (w - d) / 2, transform: `rotateY(-90deg) translateZ(${w / 2}px)` }}>{left}</Face>
      <Face cls="r" style={{ width: d, height: h, left: (w - d) / 2, transform: `rotateY(90deg) translateZ(${w / 2}px)` }}>{right}</Face>
      <Face cls="t" style={{ width: w, height: d, top: (h - d) / 2, transform: `rotateX(90deg) translateZ(${h / 2}px)` }}>{top}</Face>
      <Face cls="bt" style={{ width: w, height: d, top: (h - d) / 2, transform: `rotateX(-90deg) translateZ(${h / 2}px)` }}>{bottom}</Face>
    </div>
  );
}
const Part = ({ x = 0, y = 0, z = 0, ex = 0, ey = 0, ez = 0, label, side = 'r', children, delay = 0 }) => (
  <div className="p3-part" style={{ '--x': `${x}px`, '--y': `${y}px`, '--z': `${z}px`, '--ex': `${ex}px`, '--ey': `${ey}px`, '--ez': `${ez}px`, '--dl': `${delay}ms` }}>
    {children}
    {label && <span className={`p3-label p3-label--${side}`}>{label}</span>}
  </div>
);
const Fan = ({ size = 40 }) => <div className="p3-fan" style={{ width: size, height: size }}><i /><i /><i /></div>;

/* ---------- Workstation tower ---------- */
function Tower({ p, tier }) {
  const W = 92, H = 150, D = 120;
  const gpus = p.gpus + (tier === 300 && p.gpus < 2 ? 0 : 0);
  return (<>
    <Part y={0} z={0} ex={0}>
      <Box w={W} h={H} d={D} cls="p3-case"
        front={<div className="p3-mesh"><Fan size={34} /><Fan size={34} /><span className="p3-led" /></div>}
        right={<div className="p3-glass">{Array.from({ length: p.fans }, (_, i) => <i key={i} />)}</div>}
        top={<div className="p3-vent" />} />
    </Part>
    <Part x={0} y={-52} z={0} ey={-52} label="Power supply" side="l">
      <Box w={W - 14} h={22} d={D - 24} cls="p3-psu" front={<span className="p3-bar" />} right={<span className="p3-bar" />} top={<span />} />
    </Part>
    <Part x={0} y={-6} z={-8} ex={60} label="Processor + cooler">
      <Box w={34} h={34} d={34} cls="p3-cpu" front={<Fan size={26} />} right={<span />} top={<Fan size={26} />} />
    </Part>
    {Array.from({ length: p.ram }, (_, i) => (
      <Part key={i} x={30 + (i % 4) * 5} y={-26 + (i >> 2) * 0} z={-34 + i * 6} ez={-8} ey={-10 - i * 0} delay={i * 30} label={i === 0 ? 'Memory' : undefined}>
        <Box w={4} h={34} d={20} cls="p3-ram" front={<span />} right={<span className="p3-chips" />} top={<span />} />
      </Part>
    ))}
    {Array.from({ length: gpus }, (_, i) => (
      <Part key={i} x={0} y={30 + i * 22} z={4} ex={96} ey={i * 6} delay={i * 60} label={i === 0 ? (p.gpus > 1 ? 'Graphics cards' : 'Graphics card') : undefined} side="l">
        <Box w={W - 30} h={14} d={60} cls="p3-gpu" front={<span />} right={<span className="p3-bar" />} top={<><Fan size={22} /><Fan size={22} /></>} />
      </Part>
    ))}
    {Array.from({ length: p.drives }, (_, i) => (
      <Part key={i} x={-26} y={58} z={34 - i * 10} ex={-70} ey={14} delay={i * 40} label={i === 0 ? 'NVMe storage' : undefined} side="l">
        <Box w={22} h={4} d={8} cls="p3-nvme" front={<span />} right={<span />} top={<span />} />
      </Part>
    ))}
  </>);
}

/* ---------- Rack server ---------- */
function Rack({ p, tier }) {
  const u = p.u || 4; const W = 190, H = 18 + u * 9, D = 150;
  const bays = Math.min(p.drives, 10);
  return (<>
    <Part>
      <Box w={W} h={H} d={D} cls="p3-chassis"
        front={<div className="p3-bays">{Array.from({ length: Math.max(bays, 4) }, (_, i) => <i key={i} />)}<span className="p3-led" /></div>}
        right={<div className="p3-vent" />} top={<div className="p3-vent" />} />
    </Part>
    <Part y={-H / 2 - 1} ey={-92} label="Chassis lid" side="r">
      <Box w={W - 4} h={3} d={D - 4} cls="p3-lid" front={<span />} right={<span />} top={<span className="p3-brand" />} />
    </Part>
    {Array.from({ length: p.fans }, (_, i) => (
      <Part key={i} x={-W / 2 + 26 + i * 24} y={-2} z={-38} ez={-58} delay={i * 40} label={i === 0 ? 'Cooling fans' : undefined}>
        <Box w={20} h={Math.max(14, H - 22)} d={18} cls="p3-fanbox" front={<Fan size={16} />} right={<span />} top={<span />} />
      </Part>
    ))}
    {[-1, 1].map((s, i) => (
      <Part key={i} x={s * 36} y={-4} z={10} ez={34} ey={-34} delay={i * 50} label={i === 1 ? 'Two processors' : undefined} side="r">
        <Box w={30} h={10} d={30} cls="p3-cpu" front={<span />} right={<span />} top={<Fan size={22} />} />
      </Part>
    ))}
    {Array.from({ length: 8 }, (_, i) => (
      <Part key={i} x={-52 + (i % 4) * 10} y={-6} z={-4 + (i >> 2) * 40 - 20 + 30} ey={-18} ez={(i >> 2) * 12} delay={i * 20} label={i === 0 ? 'Memory' : undefined} side="r">
        <Box w={4} h={26} d={16} cls="p3-ram" front={<span />} right={<span className="p3-chips" />} top={<span />} />
      </Part>
    ))}
    {Array.from({ length: p.gpus }, (_, i) => (
      <Part key={i} x={50} y={-2 + i * 0} z={-20 + i * 36} ex={30} ey={-30} delay={i * 60} label={i === 0 ? (p.gpus > 1 ? 'Accelerator cards' : 'Accelerator') : undefined} side="r">
        <Box w={44} h={Math.max(10, H - 26)} d={30} cls="p3-gpu" front={<span />} right={<span className="p3-bar" />} top={<Fan size={20} />} />
      </Part>
    ))}
  </>);
}

/* ---------- Cluster ---------- */
function Cluster({ p, tier }) {
  const n = tier === 300 ? p.nodes + 1 : p.nodes; const gap = 46;
  return (<>
    <Part y={-96 - 0} ey={-34} label="Fabric switch" side="r">
      <Box w={150} h={12} d={70} cls="p3-switch" front={<div className="p3-ports">{Array.from({ length: 14 }, (_, i) => <i key={i} />)}</div>} right={<span />} top={<span className="p3-brand" />} />
    </Part>
    {Array.from({ length: n }, (_, i) => {
      const x = (i - (n - 1) / 2) * gap;
      return (
        <Part key={i} x={x} y={14} ex={(i - (n - 1) / 2) * 22} ez={0} delay={i * 40} label={i === 0 ? (p.kind === 'storage' ? 'Storage node' : p.kind === 'gpu' ? 'GPU node' : p.kind === 'cloud' ? 'Cloud node' : 'Compute node') : undefined} side="l">
          <Box w={36} h={150} d={64} cls="p3-node"
            front={<div className="p3-node-front">{Array.from({ length: p.kind === 'storage' ? 8 : 5 }, (_, k) => <i key={k} />)}<span className="p3-led" /></div>}
            right={<div className="p3-vent" />} top={<div className="p3-vent" />} />
        </Part>
      );
    })}
    {/* cables from switch to each node */}
    {Array.from({ length: n }, (_, i) => {
      const x = (i - (n - 1) / 2) * gap;
      return <Part key={'c' + i} x={x} y={-70} z={0} ex={(i - (n - 1) / 2) * 22} ey={-14}><div className="p3-cable" /></Part>;
    })}
  </>);
}

export default function Product3D({ cat = 'workstations', family = '', tier = 200, id, name = '', size = 'md', interactive = false, photo = true, className = '' }) {
  const p = PROFILES[family.toLowerCase()] || DEFAULTS[cat] || DEFAULTS.workstations;
  const ref = useRef(null);
  const drag = useRef(null);
  const [rot, setRot] = useState({ x: -16, y: -32 });
  const [open, setOpen] = useState(false);
  const [imgOk, setImgOk] = useState(!!(photo && id));
  const base = { x: -16, y: -32 };

  const move = useCallback((e) => {
    if (drag.current) { const dx = e.clientX - drag.current.x, dy = e.clientY - drag.current.y; setRot({ x: Math.max(-70, Math.min(40, drag.current.rx - dy * 0.5)), y: drag.current.ry + dx * 0.6 }); return; }
    const r = ref.current.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
    setRot({ x: base.x - ny * 26, y: base.y + nx * 70 });
  }, []);
  const enter = () => setOpen(true);
  const leave = () => { setOpen(false); drag.current = null; setRot(base); };
  const down = (e) => { if (!interactive) return; drag.current = { x: e.clientX, y: e.clientY, rx: rot.x, ry: rot.y }; e.currentTarget.setPointerCapture?.(e.pointerId); };
  const up = () => { drag.current = null; };
  const kindLabel = cat === 'clusters' ? 'cluster' : cat === 'servers' ? 'rack server' : 'workstation';
  const label = `${name || family} ${kindLabel}. ${interactive ? 'Drag to rotate; hover to see the parts.' : 'Hover to see inside.'}`;

  const scene = cat === 'clusters' ? <Cluster p={p} tier={tier} /> : cat === 'servers' ? <Rack p={p} tier={tier} /> : <Tower p={p} tier={tier} />;
  return (
    <div ref={ref} className={`p3 p3--${size} p3--${cat} ${open ? 'is-open' : ''} ${interactive ? 'is-drag' : ''} ${className}`} style={{ '--acc': p.accent, '--rx': `${rot.x}deg`, '--ry': `${rot.y}deg` }}
      onPointerEnter={enter} onPointerLeave={leave} onPointerMove={move} onPointerDown={down} onPointerUp={up} onFocus={enter} onBlur={leave} tabIndex={0} role="img" aria-label={label}>
      <div className="p3-floor" />
      {imgOk && <img className="p3-photo" src={`/images/${id}.jpg`} alt="" onError={() => setImgOk(false)} onLoad={(e) => e.currentTarget.classList.add('ok')} />}
      <div className="p3-stage"><div className="p3-model">{scene}</div></div>
      <span className="p3-hint" aria-hidden="true">{interactive ? 'Drag to rotate · hover to explode' : 'Hover to look inside'}</span>
    </div>
  );
}
