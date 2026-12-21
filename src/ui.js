import { Box3, Raycaster, Vector2 } from "three";
import {
  PI,
  boltPlanURL,
  elementNames,
  gearInfo,
  gearKeys,
  pressureSpec,
  sections,
  sourceBase,
  sources,
  trains,
  twoDigits,
} from "./datos.js";
import { actuator, indexParking, integrateAngles, speedsForGear } from "./cinematica.js";
import { allParts, toothProfile } from "./geometria.js";
import {
  applyPose,
  assembly,
  explodedOffsets,
  extensionHousing,
  flexplate,
  fullOffsets,
  impeller,
  indicators,
  inventory,
  lowDrum,
  parkPawl,
  pumpBody,
  valveBody,
} from "./modelo3d.js";
import { attachPhotos, photoKinds } from "./fotos.js";
import {
  axisY,
  byId,
  controls,
  cutPlane,
  drawScene,
  grid,
  mainCamera,
  modelRoot,
  renderer,
  stage,
  vec3,
} from "./escena.js";
import { command, emptyPressure, isActive, oilState, ports, travelFraction } from "./hidraulica.js";
import { exportGLB } from "./glb.js";
import { initBoltPlan } from "./tornillos.js";

function renderPhotoLinks(i) {
  let e = i?.photo;
  (byId("sidePhoto").dataset.key !== i?.number && closeComparison(),
    (byId("photoLink").hidden = !e?.image),
    (byId("pairBtn").hidden = !e?.image),
    (byId("sourceLink").hidden = !e?.url || e?.url === e?.image),
    (byId("noPhoto").hidden = e?.kind !== "s"),
    e?.image
      ? ((byId("photoLink").href = e.image),
        (byId("photoLink").textContent = "Foto · " + photoKinds[e.kind].toLowerCase() + " ↗"),
        (byId("sourceLink").href = e.url))
      : (byId("photoLink").removeAttribute("href"), byId("sourceLink").removeAttribute("href")),
    (byId("allPhotos").textContent = e ? "Índice" : "Fotos de referencia"));
}
function initPhotoIndex(i, e, t, n, s) {
  let r = byId("photoDialog"),
    a = byId("photosList"),
    o = byId("photoSearch"),
    l = byId("grade"),
    c = byId("zone");
  for (let [u, d] of Object.entries(photoKinds))
    l.add(new Option(d + " · " + i.filter((f) => f.photo.kind === u).length, u));
  e.slice(1).forEach(([u], d) => c.add(new Option(u, String(d + 1))));
  function h() {
    let u = t(o.value),
      d = i.filter(
        (g) =>
          (!l.value || g.photo.kind === l.value) &&
          (!c.value || String(g.s) === c.value) &&
          t(g.n + " " + g.ref + " " + g.number + " " + e[g.s][0]).includes(u),
      );
    (a.replaceChildren(), (byId("photoCount").textContent = d.length + " de " + i.length));
    let f = document.createDocumentFragment();
    for (let g of d) {
      let { kind: _, note: m, url: p, image: y } = g.photo,
        x = document.createElement("article");
      ((x.dataset.photo = g.number), (x.className = "photoRow"));
      let v = document.createElement("div"),
        A = document.createElement("b");
      A.textContent = g.number + " · " + g.n;
      let T = document.createElement("small");
      T.textContent = e[g.s][0] + (g.ref ? " · " + g.ref : "");
      let R = document.createElement("p");
      ((R.textContent = m), v.append(A, T, R));
      let z = document.createElement("div"),
        M = document.createElement("button");
      ((M.textContent = "Aislar en 3D"),
        M.addEventListener("click", () => {
          (r.close(), n(g));
        }));
      let E = document.createElement("strong");
      if (((E.textContent = photoKinds[_]), (E.dataset.kind = _), z.append(E, M), y)) {
        let O = document.createElement("button");
        ((O.textContent = "Comparar"),
          (O.className = "referenceAction"),
          (O.onclick = () => {
            (r.close(), n(g), comparePhoto(g));
          }),
          z.append(O));
      }
      if (p)
        for (let [O, K] of p === y
          ? [["Ver foto ↗", y]]
          : [
              ["Ver foto ↗", y],
              ["Fuente ↗", p],
            ]) {
          let Q = document.createElement("a");
          ((Q.href = K),
            (Q.rel = "noopener noreferrer"),
            (Q.target = "_blank"),
            (Q.textContent = O),
            z.append(Q));
        }
      (x.append(v, z), f.append(x));
    }
    (a.append(f),
      d.length || (a.textContent = "Sin coincidencias. Prueba otra referencia o cambia los filtros."),
      (a.scrollTop = 0));
  }
  for (let u of [o, l, c]) u.oninput = h;
  ((byId("closePair").onclick = closeComparison),
    (byId("closePhotos").onclick = () => r.close()),
    (byId("allPhotos").onclick = () => {
      let u = s();
      if (((o.value = ""), (l.value = ""), (c.value = u?.s || ""), h(), r.showModal(), u?.number)) {
        let d = a.querySelector('[data-photo="' + u.number + '"]');
        (d.classList.add("looking"), d.scrollIntoView({ block: "start" }));
      }
    }));
}
// Una imagen de conjunto se compara con las piezas que aparecen juntas.
// No se cambia lo que el usuario ya desmontó ni el orden del inventario.
let comparison = null;
function companionParts(part) {
  const samePhoto = (p) => p.photo.url === part.photo.url;
  let matches;
  if (part.ref.startsWith("7A103")) matches = (p) => p.ref.startsWith("7A103");
  else if (part.ref === "7C498" || part.ref.startsWith("7C498 ")) matches = (p) => p.ref.startsWith("7C498");
  else if (part.photo.kind === "c" && part.photo.more.length) matches = samePhoto;
  if (!matches) return [part];
  return inventory.filter(matches);
}
function composeComparison(part, index, grouped) {
  const members = companionParts(part);
  const toggle = byId("photoGroup");
  toggle.hidden = members.length < 2;
  toggle.textContent = grouped ? "Solo pieza" : "Mostrar conjunto";
  toggle.onclick = () => composeComparison(part, index, !grouped);
  const photoViews = {
    "7D064": [
      [-2.85, 0.14, 1],
      [2.6, 0.38, 1],
      [-0.03, 0.04, 1],
    ],
    "7A103": [
      [-2.5, 0.51, 1],
      [1.8, 0.34, 1],
      [-0.1, 0.075, 1],
    ],
    7653: [
      [-2.08, 0.64, 1],
      [1.6, 0.51, 1],
      [0.05, 0.085, 1],
    ],
    "7D392": [
      [-1.88, 0.73, 1],
      [1.57, 0.76, 1],
      [0.05, 0.06, 1],
    ],
    "7A153": [
      [-1.34, 0.85, 1],
      [1.83, 0.3, 1],
      [0.37, 0.06, 1],
    ],
    "7C498": [
      [-2.5, 0.56, 1],
      [3.5, 0.21, 1],
      [-0.37, 0.1, 1],
    ],
    "7D044": [
      [2.43, 0.22, 1],
      [-1.15, 0.33, 1],
      [0.07, 0.16, 1],
    ],
  };
  const reference = Object.keys(photoViews).find((ref) => members.some((p) => p.ref.startsWith(ref)));
  comparison = {
    members: new Set(grouped ? members : [part]),
    grouped,
    view: photoViews[reference]?.[index],
  };
  byId("angle").value = "iso";
  layout(false, true);
  frameView(true, true);
}

