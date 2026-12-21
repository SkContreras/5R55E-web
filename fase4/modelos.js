import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { puntoBanda } from "./cortes.js";

const vuelta = 2 * Math.PI;
const material = (color) =>
  new T.MeshPhongMaterial({ color, shininess: 34, specular: 0x474951, side: T.DoubleSide });
const acero = material(0xb3c9dd),
  base = material(0x536c84),
  oscuro = material(0x243443),
  dorado = material(0xf5b565),
  pasta = material(0xbd6326),
  sello = material(0x15202a);
const rojo = new T.MeshBasicMaterial({ color: 0xff6041, transparent: true, depthWrite: false });
const azul = new T.MeshBasicMaterial({ color: 0x399fff, transparent: true, depthWrite: false });
const vector = (x, y, z = 0) => new T.Vector3(x, -y, z);
function pieza(g, forma, m, x, y, z = 0) {
  const o = new T.Mesh(forma, m);
  o.position.copy(vector(x, y, z));
  g.add(o);
  return o;
}
function eje(g, x, y, z, r, l, m, axial = true) {
  const o = pieza(g, new T.CylinderGeometry(r, r, l, 48), m, x, y, z);
  if (axial) o.rotation.z = -Math.PI / 2;
  else o.rotation.x = Math.PI / 2;
  return o;
}
function caja(g, x, y, z, a, b, c, m) {
  return pieza(g, new T.BoxGeometry(a, b, c), m, x, y, z);
}
function unir(o, a, b) {
  const dir = b.clone().sub(a);
  o.scale.x = dir.length();
  o.position.lerpVectors(a, b, 0.5);
  o.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), dir.normalize());
}
// Aros abiertos por un sector común para ver las caras de fricción y los
// muelles. El espesor de cada aro se mantiene constante al cerrar la holgura.
function aro(g, x, y, r, ri, l, m, abertura = 1.62) {
  const forma = new T.Shape();
  const a = Math.PI - 0.32 + abertura / 2;
  const b = a + vuelta - abertura;
  forma.absarc(0, 0, r, a, b, false);
  forma.absarc(0, 0, ri, b, a, true);
  forma.closePath();
  const o = pieza(
    g,
    new T.ExtrudeGeometry(forma, { depth: l, curveSegments: 36, bevelEnabled: false }),
    m,
    x,
    y,
  );
  o.rotation.y = Math.PI / 2;
  return o;
}
function muelle(g, y, z, r) {
  const puntos = [];
  for (let i = 0; i <= 100; i++) {
    const a = (vuelta * 5 * i) / 100;
    puntos.push(new T.Vector3(i, Math.sin(a) * r, Math.cos(a) * r));
  }
  const o = pieza(
    g,
    new T.TubeGeometry(new T.CatmullRomCurve3(puntos), 122, 1.65, 7, false),
    dorado,
    0,
    y,
    z,
  );
  return (a, b) => {
    o.position.x = a;
    o.scale.x = (b - a) / 100;
  };
}
function camara(g, y, r, m) {
  const o = eje(g, 0, y, 0, r, 1, m.clone());
  return (a, b, p) => {
    o.position.x = (a + b) / 2;
    o.scale.y = Math.max(0.1, b - a);
    o.visible = p > 0.1;
    o.material.opacity = 0.12 + 0.52 * Math.min(1, p / 120);
  };
}
function embrague(g, s, tcc) {
  const y = 140,
    n = s.placas.length;
  const espesor = tcc ? 20 : 132 / n;
  const fin = tcc ? 352 : 355;
  eje(g, 210, y, 0, 23, 389, base);
  eje(g, 405, y, 0, 18, 6, acero);
  eje(g, 409, y, 0, 13, 3, oscuro);
  for (let i = 0; i < 18; i++) {
    const a = (vuelta * i) / 18;
    caja(g, 276, y + 24 * Math.cos(a), 24 * Math.sin(a), 232, 4, 4, acero).rotation.x = -a;
  }
  aro(g, 29, y, 96, 28, 10, base);
  aro(g, 32, y, 99, 95, 341, base, 3.67);
  aro(g, fin, y, 93, 34, 16, acero);
  aro(g, fin + 16, y, 91, 73, 7, oscuro);
  const piston = new T.Group();
  g.add(piston);
  aro(piston, 0, y, 93, 26, 20, acero);
  aro(piston, 5, y, 95, 92, 6, sello);
  aro(piston, 20, y, 92, 79, tcc ? 158 : 93, base);
  aro(piston, tcc ? 168 : 103, y, 93, 64, 10, acero);
  const p = camara(g, y, 91, rojo);
  const q = tcc ? camara(g, y, 75, azul) : null;
  const resortes = [];
  if (!tcc) {
    aro(g, 156, y, 61, 27, 7, base, 0.6);
    for (let i = 0; i < 9; i++) {
      const a = (vuelta * i) / 9;
      resortes.push(muelle(g, y + 44 * Math.cos(a), 44 * Math.sin(a), 10));
    }
  }
  const discos = s.placas.map((_, i) => {
    const o = new T.Group();
    g.add(o);
    if (tcc || i % 2) {
      aro(o, 0, y, 82, 37, espesor, pasta);
      aro(o, espesor * 0.23, y, 84, 27, espesor * 0.54, base);
    } else aro(o, 0, y, 94, 36, espesor, acero);
    return o;
  });
  return (estado, ap, lib) => {
    const alcance = tcc ? 104 : 60;
    const x = 50 + alcance * estado.carrera;
    piston.position.x = x;
    p(39, x, ap);
    q?.(x + 20, x + 178, lib);
    for (const mover of resortes) mover(x + 20, 156);
    discos.forEach(
      (obj, i) => (obj.position.x = (tcc ? 228 : 163) + i * espesor + estado.placas[i] * alcance),
    );
  };
}
function cinta(g, a, b, m) {
  const geo = new T.BufferGeometry();
  const n = 80;
  const pos = new T.BufferAttribute(new Float32Array((n + 1) * 12), 3);
  const indices = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 4; j++) {
      const v = 4 * i + j,
        w = 4 * i + ((j + 1) % 4);
      indices.push(v, w, v + 4, w, w + 4, v + 4);
    }
  }
  geo.setAttribute("position", pos);
  geo.setIndex(indices);
  pieza(g, geo, m, 0, 0);
  return (holgura) => {
    for (let i = 0; i <= n; i++) {
      const [x, y] = puntoBanda(holgura, i / n);
      const radial = vector(x - 319, y - 104).normalize();
      for (let j = 0; j < 4; j++) {
        const r = j < 2 ? a : b;
        pos.setXYZ(4 * i + j, x + r * radial.x, -y + r * radial.y, j === 0 || j === 3 ? -25 : 25);
      }
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
  };
}
function servo(g, trasero) {
  const cx = 319,
    cy = 104;
  eje(g, cx, cy, 0, 67, 73, base, false);
  for (const lado of [-1, 1]) {
    eje(g, cx, cy, 37 * lado, 62, 3, acero, false);
    eje(g, cx, cy, 39 * lado, 57, 2, base, false);
    for (let i = 0; i < 10; i++) {
      const a = (vuelta * i) / 10;
      eje(g, cx + 43 * Math.cos(a), cy + 43 * Math.sin(a), 40 * lado, 7, 2, sello, false);
    }
    eje(g, cx, cy, 42 * lado, 29, 10, acero, false);
    eje(g, cx, cy, 47 * lado, 20, 5, oscuro, false);
  }
  const forro = cinta(g, -6, -2, pasta),
    fleje = cinta(g, -2, 6, acero);
  const [ax, ay] = puntoBanda(0, 0);
  caja(g, ax, (ay + 190) / 2, 0, 15, 190 - ay + 11, 46, base);
  caja(g, 370, 190, 0, 60, 13, 17, acero);
  caja(g, 387, 190, 0, 19, 41, 46, base);
  const zapata = caja(g, 0, 0, 0, 1, 15, 45, base);
  const oreja = caja(g, 0, 0, 0, 1, 15, 41, acero);
  const y = trasero ? 190 : 132,
    tope = trasero ? 143 : 128;
  aro(g, 16, y, 55, 8, 10, base, 0);
  aro(g, 25, y, 55, 50, tope - 24, base, 3.33);
  aro(g, tope, y, 55, 14, 9, base, 1.27);
  const pist = eje(g, 0, y, 0, 49, 21, acero);
  const junta = eje(g, 0, y, 0, 50, 5, sello);
  const rod = pieza(g, new T.CylinderGeometry(10, 10, 1, 32).rotateZ(-Math.PI / 2), acero, 0, y);
  const p = camara(g, y, 47, rojo),
    q = camara(g, y, 47, azul);
  const resorte = muelle(g, y, 0, 32);
  let brazo, puntal, e1, e2;
  const pin = eje(g, 0, 0, 0, 8, 46, acero, false);
  if (!trasero) {
    brazo = caja(g, 0, 0, 0, 1, 22, 22, base);
    puntal = caja(g, 0, 0, 0, 1, 12, 20, dorado);
    eje(g, 174, 248, 0, 14, 34, acero, false);
    eje(g, 174, 248, 0, 8, 38, oscuro, false);
    e1 = eje(g, 0, 0, 0, 11, 29, acero, false);
    e2 = eje(g, 0, 0, 0, 9, 29, acero, false);
  }
  return (s, ap, lib) => {
    const x = trasero ? 57 + s.vastago : 43 + 42 * s.carrera;
    const a = vector(trasero ? 203 + s.vastago : s.oreja.x, 190);
    const b = vector(...puntoBanda(s.holgura, 1));
    const pie = vector(b.x - 5, 190);
    unir(zapata, b, pie);
    unir(oreja, pie, a);
    pin.position.copy(a);
    forro(s.holgura);
    fleje(s.holgura);
    pist.position.x = x + 10.5;
    junta.position.x = x + 8;
    p(26, x, ap);
    q(x + 21, tope, lib);
    resorte(x + 21, tope);
    unir(rod, vector(x + 20, y), vector(trasero ? a.x : s.entrada.x - 8, y));
    if (!trasero) {
      e1.position.copy(vector(s.entrada.x, s.entrada.y + 49));
      e2.position.copy(vector(s.salida.x, s.salida.y + 49));
      unir(brazo, e1.position, vector(174, 248));
      unir(puntal, e2.position, a);
    }
  };
}
export function modelo(canvas) {
  const render = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  render.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
  const escena = new T.Scene(),
    cam = new T.OrthographicCamera(-240, 240, 140, -140, 1, 2000);
  const control = new OrbitControls(cam, canvas);
  control.enablePan = false;
  control.minZoom = 0.65;
  control.maxZoom = 4;
  const luz = new T.DirectionalLight(0xfff8ea, 2.15);
  luz.position.set(-330, 540, 300);
  const borde = new T.DirectionalLight(0xbee9ff, 1.65);
  borde.position.set(320, 180, -430);
  escena.add(luz, borde, new T.HemisphereLight(0xe2efff, 0xabbdcc, 1.55));
  const grupo = new T.Group();
  grupo.position.set(-213, 140, 0);
  escena.add(grupo);
  let previo,
    mover,
    visible = false;
  function dibujar() {
    if (visible) render.render(escena, cam);
  }
  function ajustar() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const escala = Math.min(w / 428, h / 311);
    cam.left = -w / (2 * escala);
    cam.right = -cam.left;
    cam.top = h / (2 * escala);
    cam.bottom = -cam.top;
    cam.updateProjectionMatrix();
    render.setSize(w, h, false);
    dibujar();
  }
  function centrar() {
    cam.position.set(280, 207, 640);
    cam.zoom = 1;
    cam.updateProjectionMatrix();
    control.update();
    dibujar();
  }
  control.addEventListener("change", dibujar);
  new ResizeObserver(ajustar).observe(canvas);
  centrar();
  canvas.ondblclick = centrar;
  return (id, s, p, q) => {
    visible = !!id;
    if (!id) return;
    if (id !== previo) {
      grupo.traverse((o) => {
        o.geometry?.dispose();
        if (o.material?.transparent) o.material.dispose();
      });
      grupo.clear();
      mover = s.placas ? embrague(grupo, s, id === "tcc") : servo(grupo, id === "low");
      previo = id;
    }
    mover(s, p, q);
    dibujar();
  };
}
