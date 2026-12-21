const { chromium } = require("playwright");
const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");

(async () => {
  const browser = await chromium.launch({
    executablePath:
      process.env.CHROMIUM || (fs.existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined),
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await browser.newPage({ viewport: { width: 1380, height: 865 }, offline: true });
    p.setDefaultTimeout(150000);
    const errores = [];
    p.on("pageerror", (e) => errores.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errores.push(m.text());
    });
    await p.goto("about:blank#qa");
    await p.setContent(fs.readFileSync(path.join(__dirname, "..", "fase-4.html"), "utf8"));
    const avanzar = (dt) =>
      p.evaluate((t) => {
        hidraulica.avanzar(t);
        return hidraulica.leer();
      }, dt);
    const pulsar = (id) => p.locator("#" + id).evaluate((e) => e.click());
    const poner = (id, v) =>
      p.locator("#" + id).evaluate((e, v) => {
        e.value = String(v);
        e.dispatchEvent(new Event("input"));
      }, v);
    const ver = async (name) => {
      if (process.env.PREVIEW)
        await p.screenshot({
          path: path.join(process.env.PREVIEW, name + ".jpg"),
          type: "jpeg",
          quality: 93,
        });
    };
    let r = await avanzar(3);
    assert.ok(r.mecanica && r.pausa);
    assert.equal(r.marcha, "D4");
    assert.equal(await p.inputValue("#element0"), "int");
    assert.equal(await p.inputValue("#element1"), "direct");
    assert.ok(r.muestra.piezas.direct.holgura > 0 && r.muestra.piezas.direct.holgura < 1);
    await ver("fase-4");
    await pulsar("repeat");
    const mitad = await avanzar(0.925);
    assert.ok(mitad.muestra.simultaneo);
    assert.equal(await p.locator("#applied span").count(), 3);
    await poner("seek", 250);
    r = await avanzar(5);
    assert.ok(r.pausa);
    assert.equal(r.muestra.t, 0.25);
    await poner("window", 0);
    await poner("seek", 500);
    assert.equal((await avanzar(0)).muestra.simultaneo, false);
    await poner("window", 20);
    assert.ok((await avanzar(0)).muestra.simultaneo);
    await poner("window", 12);
    await pulsar("strokeView");
    await pulsar("play");
    r = await avanzar(0.3);
    const holgura = r.muestra.piezas.int.holgura;
    assert.ok(holgura > 0 && holgura < 1);
    await pulsar("g-D3");
    assert.deepEqual((await avanzar(0)).muestra.presiones, r.muestra.presiones);
    assert.deepEqual((await avanzar(2)).activos, ["fwd", "int"]);
    await p.selectOption("#example", "D1 D2");
    assert.equal(await p.locator("#window").isDisabled(), true);
    await avanzar(2);
    await pulsar("g-D3");
    assert.ok((await avanzar(0.925)).muestra.simultaneo);
    await pulsar("pump");
    assert.deepEqual((await avanzar(2)).activos, []);
    await pulsar("pump");
    await avanzar(2);
    await poner("tcc", 100);
    assert.ok((await avanzar(2)).activos.includes("tcc"));
    await p.selectOption("#example", "D3 D4");
    await avanzar(0.592);
    await pulsar("loadView");
    await pulsar("solid");
    await p.waitForFunction(() => document.querySelector("#solid0").width > 300);
    await ver("fase-4-3d");
    for (const k of ["tcc", "low", "coast", "od", "fwd"]) {
      await p.selectOption("#element0", k);
      await avanzar(0.01);
      assert.ok(await p.locator("#solid0").isVisible());
    }
    await pulsar("flat");
    await p.selectOption("#example", "M1 M2");
    assert.equal(await p.inputValue("#element0"), "low");
    assert.equal(await p.inputValue("#element1"), "int");
    await avanzar(2);
    await pulsar("auto");
    const previas = {
      D1: ["fwd"],
      D2: ["fwd", "od"],
      D3: ["fwd", "int"],
      D4: ["fwd", "direct"],
      D5: ["fwd", "direct", "od"],
    };
    let anterior = "D1";
    for (const marcha of ["D2", "D3", "D4", "D5", "D4", "D3", "D2", "D1"]) {
      const inicio = await avanzar(3.8);
      assert.equal(inicio.marcha, marcha);
      assert.deepEqual(inicio.activos, previas[anterior]);
      anterior = marcha;
    }
    await pulsar("auto");
    for (const width of [320, 390, 720, 920]) {
      await p.setViewportSize({ width, height: 790 });
      assert.ok(
        await p.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            document.querySelector("#workbench").scrollWidth <=
              document.querySelector("#workbench").clientWidth,
        ),
        "Ancho " + width,
      );
    }
    await p.setViewportSize({ width: 1040, height: 765 });
    await p.selectOption("#example", "D2 D3");
    await poner("seek", 500);
    await pulsar("panelTrace");
    assert.equal((await avanzar(0)).mecanica, false);
    await p.selectOption("#destination", "ISA");
    const psi = (await avanzar(0)).muestra.presiones.ISA;
    assert.equal(await p.textContent("#portPsi"), psi.toFixed(1) + " psi");
    await pulsar("panelBench");
    assert.ok((await avanzar(0)).muestra.simultaneo);
    assert.deepEqual(errores, []);
    console.log("Cortes, 3D, traslape, secuencia, mandos, recorrido, pausa y móvil verificados sin red.");
  } finally {
    await browser.close();
  }
})();