function closeComparison() {
  let i = byId("sidePhoto");
  i.hidden ||
    ((i.hidden = true),
    byId("photoImage").removeAttribute("src"),
    (byId("photoImage").onerror = byId("photoImage").onload = null),
    byId("workspace3d").classList.remove("pair"),
    delete i.dataset.key);
  if (comparison) {
    comparison = null;
    if (isolated && selected) {
      layout(false, true);
      frameView(true, true);
    }
  }
}
function comparePhoto(i) {
  if (!i?.photo?.image) return;
  let e = byId("sidePhoto"),
    t = byId("photoImage"),
    n = byId("photoState");
  if (e.dataset.key === i.number) {
    closeComparison();
    return;
  }
  let { note: s, kind: r, url: a, image: o } = i.photo;
  ((e.dataset.key = i.number),
    (byId("pairTitle").textContent = i.n),
    (byId("pairType").textContent = "Foto · " + photoKinds[r]),
    (byId("pairNote").textContent = s),
    (byId("pairSource").href = a),
    (byId("pairRaw").href = o),
    byId("workspace3d").classList.add("pair"),
    (e.hidden = false),
    (n.textContent = "Cargando foto externa…"),
    (n.hidden = false),
    (t.hidden = true),
    (t.onload = () => {
      ((n.hidden = true), (t.hidden = false));
    }),
    (t.onerror = () => {
      ((n.hidden = false),
        (t.hidden = true),
        (n.textContent = "El servidor no mostró la imagen. Prueba los enlaces de foto y fuente."));
    }),
    (t.alt = i.n + " · referencia de " + photoKinds[r].toLowerCase()),
    (t.src = o));
  composeComparison(i, 0, true);
  const photos = [o, ...(i.photo.more || [])];
  const strip = byId("photoAngles");
  strip.replaceChildren();
  strip.hidden = photos.length === 1;
  if (!strip.hidden)
    photos.forEach((url, index) => {
      const btn = document.createElement("button");
      btn.textContent = "Foto " + (index + 1);
      btn.setAttribute("aria-pressed", String(index === 0));
      btn.classList.toggle("on", index === 0);
      btn.onclick = () => {
        for (const item of strip.children) {
          item.classList.toggle("on", item === btn);
          item.setAttribute("aria-pressed", String(item === btn));
        }
        n.textContent = "Cargando foto externa…";
        n.hidden = false;
        t.hidden = true;
        t.src = url;
        t.alt = i.n + " · foto " + (index + 1);
        byId("pairRaw").href = url;
        composeComparison(i, index, comparison.grouped);
      };
      strip.append(btn);
    });
}

attachPhotos(inventory);
initPhotoIndex(
  inventory,
  sections,
  normalizeSearch,
  (i) => {
    (chooseSection(i.s),
      selectPart(i, true),
      isolated || byId("solo").click(),
      innerWidth <= 820 && byId("stage").scrollIntoView({ block: "start" }));
  },
  () => selected,
);

byId("sources").innerHTML = sources
  .map(
    ([i, e]) =>
      '<a target="_blank" rel="noopener" href="' +
      (typeof e == "number" ? sourceBase + e : e) +
      '">' +
      i +
      " ↗</a>",
  )
  .join(" ");

let oil,
  filling = false,
  paintTime = 0;
function refreshOil(dt = 0) {
  const cmd = command(selectedGear, byId("selector").value, byId("lockup").checked);
  oil = oilState(cmd, +byId("rpm").value, +byId("load").value / 100, +byId("slip").value / 100, oil, dt);
  filling = !oil.settled;
  return oil;
}
function showOil() {
  const { cmd, engine, pump, aux, line, epc, bypass, used, drain, p } = oil;
  const fmt = (x) => x.toFixed(1).replace(".", ",");
  const ref = oil.source.spec.idle;
  const moving = /^[1-5]$/.test(cmd.gear);
  const blocked = cmd.selector === "OFF" || cmd.manual;
  byId("linePressure").textContent = fmt(line);
  byId("epcPressure").textContent = fmt(epc);
  byId("pumpFlow").textContent = fmt(pump);
  byId("oilMode").textContent = !pump
    ? "Bomba parada"
    : oil.waiting
      ? "Descarga"
      : filling
        ? "Llenado"
        : "Regulado";
  byId("oilMode").classList.toggle("warn", !pump || filling);
  byId("manualRange").textContent =
    cmd.range === "M1" ? "1 manual" : cmd.range === "M2" ? "2 manual" : cmd.range;
  byId("oilReference").textContent =
    cmd.range === "P"
      ? "Ford no especifica P en esta tabla. Se usa N como aproximación."
      : "Ford a 1000 rpm · " +
        cmd.range.replace("M", "") +
        " · línea " +
        ref[2] +
        "–" +
        ref[3] +
        " psi · EPC " +
        ref[0] +
        "–" +
        ref[1] +
        " psi";
  byId("oilBranches").textContent =
    fmt(aux) +
    " L/min a convertidor, enfriador y lubricación · " +
    fmt(used) +
    " a cámaras · " +
    fmt(bypass) +
    " al retorno del regulador · " +
    fmt(drain) +
    " a descarga.";
  byId("loadRead").textContent = byId("load").value + " %";
  byId("slipRead").textContent = Math.round((1 - (engine ? oil.turbine / engine : 1)) * 100) + " %";
  byId("slip").disabled = travelFraction("tcc", oil) === 1;
  byId("lockup").disabled = !(moving && !cmd.manual && +cmd.gear >= 3);
  byId("load").disabled = !moving && cmd.gear !== "R";
  byId("tccNote").textContent = cmd.routes.tcc ? "PWM solicitado" : "Sin bloqueo";
  for (const key of ports) {
    const row = byId("ch-" + key);
    row.children[1].value = p[key];
    row.children[2].textContent = fmt(p[key]);
    row.classList.toggle("fed", cmd.routes[key] && line > 0 && !oil.waiting);
    row.title = cmd.routes[key] ? "Presión de aplicación estimada, en psi" : "Descarga al cárter";
  }
  for (const btn of byId("gears").children)
    btn.disabled =
      (btn.dataset.gear === "5" && blocked) ||
      (cmd.manual && /^\d$/.test(btn.dataset.gear) && btn.dataset.gear !== cmd.gear);
  byId("cycle").disabled = cmd.manual;
  byId("cycle").textContent = cycling ? "■ Ciclo" : cmd.selector === "OFF" ? "▶ 1–4" : "▶ 1–5";
}

