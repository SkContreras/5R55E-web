#!/usr/bin/env bash
# Ejecutar desde la raíz del banco con Node 24 y Bash.
set -euo pipefail
raiz=${1:-serie8}
jobs=${JOBS:-3}
if [[ "$raiz" =~ [[:space:]] || -e "$raiz" ]];then
  echo "Indica un directorio nuevo sin espacios para las trazas." >&2
  exit 1
fi
mkdir -p "$raiz"
node --test tests/{estacion,acuna,hertz,evidencia,diagnostico,regulacion}.test.js
{ bash diagnostico/serie.sh "$raiz";bash diagnostico/mixto.sh "$raiz"; } | xargs -n9 -P "$jobs" node hertz/caso.mjs
bash regulacion/pulsos.sh "$raiz" | xargs -n3 -P "$jobs" node regulacion/pulsos.mjs
bash regulacion/verificar.sh "$raiz"
