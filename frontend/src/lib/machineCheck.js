export const CPUS = { 'Intel Core i7-9700K · 8 cores': 4, 'Intel Core i9-12900K · 16 cores': 7, 'AMD Ryzen 7 5800X · 8 cores': 6, 'AMD Ryzen 9 7950X · 16 cores': 9, 'Other': 5 };
export const GPUS = { 'NVIDIA GTX 1660 · 6 GB': [3, 6], 'NVIDIA RTX 3070 · 8 GB': [5, 8], 'NVIDIA RTX 4090 · 24 GB': [9, 24], 'Integrated graphics': [1, 0] };
export const STORAGES = { '2 TB hard disk (HDD)': 1, '512 GB SATA SSD': 3, '1 TB NVMe SSD': 8 };
export const WORKLOADS = { 'Structural analysis': { cpu: 7, ram: 8, gpu: 3, storage: 6 }, 'CFD simulation': { cpu: 9, ram: 9, gpu: 4, storage: 6 }, 'AI / machine learning': { cpu: 5, ram: 7, gpu: 9, storage: 7 }, Rendering: { cpu: 6, ram: 6, gpu: 8, storage: 6 } };
export const SOFTWARE = ['ETABS', 'AutoCAD', 'Revit', 'Ansys', 'PyTorch', 'Blender'];
export const ISSUES = ['Out of memory', 'Slow runs', 'Crashes', 'Slow model opening'];
const ramScore = (gb) => (gb < 16 ? 2 : gb < 32 ? 3 : gb < 64 ? 5 : gb < 128 ? 7 : 9);

export function analyse({ cpu, gpu, ram, storage, workload, issues }) {
  const d = WORKLOADS[workload];
  const [gScore, vram] = GPUS[gpu];
  const sc = { cpu: CPUS[cpu], gpu: gScore, ram: ramScore(ram), storage: STORAGES[storage] };
  const boost = { cpu: 0, gpu: 0, ram: 0, storage: 0 };
  if (issues.includes('Out of memory')) boost.ram += 2;
  if (issues.includes('Crashes')) boost.ram += 1;
  if (issues.includes('Slow runs')) { boost.cpu += 1; boost.ram += 1; }
  if (issues.includes('Slow model opening')) boost.storage += 2;
  const labels = { cpu: ['Processor (CPU)', 'chip'], gpu: ['Graphics (GPU)', 'layers'], ram: ['Memory (RAM)', 'layers'], storage: ['Storage', 'doc'] };
  const notes = {
    ram: `${ram} GB is below what ${workload.toLowerCase()} models typically need, so data spills to disk.`,
    storage: 'Storage speed slows model opening and result writing.',
    gpu: vram ? `${vram} GB of video memory limits large scenes and GPU compute.` : 'Integrated graphics cannot accelerate this workload.',
    cpu: 'Processor limits throughput and future growth.',
  };
  const items = Object.keys(sc).map((k) => {
    const gap = d[k] - sc[k] + boost[k];
    const pct = Math.max(8, Math.min(97, 30 + gap * 14));
    const kind = gap >= 4 ? 'err' : gap >= 2 ? 'warn' : gap >= 1 ? 'warn' : 'ok';
    const label = gap >= 4 ? 'Primary bottleneck' : gap >= 2 ? 'Limiting' : gap >= 1 ? 'Moderate' : 'Adequate';
    return { key: k, name: labels[k][0], icon: labels[k][1], gap, pct, kind, label, note: gap >= 1 ? notes[k] : 'Fine for current work; limits future growth only.' };
  }).sort((a, b) => b.gap - a.gap);
  const overview = [
    ['CPU', cpu.split(' · ')[0].replace('Intel Core ', '').replace('AMD ', ''), items.find((i) => i.key === 'cpu')],
    ['GPU', gpu.split(' · ').join(' ').replace('NVIDIA ', ''), items.find((i) => i.key === 'gpu')],
    ['RAM', `${ram} GB`, items.find((i) => i.key === 'ram')],
    ['Storage', storage.replace(' (HDD)', ''), items.find((i) => i.key === 'storage')],
  ].map(([k, v, it]) => ({ k, v, kind: it.kind, label: it.gap >= 4 ? 'Too low' : it.gap >= 2 ? 'Limited' : it.gap >= 1 ? 'Moderate' : 'Adequate' }));
  const limitations = items.filter((i) => i.gap >= 1).map((i) => i.note);
  const upgrades = [];
  const top = items.filter((i) => i.gap >= 1);
  top.forEach((i) => {
    if (i.key === 'ram') upgrades.push({ t: `RAM to ${Math.max(64, ram * 4)} GB`, d: 'Removes the main bottleneck for current models.', impact: i.gap >= 4 ? 'High impact' : 'Medium impact' });
    if (i.key === 'storage') upgrades.push({ t: 'Add a 1 TB NVMe SSD', d: 'Faster model loading and result writing.', impact: 'Medium impact' });
    if (i.key === 'gpu') upgrades.push({ t: 'Upgrade the graphics card', d: 'More video memory for larger scenes and GPU compute.', impact: i.gap >= 3 ? 'High impact' : 'Medium impact' });
    if (i.key === 'cpu') upgrades.push({ t: 'Newer processor platform', d: 'More cores and memory bandwidth for heavy jobs.', impact: 'Medium impact' });
  });
  if (top.length >= 2) upgrades.push({ t: 'New workstation platform', d: 'Worth it if several parts are limiting at once.', impact: 'Long-term' });
  return { items, overview, limitations, upgrades: upgrades.slice(0, 3) };
}
