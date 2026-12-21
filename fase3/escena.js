import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { modelo, vec } from "../replica/modelo.js";
import { puertos, ejes, puntos } from "./trazado.js";
import { familias, animado, situacion, DURACION } from "./flujo.js";

const posicion = ([x, z, h]) => vec(x, h, z);
const Y = new T.Vector3(0, 1, 0);
const color = (hex) => new T.Color(hex);
const metal = (hex) => new T.MeshPhongMaterial({ color: hex, shininess: 29, specular: 0x414958 });
function pieza(padre, geo, mat, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geo, mat);
  m.position.set(x, y, z);
  padre.add(m);
  return m;
}
function cilindro(padre, r, l, mat, x = 0, y = 0, z = 0) {
  return pieza(padre, new T.CylinderGeometry(r, r, l, 24), mat, x, y, z);
}

// Una sola malla de referencia con iluminación por vértice. Las capas de la
// placa, fijaciones y abrazaderas se omiten para mostrar la cara abierta.
function fundicion() {
  const { body, actuators, balls } = modelo();
  const meshes = [];
  for (const group of [body, actuators, balls]) {
    group.updateMatrixWorld();
    group.traverse((m) => {
      if (m.isMesh) meshes.push(m);
    });
  }
  const count = meshes.reduce((n, m) => n + m.geometry.attributes.position.count, 0);
  const xyz = new Float32Array(count * 3),
    rgb = new Float32Array(count * 3);
  const indices = [],
    v = new T.Vector3(),
    norm = new T.Vector3(),
    matrix = new T.Matrix3();
  const luz = new T.Vector3(-0.36, 0.81, -0.46).normalize();
  let off = 0;
  for (const mesh of meshes) {
    const { index, attributes: a } = mesh.geometry;
    const mat = mesh.material;
    const tone = mat.name.startsWith("Canica")
      ? new T.Color(0xb6905e)
      : new T.Color(0x67839c).multiplyScalar(0.12 + 0.88 * mat.color.g);
    matrix.getNormalMatrix(mesh.matrixWorld);
    for (let j = 0; j < a.position.count; j++) {
      v.fromBufferAttribute(a.position, j).applyMatrix4(mesh.matrixWorld);
      v.toArray(xyz, 3 * (off + j));
      norm.fromBufferAttribute(a.normal, j).applyNormalMatrix(matrix);
      const k = (0.38 + 0.66 * Math.max(0, norm.dot(luz)) + 0.17 * Math.abs(norm.x)) * a.color.getX(j);
      rgb[3 * (off + j)] = tone.r * k;
      rgb[3 * (off + j) + 1] = tone.g * k;
      rgb[3 * (off + j) + 2] = tone.b * k;
    }
    for (let j = 0; j < (index?.count ?? a.position.count); j++)
      indices.push(off + (index ? index.getX(j) : j));
    off += a.position.count;
    mesh.geometry.dispose();
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(xyz, 3));
  g.setAttribute("color", new T.BufferAttribute(rgb, 3));
  g.setIndex(indices);
  return new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true }));
}

// Tramos rectos más codos de radio limitado. Tanto el tubo como las partículas
// se muestrean por longitud de arco, siempre desde el puerto de origen.
export function curva(paso) {
  const pts = puntos(paso)
    .map(posicion)
    .filter((p, i, a) => !i || p.distanceTo(a[i - 1]) > 0.01);
  const path = new T.CurvePath();
  let prev = pts[0];
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i],
      a = pts[i - 1],
      b = pts[i + 1];
    const d = Math.min(15, 0.43 * p.distanceTo(a), 0.43 * p.distanceTo(b));
    const entry = p.clone().lerp(a, d / p.distanceTo(a)),
      exit = p.clone().lerp(b, d / p.distanceTo(b));
    path.add(new T.LineCurve3(prev, entry));
    path.add(new T.QuadraticBezierCurve3(entry, p, exit));
    prev = exit;
  }
  path.add(new T.LineCurve3(prev, pts.at(-1)));
  return path;
}