let savedView = null,
  trainsOnly = false,
  sectionId = 0,
  simulating = false,
  viewMode = "cut",
  selected = null,
  isolated = false,
  spread = 0,
  removed = new Set(),
  servoTest = false,
  autoStep = 0,
  stepDirection = 1,
  nextStepAt = 0,
  selectedGear = "1",
  running = true,
  cycling = false,
  shiftTime = 0,
  labelsEnabled = false,
  dirty = true,
  cameraGoal = null,
  angles = {},
  lastTime = 0;
let stepTime = 0,
  movingPart = null,
  stepMessage = null;

function sectionParts(i) {
  return i === 0 ? inventory : inventory.filter((e) => e.s === i);
}
function listedParts() {
  return servoTest
    ? allParts.filter((i) => i.s === 8 && (i.tool || i.travel === "rear"))
    : sectionParts(sectionId);
}
let ratios = speedsForGear("1");
refreshOil();

const cameraViews = {
  iso: [-0.455, 0.345, 1],
  side: [0, 0, 1],
  bottom: [0, -1, 0.001],
  top: [0, 1, 0.001],
  front: [-1, 0, 0],
  back: [1, 0, 0],
};
function frameView(i = false, e = false) {
  let t = cameraViews[byId("angle").value];
  if (viewMode === "full" && byId("angle").value === "iso" && !sectionId) t = [-0.625, 0.395, 1];
  isolated &&
    selected &&
    byId("angle").value === "iso" &&
    ([1, 2, 3, 4, 5, 6, 11].includes(selected.s)
      ? (t = [["7A360", "7D044", "7L669"].includes(selected.ref) ? 1.23 : -1.23, 0.48, 0.82])
      : selected.ref === "7D189"
        ? (t = [-0.13, 0.88, 1])
        : selected.ref === "7D021"
          ? (t = [-0.94, 0.14, -0.52])
          : selected.ref === "7D029"
            ? (t = [-0.16, 1, 0.2])
            : selected.ref === "7Z409"
              ? (t = [0.57, 0.36, -1])
              : selected.ref === "7A008"
                ? (t = [0, 1, 0.001])
                : [8, 9, 10].includes(selected.s) &&
                  (t = [-0.265, selected.ref === "7A098" ? 1 : -1, 0.453]));
  if (isolated && comparison?.view && byId("angle").value === "iso") t = comparison.view;
  let n = i ? vec3(...t).normalize() : mainCamera.position.clone().sub(controls.target).normalize();
  n.length() || (n = vec3(...cameraViews.iso).normalize());
  let s = new Box3(),
    r = [];
  if (trainsOnly) {
    let d = Math.max(6.88, 3.86 / (Math.tan((mainCamera.fov * PI) / 360) * mainCamera.aspect));
    ((cameraGoal = { target: vec3(), pos: n.multiplyScalar(d) }),
      e &&
        (mainCamera.position.copy(cameraGoal.pos),
        controls.target.set(0, 0, 0),
        controls.update(),
        (cameraGoal = null)),
      (dirty = true));
    return;
  }
  for (let d of allParts)
    if (d.wanted) {
      let f = d.local.clone().translate(d.target);
      if (simulating && (d.orbit || d.bank)) {
        let g = Math.hypot(d.b.y, d.b.z) + d.size.y / 2;
        ((f.min.y = f.min.z = -g), (f.max.y = f.max.z = g));
      }
      (s.union(f), r.push(f));
    }
  if (s.isEmpty()) {
    for (let d of listedParts()) (s.union(d.bounds), r.push(d.bounds));
    if (s.isEmpty()) return;
  }
  let a = s.getCenter(vec3()),
    o = vec3().crossVectors(axisY, n).normalize(),
    l = vec3().crossVectors(n, o),
    c = 0.3,
    h = Math.tan((mainCamera.fov * PI) / 360),
    u = h * mainCamera.aspect;
  for (let d of r)
    for (let f = 0; f < 8; f++) {
      let g = vec3(f & 1 ? d.max.x : d.min.x, f & 2 ? d.max.y : d.min.y, f & 4 ? d.max.z : d.min.z).sub(a);
      c = Math.max(
        c,
        g.dot(n) +
          Math.max(
            (Math.abs(g.dot(o)) / u) * 1.135,
            (Math.abs(g.dot(l)) / h) * (sectionId || isolated ? 1.22 : 1.41),
          ),
      );
    }
  if (
    !trainsOnly &&
    !sectionId &&
    !isolated &&
    Math.abs(n.z) > 0.68 &&
    spread < 0.45 &&
    Math.abs(n.y) < 0.5
  ) {
    let d = mainCamera.aspect > 1.14 ? 0.785 : 0.95;
    ((c *= d), a.addScaledVector(o, -0.49 * Math.sign(n.z) * Math.min(1, Math.abs(n.x) * 2.8)));
  }
  (Math.abs(n.y) > 0.999 && ((n.x = 0), (n.z = 1e-4), n.normalize()),
    (cameraGoal = { target: a, pos: a.clone().addScaledVector(n, c) }),
    e &&
      (mainCamera.position.copy(cameraGoal.pos),
      controls.target.copy(a),
      controls.update(),
      (cameraGoal = null)),
    (dirty = true));
}
function resize() {
  let i = stage.clientWidth,
    e = stage.clientHeight;
  (renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65)),
    renderer.setSize(i, e, false),
    (mainCamera.aspect = i / e),
    mainCamera.updateProjectionMatrix(),
    frameView(true, true));
}
function updateMaterials() {
  for (let i of allParts)
    for (let e of Object.values(i.mats)) {
      let t = simulating && isActive(i, oil),
        n = i === selected && !isolated,
        s = !!(trainsOnly && i.train?.carrier && !n);
      (e.transparent !== s &&
        ((e.transparent = s), (e.opacity = s ? 0.145 : 1), (e.depthWrite = !s), (e.needsUpdate = true)),
        e.emissive.setHex(n ? 16749086 : t ? 52391 : 0),
        (e.emissiveIntensity = n ? 0.75 : t ? 0.53 : 0));
      const sectionCut = e.userData.cut && ![7, 8].includes(sectionId);
      const r =
        !trainsOnly &&
        viewMode === "cut" &&
        !isolated &&
        !n &&
        !servoTest &&
        spread < 0.03 &&
        (sectionId ? sectionCut : !i.orbit && !i.n.startsWith("Engrane solar"));
      r !== (e.clippingPlanes?.length === 1) &&
        ((e.clippingPlanes = r ? [cutPlane] : []), (e.needsUpdate = true));
    }
  dirty = true;
}
function layout(i = false, e = false) {
  for (const marker of indicators) marker.visible = trainsOnly;
  let t = listedParts(),
    n = new Set(t),
    s = sectionId ? explodedOffsets(sectionId, t) : fullOffsets;
  for (let r of allParts) {
    let a =
      isolated && comparison
        ? comparison.members.has(r)
        : n.has(r) &&
          (!isolated || r === selected) &&
          (servoTest || simulating || isolated || !removed.has(r.id) || r === movingPart);
    if (
      ((!sectionId || simulating) &&
        viewMode === "inside" &&
        r !== selected &&
        !isolated &&
        (r.outer || r.fast || r.s === 10 || r.s === 12 || r === flexplate) &&
        (a = false),
      sectionId === 9 &&
        viewMode === "inside" &&
        (r === valveBody || r.n.includes("Junta") || r.n === "Placa separadora") &&
        r !== selected &&
        !isolated &&
        (a = false),
      (r.wanted = a),
      trainsOnly && simulating && (a = !!r.train),
      (r.g.rotation.y = trainsOnly && r.train ? -PI / 2 : 0),
      !a)
    ) {
      r.g.visible = false;
      continue;
    }
    (r.target.copy(r.b),
      !simulating && !servoTest && !isolated && r.target.addScaledVector(s.get(r), spread),
      r === movingPart &&
        !isolated &&
        r.target.addScaledVector(r.dir, Math.max(0.87, Math.min(3.9, r.size.length() * 0.751))),
      (!r.g.visible || e || r.init) && (r.g.position.copy(r.target), (r.init = false)),
      (r.g.visible = true),
      simulating || ((r.r.rotation.x = 0), r.r.position.set(0, 0, 0), r.r.scale.setScalar(1)));
  }
  ((byId("kinematics").hidden = !trainsOnly),
    (byId("labelButton").disabled = trainsOnly),
    (grid.visible =
      !trainsOnly && !sectionId && !isolated && spread < 0.075 && byId("angle").value !== "bottom"),
    updateMaterials(),
    i && frameView(false, e),
    (dirty = true));
}
function exportCSV() {
  let i = [
      [
        "ID",
        "Sección",
        "Pieza del modelo",
        "Referencia base o de conjunto",
        "Página ATSG",
        "Posición Sonnax",
        "Largo nominal mm",
        "Fuente de referencia",
        "Base de verificación",
        "Estado del visor",
        "Verificado físicamente",
        "Evidencia fotográfica",
        "Página de la foto",
        "URL de la foto",
        "Comparación visual",
      ],
      ...listedParts().map((n) => [
        n.number || "Útil",
        sections[n.s][0],
        n.n,
        n.ref,
        n.page,
        n.mapIndex || "",
        n.mm || "",
        n.mapIndex ? boltPlanURL : n.source || sourceBase + n.page,
        n.mapIndex ? "Medida y posición de referencia" : n.source ? "Catálogo" : "Esquema",
        n.tool ? "Prueba" : removed.has(n.id) ? "Retirada" : "En su lugar",
        "",
        n.photo ? photoKinds[n.photo.kind] : "Útil",
        n.photo?.url || "",
        n.photo?.image || "",
        n.photo?.note || "",
      ]),
    ],
    e = URL.createObjectURL(
      new Blob(
        [
          "\uFEFF" +
            i.map((n) => n.map((s) => '"' + String(s).replaceAll('"', '""') + '"').join(",")).join(`\r
`),
        ],
        { type: "text/csv;charset=utf-8" },
      ),
    ),
    t = document.createElement("a");
  ((t.href = e),
    (t.download = "5R55E_lista_" + twoDigits(sectionId) + ".csv"),
    t.click(),
    setTimeout(() => URL.revokeObjectURL(e), 15e3));
}
byId("csv").onclick = exportCSV;
function normalizeSearch(i) {
  return i
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
}
function renderList() {
  let i = normalizeSearch(byId("find").value);
  byId("list").innerHTML =
    listedParts()
      .filter((e) => normalizeSearch(e.n + " " + e.ref + " " + e.number + " " + sections[e.s][0]).includes(i))
      .map(
        (e) =>
          '<button data-i="' +
          e.id +
          '"><small>' +
          (e.number || "Útil") +
          "</small>" +
          e.n +
          "<em>" +
          (e.ref || "").split(" ·")[0] +
          "</em></button>",
      )
      .join("") || '<p style="padding:12px">Sin resultados en esta sección.</p>';
}
function refreshPanel(i = false) {
  let e = listedParts(),
    t = e.filter((s) => removed.has(s.id)).length;
  if (
    ((byId("section").value = sectionId),
    (byId("qty").textContent = servoTest ? "Vista de prueba" : e.length + " piezas"),
    (byId("warning").textContent = servoTest
      ? "Puente, reloj y resorte para medir el recorrido. Retira las herramientas y el resorte antes del montaje final."
      : sections[sectionId][2]),
    (byId("test").hidden = simulating || sectionId !== 8),
    (byId("test").textContent = servoTest
      ? "Volver al montaje final"
      : "Ver resorte y herramienta de prueba"),
    (byId("vbLinks").hidden = sectionId !== 9),
    (byId("disBottom").hidden = simulating || servoTest),
    (byId("driveBottom").hidden = !simulating),
    (byId("assemblyPanel").hidden = simulating),
    (byId("simulation").hidden = !simulating),
    byId("dis").classList.toggle("on", !simulating),
    byId("sim").classList.toggle("on", simulating),
    (byId("inspect").hidden = !(selected || servoTest || isolated || (!simulating && t === e.length))),
    (byId("inspect").innerHTML = selected
      ? "<small>" +
        sections[selected.s][0] +
        (selected.ref ? " · " + selected.ref : "") +
        "</small>" +
        selected.n
      : servoTest
        ? "Medición temporal · ATSG 111–112"
        : "Sección vacía · Pulsa Armar"),
    (byId("hint").textContent = isolated
      ? "Vista aislada · Doble clic para volver"
      : innerWidth < 750
        ? "Gira con un dedo · Usa dos para ampliar"
        : "Arrastra para girar · Rueda para acercar · Clic en una pieza"),
    (simulating || !isolated) && closeComparison(),
    simulating)
  ) {
    renderSimulation();
    return;
  }
  ((byId("which").textContent = selected
    ? selected.number
      ? "N.º " + selected.number + (removed.has(selected.id) ? " · Retirada" : " · En su lugar")
      : "Útil temporal"
    : servoTest
      ? "Herramienta de medición"
      : "Despiece interactivo"),
    (byId("name").textContent = selected
      ? selected.n
      : servoTest
        ? "Resorte D4ZZ-7D031-A"
        : sectionId
          ? sections[sectionId][0]
          : "12 secciones · " + assembly.length + " piezas"),
    (byId("desc").textContent = selected
      ? selected.note
      : servoTest
        ? "El manual indica un recorrido de 3 a 5.6 mm. Esta vista solo ilustra la medición."
        : sectionId
          ? "Selecciona una pieza para consultar su función y referencia."
          : "Representación didáctica 4×2. Comprueba la placa de tu caja antes de usar el manual para repararla."),
    (byId("ref").textContent = selected ? selected.ref || "Sin código" : ""),
    renderPhotoLinks(selected),
    (byId("solo").hidden = !selected),
    (byId("solo").textContent = isolated ? "Volver al conjunto" : "Aislar"),
    (byId("do").hidden = !selected || servoTest),
    (byId("do").textContent = selected && removed.has(selected.id) ? "Colocar" : "Quitar"));
  let n = selected ? selected.page : servoTest ? 112 : sections[sectionId][1];
  ((byId("page").href = selected?.mapIndex ? boltPlanURL : selected?.source || sourceBase + n),
    (byId("page").textContent = selected?.mapIndex
      ? "Sonnax ↗"
      : selected?.source
        ? "Catálogo ↗"
        : "ATSG p. " + n + " ↗"),
    (byId("exp").textContent = Math.round(spread * 100) + " %"),
    (byId("explode").value = Math.round(spread * 100)),
    (byId("progress").max = e.length),
    (byId("progress").value = t),
    (byId("stepCount").textContent = t + " / " + e.length + " retiradas"),
    (byId("event").textContent =
      stepMessage || "Siguiente · " + (e.find((s) => !removed.has(s.id))?.n || "Sección desmontada")),
    (byId("back").disabled = !t),
    (byId("next").disabled = t === e.length),
    (byId("play").textContent = autoStep ? "\u2161 Pausa" : "\u25B6 Auto"));
  for (let s of byId("list").children)
    if (s.dataset.i) {
      let r = +s.dataset.i;
      (s.classList.toggle("on", selected?.id === r),
        s.classList.toggle("gone", removed.has(r)),
        i &&
          selected?.id === r &&
          (byId("list").scrollTop =
            s.offsetTop - byId("list").firstElementChild.offsetTop - byId("list").clientHeight * 0.35));
    }
}
function stopSteps() {
  ((autoStep = 0), (movingPart = null), (stepMessage = null));
}
function selectPart(i, e = false) {
  (simulating || stopSteps(),
    (selected = i),
    (isolated = !!(isolated && i)),
    refreshPanel(e),
    layout(isolated, isolated),
    !isolated &&
      i &&
      removed.has(i.id) &&
      !simulating &&
      ((isolated = true), refreshPanel(), layout(true, true)));
}
function resetSelection() {
  (stopSteps(),
    (servoTest = false),
    (selected = null),
    (isolated = false),
    (labelsEnabled = false),
    byId("labelButton").classList.remove("on"),
    (byId("find").value = ""),
    byId("tags").replaceChildren());
}
function chooseSection(i) {
  (resetSelection(),
    (sectionId = i),
    (trainsOnly = false),
    byId("train").classList.remove("on"),
    (byId("train").textContent = "Solo trenes"),
    (spread = 0),
    (byId("angle").value = "iso"),
    renderList(),
    refreshPanel(),
    layout(false, true),
    frameView(true),
    renderLabels());
}
function movePart(i, e, t = false) {
  ((isolated = false),
    (selected = i),
    (movingPart = e ? i : null),
    e
      ? removed.add(i.id)
      : (removed.delete(i.id),
        (i.g.visible = true),
        i.g.position.copy(i.b).addScaledVector(i.dir, Math.min(3.35, 0.891 + i.size.length() * 0.5))),
    (stepMessage = (e ? "Retirada · " : "Colocada · ") + i.n),
    (stepDirection = e ? 1 : -1),
    (stepTime = performance.now()),
    refreshPanel(true),
    layout(false),
    (t || !autoStep) && frameView());
}
function stepAssembly(i, e = false) {
  e && stopSteps();
  let t = listedParts(),
    n =
      i > 0
        ? t.find((s) => !removed.has(s.id))
        : t
            .slice()
            .reverse()
            .find((s) => removed.has(s.id));
  if (!n) {
    (stopSteps(), (selected = null), refreshPanel(), layout(true));
    return;
  }
  movePart(n, i > 0, e);
}
function seekAssembly(i) {
  (stopSteps(),
    (isolated = false),
    (selected = null),
    listedParts().forEach((e, t) => {
      t < i ? removed.add(e.id) : removed.delete(e.id);
    }),
    (stepDirection = i === listedParts().length ? -1 : 1),
    refreshPanel(),
    layout(true, true));
}
function renderLabels() {
  if ((byId("tags").replaceChildren(), !(!labelsEnabled || isolated || sectionId || trainsOnly)))
    for (let i of [
      impeller,
      pumpBody,
      allParts.find((e) => e.n === "Corona · OD"),
      allParts.find((e) => e.n === "Cilindro · avance"),
      lowDrum,
      extensionHousing,
    ]) {
      let e = document.createElement("div");
      ((e.className = "tag"),
        (e.textContent = ["Convertidor", "Bomba", "OD", "Avance", "Baja / R", "Salida"][
          byId("tags").childElementCount
        ]),
        (e.dataset.i = i.id),
        byId("tags").appendChild(e));
    }
}
function renderSimulation() {
  let [i, e, , n, s] = gearInfo[selectedGear];
  const t = oil.applied;
  if (oil.cmd.manual) {
    i = oil.cmd.range === "M1" ? "Primera manual" : "Selector 2 · manual";
    n =
      oil.cmd.range === "M1"
        ? "La banda de baja y el embrague de retención permiten freno motor en primera."
        : "La banda intermedia inmoviliza el solar común. Se obtiene la relación de tercera automática con freno motor.";
    s = "El selector manual alimenta avance y retención. La sobremarcha queda inhibida.";
  } else if (oil.cmd.selector === "OFF" && selectedGear === "4") {
    n = "Con la sobremarcha cancelada, SS4 aplica el embrague de retención para dar freno motor en cuarta.";
  }
  if (!oil.pump)
    n =
      selectedGear === "P"
        ? "Bomba parada. La uña de estacionamiento sigue bloqueando la salida."
        : "Sin caudal de bomba. Los embragues y las bandas se liberan.";
  else if (!oil.power)
    n = oil.waiting
      ? "Se descargan los elementos salientes antes de alimentar el nuevo circuito."
      : "Esperando presión suficiente para aplicar los elementos seleccionados.";
  else if (oil.cmd.routes.tcc)
    s = "Con el TCC aplicado, la cubierta y la turbina giran a la misma velocidad.";
  showOil();
  ((byId("modeTitle").textContent = i),
    (byId("driveNote").textContent = n),
    (byId("driveHow").textContent = s),
    (byId("ratio").textContent = e ? Math.abs(e).toFixed(2) + " : 1" : "—"));
  let r = oil.power ? Math.round(oil.turbine) : 0;
  ((byId("out").textContent = e ? Math.round(r / e) : selectedGear === "N" ? "Libre" : "0"),
    (byId("outUnit").textContent =
      selectedGear === "N"
        ? "sin tracción"
        : selectedGear === "P"
          ? "rpm · fija"
          : e < 0
            ? "rpm · inversa"
            : "rpm · avance"),
    (byId("speedOut").textContent = oil.engine + " rpm"),
    (byId("calc").textContent = e
      ? "Con el dentado de estudio la salida gira a " +
        Math.round(ratios.out * r) +
        " rpm. El indicador superior usa la relación nominal."
      : "Salida sin tracción."),
    (byId("kinematics").innerHTML = ["o", "f", "b"]
      .map(
        (o, l) =>
          "<div><b>" +
          ["OD", "Avance", "Baja / R"][l] +
          "</b><span>Solar " +
          Math.round(ratios[o + "s"] * r) +
          "</span><span>Corona " +
          Math.round(ratios[o + "r"] * r) +
          "</span><span>Porta " +
          Math.round(ratios[o + "c"] * r) +
          "</span></div>",
      )
      .join("")));
  byId("calc").textContent = "Turbina " + Math.round(oil.turbine) + " rpm · " + byId("calc").textContent;
  let a = oil.cmd.bits;
  ((byId("solState").innerHTML = a
    .split("")
    .map(
      (o, l) =>
        '<button class="' +
        (o === "1" ? "lit" : "") +
        '" data-ss="SS' +
        (l + 1) +
        '">SS' +
        (l + 1) +
        " " +
        (o === "1" ? "ON" : "OFF") +
        "</button>",
    )
    .join("")),
    (byId("pause").textContent = running ? "\u2161 Pausa" : "\u25B6 Girar"),
    (byId("cycle").disabled = oil.cmd.manual));
  for (let o of byId("gears").children) o.classList.toggle("on", selectedGear === o.dataset.gear);
  for (let o of byId("active").children) o.classList.toggle("lit", t.includes(o.dataset.role));
}
function shift(i, e = false, animate = false) {
  if (i === "M1" || i === "M2" || i === "D4off") {
    byId("selector").value = i === "D4off" ? "OFF" : i;
    i = i === "M1" ? "1" : i === "M2" ? "3" : "4";
  }
  i = command(i, byId("selector").value).gear;
  if (i === "P") indexParking(angles, ratios);
  (e || (cycling = false),
    (selectedGear = i),
    (ratios = speedsForGear(i)),
    refreshOil(animate && running ? 0.001 : 0),
    (shiftTime = performance.now()),
    (selected = null),
    refreshPanel(),
    layout());
}
function setSimulation(i) {
  if (simulating !== i) {
    if (
      (i && (savedView = { section: sectionId, spread: spread, view: viewMode, angle: byId("angle").value }),
      resetSelection(),
      (trainsOnly = false),
      byId("train").classList.remove("on"),
      (byId("train").textContent = "Solo trenes"),
      (simulating = i),
      (cycling = false),
      (running = true),
      (sectionId = 0),
      (byId("angle").value = "iso"),
      simulating)
    ) {
      if (viewMode === "full") {
        viewMode = "cut";
        for (let e of byId("views").children) e.classList.toggle("on", e.dataset.v === viewMode);
      }
    } else {
      if (((angles = {}), savedView)) {
        ((sectionId = savedView.section),
          (spread = savedView.spread),
          (viewMode = savedView.view),
          (byId("angle").value = savedView.angle));
        for (let e of byId("views").children) e.classList.toggle("on", e.dataset.v === viewMode);
      }
      renderList();
    }
    (refreshPanel(), layout(false, true), frameView(true));
  }
}
sections.forEach(([i], e) => byId("section").add(new Option((e ? twoDigits(e) + "  ·  " : "") + i, e)));
byId("section").onchange = () => chooseSection(+byId("section").value);
byId("dis").onclick = () => setSimulation(false);
byId("sim").onclick = () => setSimulation(true);
byId("test").onclick = () => {
  let i = !servoTest;
  (resetSelection(),
    (servoTest = i),
    (spread = 0),
    renderList(),
    refreshPanel(),
    layout(false, true),
    frameView(true));
};
byId("list").onclick = (i) => {
  let e = i.target.closest("button")?.dataset.i;
  e && selectPart(allParts[e - 1]);
};
byId("find").oninput = () => {
  (renderList(), refreshPanel());
};
byId("explode").oninput = () => {
  (stopSteps(),
    (isolated = false),
    (spread = +byId("explode").value / 100),
    layout(true, true),
    refreshPanel());
};
byId("progress").oninput = () => seekAssembly(+byId("progress").value);
byId("next").onclick = () => stepAssembly(1, true);
byId("back").onclick = () => stepAssembly(-1, true);
byId("end").onclick = () => seekAssembly(listedParts().length);
byId("reset").onclick = () => {
  (removed.clear(), (stepDirection = 1), chooseSection(sectionId));
};
byId("play").onclick = () => {
  if (autoStep) {
    (stopSteps(), layout(true), refreshPanel());
    return;
  }
  let i = +byId("progress").value;
  ((autoStep = i === 0 ? 1 : i === listedParts().length ? -1 : stepDirection),
    (nextStepAt = 0),
    (isolated = false),
    (selected = null),
    frameView(),
    refreshPanel());
};
byId("solo").onclick = () => {
  (stopSteps(),
    (isolated = !isolated),
    refreshPanel(),
    layout(false, true),
    frameView(true, true),
    renderLabels());
};
byId("pairBtn").onclick = () => {
  (isolated || byId("solo").click(),
    comparePhoto(selected),
    innerWidth <= 820 && byId("stage").scrollIntoView({ block: "start" }));
};
byId("do").onclick = () => {
  selected && (stopSteps(), movePart(selected, !removed.has(selected.id), true));
};
byId("views").onclick = (i) => {
  if (i.target.dataset.v) {
    (trainsOnly && chooseSection(0), (viewMode = i.target.dataset.v));
    for (let e of byId("views").children) e.classList.toggle("on", e.dataset.v === viewMode);
    layout(true);
  }
};
byId("home").onclick = () => {
  (isolated && ((isolated = false), (selected = null), layout(false, true), refreshPanel()),
    (byId("angle").value = trainsOnly ? "side" : "iso"),
    frameView(true));
};
byId("angle").onchange = () => {
  (layout(), frameView(true));
};
for (let [i, e] of [
  ["plus", 0.74],
  ["minus", 1.34],
])
  byId(i).onclick = () => {
    ((cameraGoal = null),
      mainCamera.position.sub(controls.target).multiplyScalar(e).add(controls.target),
      controls.update(),
      (dirty = true));
  };
