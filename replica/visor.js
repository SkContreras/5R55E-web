import * as T from "three";
import { illuminate } from "./luz.js";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { modelo, componentes, vec, canicas } from "./modelo.js";

const $ = (id) => document.getElementById(id),
  stage = $("stage");
const views = {
  montaje: ["Cara del cárter", "Seis solenoides y tapa del servo trasero"],
  canales: ["Cara de canales", "Cuatro canicas en ámbar · Placa retirada"],
  placa: ["Placa separadora", "Ventana del servo y perforaciones visibles"],
  despiece: ["Capas del conjunto", "Separación ilustrativa para inspección"],
};
const model = modelo();
const { root, body, balls, plate, servo, fasteners, actuators, brackets } = model;
const orbit = new T.Group(),
  scene = new T.Scene();
scene.add(orbit);
orbit.add(root);
const camera = new T.OrthographicCamera(-500, 500, 350, -350, 1, 8000);
camera.position.z = 2900;
camera.updateMatrixWorld();
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const separated = illuminate(model);
stage.prepend(renderer.domElement);
let view = "montaje",
  zoom = 1,
  dx = 0,
  dy = 0,
  angle = 0,
  scale = 1,
  tags = false,
  labels = [];
let pending = false;
function draw() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => {
    pending = false;
    paint();
  });
}
function paint() {
  renderer.render(scene, camera);
  for (const [element, group, p] of labels) {
    const u = p.clone().applyMatrix4(group.matrixWorld).project(camera);
    element.style.left = (u.x + 1) * 50 + "%";
    element.style.top = (1 - u.y) * 50 + "%";
  }
}
function annotate() {
  $("tags").replaceChildren();
  labels = [];
  function label(text, group, p, dot = false) {
    const node = document.createElement("span");
    node.className = dot ? "tag dot" : "tag";
    node.textContent = text;
    $("tags").append(node);
    labels.push([node, group, p]);
  }
  if (!tags) return;
  if (view === "montaje") {
    for (const [name, x, z] of componentes) label(name, actuators, vec(x, -80, z));
    label("Servo", servo, vec(701, -65, 143));
  } else if (view === "canales") {
    canicas.forEach(([x, z], i) => label(String(i + 1), balls, vec(x, 0, z - 23), true));
  } else if (view === "placa") {
    label("Servo", plate, vec(701, 4, 143));
    label("Filtro", plate, vec(59, 4, 225));
  } else {
    label("Placa", plate, vec(430, 0, 24));
    label("Cuerpo", body, vec(437, 0, 250));
    label("Tapa", servo, vec(701, -55, 143));
    label("Abrazadera", brackets, vec(340, -80, 100));
  }
}
function fit() {
  const w = stage.clientWidth,
    h = stage.clientHeight;
  const [a, b] = view === "despiece" ? [1070, 1050] : [905, 590];
  const [u, v] = angle % 2 ? [b, a] : [a, b];
  const pad = h > 420 ? 120 : 62;
  scale = Math.min((w - 20) / u, Math.max(60, h - pad) / v);
  camera.left = -w / 2;
  camera.right = w / 2;
  camera.top = h / 2;
  camera.bottom = -h / 2;
  camera.updateProjectionMatrix();
  orbit.scale.setScalar(scale * zoom);
  orbit.position.set(dx, dy - (h < 420 ? -20 : 0), 0);
  draw();
}
function go(id) {
  view = id;
  separated.value = Number(id === "despiece");
  [$("title").textContent, $("detail").textContent] = views[view];
  document
    .querySelectorAll("[data-view]")
    .forEach((el) => el.setAttribute("aria-pressed", String(view === el.dataset.view)));
  for (const group of root.children) {
    group.position.set(0, 0, 0);
    group.visible = true;
  }
  zoom = 1;
  dx = dy = angle = 0;
  root.position.set(0, 0, 0);
  orbit.rotation.set(view === "montaje" ? -Math.PI / 2 : Math.PI / 2, 0, 0);
  if (view === "placa") for (const obj of root.children) obj.visible = obj === plate;
  if (view === "canales") {
    for (const obj of [servo, plate, fasteners, brackets]) obj.visible = false;
  }
  if (view === "montaje") balls.visible = false;
  if (view === "despiece") {
    orbit.rotation.set(0.46, -0.33, 0, "XYZ");
    for (const [group, shift] of [
      [plate, 345],
      [balls, 120],
      [servo, -162],
      [brackets, -205],
      [fasteners, -355],
    ])
      group.position.y = shift;
  }
  if (stage.clientWidth < stage.clientHeight * 0.85 && id !== "despiece") turn();
  annotate();
  fit();
}
function resize() {
  const width = stage.clientWidth,
    height = stage.clientHeight;
  renderer.setSize(width, height, false);
  fit();
}
function turn() {
  angle = (angle + 1) % 4;
  orbit.rotateOnWorldAxis(new T.Vector3(0, 0, 1), Math.PI / 2);
  zoom = 1;
  dx = dy = 0;
  fit();
}
function magnify(factor, x = 0, y = 0) {
  const next = T.MathUtils.clamp(zoom * factor, 0.55, 6);
  dx = x + ((dx - x) * next) / zoom;
  dy = y + ((dy - y) * next) / zoom;
  zoom = next;
  fit();
}
const fingers = new Map();
let pan = false;
stage.oncontextmenu = (e) => e.preventDefault();
stage.onpointerdown = (e) => {
  fingers.set(e.pointerId, new T.Vector2(e.clientX, e.clientY));
  stage.setPointerCapture(e.pointerId);
  pan = e.button === 2 || e.shiftKey;
};
stage.onpointermove = (e) => {
  const old = fingers.get(e.pointerId);
  if (!old) return;
  const pt = new T.Vector2(e.clientX, e.clientY);
  const delta = pt.clone().sub(old);
  if (fingers.size > 1) {
    const other = [...fingers.values()].find((p) => p !== old);
    dx += delta.x / 2;
    dy -= delta.y / 2;
    magnify(pt.distanceTo(other) / Math.max(1, old.distanceTo(other)));
  } else if (pan) {
    dx += delta.x;
    dy -= delta.y;
    fit();
  } else {
    orbit.rotateOnWorldAxis(new T.Vector3(delta.y, delta.x, 0).normalize(), delta.length() * 0.006);
    draw();
  }
  fingers.set(e.pointerId, pt);
};
stage.onlostpointercapture = stage.onpointerup = stage.onpointercancel = (e) => fingers.delete(e.pointerId);
stage.onwheel = (e) => {
  e.preventDefault();
  const rect = stage.getBoundingClientRect();
  magnify(
    Math.exp(-e.deltaY * 0.001),
    e.clientX - rect.left - rect.width / 2,
    rect.top + rect.height / 2 - e.clientY,
  );
};
document.querySelectorAll("[data-view]").forEach((el) => (el.onclick = () => go(el.dataset.view)));
$("sources").onclick = () => $("refs").showModal();
$("close").onclick = () => $("refs").close();
document.querySelectorAll("dialog a").forEach((el) => {
  el.target = "_blank";
  el.rel = "noopener noreferrer";
});
$("turn").onclick = turn;
$("plus").onclick = () => magnify(1.3);
$("minus").onclick = () => magnify(1 / 1.3);
$("reset").onclick = () => go(view);
$("labels").onclick = () => {
  tags = !tags;
  $("labels").setAttribute("aria-pressed", String(tags));
  annotate();
  draw();
};
$("glb").onclick = async () => {
  $("glb").disabled = true;
  try {
    const copy = root.clone();
    copy.traverse((o) => {
      if (o.isMesh) o.material = o.material.standard;
    });
    copy.scale.setScalar(0.00045);
    for (const group of copy.children) {
      group.visible = true;
      group.position.set(0, 0, 0);
    }
    copy.updateMatrixWorld(true);
    const output = await new GLTFExporter().parseAsync(copy, { binary: true });
    const a = document.createElement("a");
    a.download = "5R55E-cuerpo-visual.glb";
    a.href = URL.createObjectURL(new Blob([output], { type: "model/gltf-binary" }));
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 20000);
  } finally {
    $("glb").disabled = false;
  }
};
const start = location.hash.slice(1);
go(Object.hasOwn(views, start) ? start : "montaje");
new ResizeObserver(resize).observe(stage);
resize();
$("status").hidden = true;

// Montar el otro contexto WebGL sólo mientras se usa, sin perder la cámara de la réplica.
$("flow").onclick = () => {
  const frame = document.createElement("iframe");
  frame.title = "Circuito hidráulico 3D";
  frame.srcdoc = VISTA_FLUJO;
  $("flowPane").showModal();
  $("flowPane").append(frame);
};
$("flowPane").onclose = () => $("flowPane").querySelector("iframe")?.remove();
$("back").onclick = () => $("flowPane").close();
