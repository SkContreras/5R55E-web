"""Regenera en index.html los alojamientos de la geometría capturada con RAW=1."""

import base64
from collections import defaultdict
import json
from math import pi
from pathlib import Path
import struct
import sys

import manifold3d as m
import numpy as np

M = m.Manifold


def read(folder):
    p = [None] + json.loads(Path(folder, "piezas.json").read_text())
    for a in p[1:]:
        a["mesh"] = []
    g = np.fromfile(folder + "/geometria.bin", "<f4")
    j = 0
    while j < len(g):
        i, n = map(int, g[j : j + 2])
        j += 2
        v = g[j : j + n * 9].reshape(-1, 3)
        p[i]["mesh"].append(v)
        j += n * 9
    return p


def solid(v):
    _, idx, tri = np.unique(
        np.round(v, 6), axis=0, return_index=True, return_inverse=True
    )
    h = m.Mesh(
        np.ascontiguousarray(v[idx], np.float32),
        np.ascontiguousarray(tri.reshape(-1, 3), np.uint32),
    )
    h.merge()
    b = M(h)
    if b.volume() < 0:
        h = m.Mesh(
            np.ascontiguousarray(v[idx], np.float32),
            np.ascontiguousarray(tri.reshape(-1, 3)[:, ::-1], np.uint32),
        )
        h.merge()
        b = M(h)
    return b


# Alojamiento de los elementos del modelo, en las unidades geométricas del visor.
# Cada corte usa un taladro, un cajeado o un perfil de revolución explícito.
# Los diámetros no acotados por el catálogo son aproximaciones para visualización.
folder = sys.argv[1]
p = read(folder)
profiles = {
    (int(i), j): (shape, holes, h, offset, axis)
    for i, j, shape, holes, h, offset, axis in json.load(
        open(folder + "/perfiles.json")
    )
    if i
}
cuts = defaultdict(list)


def b(i):
    return np.asarray(p[i]["b"], float)


def box(lo, hi):
    return M.cube(np.subtract(hi, lo)).translate(lo)


def bore(axis, center, start, end, r, n=32):
    x = list(center)
    x[axis] = start
    return (
        M.cylinder(end - start, r, r, n)
        .rotate([(0, 90, 0), (-90, 0, 0), (0, 0, 0)][axis])
        .translate(x)
    )


def drill(ids, axis, c, x, y, r):
    tool = bore(axis, c, x, y, r, 72 if r > 0.35 else 32)
    for i in ids:
        cuts[i].append(tool)


def pocket(ids, lo, hi):
    tool = box(lo, hi)
    for i in ids:
        cuts[i].append(tool)


def planar(d):
    if isinstance(d, (int, float)):
        return m.CrossSection.circle(d, 96)
    if len(d) == 3 and isinstance(d[0], (int, float)):
        return m.CrossSection.circle(d[2], 28).translate(d[:2])
    arr = np.asarray(d)
    if (
        np.sum(arr[:, 0] * np.roll(arr[:, 1], -1) - arr[:, 1] * np.roll(arr[:, 0], -1))
        < 0
    ):
        d = d[::-1]
    return m.CrossSection([d])


def plate(i, j):
    outer, holes, h, origin, axis = profiles[i, j]
    section = planar(outer)
    for hole in holes:
        section = section - planar(hole)
    x = b(i)
    x[axis] += origin
    return (
        M.extrude(section, h)
        .translate((0, 0, -h / 2))
        .rotate([(90, 0, 90), (90, 0, 0), (0, 0, 0)][axis])
        .translate(x)
    )


# Apertura inferior de la campana principal. Cerrar los dos extremos del perfil.
def casting(v):
    edge = v[(np.abs(v[:, 1]) < 0.000002) & (v[:, 2] > 0)]
    # La sección viene del perfil del modelo. Revolver alrededor del eje X.
    profile = [
        [-3.574, 1.593],
        [-3.344, 1.579],
        [-3.31, 1.538],
        [-1.827, 1.48],
        [-1.527, 1.514],
        [-1.246, 1.514],
        [-1.152, 1.458],
        [0.16, 1.451],
        [0.244, 1.478],
        [1.08, 1.463],
        [1.773, 1.414],
        [2.852, 1.395],
        [3.222, 1.284],
        [3.483, 1.281],
        [3.483, 1.161],
        [2.85, 1.314],
        [-1.261, 1.324],
        [-1.472, 1.324],
        [-3.574, 1.364],
    ]
    return (
        M.revolve(planar([(r, x) for x, r in profile]), 144, 180 + 1.18 * 180 / pi)
        .rotate((90, 0, 90))
        .rotate((-(pi / 2 + 0.59) * 180 / pi, 0, 0))
    )


