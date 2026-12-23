#!/usr/bin/env bash
set -euo pipefail
raiz=${1:-datos6}
bash hertz/serie.sh "$raiz/soloBandas/lote" | awk '$2=="D1100" || $2=="R1000"{print $0,"6b"}'
