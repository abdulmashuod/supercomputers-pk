// Compatibility rules for the configurator. Sample catalogue — swap for the real parts database later.
export const CATEGORIES = [
  { key: 'cpu', label: 'Processor' }, { key: 'board', label: 'Motherboard' }, { key: 'gpu', label: 'Graphics card' },
  { key: 'ram', label: 'Memory' }, { key: 'storage', label: 'Storage' }, { key: 'psu', label: 'Power supply' }, { key: 'case', label: 'Case & cooling' },
];
export const PARTS = {
  cpu: [
    { id: 'tr24', name: 'AMD Threadripper PRO · 24 cores', socket: 'sTR5', watts: 305, price: 1250000 },
    { id: 'tr32', name: 'AMD Threadripper PRO · 32 cores', socket: 'sTR5', watts: 350, price: 1700000 },
    { id: 'r9', name: 'AMD Ryzen 9 · 16 cores', socket: 'AM5', watts: 170, price: 380000 },
  ],
  board: [
    { id: 'wrx90', name: 'WRX90 · 8 DIMM · PCIe 5.0', socket: 'sTR5', mem: 'DDR5 ECC', price: 420000 },
    { id: 'x670', name: 'X670E · 4 DIMM · PCIe 5.0', socket: 'AM5', mem: 'DDR5', price: 90000 },
  ],
  gpu: [
    { id: 'g5090', name: 'NVIDIA RTX 5090 · 32 GB', watts: 575, lengthMm: 358, price: 1250000 },
    { id: 'g5080', name: 'NVIDIA RTX 5080 · 16 GB', watts: 360, lengthMm: 330, price: 520000 },
    { id: 'ada', name: 'NVIDIA RTX 5000 Ada · 32 GB', watts: 250, lengthMm: 267, price: 900000 },
  ],
  ram: [
    { id: 'r192', name: '192 GB DDR5 ECC (6 × 32 GB)', mem: 'DDR5 ECC', watts: 40, price: 420000 },
    { id: 'r64', name: '64 GB DDR5 (2 × 32 GB)', mem: 'DDR5', watts: 15, price: 60000 },
  ],
  storage: [
    { id: 's4', name: '4 TB NVMe Gen4', watts: 12, price: 140000 }, { id: 's2', name: '2 TB NVMe Gen4', watts: 10, price: 70000 },
  ],
  psu: [
    { id: 'p850', name: '850 W 80+ Gold', rated: 850, price: 55000 },
    { id: 'p1000', name: '1,000 W 80+ Platinum', rated: 1000, price: 85000, note: 'Good for single-GPU builds with a smaller card' },
    { id: 'p1200', name: '1,200 W 80+ Platinum', rated: 1200, price: 110000, note: 'ATX 3.1 with 12V-2×6 connector' },
    { id: 'p1300', name: '1,300 W 80+ Titanium', rated: 1300, price: 160000, note: 'More headroom — higher cost' },
    { id: 'p1600', name: '1,600 W 80+ Titanium', rated: 1600, price: 230000, note: 'Dual-GPU headroom — highest cost' },
  ],
  case: [
    { id: 'ft360', name: 'Full tower · 360 mm liquid', maxGpuMm: 370, price: 95000 },
    { id: 'mt', name: 'Mid tower · air cooled', maxGpuMm: 330, price: 45000 },
  ],
};
export const DEFAULT_CONFIG = { cpu: 'tr24', board: 'wrx90', gpu: 'g5090', ram: 'r192', storage: 's4', psu: 'p850', case: 'ft360' };
export const part = (cat, id) => PARTS[cat].find((p) => p.id === id);

export function peakDraw(cfg) {
  const w = part('cpu', cfg.cpu).watts + part('gpu', cfg.gpu).watts + part('ram', cfg.ram).watts + part('storage', cfg.storage).watts + 110; // board, fans, pump
  return Math.round(w * 1.0);
}
export const total = (cfg) => CATEGORIES.reduce((s, c) => s + part(c.key, cfg[c.key]).price, 0);

