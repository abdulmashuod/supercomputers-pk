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
export const ALL_MACHINES = Object.entries(FAMILIES).flatMap(([cat, fams]) => fams.flatMap((f) => f.machines.map((x) => ({ ...x, cat, workload: f.workload }))));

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