byId("labelButton").onclick = () => {
  ((labelsEnabled = !labelsEnabled),
    byId("labelButton").classList.toggle("on", labelsEnabled),
    renderLabels(),
    (dirty = true));
};
byId("gears").innerHTML = gearKeys
  .map((i) => '<button data-gear="' + i + '">' + (isNaN(i) ? i : i + "ª") + "</button>")
  .join("");
byId("gears").onclick = (i) => {
  i.target.dataset.gear && shift(i.target.dataset.gear, false, true);
};
byId("active").innerHTML = Object.entries(elementNames)
  .map(([i, e]) => '<button data-role="' + i + '">' + e + "</button>")
  .join("");
byId("active").onclick = (i) => {
  let e = i.target.dataset.role;
  if (!e) return;
  let t = assembly.find(
    (n) =>
      n.role === e &&
      (n.travel === "band" ||
        n.travel === "clutch" ||
        n.travel === "lockup" ||
        n.role.endsWith("free") ||
        n === parkPawl),
  );
  t &&
    ((trainsOnly || (sectionId && sectionId !== t.s)) && chooseSection(0),
    selectPart(t === selected ? null : t));
};
byId("solState").onclick = (i) => {
  let e = i.target.dataset.ss;
  if (!e) return;
  chooseSection(9);
  let t = assembly.find((n) => n.role === e);
  selectPart(t);
};
byId("train").onclick = () => {
  let i = !trainsOnly;
  (chooseSection(0),
    (trainsOnly = i),
    byId("train").classList.toggle("on", i),
    (byId("train").textContent = i ? "Ver conjunto" : "Solo trenes"),
    i && (byId("angle").value = "side"),
    layout(false, true),
    frameView(true));
};
byId("chambers").innerHTML = ports
  .map(
    (key) =>
      '<button id="ch-' +
      key +
      '" type="button" data-port="' +
      key +
      '"><span>' +
      elementNames[key] +
      '</span><progress max="350" value="0"></progress><output></output></button>',
  )
  .join("");
