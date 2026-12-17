// proto/sample_magnitudes.mjs — sample apparent magnitudes for bodies 0..9
// (Sun..Pluto) over 1800-01-01..2300-12-31 (the sepl_18.se3 reference
// frame) every 10 days via the real swe.wasm (_chart_compute with
// sepl_18.se3 staged from site/test/data, plus the sepl_12.se3 neighbour
// from ephe/ for the 1800-01-01 boundary epoch). Magnitude is output
// slot 6i+5. Writes proto/mag_samples.json.
// Run: node proto/sample_magnitudes.mjs  (from repo root)
// Neighbour file: curl -o ephe/sepl_12.se3 \
//   https://raw.githubusercontent.com/aloistr/swisseph3/v3.02.00/ephe/sepl_12.se3
import { readFile, writeFile } from 'node:fs/promises';
import { createEpheClient, computeChart } from '../site/ephe.js';
import { jdFromCal, calFromJd } from '../site/search.js';

const wasmUrl = new URL('../site/swe.wasm', import.meta.url);
const store = new Map();
for (const [name, url] of [
  ['sepl_18.se3', new URL('../site/test/data/sepl_18.se3', import.meta.url)],
  ['sepl_12.se3', new URL('../ephe/sepl_12.se3', import.meta.url)],
]) store.set(name, (await readFile(url)).buffer);
const client = createEpheClient({
  baseUrl: '',
  store: {
    get: async n => (store.has(n) ? store.get(n) : null),
    put: async (n, buf) => { store.set(n, buf); },
  },
  ui: null,
  loadWasm: () => readFile(wasmUrl),
});
const mod = await client.ensureWasm(() => {});
await client.ensureChartFiles(mod, 1800, jdFromCal(1800, 1, 1, 0), () => {});

const jd0 = jdFromCal(1800, 1, 1, 0);
const jd1 = jdFromCal(2300, 12, 31, 0);
const STEP = 10; // days
const samples = Array.from({ length: 10 }, () => []);
let n = 0;
for (let jd = jd0; jd <= jd1; jd += STEP, n++) {
  const c = calFromJd(jd);
  const out = computeChart(mod, c.y, c.mo, c.d, c.hourUT, 33.4484, -112.074);
  for (let i = 0; i < 10; i++) samples[i].push(out[i * 6 + 5]);
}
await writeFile(new URL('./mag_samples.json', import.meta.url),
  JSON.stringify(samples));
console.log(`sampled ${n} epochs x 10 bodies`);