# Campana y bomba. Taladros pasantes, contrataladros de cabeza y asiento del retén.
zero = (0, 0, 0)
drill([197], 0, zero, -4.2, -3.985, 0.425)
drill([197], 0, zero, -3.769, -3.6, 1.28)
for i in range(189, 197):
    drill([197, 402], 0, b(i), -4.04, -3.52, 0.071)
    drill([197], 0, b(i), -4.051, -3.987, 0.136)
for i in range(201, 207):
    drill([197, 207, 200, 211], 0, b(i), -3.879, -3.24, 0.056)
    drill([207, 211], 0, b(i), -3.376, -3.24, 0.113)
# Salida, unión a la extensión, uña y sellos.
for i in range(213, 219):
    drill([402, 221, 222], 0, b(i), 3.25, 4.04, 0.065)
    drill([221], 0, b(i), 3.789, 3.94, 0.114)
drill([221, 222, 402], 0, b(224), 3.222, 3.717, 0.074)
drill([402, 222], 0, b(224), 3.456, 3.64, 0.135)
drill([402, 221, 222], 0, b(224), 3.47, 3.64, 0.155)
pocket([402, 222, 221], (3.385, 0.187, 0.909), (3.627, 0.804, 1.078))
drill([402], 0, zero, 3.245, 3.505, 0.806)
drill([402], 0, zero, 3.19, 3.248, 0.471)
drill([402], 0, zero, 3.51, 3.588, 0.486)
drill([402], 0, zero, 3.555, 3.604, 1.75)
pocket([402], (3.293, -0.721, 0.68), (3.468, 0.731, 1.35))
drill([402], 0, zero, -1.463, -1.25, 1.327)
drill([402], 0, zero, 2.943, 3.06, 0.799)
drill([402], 0, zero, -3.49, -3.361, 1.314)
# Servos laterales, pivotes, pasadores, ajuste de bandas y paso hasta la placa.
for x in [-2.91, -0.747]:
    c = (x, -0.61, 0)
    drill([402], 2, c, 1.301, 1.911, 0.421)
    drill([402], 2, c, 1.815, 1.886, 0.432)
    drill([402], 2, c, 1.19, 1.341, 0.226)
    drill([402], 2, (x, -1.239, 0), -1.8, -0.932, 0.089)
    drill([402], 2, (x, -1.239, 0), -1.81, -1.478, 0.151)
    pocket([164, 165, 166], (x - 0.121, -1.46, 0.715), (x + 0.121, -1.36, 1.009))
    pocket([164, 165, 166], (x - 0.165, -1.453, -1.655), (x + 0.165, -1.36, -1.468))
# Orificios de la caja, tomas, captadores y palanca.
for k in [391, 395]:
    x, y, z = b(k)
    drill([402], 1, (x, y, z), 1.138, 1.413, 0.172)
    drill([402], 1, (x, y, z), 1.406, 1.92, 0.194)
    pocket([402], (x - 0.34, 1.412, z - 0.122), (x + 0.34, 1.884, z + 0.122))
    pocket([402], (x - 0.16, 1.546, z - 0.135), (x + 0.16, 1.87, z + 0.39))
drill([402], 2, b(397), -1.958, -0.953, 0.354)
drill([402], 1, b(401), 1.429, 1.875, 0.08)
drill([402], 2, b(400), 1.105, 1.95, 0.09)
drill([402], 2, b(405), 1.298, 1.5, 0.174)
drill([398, 404], 2, b(400), 1.132, 2.115, 0.088)
for i in [406, 407]:
    drill([399, 402], 2, b(i), 1.36, 1.926, 0.054)
    drill([399], 2, b(i), 1.733, 1.9, 0.103)
for i in [408, 409]:
    drill([402], 2, b(i), 1.115, 1.89, 0.125)
pocket([402], (0.029, -0.91, 1.403), (1.417, -0.009, 1.81))
pocket([402], (0.13, -1.5, 1.875), (0.81, -0.32, 2.1))
pocket([402], (0.119, -1.177, 1.105), (0.99, -0.404, 1.305))
pocket([402], (0.454, -0.988, 1.118), (3.084, -0.689, 1.437))
pocket([402], (2.87, -0.949, 1.1), (3.504, -0.691, 1.424))
drill([404], 1, (0.562, 0, 1.207), -1.061, -0.752, 0.075)
# Taladros del perímetro y rebajes interiores del cárter.
for i in range(20, 38):
    drill([38, 39, 402], 1, b(i), -1.79, -1.21, 0.062)
    drill([38], 1, b(i), -1.706, b(i)[1] + 0.007, 0.129)
