// proto/stage_ephe.mjs — stage .se3 ephemeris files into a WASM
// module's virtual FS for prototype scripts. Files come from
// site/test/data/ (sepl_18.se3, seplm06.se3) or the repo-root ephe/
// cache (any other 600-year file, fetched on demand by hand).
import { readFile } from 'node:fs/promises';

export async function stageEphe(mod, names = ['sepl_18.se3']) {
  try { mod.FS.mkdir('/ephe'); } catch (e) { /* exists */ }
  for (const name of names) {
    let bytes = null;
    for (const dir of ['../site/test/data/', '../ephe/']) {
      try {
        bytes = await readFile(new URL(dir + name, import.meta.url));
        break;
      } catch (e) { /* try next dir */ }
    }
    if (!bytes) throw new Error(`ephemeris file ${name} not in site/test/data/ or ephe/`);
    mod.FS.writeFile('/ephe/' + name, new Uint8Array(bytes));
  }
  mod.ccall('swe_set_ephe_path', null, ['string'], ['/ephe']);
}
