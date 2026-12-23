#!/usr/bin/env bash
set -eu
raiz=${1:-datos}
mkdir -p "$raiz/ensayos" "$raiz/energia"
for modo in condicional control; do
  for div in 1 2 4; do
    echo "$raiz/energia/$modo-$div 1010 $modo 1 $div energia"
  done
done
for modo in condicional control acotada-1.2 acotada-1.8 acotada-3 ancho; do
  for bits in 1100 1010 1000; do
    for juego in 1 0.8 1.2; do
      if [[ $juego != 1 && $modo != condicional && $modo != control ]];then continue; fi
      echo "$raiz/ensayos/$bits-$modo-$juego $bits $modo $juego 1 carretera"
    done
  done
done
