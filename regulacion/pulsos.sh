#!/usr/bin/env bash
set -euo pipefail
for modo in hertz ideal; do
  for orden in D0000 D1100 R1000 D1000 D1010 D0010;do
    echo "$1/pulsos" "$orden" "$modo"
  done
done
