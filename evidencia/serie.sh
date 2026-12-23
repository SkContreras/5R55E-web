#!/usr/bin/env bash
set -euo pipefail
raiz=${1:-datos6}
# Mismos mandos, pasos, fracciones y controles de la etapa 5.
{ bash hertz/serie.sh "$raiz/lote"; bash hertz/barrido.sh "$raiz/barrido"; } | awk '{print $0,6}'