function carrete(id, origen) {
  const [x, z, h, angulo] = origen;
  const g = new T.Group(),
    eje = new T.Group(),
    pin = ["SSA", "SSB", "SSC", "SSD", "TCC", "EPC"].includes(id);
  g.position.copy(posicion(origen));
  g.rotation.y = (-angulo * Math.PI) / 180;
  g.add(eje);
  const acero = metal(0xb7c7d7),
    grafito = metal(0x273646),
    cobre = metal(0xffc985);
  const tubo = (grupo, r, l, m, x) => {
    const p = cilindro(grupo, r, l, m, x);
    p.rotation.z = Math.PI / 2;
    return p;
  };
  tubo(g, 8.4, 3, grafito, -26);
  tubo(g, 8.4, 3, grafito, 26);
  for (const y of [-7, 7]) pieza(g, new T.BoxGeometry(52, 2.2, 2.4), acero, 0, -2, y);
  tubo(eje, 3.3, 31, acero, 0);
  for (const x of [-12, 0, 12]) {
    tubo(eje, 6.8, 7.6, pin ? cobre : acero, x);
    tubo(eje, 7, 1.5, grafito, x - 2);
  }
  const pts = Array.from({ length: 62 }, (_, i) => {
    const a = (10 * Math.PI * i) / 61;
    return new T.Vector3(i / 61, 3.9 * Math.sin(a), 3.9 * Math.cos(a));
  });
  const spring = pieza(g, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 65, 0.77, 6, false), cobre);
  const mark = pieza(
    g,
    new T.BoxGeometry(63, 1.1, 23),
    new T.MeshBasicMaterial({ color: 0x243f51, transparent: true, opacity: 0.76 }),
    0,
    -8,
    0,
  );
  const edge = new T.LineSegments(
    new T.EdgesGeometry(mark.geometry),
    new T.LineBasicMaterial({ color: 0x71ecfc }),
  );
  mark.add(edge);
  g.traverse((m) => (m.userData.pieza = id));
  g.scale.setScalar(pin ? 0.82 : 1.08);
  function mover(f, seleccion) {
    eje.position.x = -9 + 15 * f;
    spring.position.x = eje.position.x + 16;
    spring.scale.x = 24.7 - spring.position.x;
    mark.visible = seleccion;
    g.scale.setScalar(seleccion ? 1.27 : pin ? 0.8 : 1.04);
  }
  return { g, mover, eje };
}

// El arco de circulación sobre la abertura derecha representa el convertidor
// externo. El cambio TCC invierte el muestreo sobre ese mismo arco.
function rueda() {
  const g = new T.Group();
  g.position.copy(vec(705, 7, 130));
  const dark = metal(0x202c45),
    disk = metal(0x718197),
    borde = metal(0x9295be);
  cilindro(g, 69, 10, dark);
  for (const [r, y, t] of [
    [66, 8, 3],
    [54, 9, 2],
    [26, 11, 2.5],
    [15, 13, 3],
  ]) {
    pieza(g, new T.TorusGeometry(r, t, 10, 60), borde, 0, y).rotation.x = Math.PI / 2;
  }
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12;
    const blade = pieza(g, new T.BoxGeometry(26, 7, 4), disk, 39 * Math.cos(a), 9, 39 * Math.sin(a));
    blade.rotation.y = -a + 0.38;
  }
  cilindro(g, 23, 8, disk, 0, 10);
  cilindro(g, 11, 10, dark, 0, 12);
  return g;
}

