"""Comprobar la unión del muñón y la brida de la carcasa 402 publicada."""
from pathlib import Path
import base64
import json
import gzip
import numpy as np
import manifold3d as m


def pieza(mesh):
    v = np.frombuffer(base64.b64decode(mesh["vertices"]), "<f4").reshape(-1, 3)
    tri = np.frombuffer(base64.b64decode(mesh["indices"]), "<u2")
    _, idx, caras = np.unique(
        np.round(v[tri], 6), axis=0, return_index=True, return_inverse=True
    )
    puntos = np.ascontiguousarray(v[tri[idx]], np.float32)
    caras = caras.reshape(-1, 3)
    for sentido in (1, -1):
        solido = m.Mesh(puntos, np.ascontiguousarray(caras[:, ::sentido], np.uint32))
        solido.merge()
        cuerpo = m.Manifold(solido)
        assert cuerpo.status() == m.Error.NoError, cuerpo.status()
        if cuerpo.volume() > 0:
            return cuerpo
    raise ValueError("La pieza carece de volumen positivo")


fuente = Path("trenes.html").read_text().split('id="modelo">')[1].split("</script>")[0]
data = json.loads(gzip.decompress(base64.b64decode(fuente)))
caja = next(p for p in data["mandos"]["partes"] if p["id"] == 402)
partes = {g["pista"]: pieza(g) for g in caja["mallas"] if g["pista"] in ("fija", "brida")}
apoyo = partes["fija"] + partes["brida"]
assert apoyo.status() == m.Error.NoError
assert len(apoyo.decompose()) == 1
assert apoyo.volume() > 0
print("Carcasa 402 · muñón y brida unidos en un sólido de volumen positivo.")
