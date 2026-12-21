const { chromium } = require("playwright");
const { existsSync, readFileSync } = require("node:fs");
const { join } = require("node:path");
(async () => {
  const browser = await chromium.launch({
    executablePath:
      process.env.CHROMIUM || (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined),
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 993, height: 730 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("about:blank#qa");
    await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
    });
    await page.setContent(readFileSync(join(__dirname, "../index.html"), "utf8"), { timeout: 120_000 });
    const result = await page.evaluate(() => {
      function check(ok, msg) {
        if (!ok) throw Error(msg);
      }
      function near(a, b, msg) {
        check(Math.abs(a - b) < 1e-5, msg + " · " + a + " / " + b);
      }
      // Aplicación bajo tracción, cuadro Ford 601. SS1 a SS4 según ATSG p. 7.
      const cases = [
        ["D", "P", "1000", ""],
        ["D", "R", "1000", "direct low"],
        ["D", "N", "1000", ""],
        ["D", "1", "1000", "fwd"],
        ["D", "2", "1010", "fwd od"],
        ["D", "3", "1100", "fwd int"],
        ["D", "4", "0000", "fwd direct"],
        ["D", "5", "0010", "fwd direct od"],
        ["OFF", "1", "1000", "fwd"],
        ["OFF", "2", "1010", "fwd od"],
        ["OFF", "3", "1100", "fwd int"],
        ["OFF", "4", "0001", "fwd direct coast"],
        ["M1", "1", "1001", "fwd coast low"],
        ["M2", "3", "1101", "fwd coast int"],
      ];
      const settings = cases.map(([selector, gear, bits, roles]) => {
        let cmd = qa.command(gear, selector);
        check(cmd.bits === bits && cmd.gear === gear, selector + gear + " solenoides");
        const on = Object.keys(cmd.routes)
          .filter((k) => cmd.routes[k])
          .join(" ");
        check(on === roles, selector + gear + " actuadores " + on);
        const off = qa.oilState(cmd, 0, 1, 0);
        check(!off.line && !off.epc && !off.pump && !off.turbine, "Bomba detenida");
        check(off.applied.join() === (gear === "P" ? "park" : ""), "Sin aplicación a motor parado");
        const idle = qa.oilState(cmd, 1000, 0, 0.1);
        near(idle.line, gear === "R" ? 195 : gear === "N" || gear === "P" ? 97.5 : 95, "Línea a 1000 rpm");
        near(idle.epc, gear === "R" ? 60 : 30, "EPC a 1000 rpm");
        const stall = qa.oilState(cmd, 2300, 1, 1);
        near(stall.turbine, 0, "Turbina calada");
        check(stall.pump > 0, "La bomba depende de la cubierta");
        if (gear !== "P" && gear !== "N") {
          near(stall.line, gear === "R" ? 316 : 245.5, "Referencia a plena carga");
          near(stall.epc, 123, "Referencia EPC");
        }
        for (const key in cmd.routes)
          near(idle.p[key], cmd.routes[key] ? idle.line : 0, "Alimentación " + key);
        return cmd;
      });
      check(qa.command("5", "OFF").gear === "4", "Inhibir OD");
      check(qa.command("1", "M2").gear === "3", "Relación manual 2");
      check(!qa.command("2", "D", true).routes.tcc, "TCC fuera de demostración");
      for (const from of settings)
        for (const to of settings) {
          let oil = qa.oilState(from, 1000, 0, 0.1);
          for (let i = 0; i < 300; i++) {
            oil = qa.oilState(to, 1000, 0, 0.1, oil, 0.01);
            near(oil.pump, oil.aux + oil.bypass + oil.used, "Conservación de caudal");
            check(
              Object.values(oil.p).every((p) => Number.isFinite(p) && p >= 0),
              "Presión negativa",
            );
            for (const [a, b] of [
              ["od", "coast"],
              ["int", "direct"],
              ["low", "int"],
            ]) {
              check(!(oil.p[a] > 8 && oil.p[b] > 8), "Accionamiento incompatible de " + a + " y " + b);
            }
            if (oil.settled) break;
          }
          check(
            oil.settled && oil.power,
            "No estabilizado " + from.range + from.gear + " → " + to.range + to.gear,
          );
        }
      // Una caída sostenida de caudal limita la presión incluso sin cambiar de marcha.
      const fourth = qa.command("4", "D");
      let falling = qa.oilState(fourth, 2000, 1, 0.05);
      for (let i = 0; i < 300; i++) falling = qa.oilState(fourth, 200, 1, 0.05, falling, 0.01);
      check(falling.line < 38 && !falling.power, "Falta de caudal a bajas revoluciones");
      near(falling.p.direct, falling.line, "Descarga de directa al bajar las rpm");
      near(falling.p.fwd, falling.line, "Descarga de avance al bajar las rpm");
      for (let i = 0; i < 300; i++) falling = qa.oilState(fourth, 1000, 0, 0.05, falling, 0.01);
      check(falling.settled && falling.power, "Recuperación de presión");
      const $ = (id) => document.getElementById(id);
      function input(id, val) {
        const el = $(id);
        if (el.type === "checkbox") el.checked = val;
        else el.value = val;
        el.dispatchEvent(new Event(el.tagName === "SELECT" ? "change" : "input"));
      }
      $("sim").click();
      $("pause").click();
      for (const [selector, gear, bits, roles] of cases) {
        input("selector", selector);
        qa.shift(gear);
        qa.tick(0.05);
        check(qa.oil().cmd.bits === bits, "Mandos del visor");
        for (const p of qa.master) {
          if (p.travel === "band")
            near(p.r.scale.y, roles.split(" ").includes(p.role) ? p.appliedScale : 1, p.n);
          if (p.travel === "clutch")
            near(p.r.position.x, roles.split(" ").includes(p.role) ? 0.018 : 0, p.n);
        }
      }
      input("selector", "D");
      qa.shift("4");
      input("slip", 100);
      check(qa.oil().tren.rpm.engine === 1000 && qa.oil().tren.rpm.out === 0, "Calado sin bloquear motor");
      const first = { ...qa.turn() };
      qa.tick(0.11);
      near(qa.turn().in, first.in, "Turbina inmóvil");
      check(qa.turn().engine > first.engine, "La bomba debe girar");
      input("lockup", true);
      qa.tick(0);
      near(qa.oil().turbine, 1000, "TCC");
      near(qa.oil().tren.rpm.out, 1000, "Cuarta con TCC");
      near(qa.oil().tren.rpm.stator, 1000, "Estator libre en acoplamiento");
      near(qa.master.find((p) => p.role === "tcc").r.position.x, -0.009, "Pistón de bloqueo");
      input("rpm", 0);
      qa.tick(0);
      near(qa.oil().line, 0, "Paro desde cuarta");
      input("lockup", false);
      input("rpm", 1000);
      input("slip", 8);
      qa.shift("2");
      $("replay").click();
      qa.tick(0.02);
      check(qa.oil().p.od > 0 && qa.oil().p.od < 95, "Carga gradual del servo");
      for (let i = 0; i < 50; i++) qa.tick(0.1);
      check(qa.oil().settled, "Fin de llenado");
      // Conservar la orden mientras se descarga la cámara del servo OD.
      const original = qa.command("2");
      const falla = qa.oilState({ ...original, routes: { ...original.routes, od: false } }, 1000, 0, 0);
      near(falla.tren.rpm.out, (1000 * 19) / 47, "La misma orden sin OD da reducción de primera");
      qa.shift("2");
      const primeraLectura = qa.oil().tren.rpm.out;
      $("gears").querySelector('[data-gear="3"]').click();
      check(qa.oil().cmd.gear === "3", "Orden de tercera");
      near(qa.oil().tren.rpm.out, primeraLectura, "La orden no adelanta la relación");
      for (let i = 0; i < 50; i++) qa.tick(0.1);
      near(qa.oil().tren.rpm.out, (920 * 19) / 28, "Aplicación física de la intermedia");
      near(Number($("out").textContent), Math.round((920 * 19) / 28), "Salida calculada en pantalla");
      return { combinaciones: cases.length, transiciones: cases.length ** 2 };
    });
    if (errors.length) throw Error(errors.join("\n"));
    console.log(result);
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