byId("chambers").onclick = (event) => {
  const key = event.target.closest("button")?.dataset.port;
  if (key)
    byId("active")
      .querySelector('[data-role="' + key + '"]')
      .click();
};
byId("locateOil").onclick = () => {
  chooseSection(2);
  selectPart(pumpBody);
};
byId("selector").onchange = () => shift("12345".includes(selectedGear) ? selectedGear : "1", false, true);
function updateOil() {
  refreshOil(running ? 0.001 : 0);
  tick(0);
  updateMaterials();
  renderSimulation();
  dirty = true;
}
for (const id of ["rpm", "load", "slip", "lockup"]) byId(id).oninput = updateOil;
byId("replay").onclick = () => {
  if (!oil.engine) byId("rpm").value = 1000;
  cycling = false;
  running = true;
  oil.p = emptyPressure();
  refreshOil(0.001);
  tick(0);
  updateMaterials();
  renderSimulation();
  dirty = true;
};
byId("pause").onclick = () => {
  ((running = !running), (shiftTime = performance.now()), renderSimulation());
};
byId("cycle").onclick = () => {
  ((cycling = !cycling), cycling && ((running = true), shift("1", true, true)), renderSimulation());
};
byId("help").onclick = () => {
  (byId("guide").showModal(), autoStep && (stopSteps(), layout(), refreshPanel()));
};
byId("close").onclick = () => byId("guide").close();
controls.addEventListener("start", () => {
  cameraGoal = null;
});
controls.addEventListener("change", () => {
  dirty = true;
});
let raycaster = new Raycaster(),
  pointer = new Vector2(),
  pointerStart = null;
