// Planning estimates only — every result must be verified by an engineer.
const pickTier = (tiers, v) => tiers.find((t) => t >= v) ?? tiers[tiers.length - 1];
const below = (tiers, t) => tiers[Math.max(0, tiers.indexOf(t) - 1)];
const CORES = [8, 12, 16, 24, 32, 48, 64, 96, 128];
const RAM = [32, 64, 128, 192, 256, 384, 512, 768, 1024];
const GPU = [8, 12, 16, 24, 32, 48, 64, 96, 128, 192, 256, 384];
const STORE = [1, 2, 4, 8, 16, 32];
const clamp = (n) => Math.max(5, Math.min(98, Math.round(n)));
const fmtCores = (t) => (below(CORES, t) === t ? `${t}` : `${below(CORES, t)} – ${t}`);

export const ETABS_ANALYSIS = { 'Linear static': 1, 'Response spectrum': 1.4, 'Nonlinear time-history': 2.4 };
export function sizeEtabs({ storeys, elements, analysis, loadCases }) {
  const mult = ETABS_ANALYSIS[analysis] ?? 1;
  const k = elements / 1000;
  const coresT = pickTier(CORES, (k * mult) / 14);
  const ram = pickTier(RAM, Math.max(32, k * 0.4 * mult));
  const gpu = pickTier(GPU, storeys > 50 ? 12 : 8);
  const storage = pickTier(STORE, (elements * loadCases) / 2e7 + 0.5);
  return {
    results: [['CPU cores', fmtCores(coresT), 'Parallel solver threads'], ['RAM', `${ram} GB`, 'Large frame models'], ['GPU memory', `${gpu} GB`, 'Viewport only'], ['Storage', `${storage} TB NVMe`, 'Results & backups']],
    profile: [['CPU', clamp((coresT / 28) * 85)], ['Memory', clamp((ram / 160) * 70)], ['GPU', 20], ['Storage', clamp(storage * 18)]],
  };
}
export const CFD_PHYSICS = ['Steady RANS, k-ω SST', 'Transient RANS', 'LES / DES', 'Multiphase'];
export function sizeCfd({ cells, physics, runs }) {
  const pm = { 'Steady RANS, k-ω SST': 1, 'Transient RANS': 1.4, 'LES / DES': 2, Multiphase: 1.8 }[physics] ?? 1;
  const cores = pickTier(CORES, (cells / 0.62) * Math.min(pm, 1.5));
  const ram = pickTier(RAM, cells * 6 * (pm > 1.6 ? 1.3 : 1));
  const gpu = pickTier(GPU, pm >= 2 ? 48 : 24);
  const storage = pickTier(STORE, cells * runs * 0.012 * pm);
  return {
    results: [['CPU cores', `${cores}`, 'Strong core scaling'], ['RAM', `${ram} GB`, 'About 6 GB per million cells'], ['GPU memory', `${gpu} GB`, 'Optional GPU solver'], ['Storage', `${storage} TB NVMe`, 'Case and result files']],
    profile: [['CPU', clamp((cores / 64) * 95)], ['Memory', clamp((ram / 320) * 80)], ['GPU', pm >= 2 ? 65 : 45], ['Storage', clamp(storage * 14)]],
  };
}
export const AI_METHODS = ['Inference / serving', 'LoRA fine-tuning', 'Full fine-tuning'];
export function sizeAi({ params, method, dataset }) {
  const vram = method === 'Full fine-tuning' ? params * 16 : method === 'LoRA fine-tuning' ? params * 2 * 1.2 : params * 2 * 1.1;
  const gpu = pickTier(GPU, vram);
  const cards = Math.max(1, Math.ceil(gpu / 24));
  const cores = pickTier(CORES, 8 + cards * 4);
  const ram = pickTier(RAM, Math.max(64, dataset * 0.5));
  const storage = pickTier(STORE, (dataset * 4 + params * 20) / 1000);
  return {
    results: [['CPU cores', `${cores}`, 'Data loading pipeline'], ['RAM', `${ram} GB`, 'Dataset staging'], ['GPU memory', `${gpu} GB`, cards > 1 ? `${cards} × 24 GB cards` : 'Single card'], ['Storage', `${storage} TB NVMe`, 'Datasets and checkpoints']],
    profile: [['CPU', clamp(cores * 2.5)], ['Memory', clamp((ram / 200) * 60)], ['GPU', clamp(40 + cards * 18)], ['Storage', clamp(storage * 16)]],
  };
}
export const level = (p) => (p >= 80 ? 'Very high' : p >= 55 ? 'High' : p >= 35 ? 'Moderate' : 'Low');

// Requirement builder → estimate from coarse answers
export const SIZE_OPTIONS = ['Small — under 10 storeys / 10k elements', 'Medium — 10 to 40 storeys', 'Large — 40+ storeys / 100k+ elements'];
export function estimateFromRequirement(req) {
  const idx = Math.max(0, SIZE_OPTIONS.indexOf(req.size));
  const needs = ['Light — daily work', 'Moderate', 'Heavy — overnight analyses'].indexOf(req.needs);
  const load = idx + Math.max(0, needs) + Math.min(2, Math.floor((req.users - 1) / 3));
  const cores = [12, 16, 24, 32, 48][Math.min(4, load)];
  const ram = [32, 64, 128, 128, 256][Math.min(4, load)];
  const gpu = ['AI / machine learning', 'Rendering'].includes(req.workload) ? [16, 24, 48, 48, 96][Math.min(4, load)] : [8, 8, 12, 12, 16][Math.min(4, load)];
  const storage = [1, 2, 2, 4, 4][Math.min(4, load)];
  return [['CPU cores', `${cores} – ${cores + 8}`, 'Parallel solver capacity'], ['RAM', `${ram} GB`, 'Large models in memory'], ['GPU memory', `${gpu} GB`, 'Viewport and graphics'], ['Storage', `${storage} TB NVMe`, 'Models, results, backups']];
}

// Pull plain numbers out of calculator results so the configurator can start from them
export function estimateNumbers(results) {
  const n = (label) => { const v = results.find((r) => r[0].toLowerCase().startsWith(label))?.[1] || ''; const nums = v.match(/[\d.]+/g); return nums ? Number(nums[nums.length - 1]) : 0; };
  return { cores: n('cpu'), ram: n('ram'), gpu: n('gpu') };
}
