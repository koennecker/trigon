// Differential test: the search_compute WASM entry point must return
// bit-identical longitudes/speeds to chart_compute's ecliptic pass for the
// same instant. Run: node --test test/wasm-search.test.js (from site/)
// Test data: test/data/{sepl_18,seplm06}.se3 (see test/data/README).
import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import SweModule from '../swe.js';

const NOUT = 84; // chart_compute output layout (see swe_wrap.c)

// Exact port of swe_julday (src_repo/swedate.c) so the test feeds
// search_compute the identical tjd_ut that chart_compute derives internally.
function sweJulday(year, month, day, hour, greg) {
  let u = year;
  if (month < 3) u -= 1;
  const u0 = u + 4712.0;
  let u1 = month + 1.0;
  if (u1 < 4) u1 += 12.0;
  let jd = Math.floor(u0 * 365.25) + Math.floor(30.6 * u1 + 0.000001) + day + hour / 24.0 - 63.5;
  if (greg) {
    let u2 = Math.floor(Math.abs(u) / 100) - Math.floor(Math.abs(u) / 400);
    if (u < 0.0) u2 = -u2;
    jd = jd - u2 + 2;
    if (u < 0.0 && u / 100 === Math.floor(u / 100) && u / 400 !== Math.floor(u / 400)) jd -= 1;
  }
  return jd;
}
const isGreg = (y, m, d) => y > 1582 || (y === 1582 && (m > 10 || (m === 10 && d >= 15)));

let mod;
before(async () => {
  mod = await SweModule();
  try { mod.FS.mkdir('/ephe'); } catch (e) { /* exists */ }
  for (const n of ['sepl_18.se3', 'seplm06.se3'])
    mod.FS.writeFile('/ephe/' + n,
      new Uint8Array(fs.readFileSync(new URL('./data/' + n, import.meta.url))));
  mod.ccall('swe_set_ephe_path', null, ['string'], ['/ephe']);
});

function chartCompute(y, mo, d, h) {
  const outPtr = mod._malloc(NOUT * 8), errPtr = mod._malloc(256);
  try {
    const rc = mod._chart_compute(y, mo, d, h, 0, 0, outPtr, errPtr);
    const err = mod.UTF8ToString(errPtr);
    const out = Array.from(mod.HEAPF64.subarray(outPtr / 8, outPtr / 8 + NOUT));
    return { rc, err, out };
  } finally { mod._free(outPtr); mod._free(errPtr); }
}

function searchCompute(tjd, mask, sentinel) {
  const outPtr = mod._malloc(22 * 8), errPtr = mod._malloc(256);
  try {
    if (sentinel !== undefined) mod.HEAPF64.fill(sentinel, outPtr / 8, outPtr / 8 + 22);
    const rc = mod._search_compute(tjd, mask, outPtr, errPtr);
    const err = mod.UTF8ToString(errPtr);
    const out = Array.from(mod.HEAPF64.subarray(outPtr / 8, outPtr / 8 + 22));
    return { rc, err, out };
  } finally { mod._free(outPtr); mod._free(errPtr); }
}

// Instants spanning leap days and the staged files' ranges
// (sepl_18.se3: 1800-2400, seplm06.se3: 600 BCE-1 BCE).
// Note: 1800-01-01 00:00:00 UT is exactly the start of sepl_18.se3
// coverage; magnitude evaluation reaches just before file start there,
// so chart_compute returns -1 unless the neighbouring file is staged
// (the app stages neighbours near boundaries; see epheFilesForChart).
// The differential instants stay clear of that singular instant; the
// boundary behavior is covered by a dedicated test below.
const INSTANTS = [
  [2025, 1, 1, 0], [2025, 6, 15, 12.5], [2000, 2, 29, 23.999],
  [1800, 1, 2, 12], [2399, 12, 30, 12], [-43, 3, 15, 19.4716],
  [-599, 6, 15, 12],
];