renderer.domElement.addEventListener("pointerdown", (i) => {
  pointerStart = i.isPrimary ? [i.clientX, i.clientY] : null;
});
renderer.domElement.addEventListener("pointerup", (i) => {
  if (
    !pointerStart ||
    Math.hypot(i.clientX - pointerStart[0], i.clientY - pointerStart[1]) > 5 ||
    isolated ||
    i.button !== 0
  )
    return;
  let e = stage.getBoundingClientRect();
  (pointer.set((2 * (i.clientX - e.left)) / e.width - 1, 1 - (2 * (i.clientY - e.top)) / e.height),
    raycaster.setFromCamera(pointer, mainCamera));
  let t = raycaster
      .intersectObjects(
        allParts.filter((s) => s.g.visible).map((s) => s.r),
        true,
      )
      .find((s) => !s.object.material.clippingPlanes?.length || cutPlane.distanceToPoint(s.point) >= 0),
    n = allParts[(t?.object.userData.i || 0) - 1];
  selectPart(selected === n ? null : n || null, true);
});
renderer.domElement.ondblclick = () => {
  isolated && byId("solo").click();
};
window.addEventListener("keydown", (i) => {
  byId("photoDialog").open ||
    byId("boltDialog").open ||
    byId("guide").open ||
    ["INPUT", "SELECT", "BUTTON"].includes(i.target.tagName) ||
    (i.key === "Escape" && ((isolated = false), selectPart(null), frameView()),
    simulating && gearKeys.includes(i.key.toUpperCase()) && shift(i.key.toUpperCase(), false, true),
    !servoTest &&
      !simulating &&
      ["ArrowRight", "ArrowLeft"].includes(i.key) &&
      (stepAssembly(i.key === "ArrowRight" ? 1 : -1, true), i.preventDefault()));
});

