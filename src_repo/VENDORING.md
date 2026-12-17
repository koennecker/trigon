# Vendored Swiss Ephemeris sources

This directory holds the Swiss Ephemeris **3.02.00** C sources, copied
verbatim from the upstream release tag `v3.02.00`
(https://github.com/aloistr/swisseph3) minus the parts the build does
not use. `build.sh` at the repository root compiles them, with
`swe_wrap.c`, into `site/swe.js` + `site/swe.wasm`.

## What is included

- The library sources and headers (`swe*.c`, `swe*.h`, `swenut2000a.h`),
  the sample programs (`swetest.c`, `swevents.c`, `swemini.c`,
  `swectx.c`), `mkbuiltin.c`, `bin2c.pl`, the upstream `makefile`,
  `README.md`, and `LICENSE`.
- `ephe/optional/sefstars.txt` and `ephe/optional/seorbel.txt`, the
  fixed-star and fictitious-body tables. The site serves its own copy
  of the star catalogue at `site/data/sefstars.txt`, byte-identical to
  the file here; the sky renderer parses the records itself.

## What is excluded, and why

The module is built with `-DSE3_NOBUILTIN`, so the compiled-in
1200-2400 CE ephemeris and the compiled-in star/fictitious-body
tables are not part of the build. Their generated data sources
(`sepl_12.c`, `sepl_18.c`, `sefstars_dat.c`, `seorbel_dat.c`, about
30 MB of generated C) are therefore not vendored; `swe_wrap.c`
carries empty-table stubs for the symbols the library still
references in this configuration, the same stub shape upstream
`mkbuiltin.c` uses. Ephemeris data files (`.se3`) are fetched at
runtime from the pinned release tag and cached locally; they are
data, not source, and are not vendored either. Upstream
documentation, test suites, asteroid name data, and prebuilt
binaries are likewise outside this tree.

## Updating

Copy the new release tag's sources over this directory with the same
inclusions and exclusions, update the pinned version in `build.sh`,
`site/ephe.js` (the `.se3` fetch URL), `site/meta.js`, the site
footer, and the READMEs, refresh `site/data/sefstars.txt` from
`ephe/optional/sefstars.txt`, refresh the `site/test/data/` fixtures,
rebuild with `build.sh`, and re-run the test suite. The data files
and the compiled library move together: a fetch URL naming a
different version than the vendored sources mixes ephemeris formats.