for i in [82, 85, 88, 91, 94, 97]:
    x, y, z = b(i)
    sign = 1 if z > 0 else -1
    drill([100], 2, b(i), *sorted([sign * 0.802, sign * 1.76]), 0.116)
    drill(
        [100],
        2,
        b(i),
        *sorted([sign * 1.114, sign * 1.8]),
        {82: 0.208, 91: 0.224}.get(i, 0.184)
    )
    drill([100], 2, b(i), *sorted([sign * 1.115, sign * 1.8]), 0.16)
    pocket(
        [100],
        (x - 0.154, -1.878, min(sign * 1.549, sign * 1.812)),
        (x + 0.154, -1.598, max(sign * 1.549, sign * 1.812)),
    )
    pocket(
        [38],
        (x - 0.16, -1.88, min(sign * 1.582, sign * 1.801)),
        (x + 0.16, -1.54, max(sign * 1.582, sign * 1.801)),
    )
pocket([100], (-2.29, -1.829, 1.136), (-2.084, -1.61, 1.256))
for i in [78, 80]:
    drill([100, i + 1], 1, b(i), -2.124, -1.85, 0.047)
    drill([i + 1], 1, b(i), -2.138, -2.055, 0.093)
# Junta de tapa trasera, rebaje para el pistón y tornillos del cuerpo hidráulico.
drill([100], 1, b(49), -2.16, -1.678, 0.73)
for i in [41, *range(45, 49), *range(54, 78)]:
    drill([100, 402], 1, b(i), b(i)[1] - 0.004, -1.2, 0.05)
    drill([100], 1, b(i), -2.4, b(i)[1] + 0.009, 0.101)
    if i != 41:
        drill([42], 1, b(i), b(i)[1] - 0.084, -1.755, 0.102)
for i in [43, 44]:
    drill([100], 1, b(i), -2.174, -1.792, 0.209 if i == 43 else 0.215)
# Alojamientos transversales de los 18 carretes. Se conserva el escalón del tapón.
for i in range(101, 160):
    if not p[i]["n"].startswith("Tapón"):
        continue
    j = i + 1
    while not p[j]["n"].startswith("Válvula"):
        j += 1
    x = b(i)[0]
    direction = 1 if b(j)[0] > x else -1
    end = b(j)[0] + (b(j)[0] - x) * 0.47
    drill([100], 0, b(i), *sorted([x - direction * 0.083, end]), 0.101)
    drill(
        [100], 0, b(i), *sorted([x - direction * 0.089, x + direction * 0.051]), 0.111
    )
    if j == i + 3:
        drill([100], 1, b(i + 1), -2.101, -1.734, 0.015)
        u = b(i + 1)
        pocket([100], u + [-0.09, 0.116, -0.016], u + [0.09, 0.172, 0.016])
for i in range(160, 164):
    drill([100], 1, b(i), -1.559, -1.411, 0.065)
# Ventana del servo de baja y holgura al borde de la placa.
drill([100], 1, b(49), -1.78, -1.53, 0.552)
# Contrataladros de fijación del eje de reacción.
for i in (45, 46, 47, 48):
    drill([100], 1, b(i), -1.985, -1.494, 0.131)

# Espacio del filtro y sus dos cuellos, borde superior de la caja de válvulas.
pocket([100], (-3.135, -2.174, -1.028), (0.733, -2.044, 0.787))
pocket([100], (1.553, -2.12, -1.526), (3.046, -1.703, -0.089))
pocket([100], (2.853, -2.12, -1.73), (3.154, -1.449, -1.493))
pocket([100], (0.509, -1.918, 1.355), (1.369, -1.734, 1.596))
drill([77], 1, b(66), -1.85, -1.723, 0.057)
# Cara de apoyo para el separador y las juntas. Rebajar salientes de fundición.
pocket([402], (-3.13, -1.459, -1.695), (3.131, -1.368, 1.712))
pocket([402], (-3.607, -1.521, -0.8), (-3.31, -1.457, 0.8))
for i in range(45, 49):
    drill([164, 165, 166], 1, b(i), -1.45, -1.32, 0.139)
for x in [-2.91, -0.747]:
    pocket([402], (x - 0.093, -1.247, 0.948), (x + 0.093, -0.505, 1.327))
drill([402], 0, zero, -3.492, -3.356, 1.329)
drill([402], 0, zero, 3.025, 3.074, 0.737)
drill([402], 0, zero, 2.833, 2.95, 1.193)
drill([222], 0, b(224), 3.54, 3.612, 0.239)
for i in [408, 409]:
    drill([402], 2, b(i), 1.115, 1.89, 0.136)
