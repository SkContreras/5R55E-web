"""Inspección 3D de todas las parejas de piezas. Python 3.10+, C++17 y Playwright."""

import argparse
from concurrent.futures import ThreadPoolExecutor, as_completed
import csv
import json
import math
from pathlib import Path
import subprocess
import tempfile

HERE = Path(__file__).resolve().parent
# Señales desde reposo y tiempos físicos. La etapa 9 no prescribe presiones de llenado ni cierre del TCC.
STATES = (
    "P R N 1 2 3 4 5 M1 M2 D4off "
    "1_0.17 2_0.23 3_0.34 4_0.48 5_0.61 R_0.75 "
    "1_0.03 2_0.03 3_0.03 4_0.03 5_0.03 R_0.03 M1_0.03 M2_0.03"
).split()
N = 410


def run(directory, output, jobs, step, extract=True):
    directory.mkdir(parents=True, exist_ok=True)
    exe = directory / "barrido"
    subprocess.run(
        ["g++", "-std=c++17", "-O3", str(HERE / "barrido.cpp"), "-o", str(exe)],
        check=True,
    )
    if extract:
        subprocess.run(
            ["node", str(HERE / "captura.cjs"), str(directory), *STATES], check=True
        )
    items = json.loads((directory / "piezas.json").read_text())
    assert [int(p["id"]) for p in items] == list(range(1, N + 1))
    errors = []
    bad = [set() for _ in range(N)]
    odd = [0] * N
    gaps = [(math.inf, 0, "")] * N

    def scan(state, axis):
        spacing = 0 if axis == 3 else step
        data = subprocess.check_output(
            [str(exe), str(directory), state, str(spacing), str(axis % 3)], text=True
        )
        (directory / f"{state}-{axis}.txt").write_text(data)
        return data.splitlines()

    with ThreadPoolExecutor(jobs) as pool:
        futures = {
            pool.submit(scan, state, axis): (state, axis)
            for state in STATES
            for axis in range(4)
        }
        done = 0
        for future in as_completed(futures):
            state, axis = futures[future]
            lines = future.result()
            if axis != 3:
                if len(lines) < N:
                    raise ValueError("Inventario incompleto")
                for k, line in enumerate(lines[:N]):
                    index, zero, volume, count, gap, other, _, _ = line.split()
                    if int(index) != k + 1 or int(zero) or not float(volume) > 0:
                        raise ValueError((state, axis, line))
                    odd[k] += int(count)
                    gaps[k] = min(gaps[k], (float(gap), int(other), state))
                lines = lines[N:]
            for line in lines:
                a, b = map(int, line.split()[:2])
                bad[a - 1].add(b)
                bad[b - 1].add(a)
                errors.append((state, axis, line))
            done += 1
            if done % 20 == 0:
                print(
                    f"{done}/{len(futures)} pruebas, {len(errors)} alertas", flush=True
                )
    output.parent.mkdir(parents=True, exist_ok=True)
    with output.open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(
            [
                "N.º",
                "Sección",
                "Pieza",
                "Referencia",
                "Estados",
                "Pares por estado",
                "Resultado geométrico",
                "Piezas con cruce",
                "Rayos impares",
                "Vecina más cercana por muestreo",
                "N.º vecina",
                "Separación observada (mm)",
                "Estado de menor separación",
            ]
        )
        for k, p in enumerate(items):
            gap, id_, state = gaps[k]
            if not (1 <= id_ <= N and math.isfinite(gap)):
                raise ValueError(("Vecina no determinada", p["id"]))
            result = "Revisar" if bad[k] or odd[k] else "Sin cruce detectado"
            w.writerow(
                [
                    p["id"],
                    p["s"],
                    p["n"],
                    p["ref"],
                    len(STATES),
                    N - 1,
                    result,
                    " ".join(map(str, sorted(bad[k]))),
                    odd[k],
                    items[id_ - 1]["n"],
                    id_,
                    f"{gap:.4f}",
                    state,
                ]
            )
    print(
        f"{N} piezas · {len(STATES)} estados · {len(STATES)*N*(N-1)//2} pares · {len(errors)} alertas · {sum(odd)} rayos impares"
    )
    for error in sorted(errors)[:30]:
        print(error)
    if errors or sum(odd):
        raise SystemExit(1)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument(
        "--directorio",
        type=Path,
        help="Guardar los datos geométricos y resultados por estado",
    )
    ap.add_argument("--csv", type=Path, default=Path("inspeccion.csv"))
    ap.add_argument("--hilos", type=int, default=3)
    ap.add_argument("--paso", type=float, default=0.30)
    args = ap.parse_args()
    if not math.isfinite(args.paso) or args.paso <= 0:
        ap.error("Paso no válido")
    if args.directorio:
        run(args.directorio.resolve(), args.csv, args.hilos, args.paso)
    else:
        with tempfile.TemporaryDirectory() as d:
            run(Path(d), args.csv, args.hilos, args.paso)