// Paso de la simulación heredada. La marcha seleccionada todavía determina las relaciones.
function tick(seconds) {
  if (filling && seconds > 0) {
    const previous = oil.applied.join();
    refreshOil(seconds * 0.22);
    paintTime += seconds;
    if (previous !== oil.applied.join()) updateMaterials();
    if (paintTime >= 0.075 || !filling) {
      renderSimulation();
      paintTime = 0;
    }
  }
  integrateAngles(angles, ratios, oil, seconds, +byId("slow").value);
  applyPose(angles, oil, trainsOnly);
}

function animateFrame(i) {
  requestAnimationFrame(animateFrame);
  let e = Math.min(0.18, (i - lastTime) / 1e3 || 0.016);
  if (((lastTime = i), byId("photoDialog").open || byId("boltDialog").open || byId("guide").open)) return;
  (autoStep && i > nextStepAt && (stepAssembly(autoStep), (nextStepAt = i + 950)),
    simulating &&
      cycling &&
      running &&
      i - shiftTime >= 4e3 &&
      shift(String((+selectedGear % (byId("selector").value === "OFF" ? 4 : 5)) + 1), true, true),
    simulating && (running || dirty) && (tick(running ? e : 0), (dirty = true)));
  let t = 1 - Math.exp(-e * 11);
  if (!simulating) {
    movingPart &&
      !isolated &&
      i - stepTime > 695 &&
      ((movingPart.g.visible = false), (movingPart = null), (dirty = true), autoStep || frameView());
    for (let n of allParts)
      n.g.visible &&
        n.g.position.distanceToSquared(n.target) > 1e-7 &&
        (n.g.position.lerp(n.target, t), (dirty = true));
  }
  if (
    (cameraGoal &&
      (mainCamera.position.lerp(cameraGoal.pos, t),
      controls.target.lerp(cameraGoal.target, t),
      (dirty = true),
      mainCamera.position.distanceToSquared(cameraGoal.pos) < 1e-5 &&
        (mainCamera.position.copy(cameraGoal.pos),
        controls.target.copy(cameraGoal.target),
        (cameraGoal = null))),
    controls.update(),
    !!dirty)
  ) {
    if (labelsEnabled)
      for (let n of byId("tags").children) {
        let s = allParts[+n.dataset.i - 1],
          r = s.g.position
            .clone()
            .add(vec3(0, s.size.y * 0.53, 0))
            .project(mainCamera);
        ((n.hidden = !s.g.visible || r.z > 1),
          (n.style.top = (1 - r.y) * stage.clientHeight * 0.5 - 18 + "px"),
          (n.style.left = (r.x + 1) * stage.clientWidth * 0.5 + "px"));
      }
    (renderer.info.reset(), drawScene(), (dirty = false));
  }
}

