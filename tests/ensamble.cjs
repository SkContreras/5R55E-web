// Ejecutar con Node y Playwright. No se carga ningún recurso externo.
const { chromium } = require("playwright");
const { readFileSync, existsSync } = require("node:fs");
const { join } = require("node:path");

async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined),
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 970, height: 712 } });
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    await page.goto("about:blank#qa");
    await page.evaluate(()=>{window.requestAnimationFrame=()=>0;});
    await page.setContent(readFileSync(join(__dirname, "..", "index.html"), "utf8"), { timeout: 120_000 });
    if (errors.length) throw new Error(errors.join("\n"));
    await page.waitForFunction(() => !!window.qa, null, { timeout: 60000 });
    const info = await page.evaluate(async () => {
      const check = (ok, msg) => {
        if (!ok) throw new Error(msg);
      };
      const near = (x, y, msg) => check(Math.abs(x - y) < 1e-6, msg + " (" + x + " / " + y + ")");
      const part = (name) => qa.master.find((p) => p.n === name);
      const click = (id) => document.getElementById(id).click();
      const tau = 2 * Math.PI;
      check(qa.master.length === 410, "Inventario");
      check(new Set(qa.master.map((p) => p.number)).size === 410, "Numeración");
      check(qa.master.filter((p) => p.mapIndex).length === 28, "Fijaciones Sonnax");
      check(
        qa.master.every((p) => !p.tool && p.size.toArray().every(Number.isFinite)),
        "Dimensiones",
      );
      check(part("Impulsor y cubo").bounds.max.x > part("Engrane impulsor de bomba").bounds.min.x, "Cubo corto");
      near(part("Flecha de salida").size.x, 353 / 71.24390243902438, "Flecha 4×2");
      near(part("Perno de la uña").b.distanceTo(part("Uña de estacionamiento").b), 0, "Pivote");
      check(part("Camisa de entrada").photo.more.length === 2, "Fotos de perfil");
      // Radios de los vértices en la zona donde el eje atraviesa el solar.
      function radialBounds(p, minX, maxX) {
        let lo = Infinity,
          hi = -Infinity;
        const v = p.b.clone();
        for (const mesh of p.r.children) {
          const pos = mesh.geometry.attributes.position;
          mesh.updateMatrix();
          for (let j = 0; j < pos.count; j++) {
            v.fromBufferAttribute(pos, j).applyMatrix4(mesh.matrix).add(p.b);
            if (v.x < minX || v.x > maxX) continue;
            const radius = Math.hypot(v.y, v.z);
            lo = Math.min(lo, radius);
            hi = Math.max(hi, radius);
          }
        }
        check(Number.isFinite(hi), p.n + " no alcanza su asiento");
        return [lo, hi];
      }
      const radius = radialBounds(part("Flecha de salida"), 1.27, 2.49)[1];
      for (const label of ["avance", "baja y reversa"]) {
        const sun = part("Engrane solar · " + label);
        check(radius < radialBounds(sun, 1.27, 2.49)[0], "El eje atraviesa el material del solar");
      }
      // Intersección de un rayo con un flanco. Se toma un diente por periodicidad.
      function radial(points, count, phase) {
        const flank = points.slice(0, points.length / count + 1).map(([x, y]) => [x, y, Math.atan2(y, x)]);
        const period = tau / count,
          start = flank[0][2];
        return (angle) => {
          const a = ((((angle - phase - start) % period) + period) % period) + start;
          let i = 1;
          while (i < flank.length - 1 && flank[i][2] < a) i++;
          const [x, y] = flank[i - 1],
            [u, v] = flank[i];
          return (x * v - y * u) / ((v - y) * Math.cos(a) - (u - x) * Math.sin(a));
        };
      }
      // Muestrear los dos perfiles en ambos sentidos a lo largo de un paso.
      // Se usan unidades de módulo. No certifica tolerancias de fabricación.
      for (const [key, { sun: s, planet: p, ring: r, count }] of Object.entries({
        ...qa.trains,
        pump: { sun: 0, planet: 24, ring: 30 },
      })) {
        const distance = s ? (r + s) / 4 : (r - p) / 2;
        const sun = s && qa.toothProfile(s, s / 2, false, 0);
        const sat = qa.toothProfile(p, p / 2, false, key === "o" ? -0.5 : 0);
        const ring = qa.toothProfile(r, r / 2, true, 0);
        if (s) {
          const satellites = qa.master.filter((m) => m.orbit === key + "c");
          check(satellites.length === count && (r + s) % count === 0, "Distribución " + key);
          for (const m of satellites)
            near(Math.hypot(m.b.y, m.b.z), distance * qa.trains[key].module, "Órbita " + key);
        }
        for (let j = 0; j < 100; j++) {
          const t = (tau * j) / 100;
          const outside = radial(ring, r, (t + Math.PI) / r);
          const inside = s && radial(sun, s, -t / s);
          const pinion = radial(sat, p, t / p);
          for (const [y, z] of sat) {
            const x = distance + Math.cos(t / p) * y - Math.sin(t / p) * z,
              w = Math.cos(t / p) * z + Math.sin(t / p) * y;
            const a = Math.atan2(w, x),
              d = Math.hypot(x, w);
            check((!s || d > inside(a)) && d < outside(a), "Interferencia de satélite " + key);
          }
          for (const [gear, phi] of [
            [sun, -t / s],
            [ring, (t + Math.PI) / r],
          ])
            if (gear) {
              for (const [y, z] of gear) {
                const x = Math.cos(phi) * y - Math.sin(phi) * z - distance,
                  w = Math.cos(phi) * z + Math.sin(phi) * y;
                check(Math.hypot(x, w) > pinion(Math.atan2(w, x)), "Interferencia de flancos " + key);
              }
            }
        }
      }
      qa.chooseSection(4);
      qa.seek(3);
      click("sim");
      click("pause");
      const estados={1:"D1000",2:"D1010",3:"D1100",4:"D0000",5:"D0010",R:"R1000",N:"N1000",P:"P1000"};
      for(const [gear,bits] of Object.entries(estados)){
        qa.shift(gear);
        const limite=performance.now()+20000;
        while(true){
          if(qa.fallo())throw Error(qa.fallo());
          const s=qa.actual()?.c.solicitud;
          if(s&&s.palanca+s.bits===bits)break;
          if(performance.now()>limite)throw Error("Sin respuesta "+gear);
          await new Promise(resolve=>setTimeout(resolve,10));
        }
        qa.actualizar();
        const {c,m}=qa.actual();
        for(const p of qa.master){
          check([p.r.rotation.x,...p.r.position.toArray(),...p.r.scale.toArray(),...p.g.position.toArray()].every(Number.isFinite),"Pose "+p.number);
          if(p.orbit)check(c.pos[+p.number]?.giro===+p.number,"Satélite "+p.number);
          if(p.travel==="band"){
            const held={od:["2","5"],low:["R"],int:["3"]}[p.role].includes(gear);
            check((c.elementos[p.role].F>0)===held,"Aplicación de banda "+p.role+gear);
            near(p.r.scale.y,c.pos[+p.number].esc,"Recorrido de banda "+p.number);
          }
        }
        for (const role of ["fwd", "direct", "coast"]) {
          const plates = qa.master
            .filter((m) => m.travel === "pack" && m.role === role)
            .sort((a, b) => a.b.x - b.b.x);
          for (let j = 1; j < plates.length; j++) {
            const a = plates[j - 1],
              b = plates[j];
            const gap = b.bounds.min.x + b.r.position.x - a.bounds.max.x - a.r.position.x;
            check(gap >= -1e-6, "Discos superpuestos " + role);
            if (c.elementos[role].F > 0) near(gap, 0, "Paquete acoplado " + role);
          }
        }
      }
      near(qa.actual().m.q[228],0,"P desde reposo");
      near(part("Uña de estacionamiento").r.rotation.x, 0, "Posición P");
      click("train");
      qa.actualizar();
      check(qa.get().vis === 24, "Solo trenes");
      click("dis");
      check(qa.get().section === 4 && qa.get().count === 3, "Recuperar despiece");
      qa.seek(0);
      qa.chooseSection(0);
      return { piezas: qa.master.length, marchas: Object.keys(estados).length, perfiles: 4 };
    });
    if (errors.length) throw new Error(errors.join("\n"));
    console.log(info);
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
