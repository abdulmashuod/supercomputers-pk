// Catalogue. Server and cluster figures were read from the live site's comparison tables where legible;
// workstation figures and a few others are SAMPLE values — replace from each machine's parts list.
export const ROWS = {
  workstations: ['Processor', 'Memory', 'Graphics', 'Storage', 'Peak draw'],
  servers: ['Processor', 'Memory', 'Accelerators', 'Storage', 'Peak draw', 'Deployment'],
  clusters: ['Compute nodes', 'Cores', 'Accelerators', 'Interconnect', 'Storage', 'Cabinets'],
};
export const CATS = [
  { key: 'workstations', name: 'Workstations', tag: 'A tower beside a desk, on one socket, for one person', art: 'tower-art' },
  { key: 'servers', name: 'Servers', tag: 'Two sockets in a rack, redundant power, running unattended', art: 'rack-art' },
  { key: 'clusters', name: 'Clusters', tag: 'Several nodes on a low-latency fabric', art: 'grid-art' },
];
const m = (name, specs) => ({ name, id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), specs });
export const FAMILIES = {
  workstations: [
    { name: 'Fusion Studio', workload: 'Engineering Design', blurb: 'Drafting, detailing and typical buildings. A quiet tower for CAD and BIM.',
      machines: [m('Fusion Studio 200', ['12 cores', '32 GB', 'RTX 5080 · 16 GB', '1 TB NVMe', '750 W']), m('Fusion Studio 300', ['24 cores', '64 GB', 'RTX 5090 · 32 GB', '2 TB NVMe', '1,000 W'])] },
    { name: 'Fusion Sim', workload: 'Engineering & scientific simulation', blurb: 'Larger models, and a group sharing one machine.',
      machines: [m('Fusion Sim 200', ['24 cores', '128 GB', 'RTX 5080 · 16 GB', '2 TB NVMe', '900 W']), m('Fusion Sim 300', ['32 cores', '256 GB', 'RTX 5090 · 32 GB', '4 TB NVMe', '1,150 W'])] },
    { name: 'Fusion AI', workload: 'AI & Machine Learning', blurb: 'Fine-tuning and serving models on a single card or two.',
      machines: [m('Fusion AI 200', ['16 cores', '64 GB', 'RTX 5080 · 16 GB', '2 TB NVMe', '850 W']), m('Fusion AI 300', ['32 cores', '128 GB', '2 × RTX 5090 · 64 GB', '4 TB NVMe', '1,500 W'])] },
    { name: 'Fusion Fury', workload: 'Computational Fluid Dynamics', blurb: 'Overnight solves with memory bandwidth to match your solver licence.',
      machines: [m('Fusion Fury 200', ['32 cores', '256 GB', 'RTX 5000 Ada · 32 GB', '4 TB NVMe', '1,100 W']), m('Fusion Fury 300', ['64 cores', '512 GB', '2 × RTX 6000 Ada · 96 GB', '8 TB NVMe', '1,600 W'])] },
  ],
  servers: [
    { name: 'Fusion Rack AI', workload: 'AI & Machine Learning', blurb: 'Video memory decides which models fit. Two or four accelerators in one 4U chassis.',
      machines: [m('Fusion Rack AI 200', ['AMD 64-core', '384 GB', '2 × L40S · 96 GB', '17.28 TB', '2,007 W', '4U rack']), m('Fusion Rack AI 300', ['AMD 96-core', '768 GB', '4 × L40S · 192 GB', '65.28 TB', '3,262 W', '4U rack'])] },
    { name: 'Fusion Rack Fury', workload: 'Computational Fluid Dynamics', blurb: 'Sized by memory speed and your solver licence. Memory channels filled for bandwidth.',
      machines: [m('Fusion Rack Fury 200', ['AMD 64-core', '384 GB', '2 × 48 GB cards', '9.6 TB', '1,650 W', '4U rack']), m('Fusion Rack Fury 300', ['AMD 128-core', '1,152 GB', '2 × 48 GB cards', '9.6 TB', '2,036 W', '4U rack'])] },
    { name: 'Fusion Rack Data', workload: 'Database & Storage', blurb: 'Capacity and fast access for your data, with room to plan backups and redundancy.',
      machines: [m('Fusion Rack Data 200', ['AMD 64-core', '384 GB', 'None', '40.32 TB', '1,170 W', '2U rack']), m('Fusion Rack Data 300', ['AMD 96-core', '1,152 GB', 'None', '351.36 TB', '1,360 W', '4U rack'])] },
    { name: 'Fusion Rack Web', workload: 'Web & Application', blurb: 'Processor capacity for your applications, concurrent users and virtual machines.',
      machines: [m('Fusion Rack Web 200', ['AMD 48-core', '384 GB', 'None', '2.88 TB', '858 W', '1U rack']), m('Fusion Rack Web 300', ['AMD 96-core', '576 GB', 'None', '9.6 TB', '1,222 W', '2U rack'])] },
  ],
  clusters: [
    { name: 'Fusion Grid Sim', workload: 'Engineering simulation', blurb: 'MPI jobs split across machines. The network decides how far a case scales.',
      machines: [m('Fusion Grid Sim 200', ['4', '256', '4 × 32 GB', 'HDR 200 Gb/s', '150 TB Lustre', '1']), m('Fusion Grid Sim 300', ['16', '1,536', '32 × 48 GB', 'NDR 400 Gb/s', '500 TB Lustre', '2'])] },
    { name: 'Fusion Grid AI', workload: 'AI and ML training', blurb: 'Several accelerator nodes on a fast fabric for distributed training.',
      machines: [m('Fusion Grid AI 200', ['4', '256', '4 × 48 GB', '2 × HDR 200 Gb/s', '100 TB NVMe', '1']), m('Fusion Grid AI 300', ['8', '512', '16 × 48 GB', '2 × NDR 400 Gb/s', '400 TB NVMe', '1'])] },
    { name: 'Fusion Grid Cloud', workload: 'Private cloud', blurb: 'Your own cloud on your own hardware, with pooled storage.',
      machines: [m('Fusion Grid Cloud 200', ['9', '384', '2 × 48 GB', '2 × 25 GbE', '120 TB Ceph', '1']), m('Fusion Grid Cloud 300', ['25', '1,536', '8 × 48 GB', '2 × 100 GbE', '600 TB Ceph', '2'])] },
    { name: 'Fusion Grid Vault', workload: 'Distributed storage', blurb: 'Capacity that grows by adding nodes, with redundancy built in.',
      machines: [m('Fusion Grid Vault 200', ['6', '192', 'None', '2 × 100 GbE', '1.0 PB Ceph', '1']), m('Fusion Grid Vault 300', ['12', '384', 'None', '2 × 100 GbE', '2.4 PB Ceph', '2'])] },
  ],
};
export const ALL_MACHINES = Object.entries(FAMILIES).flatMap(([cat, fams]) => fams.flatMap((f) => f.machines.map((x, i) => ({ ...x, cat, workload: f.workload, family: f.name, tier: i === 0 ? 200 : 300 }))));