pocket([402], (0.058, -1.453, 1.86), (0.466, -1.21, 2.058))
drill([404], 1, (0.582, 0, 1.213), -1.057, -0.774, 0.092)
drill([402], 0, zero, 2.761, 2.957, 1.188)
drill([402], 0, b(224), 3.499, 3.626, 0.24)
pocket([100], (2.817, -2.11, -1.78), (3.194, -1.44, -1.451))
pocket([404], (0.51, -1.018, 1.135), (0.802, -0.788, 1.269))
for i in range(45, 49):
    drill([49], 1, b(i), -1.9, -1.67, 0.055)
    drill([49], 1, b(i), -1.9, -1.802, 0.099)


def apply():
    changed = {}
    for i, tools in sorted(cuts.items()):
        entry = p[i]
        out = {}
        bounds = np.array([tool.bounding_box() for tool in tools])
        for j, v in enumerate(entry["mesh"]):
            pts = v + b(i)
            hits = np.flatnonzero(
                (
                    (bounds[:, :3] < pts.max(axis=0))
                    & (bounds[:, 3:] > pts.min(axis=0))
                ).all(axis=1)
            )
            rebuild = (i, j) in [
                (100, 0),
                (165, 0),
                (166, 0),
                (164, 0),
                (221, 1),
                (402, 105),
                (222, 0),
            ]
            if not len(hits) and not rebuild:
                continue
            if rebuild:
                body = plate(i, j)
            elif i == 402 and j == 0:
                body = casting(v)
            else:
                body = solid(v).translate(b(i))
            old = body.volume()
            if old <= 0:
                raise ValueError((i, j, "Volumen inválido"))
            if len(hits):
                body = M.batch_boolean(
                    [body] + [tools[k] for k in hits], m.OpType.Subtract
                )
            if abs(body.volume() - old) < 1e-11 and not rebuild:
                continue
            if body.is_empty():
                out[j] = None
                continue
            mesh = body.translate(-b(i)).to_mesh()
            vertices = np.ascontiguousarray(mesh.vert_properties[:, :3], "<f4")
            if len(vertices) >= 65536:
                raise ValueError("Índices fuera de rango")
            triangles = np.ascontiguousarray(mesh.tri_verts, "<u2")
            out[j] = base64.b64encode(
                struct.pack("<I", len(vertices))
                + vertices.tobytes()
                + triangles.tobytes()
            ).decode()
        if out:
            changed[entry["n"]] = [len(entry["mesh"]), out]
    return changed


def embed(changed):
    file = Path(__file__).resolve().parent.parent / "index.html"
    s = file.read_text()
    start = s.index("  // ALOJAMIENTOS_INICIO")
    end = s.index("  // ALOJAMIENTOS_FIN", start)
    source = (
        """  // ALOJAMIENTOS_INICIO
  // Generado por tests/mecanizado.py a partir de los perfiles y los taladros nominales.
  // Las mallas sustituyen únicamente los detalles que reciben una operación de corte.
  if (!window.rawStock) {
    const seats = """
        + json.dumps(changed, ensure_ascii=False, separators=(",", ":"))
        + """;
    for(const part of bt) {
      if(!Object.hasOwn(seats,part.n))continue;
      const [count,edits]=seats[part.n];
      const original=[...part.r.children];
      if(count!==original.length)throw Error('Regenerar alojamientos de '+part.n);
      for(const [key,record] of Object.entries(edits)){
        const mesh=original[+key];
        if(!record){part.r.remove(mesh);continue}
        const bin=Uint8Array.from(atob(record),s=>s.charCodeAt(0)).buffer;
        const n=new DataView(bin).getUint32(0,true);
        const geo=new zt();
        geo.setAttribute('position',new st(new Float32Array(bin,4,3*n),3));
        geo.setIndex(Array.from(new Uint16Array(bin,4+12*n)));
        mesh.geometry=geo.toNonIndexed();
        mesh.geometry.computeVertexNormals();
        mesh.geometry.setAttribute('uv',new st(new Float32Array(mesh.geometry.attributes.position.count*2),2));
        mesh.position.set(0,0,0);
        mesh.rotation.set(0,0,0);
        mesh.scale.setScalar(1);
      }
    }
  }
"""
    )
    file.write_text(s[:start] + source + s[end:])
    print(len(changed), "piezas mecanizadas,", len(source), "bytes")


if __name__ == "__main__":
    embed(apply())
