// Validación sin red con un reloj explícito para comparar mitad y fin de carrera.
const { chromium } = require("playwright");
const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
(async () => {
  const browser = await chromium.launch({
    executablePath:
      process.env.CHROMIUM || (fs.existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined),
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const errors = [];
    const page = await browser.newPage({ viewport: { width: 1344, height: 858 }, offline: true });
    page.setDefaultTimeout(150000);
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (e) => {
      if (e.type() === "error") errors.push(e.text());
    });
    await page.goto("about:blank#qa");
    await page.setContent(read("fase-3.html"));
    assert.deepEqual(errors, []);
    const tick = (dt) =>
      page.evaluate((t) => {
        hidraulica.avanzar(t);
        return hidraulica.leer();
      }, dt);
    const click = (selector) => page.locator(selector).evaluate((o) => o.click());
    const input = (id, value) =>
      page.evaluate(
        ([id, value]) => {
          const el = document.getElementById(id);
          el.value = String(value);
          el.dispatchEvent(new Event("input"));
        },
        [id, value],
      );
    const photo = async (key) => {
      if (process.env.PREVIEW)
        await page.screenshot({
          type: "jpeg",
          quality: 92,
          path: path.join(process.env.PREVIEW, key + ".jpg"),
        });
    };
    const inicial = await tick(2);
    assert.equal(inicial.marcha, "D2");
    assert.ok(inicial.particulas > 0);
    assert.equal(inicial.carreras.v12_45, 1);
    assert.equal(Object.keys(inicial.carretes).length, 26);
    await photo("fase-3");
    await click("#g-D1");
    const primera = await tick(2);
    assert.equal(primera.carreras.v12_45, 0);
    await click("#g-D2");
    const mitad = await tick(0.425);
    assert.ok(mitad.tramos.includes("descarga"));
    assert.equal(mitad.carreras.v12_45, 0.5);
    assert.ok(
      mitad.carretes.v12_45 > primera.carretes.v12_45 && mitad.carretes.v12_45 < inicial.carretes.v12_45,
    );
    await click("#play");
    const detenido = await tick(5);
    assert.equal(detenido.tiempo, mitad.tiempo);
    assert.equal(detenido.carretes.v12_45, mitad.carretes.v12_45);
    await click("#play");
    const segunda = await tick(2);
    assert.ok(!segunda.tramos.includes("descarga"));
    assert.ok(segunda.activos.includes("od"));
    await click("#panelTrace");
    await click("[data-view=planta]");
    await tick(0);
    assert.ok(await page.locator("#steps").getByText("→ OSA", { exact: false }).count());
    assert.equal(await page.locator("#feedback").textContent(), "Presión estable · OSA");
    await photo("fase-3-recorrido");
    await click("#panelControls");
    await click("#f-solenoide");
    await click("#SSC");
    const sinSSC = await tick(2);
    assert.equal(sinSSC.carreras.v12_45, 0);
    assert.equal(sinSSC.particulas, 0);
    await click("#f-solenoide");
    await click("#g-D4");
    await input("tcc", 100);
    const bloqueo = await tick(2);
    assert.ok(bloqueo.activos.includes("tcc"));
    await click("#pump");
    const sinBomba = await tick(2);
    assert.equal(sinBomba.particulas, 0);
    assert.equal(sinBomba.linea, 0);
    await click("#pump");
    await click("#odOff");
    assert.ok(await page.locator("#g-D5").isDisabled());
    await click("#g-C3");
    await click("#SSD");
    await click("#auto");
    assert.equal((await tick(3.8)).marcha, "C2");
    await click("#auto");
    await page.setViewportSize({ width: 390, height: 844 });
    await click("[data-view='3d']");
    await tick(2);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await photo("fase-3-movil");
    console.log("Carreras, partículas, pausa, mandos, ruta, secuencia y móvil verificados.");
    await page.goto("about:blank");
    await page.setContent(read("cuerpo-valvulas.html"));
    assert.deepEqual(errors, []);
    await click("#flow");
    const frame = page.frameLocator("#flowPane iframe");
    await frame.locator("#wait").waitFor({ state: "attached" });
    await frame.locator("#wait").waitFor({ state: "hidden" });
    assert.equal(await frame.locator("#gear").textContent(), "D2");
    await click("#back");
    await page.locator("#flowPane iframe").waitFor({ state: "detached" });
    assert.deepEqual(errors, []);
    console.log("Acceso y retorno desde la réplica verificados sin conexión.");
  } finally {
    await browser.close();
  }
})();