export const SOLUTIONS = [
  { name: 'Engineering Design', desc: 'CAD, BIM and structural analysis.', tags: ['Revit', 'ETABS', 'AutoCAD'] },
  { name: 'AI & Machine Learning', desc: 'Training, fine-tuning and local LLMs.', tags: ['PyTorch', 'LLMs'] },
  { name: 'Scientific Computation', desc: 'Simulation and shared research compute.', tags: ['MATLAB', 'GROMACS'] },
  { name: 'Computational Fluid Dynamics', desc: 'Overnight solves with clear queues.', tags: ['Ansys', 'OpenFOAM'] },
  { name: 'Database & Storage', desc: 'Dense, fast, reliable.', tags: [] },
  { name: 'Web & Application', desc: 'Servers that stay up.', tags: [] },
];
export const SOLUTION_BLURBS = {
  'Engineering Design': 'CAD, BIM and structural analysis', 'AI & Machine Learning': 'Training, fine-tuning, local LLMs',
  'Scientific Computation': 'Simulation and shared compute', 'Computational Fluid Dynamics': 'Overnight solves, clear queues',
  'Database & Storage': 'Dense, fast, reliable', 'Web & Application': 'Servers that stay up',
};
export const PROCESS_MENU = [
  { label: 'How we work', to: '/how-we-work', desc: 'Our five-step process' },
  { label: 'Requirement Builder', to: '/requirement-builder', desc: 'Describe your work in a few steps' },
  { label: 'Sizing Calculators', to: '/sizing-calculators', desc: 'ETABS, CFD and AI estimates' },
  { label: 'Existing Machine Check', to: '/machine-check', desc: 'Find bottlenecks in your system' },
  { label: 'Site Readiness Planner', to: '/site-readiness', desc: 'Power, cooling and space checks' },
  { label: 'Build & Burn-in Tracker', to: '/build-tracker', desc: 'Follow assembly and testing' },
];

// ---------- Lookups ----------
export const findMachine = (cat, id) => {
  for (const fam of FAMILIES[cat] || []) { const i = fam.machines.findIndex((x) => x.id === id); if (i >= 0) return { cat, family: fam, machine: fam.machines[i], sibling: fam.machines[1 - i], tier: i === 0 ? 200 : 300 }; }
  return null;
};
export const findMachineAnywhere = (id) => { for (const c of Object.keys(FAMILIES)) { const f = findMachine(c, id); if (f) return f; } return null; };