function checkAll() {
  for (const [y, mo, d, h] of INSTANTS) {
    const tjd = sweJulday(y, mo, d, h, isGreg(y, mo, d));
    const c = chartCompute(y, mo, d, h);
    assert.equal(c.rc, 0, `chart_compute failed @ ${y}-${mo}-${d}: ${c.err}`);
    const s = searchCompute(tjd, 0x7ff);
    assert.equal(s.rc, 0, `search_compute failed @ ${y}-${mo}-${d}: ${s.err}`);
    for (let i = 0; i < 11; i++) {
      assert.equal(s.out[2 * i], c.out[6 * i], `lon body ${i} @ ${y}-${mo}-${d}`);
      assert.equal(s.out[2 * i + 1], c.out[6 * i + 3], `spd body ${i} @ ${y}-${mo}-${d}`);
    }
  }
}

describe('search_compute', () => {
  it('matches chart_compute bit-for-bit', () => { checkAll(); });

  it('respects the body mask and leaves other slots untouched', () => {
    const [y, mo, d, h] = [2025, 3, 2, 0.6];
    const tjd = sweJulday(y, mo, d, h, true);
    const s = searchCompute(tjd, (1 << 5) | (1 << 6), -999); // Jupiter+Saturn only
    assert.equal(s.rc, 0, s.err);
    const c = chartCompute(y, mo, d, h);
    assert.equal(c.rc, 0, c.err);
    for (let i = 0; i < 11; i++) {
      if (i === 5 || i === 6) {
        assert.equal(s.out[2 * i], c.out[6 * i]);
        assert.equal(s.out[2 * i + 1], c.out[6 * i + 3]);
      } else {
        assert.equal(s.out[2 * i], -999, `slot ${i} lon untouched`);
        assert.equal(s.out[2 * i + 1], -999, `slot ${i} spd untouched`);
      }
    }
  });

  it('partial masks compose to the full mask', () => {
    const tjd = sweJulday(2026, 9, 27, 20.5, true);
    const full = searchCompute(tjd, 0x7ff);
    const lo = searchCompute(tjd, 0x01f);  // Sun..Mars
    const hi = searchCompute(tjd, 0x7e0);  // Jupiter..Node
    assert.equal(full.rc, 0, full.err);
    assert.equal(lo.rc, 0, lo.err);
    assert.equal(hi.rc, 0, hi.err);
    for (let i = 0; i < 11; i++) {
      const part = i < 5 ? lo : hi;
      assert.equal(part.out[2 * i], full.out[2 * i]);
      assert.equal(part.out[2 * i + 1], full.out[2 * i + 1]);
    }
  });

  it('file-start boundary needs the neighbour file staged', () => {
    // 1800-01-01 00:00 UT is exactly the start of sepl_18.se3.
    // Light-time evaluation reaches into sepl_12.se3, so without that
    // file staged both entry points fail with a missing-file error —
    // never a silent approximate value. The app stages neighbours near
    // boundaries (epheFilesForChart, tested in ephe.test.js).
    const tjd = sweJulday(1800, 1, 1, 0, isGreg(1800, 1, 1));
    const s = searchCompute(tjd, 0x7ff);
    assert.equal(s.rc, -1);
    assert.match(s.err, /sepl_12\.se3/);
    const c = chartCompute(1800, 1, 1, 0);
    assert.equal(c.rc, -1);
    assert.match(c.err, /sepl_12\.se3/);
    // One day later the staged file alone suffices.
    const s2 = searchCompute(tjd + 1, 0x7ff);
    assert.equal(s2.rc, 0, s2.err);
  });

  it('missing ephemeris file is an error, not a fallback', () => {
    // Year 1000 needs sepl_06.se3, which is not staged.
    const c = chartCompute(1000, 3, 20, 12);
    assert.equal(c.rc, -1);
    assert.match(c.err, /sepl_06\.se3/);
  });
});
