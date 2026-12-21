"""Recuperar contornos aproximados de la fotografía de placa 197950514136.

Uso opcional: python replica/registrar.py archivo.jpg > candidatos.json
La salida sirve para contrastar el trazado. No asigna función a las sombras.
"""

import json
import sys
import cv2
import numpy as np
from shapely.geometry import Polygon
from perfiles import bolts

# Puntos leídos sobre la foto cuadrada de 850 unidades, en el mismo orden
# que las fijaciones de la guía. Se excluyen los cuatro tornillos del servo.
anchors = np.array(
    [
        [385, 393],
        [294, 294],
        [463, 308],
        [384, 551],
        [455, 531],
        [309, 187],
        [451, 189],
        [310, 581],
        [532, 450],
        [175, 337],
        [562, 310],
        [207, 490],
        [563, 634],
        [161, 191],
        [671, 410],
        [211, 588],
        [614, 523],
        [54, 470],
        [713, 524],
        [55, 310],
        [795, 442],
        [66, 192],
        [56, 623],
        [294, 450],
    ]
)
target = np.array(bolts[:23] + [bolts[27]])
outline = Polygon(
    [
        (50, 181),
        (594, 176),
        (769, 201),
        (787, 356),
        (786, 393),
        (808, 397),
        (808, 553),
        (783, 555),
        (779, 635),
        (729, 645),
        (692, 663),
        (560, 643),
        (537, 594),
        (525, 568),
        (401, 568),
        (383, 577),
        (308, 581),
        (294, 598),
        (143, 598),
        (130, 583),
        (79, 583),
        (65, 625),
        (46, 619),
        (41, 562),
        (41, 316),
    ]
).buffer(-2)
exclude = np.array([[374, 266], [62, 559], [730, 652], [79, 365], [91, 238]])


def fit(image):
    if image is None or image.shape[0] != image.shape[1]:
        raise ValueError("Se requiere la imagen cuadrada original de la placa")
    mat = cv2.findHomography(anchors, target, 0)[0]

    def warp(v):
        return cv2.perspectiveTransform(np.array([v], np.float32), mat)[0]

    errors = np.linalg.norm(warp(anchors) - target, axis=1)
    print(
        f"Error de ajuste RMS {np.sqrt(np.mean(errors**2)):.2f}, máximo {errors.max():.2f}",
        file=sys.stderr,
    )
    holes = []
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    contours, _ = cv2.findContours(
        (gray < 67).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE
    )
    scale = 850 / image.shape[1]
    for cn in contours:
        if not 6 <= cv2.contourArea(cn) * scale**2 <= 2600:
            continue
        pts = cn[:, 0, :] * scale
        poly = Polygon(pts).buffer(0)
        if not outline.contains(poly.centroid):
            continue
        x, y = poly.centroid.coords[0]
        if (
            min(np.linalg.norm(anchors - [x, y], axis=1)) < 11
            or min(np.linalg.norm(exclude - [x, y], axis=1)) < 14
        ):
            continue
        if np.hypot(x - 688, y - 291) < 93:
            continue
        p = Polygon(warp(pts)).buffer(0).convex_hull.simplify(0.9)
        if p.length**2 / p.area < 15.5:
            holes.append([*p.centroid.coords[0], (p.area / np.pi) ** 0.5])
        else:
            holes.append([*p.exterior.coords][:-1])
    return sorted(holes, key=str)


if __name__ == "__main__":
    items = fit(cv2.imread(sys.argv[1]))
    print(
        "[\n"
        + ",\n".join(
            json.dumps(np.round(h, 1).tolist(), separators=(",", ":")) for h in items
        )
        + "\n]"
    )
