#!/usr/bin/env bash
set -euo pipefail
raiz=${1:-datos7}
# Única diferencia respecto a la capacidad estimada, la 273 es ideal.
bash hertz/serie.sh "$raiz/mixto/lote" | awk '$3=="hertz" && $4==100 && $5=="base" && ($2=="D1100"||$2=="D0000"||$2=="R1000"){$3="mixto";print $0,7}'
