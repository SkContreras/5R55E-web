import { modelo } from "./modelos.js";
import { corte, acabados } from "./cortes.js";
import { muestrear } from "../src/actuadores.js";

const $ = (id) => document.getElementById(id);
const colores = ["#ffbd72", "#60e2e8"];
const porc = (x) => Math.round(x * 100) + " %";
const decimal = (x, n = 1) => x.toFixed(n).replace(".", ",");
const roles = { sale: "Sale", entra: "Entra", mantiene: "Se mantiene" };
const opciones = [
  "D1 D2",
  "D2 D3",
  "D3 D4",
  "D4 D5",
  "D5 D4",
  "D4 D3",
  "D3 D2",
  "D2 D1",
  "N D1",
  "N R",
  "R N",
  "M1 M2",
  "M2 M1",
  "C2 C3",
  "C3 C4",
];
export function banco(nombres, duracion, { buscar, ejemplo, repetir, ajustar, tren }) {
  const modelos = [];
  let solido = false;
  let plan,
    actual,
    carrera = false,
    guia,
    seleccion;
  const nombresLargos = {
    ...nombres,
    fwd: "Embrague de avance",
    direct: "Embrague directo",
    coast: "Embrague de retención",
    low: "Banda baja / reversa",
  };
  const lista = Object.keys(nombres)
    .map((k) => `<option value="${k}">${nombresLargos[k]}</option>`)
    .join("");
  $("cuts").innerHTML =
    acabados +
    colores
      .map(
        (color, i) => `<article class="unit" style="--series:${color}">
   <div class="row unitTitle"><select id="element${i}" aria-label="Actuador ${i + 1}">${lista}</select><b id="role${i}"></b></div>
   <div class="drawing"><canvas hidden id="solid${i}" aria-label="Actuador 3D ${i + 1}"></canvas><svg viewBox="0 0 425 279" role="img" id="diagram${i}"></svg></div>
   <div class="meter"><div class="row"><b id="state${i}"></b><span id="stroke${i}"></span></div>
     <div class="strokeBar"><i id="bar${i}"></i></div>
   </div>
   <div class="metrics">${["apply", "release", "spring", "gap"].map((k) => `<div><span id="${k}Name${i}"></span><b id="${k}Val${i}"></b></div>`).join("")}</div>
 </article>`,
      )
      .join("");
  function vista3d(v) {
    if (v) {
      try {
        for (const i of [0, 1]) modelos[i] ??= modelo($("solid" + i));
      } catch {
        $("explain").textContent =
          "WebGL no está disponible. Puedes seguir estudiando el movimiento en corte.";
        return;
      }
    }
    solido = v;
    $("solid").setAttribute("aria-pressed", v);
    $("flat").setAttribute("aria-pressed", !v);
    for (const i of [0, 1]) {
      $("diagram" + i).style.display = v ? "none" : "";
      $("solid" + i).hidden = !v;
      if (!v) modelos[i]?.(null);
    }
    trazar();
    mostrar(actual);
  }
  $("solid").onclick = () => vista3d(true);
  $("flat").onclick = () => vista3d(false);
  $("endTime").textContent = decimal(duracion, 2) + " s";
  for (const o of opciones) $("example").add(new Option(o.replace(" ", " → "), o));
  $("example").onchange = (e) => {
    if (e.target.value) ejemplo(...e.target.value.split(" "));
    e.target.value = "";
  };
  $("repeat").onclick = repetir;
  $("seek").oninput = (e) => buscar(Number(e.target.value) / 1000);
  $("window").oninput = (e) => ajustar(Number(e.target.value) / 100);
  const rol = (k) => Object.keys(roles).find((r) => plan[r].includes(k));
  const nombreLista = (ids) => ids.map((k) => nombres[k]).join(", ");
  function preparar(nuevo, titulo, conservar = false) {
    plan = nuevo;
    $("shiftLabel").textContent = titulo;
    // Priorizar dos elementos del relevo. Cubrir también el inicio, el
    // retorno de un solo actuador y los cambios sin relevo de carga.
    if (!conservar) {
      const cambiantes = Object.keys(plan.piezas).filter((k) =>
        plan.piezas[k].puertos.some((p) => plan.desde[p] !== plan.hasta[p]),
      );
      const a =
        (plan.sale.includes("int") ? "int" : plan.sale[0]) ??
        plan.mantiene[0] ??
        plan.entra[1] ??
        (plan.entra.length ? null : cambiantes[0]);
      const b =
        (plan.entra.includes("int") ? "int" : plan.entra[0]) ??
        plan.mantiene.find((k) => k !== a) ??
        plan.sale.find((k) => k !== a) ??
        cambiantes.find((k) => k !== a) ??
        "int";
      const primero = a ?? (b === "fwd" ? "od" : "fwd");
      seleccion = [primero, b === primero ? "direct" : b];
      if (!plan.entra.length && !plan.sale.length && cambiantes.length)
        seleccion = [...new Set([...cambiantes, ...seleccion])].slice(0, 2);
    }
    const hayRelevo = plan.entra.length && plan.sale.length;
    $("window").disabled = !hayRelevo || plan.inversion;
    $("windowVal").textContent = $("window").disabled ? "—" : $("window").value + " %";
    const estado = plan.inversion
      ? "Inversión · descarga previa"
      : hayRelevo
        ? "Traslape · " +
          decimal(duracion * (plan.intervalo ? plan.intervalo[1] - plan.intervalo[0] : 0), 3) +
          " s"
        : "Sin relevo de carga";
    $("overlap").textContent = estado;
    $("shiftRoles").replaceChildren();
    for (const [clave, label] of Object.entries(roles)) {
      if (!plan[clave].length) continue;
      const row = document.createElement("p");
      row.textContent = label + " · " + nombreLista(plan[clave]);
      $("shiftRoles").append(row);
    }
    if (!$("shiftRoles").childElementCount) $("shiftRoles").textContent = "Sin elementos con carga.";
    trazar();
  }
  function trazar() {
    if (!$("driveline").hidden) return tren.preparar(plan);
    $("escalaAlta").textContent = "100 %";
    $("escalaBaja").textContent = "0 %";
    $("loadView").setAttribute("aria-pressed", !carrera);
    $("strokeView").setAttribute("aria-pressed", carrera);
    const muestras = Array.from({ length: 101 }, (_, i) => muestrear(plan, i / 100).piezas);
    let trazos = "";
    if (plan.intervalo) {
      const [a, b] = plan.intervalo;
      trazos = `<rect x="${a * 1000}" width="${(b - a) * 1000}" height="100" fill="#9b88ee" opacity=".23"/>
      <path d="M${a * 1000} 0v100M${b * 1000} 0v100" stroke="#c5b0ff" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/>`;
    }
    guia = [];
    seleccion.forEach((id, i) => {
      $("element" + i).value = id;
      $("role" + i).textContent = roles[rol(id)] ?? "Sin carga";
      $("diagram" + i).setAttribute("aria-label", "Corte de " + nombresLargos[id]);
      const [p, q] = plan.piezas[id].puertos;
      $("applyName" + i).textContent = p;
      $("releaseName" + i).textContent = q ?? "Retorno";
      $("springName" + i).textContent = "Resorte";
      $("gapName" + i).textContent = "Holgura";
      const valores = muestras.map((m) => m[id][carrera ? "carrera" : "fraccionCarga"]);
      const d = "M" + valores.map((x, j) => j * 10 + " " + (97 - 94 * x)).join(" ");
      trazos += `<path d="${d}L1000 100H0Z" fill="${colores[i]}" opacity=".072"/>
     <path d="${d}" fill="none" stroke="${colores[i]}" stroke-width="${i ? 2.6 : 3}" vector-effect="non-scaling-stroke" ${i ? 'stroke-dasharray="8 4"' : ""}/>`;
    });
    $("curves").innerHTML = trazos;
    $("explain").textContent = solido
      ? "Arrastra para girar cada conjunto. Usa la rueda para ampliar y pulsa dos veces para centrar. Carreras y tiempos ilustrativos."
      : (carrera
          ? "Carrera del pistón entre topes."
          : "Carga relativa al máximo de cada elemento en este cambio.") +
        (plan.intervalo
          ? " La franja violeta indica carga simultánea de los elementos que entran y salen."
          : "") +
        " Tiempo y holgura ilustrativos.";
  }
  [0, 1].forEach((i) => {
    $("element" + i).onchange = (e) => {
      const id = e.target.value;
      if (seleccion[1 - i] === id) seleccion[1 - i] = seleccion[i];
      seleccion[i] = id;
      trazar();
      mostrar(actual);
    };
  });
  for (const id of ["loadView", "strokeView"])
    $(id).onclick = () => {
      carrera = id === "strokeView";
      trazar();
      mostrar(actual);
    };
  function mostrar(m) {
    actual = m;
    $("seek").value = m.t * 1000;
    $("clock").textContent = decimal(m.t * duracion, 3) + " s";
    $("needle").setAttribute("d", "M" + m.t * 1000 + " 0v100");
    $("overlap").classList.toggle("active", m.simultaneo);
    if (!$("driveline").hidden) return tren.mostrar(m);
    seleccion.forEach((id, i) => {
      const s = m.piezas[id];
      const [a, b] = plan.piezas[id].puertos;
      const p = m.presiones[a],
        q = b ? m.presiones[b] : 0;
      if (guia[i]?.p === p && guia[i].q === q) return;
      guia[i] = { p, q };
      if (solido) modelos[i](id, s, p, q);
      else $("diagram" + i).innerHTML = corte(id, s, p, q);
      $("applyVal" + i).textContent = decimal(p) + " psi";
      $("releaseVal" + i).textContent = b ? decimal(q) + " psi" : "Muelle";
      $("springVal" + i).textContent = decimal(s.resorte) + " eq.";
      $("gapVal" + i).textContent = porc(s.holgura);
      $("stroke" + i).textContent = "Carrera " + porc(s.carrera);
      $("bar" + i).style.width = s.carrera * 100 + "%";
      const c = plan.piezas[id].c;
      const antes = Object.entries(c.pilotos).reduce((r, [k, v]) => r + plan.desde[k] * v, 0);
      $("state" + i).textContent = s.carga
        ? "Carga " + porc(s.fraccionCarga)
        : !s.carrera
          ? "Libre"
          : s.carrera === 1
            ? "En contacto"
            : Math.abs(s.piloto - antes) < 1e-8 || m.t === 1
              ? "Parcial"
              : s.piloto < antes
                ? "En retorno"
                : "Cerrando holgura";
    });
  }
  return { preparar, mostrar };
}