byId("export").onclick = async () => {
  let i = byId("export");
  ((i.disabled = true), (i.textContent = "Preparando…"));
  try {
    let e = await exportGLB(),
      t = URL.createObjectURL(new Blob([e], { type: "model/gltf-binary" })),
      n = document.createElement("a");
    ((n.href = t),
      (n.download = "Ford_5R55E.glb"),
      n.click(),
      setTimeout(() => URL.revokeObjectURL(t), 45e3));
  } catch (e) {
    (console.error(e),
      alert("No se pudo exportar el archivo GLB. Cierra otras pestañas y vuelve a intentar."));
  } finally {
    ((i.textContent = "\u2193 GLB"), (i.disabled = false));
  }
};
initBoltPlan(
  inventory,
  (i) => {
    (simulating && setSimulation(false), chooseSection(i.s), (viewMode = "full"));
    for (let e of byId("views").children) e.classList.toggle("on", e.dataset.v === viewMode);
    ((byId("angle").value = "bottom"), selectPart(i, true), layout(false, true), frameView(true, true));
  },
  () => (autoStep && (stopSteps(), layout(), refreshPanel()), selected),
);
renderList();
refreshPanel();
layout(false, true);
resize();
new ResizeObserver(resize).observe(stage);
requestAnimationFrame(animateFrame);
location.hash === "#qa" &&
  (window.qa = {
    parts: allParts,
    master: inventory,
    cam: mainCamera,
    stage,
    model: modelRoot,
    renderer,
    all: assembly,
    speeds: speedsForGear,
    oilState,
    command,
    pressureSpec,
    oil: () => oil,
    trains,
    actuator,
    toothProfile,
    tick,
    exportGLB,
    turn: () => angles,
    step: stepAssembly,
    shift,
    layout,
    frame: frameView,
    chooseSection,
    seek: seekAssembly,
    get: () => ({
      gearKey: selectedGear,
      sim: simulating,
      run: running,
      section: sectionId,
      count: removed.size,
      vis: allParts.filter((i) => i.g.visible).length,
      alone: isolated,
      spread,
      view: viewMode,
      test: servoTest,
      render: renderer.info.render,
    }),
  });