// Numeric workstation figures (SAMPLE values) used by the comparison tool and the configurator presets.
export const WS_NUM = {
  'fusion-studio-200': { cores: 12, ram: 32, gpuMem: 16, storage: 1, power: 750, cost: 2.8 }, 'fusion-studio-300': { cores: 24, ram: 64, gpuMem: 32, storage: 2, power: 1000, cost: 4.4 },
  'fusion-sim-200': { cores: 24, ram: 128, gpuMem: 16, storage: 2, power: 900, cost: 4.0 }, 'fusion-sim-300': { cores: 32, ram: 256, gpuMem: 32, storage: 4, power: 1150, cost: 6.2 },
  'fusion-ai-200': { cores: 16, ram: 64, gpuMem: 16, storage: 2, power: 850, cost: 3.4 }, 'fusion-ai-300': { cores: 32, ram: 128, gpuMem: 64, storage: 4, power: 1500, cost: 7.5 },
  'fusion-fury-200': { cores: 32, ram: 256, gpuMem: 32, storage: 4, power: 1100, cost: 5.1 }, 'fusion-fury-300': { cores: 64, ram: 512, gpuMem: 96, storage: 8, power: 1600, cost: 9.4 },
};

// Configurator starting point for a workstation (parts ids from lib/compat.js)
export function presetFor(id) {
  const n = WS_NUM[id]; if (!n) return null;
  const big = n.cores >= 24 || n.ram >= 128;
  return { cpu: n.cores >= 32 ? 'tr32' : big ? 'tr24' : 'r9', board: big ? 'wrx90' : 'x670', gpu: n.gpuMem >= 32 ? 'g5090' : n.gpuMem >= 24 ? 'ada' : 'g5080', ram: n.ram >= 128 ? 'r192' : 'r64', storage: n.storage >= 4 ? 's4' : 's2', psu: n.power >= 1000 ? 'p1200' : 'p850', case: n.gpuMem >= 32 ? 'ft360' : big ? 'ft360' : 'mt' };
}
// Configurator starting point from a calculator estimate (cores, ramGB, gpuGB)
export function presetFromEstimate({ cores, ram, gpu }) {
  const big = cores >= 24 || ram >= 128;
  return { cpu: cores >= 32 ? 'tr32' : big ? 'tr24' : 'r9', board: big ? 'wrx90' : 'x670', gpu: gpu >= 32 ? 'g5090' : gpu >= 24 ? 'ada' : 'g5080', ram: ram >= 128 ? 'r192' : 'r64', storage: 's4', psu: 'p1200', case: 'ft360' };
}

// ---------- Solution pages ----------
export const SOLUTION_PAGES = [
  { slug: 'engineering-design', name: 'Engineering Design', match: /engineering/i, intro: 'CAD, BIM and structural analysis. These jobs are mostly single-threaded to moderately parallel, so clock speed, memory capacity and a certified graphics card matter more than raw core count.', how: 'We size by the largest model you open (storeys, elements, drawing sets), the number of people sharing the machine, and the analysis types you run.', software: ['Revit', 'ETABS', 'AutoCAD', 'SAP2000'], tool: { to: '/sizing-calculators', label: 'Open the ETABS calculator' } },
  { slug: 'ai-machine-learning', name: 'AI & Machine Learning', match: /^ai\b|ai and ml|ai &/i, intro: 'Training, fine-tuning and serving models. Video memory decides which models fit, and system memory and storage keep the cards fed.', how: 'We start from the model size and method (inference, LoRA, full fine-tune), then size the GPU memory, data pipeline and storage around it.', software: ['PyTorch', 'TensorFlow', 'Local LLMs'], tool: { to: '/sizing-calculators', label: 'Open the AI calculator' } },
  { slug: 'scientific-computation', name: 'Scientific Computation', match: /scientific/i, intro: 'Simulation and shared research compute. Memory bandwidth and core count set how fast a study finishes, and shared machines need headroom for several users.', how: 'We size by problem size, the codes you run and how many researchers share the system.', software: ['MATLAB', 'GROMACS'], tool: { to: '/requirement-builder', label: 'Start the requirement builder' } },
  { slug: 'computational-fluid-dynamics', name: 'Computational Fluid Dynamics', match: /fluid/i, intro: 'Overnight solves with clear queues. Memory speed is the first limit and core count the second, and solver licences often decide how many cores are worth buying.', how: 'We size by mesh size, physics model and runs per week, and match core count to your solver licence.', software: ['Ansys Fluent', 'OpenFOAM', 'STAR-CCM+'], tool: { to: '/sizing-calculators', label: 'Open the CFD calculator' } },
  { slug: 'database-storage', name: 'Database & Storage', match: /database|storage/i, intro: 'Dense, fast, reliable. Capacity and fast access for your data, with room to plan backups and redundancy.', how: 'We size by data volume, growth, read/write mix and the recovery targets you need to meet.', software: [], tool: { to: '/requirement-builder', label: 'Start the requirement builder' } },
  { slug: 'web-application', name: 'Web & Application', match: /web|private cloud/i, intro: 'Servers that stay up. Processor capacity for your applications, concurrent users and virtual machines, with redundant power.', how: 'We size by concurrent users, virtual machine count and the uptime you need.', software: [], tool: { to: '/requirement-builder', label: 'Start the requirement builder' } },
];
export const solutionBySlug = (s) => SOLUTION_PAGES.find((x) => x.slug === s);
export const solutionSlug = (name) => SOLUTION_PAGES.find((x) => x.name === name)?.slug;
export const machinesForSolution = (sol) => ALL_MACHINES.filter((m) => sol.match.test(m.workload));