export function escena(stage, red, elegir) {
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-500, 500, 350, -350, 1, 6000);
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  const canvas = renderer.domElement;
  stage.prepend(canvas);
  renderer.setPixelRatio(Math.min(1.75, devicePixelRatio));
  const controls = new OrbitControls(camera, canvas);
  controls.minZoom = 0.5;
  controls.maxZoom = 5;
  controls.zoomToCursor = true;
  controls.maxPolarAngle = Math.PI * 0.49;
  const cuerpo = fundicion(),
    rotor = rueda();
  scene.add(cuerpo, rotor, new T.HemisphereLight(0xe9f6ff, 0x7f91ad, 1.8));
  const luz = new T.DirectionalLight(0xfffaf0, 2.2);
  luz.position.set(-1, 3, 2);
  scene.add(luz);
  const tubos = red.pasos.map((p) => {
    const path = curva(p),
      len = path.getLength();
    const geo = new T.TubeGeometry(path, Math.max(12, Math.ceil(len / 4)), 4.9, 10);
    const mat = new T.MeshPhongMaterial({ specular: 0x5d646b, shininess: 18 });
    const tube = pieza(scene, geo, mat);
    const arrow = pieza(scene, new T.ConeGeometry(9, 16, 12), new T.MeshBasicMaterial());
    const progress = 0.65;
    arrow.position.copy(path.getPoint(progress));
    arrow.quaternion.setFromUnitVectors(Y, path.getTangent(progress));
    return { path, len, tube, arrow };
  });
  const mechanisms = Object.fromEntries(
    Object.entries(ejes).map(([id, origen]) => {
      const m = carrete(id, origen);
      scene.add(m.g);
      return [id, m];
    }),
  );
  const salidas = new Set([
    ...Object.keys(puertos).filter((id) => red.nodos[id].tipo === "camara"),
    "CARTER",
    "BOMBA",
    "LINEA",
    "LUBE",
    "ESC",
    "SOL2",
    "EPCB",
  ]);
  const bocas = {};
  const portMat = metal(0x98aec5);
  for (const [id, coords] of Object.entries(puertos)) {
    const g = new T.Group();
    scene.add(g);
    g.position.copy(posicion(coords));
    const r = salidas.has(id) ? 10 : 6;
    cilindro(g, r + 1, 9, portMat);
    const dot = cilindro(g, r - 2, 11, new T.MeshBasicMaterial());
    if (salidas.has(id)) {
      cilindro(g, 6, coords[2], metal(0x4c6177), 0, -coords[2] * 0.5);
      pieza(g, new T.TorusGeometry(r, 1.4, 6, 24), portMat, 0, 5).rotation.x = Math.PI / 2;
    }
    bocas[id] = { g, dot };
  }
  const sparks = new T.InstancedMesh(
    new T.SphereGeometry(6.9, 10, 8),
    new T.MeshBasicMaterial({ color: 0xfffdf7 }),
    1024,
  );
  sparks.frustumCulled = false;
  sparks.instanceMatrix.setUsage(T.DynamicDrawUsage);
  // El fondo y su profundidad se reutilizan mientras la cámara y los
  // conductos no cambian. Los puntos 3D permanecen ocultos tras los metales.
  const movimientos = new T.Scene(),
    copia = new T.Scene();
  const fondo = new T.WebGLRenderTarget(1, 1, { samples: 4, depthTexture: new T.DepthTexture(1, 1) });
  fondo.texture.colorSpace = T.SRGBColorSpace;
  const plano = new T.ShaderMaterial({
    uniforms: { imagen: { value: fondo.texture }, profundidad: { value: fondo.depthTexture } },
    vertexShader: `varying vec2 tex;void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `uniform sampler2D imagen,profundidad;varying vec2 tex;
      void main(){
        gl_FragColor=texture2D(imagen,tex);
        gl_FragDepth=texture2D(profundidad,tex).r;
        #include <colorspace_fragment>
      }`,
  });
  pieza(copia, new T.PlaneGeometry(2, 2), plano).frustumCulled = false;
  movimientos.add(sparks, luz.clone(), scene.children.find((o) => o.isHemisphereLight).clone());
  renderer.autoClear = false;
  const matrix = new T.Matrix4(),
    vector = new T.Vector3();
  const rotulos = document.createElement("div");
  rotulos.className = "rotulos";
  stage.append(rotulos);
  const labels = new Map();
  const colocar = (id, text, where, cls = "") => {
    const el = document.createElement("span");
    el.textContent = text;
    el.className = cls;
    rotulos.append(el);
    labels.set(id, { el, where });
  };
  for (const [id, text] of Object.entries({
    BOMBA: "Bomba",
    LINEA: "Línea",
    OSA: "OSA",
    FWD: "FWD",
    LUBE: "Lubricación",
    CARTER: "Cárter",
  })) {
    colocar(id, text, posicion(puertos[id]));
  }
  colocar("TC", "Convertidor", vec(705, 48, 130), "tc");
  colocar("focus", "", vec(0, 0, 0), "focus");
  let transicion = false,
    dirty = true,
    vista = "3d",
    config,
    estado,
    recientes = [],
    asentado = false;
  const marcados = new Set([
    "principal",
    "manual",
    "v12_45",
    "v23",
    "v34",
    "modTCC",
    "regSol",
    "termostato",
  ]);
  function situar() {
    const w = stage.clientWidth,
      h = stage.clientHeight,
      cajas = [];
    const zona = stage.getBoundingClientRect();
    const avoid = [...document.querySelectorAll(".telemetry,.zoom")].map((el) =>
      el.getBoundingClientRect(),
    );
    camera.updateMatrixWorld();
    for (const id of ["focus", "TC", "BOMBA", "FWD", "LUBE", "CARTER", "OSA", "LINEA"]) {
      const { el, where } = labels.get(id);
      const p = vector.copy(where).project(camera);
      const x = (p.x + 1) * w * 0.5,
        y = (1 - p.y) * h * 0.5 - (id === "TC" ? 0 : id === "focus" ? 26 : 18);
      const wide = el.textContent.length * 3.45 + 11;
      const oculto =
        avoid.some(
          (b) =>
            x + wide > b.left - zona.left - 6 &&
            x - wide < b.right - zona.left + 6 &&
            y < b.bottom - zona.top + 13,
        ) ||
        x < wide ||
        x > w - wide ||
        y < 15 ||
        y > h - 12 ||
        cajas.some(([i, j, r]) => Math.abs(i - x) < r + wide && Math.abs(j - y) < 26);
      el.hidden = oculto;
      if (!oculto) cajas.push([x, y, wide]);
      el.style.transform =
        "translate(-50%,-50%) translate(" + Math.round(x) + "px," + Math.round(y) + "px)";
    }
  }
  function ajustar() {
    const w = Math.max(1, stage.clientWidth),
      h = Math.max(1, stage.clientHeight);
    renderer.setSize(w, h, false);
    fondo.setSize(canvas.width, canvas.height);
    const reserve = w < 625 ? 40 : vista === "planta" ? 48 : 10;
    const scale = Math.min(
      w / (vista === "3d" ? 1050 : 933),
      Math.max(h - reserve, 100) / (vista === "planta" ? 665 : vista === "perfil" ? 437 : 726),
    );
    camera.left = -w / scale / 2;
    camera.right = -camera.left;
    camera.top = (h + reserve) / scale / 2;
    camera.bottom = (-h + reserve) / scale / 2;
    camera.updateProjectionMatrix();
    dirty = true;
  }
  function encuadre(v = vista) {
    vista = v;
    camera.position.set(...{ planta: [0, 1540, 7.01], perfil: [0, 438, 1460], "3d": [405, 1360, 850] }[v]);
    camera.zoom = 1;
    controls.target.set(0, 15, 7);
    controls.update();
    ajustar();
  }
  encuadre();
  new ResizeObserver(ajustar).observe(stage);
  controls.addEventListener("change", () => {
    dirty = true;
  });
  const ray = new T.Raycaster(),
    pointer = new T.Vector2();
  let inicio;
  canvas.addEventListener("pointerdown", (e) => (inicio = [e.clientX, e.clientY]));
  canvas.addEventListener("pointerup", (e) => {
    if (!inicio || Math.hypot(e.clientX - inicio[0], e.clientY - inicio[1]) > 5) return;
    const b = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2);
    ray.setFromCamera(pointer, camera);
    const hits = ray.intersectObjects(
      Object.values(mechanisms)
        .filter((m) => m.g.visible)
        .map((m) => m.g),
      true,
    );
    if (hits.length) elegir(hits[0].object.userData.pieza);
  });

  function decorar(t) {
    recientes = [];
    const activos = new Map();
    const { filtro, seleccion, ruta, referencia, rotulo } = config;
    cuerpo.visible = referencia;
    rotulos.hidden = !rotulo;
    const l = labels.get("focus");
    l.where.copy(posicion(ejes[seleccion]));
    l.el.textContent = seleccion === "v12_45" ? "1–2 / 4–5" : red.componentes[seleccion].nombre;
    for (const f of estado.tramos) {
      const { i, paso: p, familia } = f;
      const { tube, arrow } = tubos[i];
      const et = situacion(f, t);
      const visible = et !== "sin flujo" && et !== "cerrado";
      const foco = ruta ? ruta.has(i) : !filtro || filtro === familia;
      const ver = visible && foco;
      tube.visible = visible;
      arrow.visible = ver && tubos[i].len > 40;
      if (!visible) continue;
      const tono = familias[familia].color;
      tube.material.color.set(ver ? tono : 0x253347).multiplyScalar(ver ? 0.64 : 0.98);
      tube.material.emissive.set(ver ? tono : 0x101825).multiplyScalar(ver ? 0.24 : 0.06);
      arrow.material.color.set(tono).lerp(color(0xffffff), 0.46);
      if (ver) {
        if (!activos.has(p.desde)) activos.set(p.desde, tono);
        activos.set(p.hasta, tono);
        if (animado(et)) recientes.push(tubos[i]);
      }
    }
    for (const [key, { g, dot }] of Object.entries(bocas)) {
      g.visible = activos.has(key) || salidas.has(key);
      dot.material.color.set(activos.get(key) ?? 0x1a2838);
    }
    for (const [id, { g }] of Object.entries(mechanisms)) {
      const conectado = estado.tramos.some(
        (f) =>
          f.paso.via === id &&
          (ruta ? ruta.has(f.i) : !filtro || filtro === f.familia) &&
          (f.alimentado || animado(situacion(f, t))),
      );
      g.visible =
        seleccion === id || (filtro || ruta ? conectado : marcados.has(id) || !!red.componentes[id].bobina);
      if (transicion && g.visible && Math.abs(estado.estados[id].carrera - config.inicio[id]) > 0.001)
        movimientos.add(g);
      else scene.add(g);
    }
    dirty = true;
  }
  function actualizar(r, settings, t) {
    estado = r;
    config = settings;
    asentado = t >= DURACION;
    transicion = true;
    decorar(t);
  }
  function dibujar(reloj, t, carreras, force) {
    if (!estado) return;
    if (!asentado && t >= DURACION) {
      asentado = true;
      decorar(t);
    }
    if (!dirty && (!force || (!recientes.length && !transicion))) return;
    for (const [id, m] of Object.entries(mechanisms)) m.mover(carreras[id], id === config.seleccion);
    if (transicion && t >= 0.85) {
      for (const m of Object.values(mechanisms)) if (m.g.parent === movimientos) scene.add(m.g);
      transicion = false;
      dirty = true;
    }
    let j = 0;
    for (const { path, len } of recientes) {
      // El origen de fase en el extremo de llegada sincroniza colectores comunes.
      const space = 55;
      for (let d = (len + reloj * 84) % space; d < len; d += space) {
        path.getPoint(d / len, vector);
        matrix.makeTranslation(vector.x, vector.y, vector.z);
        sparks.setMatrixAt(j++, matrix);
      }
    }
    sparks.count = j;
    sparks.instanceMatrix.needsUpdate = true;
    if (dirty) {
      renderer.setRenderTarget(fondo);
      renderer.clear();
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      situar();
    }
    renderer.clear();
    renderer.render(copia, camera);
    renderer.render(movimientos, camera);
    dirty = false;
  }
  return {
    actualizar,
    dibujar,
    encuadre,
    zoom(f) {
      camera.zoom = T.MathUtils.clamp(camera.zoom * f, 0.5, 5);
      camera.updateProjectionMatrix();
      dirty = true;
    },
    inspeccion: () => ({
      particulas: sparks.count,
      tramos: tubos.filter((s) => s.tube.visible).length,
      carretes: Object.fromEntries(Object.entries(mechanisms).map(([id, m]) => [id, m.eje.position.x])),
    }),
  };
}