// Returns {byCat: {cat: {status:'ok'|'warn'|'err', label, reason?, tech?, alternatives?}}, errors:[], peak}
export function runChecks(cfg) {
  const peak = peakDraw(cfg);
  const byCat = {}; CATEGORIES.forEach((c) => { byCat[c.key] = { status: 'ok', label: 'Compatible' }; });
  const cpu = part('cpu', cfg.cpu), board = part('board', cfg.board), ram = part('ram', cfg.ram), gpu = part('gpu', cfg.gpu), psu = part('psu', cfg.psu), cs = part('case', cfg.case);
  if (cpu.socket !== board.socket) {
    byCat.board = { status: 'err', label: 'Incompatible', reason: `The ${board.name.split(' ·')[0]} board uses socket ${board.socket}, but the selected processor needs ${cpu.socket}.`, tech: `Socket mismatch: CPU ${cpu.socket} ≠ board ${board.socket}.`,
      alternatives: PARTS.board.filter((b) => b.socket === cpu.socket).map((b) => ({ id: b.id, name: b.name, note: `Socket ${b.socket}` })) };
  }
  if (!(board.mem === ram.mem || (board.mem === 'DDR5 ECC' && ram.mem === 'DDR5'))) {
    byCat.ram = { status: 'err', label: 'Incompatible', reason: `This board supports ${board.mem} memory, but the selected kit is ${ram.mem}.`, tech: `Memory type mismatch: ${ram.mem} on a ${board.mem} board.`,
      alternatives: PARTS.ram.filter((r) => r.mem === board.mem).map((r) => ({ id: r.id, name: r.name, note: r.mem })) };
  }
  // Sizing rule: sustained load (about 85% of peak) should stay within 80% of the supply's rating.
  const sustained = Math.round(peak * 0.85);
  const limit = Math.round(psu.rated * 0.8);
  if (sustained > limit) {
    const alts = PARTS.psu.filter((p) => p.rated * 0.8 >= sustained).sort((a, b) => a.rated - b.rated);
    byCat.psu = { status: 'err', label: 'Incompatible', reason: `Estimated peak system draw is ${peak.toLocaleString()} W (about ${sustained.toLocaleString()} W sustained). A ${psu.rated} W supply should not exceed about ${limit.toLocaleString()} W sustained (80% load), so the ${gpu.name.split(' ·')[0].replace('NVIDIA ', '')} and CPU together would overload it.`, tech: `Sustained ${sustained} W > 80% of ${psu.rated} W = ${limit} W.`,
      alternatives: alts.map((p, i) => ({ id: p.id, name: p.name, note: i === 0 ? `Recommended — ${Math.round((p.rated * 0.8 / sustained - 1) * 100)}% headroom. ${p.note}` : p.note, recommended: i === 0 })) };
  }
  if (gpu.lengthMm > cs.maxGpuMm) {
    byCat.case = { status: 'err', label: 'Incompatible', reason: `The ${gpu.lengthMm} mm graphics card is longer than the ${cs.maxGpuMm} mm this case allows.`, tech: `GPU ${gpu.lengthMm} mm > case limit ${cs.maxGpuMm} mm.`, alternatives: PARTS.case.filter((c) => c.maxGpuMm >= gpu.lengthMm).map((c) => ({ id: c.id, name: c.name, note: `Fits cards up to ${c.maxGpuMm} mm` })) };
  } else if (cs.maxGpuMm - gpu.lengthMm < 20) {
    byCat.case = { status: 'warn', label: 'Check clearance', reason: `Only ${cs.maxGpuMm - gpu.lengthMm} mm of clearance for the graphics card.`, tech: 'Verify cable bend radius and radiator position.' };
  }
  return { byCat, peak, errors: CATEGORIES.filter((c) => byCat[c.key].status === 'err'), warns: CATEGORIES.filter((c) => byCat[c.key].status === 'warn') };
}
export const encodeConfig = (name, cfg) => btoa(unescape(encodeURIComponent(JSON.stringify({ n: name, c: cfg }))));
export function decodeConfig(code) {
  try { const o = JSON.parse(decodeURIComponent(escape(atob(code)))); return { name: o.n, config: { ...DEFAULT_CONFIG, ...o.c } }; } catch { return null; }
}
