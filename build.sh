#!/bin/bash
# Build the Swiss Ephemeris C library to WebAssembly with Emscripten.
# Run after: source ~/emsdk/emsdk_env.sh
#
# The vendored sources in src_repo/ are Swiss Ephemeris 3.02.00.
# -DSE3_NOBUILTIN leaves the compiled-in 1200-2400 CE ephemeris (and the
# compiled-in fixed-star / fictitious-body tables) out of the module:
# .se3 ephemeris files are fetched on demand at runtime instead, which
# keeps swe.wasm small. The generated data sources for the built-in
# tables (sepl_12.c, sepl_18.c, sefstars_dat.c, seorbel_dat.c) are
# therefore not part of the vendored tree; see src_repo/VENDORING.md.
set -e
cd "$(dirname "$0")"
SRC=src_repo
OUT=site
mkdir -p "$OUT"

SRCS="$SRC/swecl.c $SRC/sweph.c $SRC/swephlib.c $SRC/swejpl.c \
      $SRC/swemmoon.c $SRC/swemplan.c $SRC/swedate.c $SRC/swehouse.c \
      $SRC/swehel.c $SRC/swecross.c $SRC/swefixstar.c $SRC/swesid.c \
      $SRC/swefile.c $SRC/sweapp.c swe_wrap.c"

emcc -O3 -DNO_SWE_GLP -DSE3_NOBUILTIN \
  $SRCS \
  -I$SRC \
  -o $OUT/swe.js \
  -s WASM=1 \
  -s MODULARIZE=1 \
  -s EXPORT_ES6=1 \
  -s EXPORT_NAME=SweModule \
  -s ALLOW_MEMORY_GROWTH=1 \
  -s STACK_SIZE=1048576 \
  -s EXPORTED_FUNCTIONS='["_chart_compute","_search_compute","_eclipse_at_syzygy","_swe_set_ephe_path","_malloc","_free"]' \
  -s EXPORTED_RUNTIME_METHODS='["ccall","FS","HEAPF64","HEAPU8","UTF8ToString"]'

ls -la "$OUT/swe.js" "$OUT/swe.wasm"
