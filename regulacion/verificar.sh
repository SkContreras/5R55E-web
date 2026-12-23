#!/usr/bin/env bash
set -euo pipefail
raiz=${1:-datos}
for k in 7a 7r;do node hertz/verificar.mjs "$raiz/$k" --control="$k";done
node hertz/verificar.mjs "$raiz/mixto" --mixto
node hertz/verificar.mjs "$raiz"
node hertz/tablas.mjs "$raiz"
node diagnostico/demanda.mjs "$raiz"
node regulacion/estaticos.mjs "$raiz"
node regulacion/analizar.mjs "$raiz"
