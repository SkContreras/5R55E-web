#!/usr/bin/env bash
set -eu
destino=${1:-datos}
mkdir -p "$destino"
for m in ideal hertz;do
 for q in 100 50 25;do
   for o in D1100 D1000 D1010;do
      echo "$destino $o $m $q base 1.5 0.10 1"
   done
   echo "$destino D1100 $m $q inv 1.5 0.10 1"
 done
 for o in D0000 D0010 R1000;do
    echo "$destino $o $m 100 base 1.5 0.10 1"
 done
done
# Repetir las otras señales también con carga parcial
for m in ideal hertz;do
 for q in 25 50;do
  for o in D0000 D0010 R1000;do
    echo "$destino $o $m $q base 1.5 0.10 1"
  done
 done
done
