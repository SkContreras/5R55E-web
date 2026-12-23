#!/usr/bin/env bash
set -eu
dir=${1:-barrido}
mkdir -p "$dir"
# Con igual μ en ambos apoyos y ambas ruedas sólo hay dos conjuntos de
# capacidades para cada ángulo. Si el cono abre, la capacidad de ambas es cero.
for ang in 7 1 1.25 1.75 2 2.25 2.5 2.75 3 3.25 3.5 3.75 4 4.25 4.5 4.75 5 5.25 5.5 5.75 6 6.25 6.5 6.75;do
 for o in D1000 D1010;do
  echo "$dir $o hertz 100 base $ang 0.12 1"
 done
done
# Comprobaciones adicionales de la frontera inferior de D1, sin interpolar.
for ang in 1.05 1.10 1.15 1.20 1.30 1.35 1.40 1.45;do
  echo "$dir D1000 hertz 100 base $ang 0.12 1"
done
# Cuatro puntos de resolución de 0,01° entre los vecinos de 1,10 y 1,15.
for ang in 1.11 1.12 1.13 1.14;do
  echo "$dir D1000 hertz 100 base $ang 0.12 1"
done
