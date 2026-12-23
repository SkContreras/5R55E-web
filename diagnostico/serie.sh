#!/usr/bin/env bash
set -euo pipefail
raiz=${1:-datos7}
# Se conservan las entradas eléctricas de la etapa 6.
bash hertz/serie.sh "$raiz/lote" | awk '{print $0,7}'
for ver in 7a 7r;do
  bash hertz/serie.sh "$raiz/$ver/lote" | awk -v v="$ver" '$2=="R1000"{print $0,v}'
done
bash hertz/barrido.sh "$raiz/barrido" | awk '{print $0,7}'
