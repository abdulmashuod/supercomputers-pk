export const CHECKS = [
  { key: 'circuit', title: 'Electrical circuit capacity', type: 'select', options: ['Dedicated 30 A circuit', 'Dedicated 20 A circuit', 'Shared 15 A circuit', 'Not sure'], def: 'Dedicated 20 A circuit' },
  { key: 'ups', title: 'UPS availability', type: 'select', options: ['Online UPS (2 kVA or more)', 'Line-interactive UPS', 'No UPS installed'], def: 'No UPS installed' },
  { key: 'generator', title: 'Generator backup', type: 'select', options: ['Dedicated generator, automatic switchover', 'Shared building generator', 'None'], def: 'Shared building generator' },
  { key: 'cooling', title: 'Cooling and ventilation', type: 'select', options: ['Dedicated air conditioning', 'Shared air conditioning', 'Fans / natural ventilation only'], def: 'Dedicated air conditioning' },
  { key: 'temp', title: 'Ambient temperature (summer peak, °C)', type: 'number', def: 32 },
  { key: 'rack', title: 'Free rack space (U)', type: 'number', def: 12 },
  { key: 'install', title: 'Physical installation', type: 'select', options: ['Floor load and cable routing confirmed', 'Partly confirmed', 'Not yet confirmed'], def: 'Not yet confirmed' },
];
export const DEFAULTS = Object.fromEntries(CHECKS.map((c) => [c.key, c.def]));
export function evaluate(a) {
  const t = Number(a.temp), rk = Number(a.rack);
  const r = {
    circuit: a.circuit.includes('30') || a.circuit.includes('20') ? ['ok', a.circuit] : a.circuit.includes('15') ? ['warn', 'A shared 15 A circuit may trip under load — a dedicated 20 A circuit is recommended'] : ['err', 'Circuit capacity unknown — an electrician should confirm before delivery'],
    ups: a.ups.startsWith('Online') ? ['ok', a.ups] : a.ups.startsWith('Line') ? ['warn', 'Line-interactive UPS is acceptable for a workstation; an online UPS is recommended for servers'] : ['err', 'No UPS installed — a 2 kVA online UPS is recommended'],
    generator: a.generator.startsWith('Dedicated') ? ['ok', a.generator] : a.generator.startsWith('Shared') ? ['warn', 'Shared building generator — confirm the switchover time is within UPS runtime'] : ['warn', 'No generator — outages will rely on UPS runtime only'],
    cooling: a.cooling.startsWith('Dedicated') ? ['ok', a.cooling] : a.cooling.startsWith('Shared') ? ['warn', 'Shared air conditioning may not cope with the extra heat load'] : ['err', 'Fans or natural ventilation are not enough for a sustained compute load'],
    temp: t <= 28 ? ['ok', `${t} °C — within the 28 °C target`] : t <= 32 ? ['warn', `Summer peak ${t} °C — above the 28 °C target`] : ['err', `Summer peak ${t} °C — too hot without supplementary cooling`],
    rack: rk >= 4 ? ['ok', `${rk}U free`] : rk > 0 ? ['warn', `${rk}U free — most servers need 2U to 4U`] : ['err', 'No free rack space'],
    install: a.install.startsWith('Floor') ? ['ok', a.install] : a.install.startsWith('Partly') ? ['warn', 'Floor load or cable routing is only partly confirmed'] : ['err', 'Floor load and cable routing not yet confirmed'],
  };
  const list = CHECKS.map((c) => ({ ...c, status: r[c.key][0], detail: r[c.key][1] }));
  const ok = list.filter((l) => l.status === 'ok').length, warn = list.filter((l) => l.status === 'warn').length, err = list.filter((l) => l.status === 'err').length;
  const score = Math.round(((ok + warn * 0.5) / list.length) * 100);
  const improvements = list.filter((l) => l.status !== 'ok').map((l) => l.detail);
  return { list, ok, warn, err, score, improvements, ready: err === 0 && warn <= 1 };
}
