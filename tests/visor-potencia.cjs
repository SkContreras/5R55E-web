const fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const { chromium } = require("playwright");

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
    p.on("console", (e) => {
      if (e.type() === "error") errores.push(e.text());
    });
    await p.goto("about:blank#qa");
    await p.setContent(fs.readFileSync(path.join(__dirname, "..", "fase-5.html"), "utf8"));
    const pulsar = (id) => p.locator("#" + id).evaluate((o) => o.click());
    const poner = (id, n) =>
      p.locator("#" + id).evaluate((o, n) => {
        o.value = n;
        o.dispatchEvent(new Event("input"));
      }, n);
    const paso = (t) =>
      p.evaluate((t) => {
        hidraulica.avanzar(t);
        return hidraulica.leer();
      }, t);
    const foto = async (nombre) => {
      if (process.env.PREVIEW)
        await p.screenshot({
          path: path.join(process.env.PREVIEW, nombre + ".jpg"),
          type: "jpeg",
          quality: 93,
        });
    };
    assert.deepEqual(errores, []);
    const inicial = await paso(0);
    assert.equal(inicial.potencia.rpm.out, 1584);
    assert.equal(inicial.potencia.relacion, 1);
    assert.equal(await p.locator("#planetarios article").count(), 4);
    const angulo = () => p.getAttribute("#giro-in", "transform");
    const a = await angulo();
    await paso(0.3);
    assert.notEqual(a, await angulo());
    await pulsar("play");
    const b = await angulo();
    await paso(1);
    assert.equal(b, await angulo());
    await pulsar("actTcc");
    const antes = await paso(0.6);
    assert.equal(antes.potencia.rpm.in, 1584);
    assert.ok(antes.muestra.piezas.tcc.carrera > 0);
    await poner("seek", 500);
    const mitad = await paso(0);
    assert.ok(mitad.potencia.rpm.in > 1584 && mitad.potencia.rpm.in < 1800);
    assert.equal(await p.textContent("#estadoTcc"), "Modulando");
    await foto("fase-5-tcc");
    await pulsar("play");
    const bloqueado = await paso(2);
    assert.equal(bloqueado.potencia.rpm.out, 1800);
    assert.equal(await p.textContent("#dif"), "0 %");
    await pulsar("actTcc");
    await paso(2);
    await poner("libre", 100);
    const calado = await paso(0.5);
    assert.equal(calado.potencia.rpm.in, 0);
    assert.equal(calado.potencia.rpm.engine, 1800);
    await poner("libre", 12);
    await pulsar("g-D2");
    const segunda = await paso(2);
    assert.ok(Math.abs(segunda.potencia.relacion - 141 / 76) < 1e-8);
    await pulsar("SSC");
    const orden = await paso(0);
    assert.equal(orden.potencia.rpm.out, segunda.potencia.rpm.out);
    const primera = await paso(2);
    assert.equal(primera.marcha, "D2");
    assert.ok(Math.abs(primera.potencia.relacion - 47 / 19) < 1e-8);
    assert.equal(await p.textContent("#rotSalida"), Math.round(primera.potencia.rpm.out) + " rpm");
    await pulsar("restore");
    await paso(2);
    await pulsar("g-D3");
    await poner("seek", 500);
    const cruce = await paso(0);
    assert.ok(cruce.muestra.simultaneo);
    await foto("fase-5");
    await pulsar("panelBench");
    assert.ok(await p.locator("#cuts").isVisible());
    assert.equal(await p.inputValue("#element0"), "od");
    await pulsar("panelDrive");
    assert.equal((await paso(0)).potencia.rpm.out, cruce.potencia.rpm.out);
    await pulsar("g-R");
    assert.ok((await paso(2)).potencia.rpm.out < 0);
    await pulsar("pump");
    assert.equal((await paso(2)).potencia.rpm.out, 0);
    await pulsar("pump");
    await paso(2);
    await poner("motor", 0);
    assert.equal((await paso(2)).linea, 0);
    assert.equal(await p.textContent("#rpm-engine"), "0");
    await poner("motor", 1500);
    await paso(2);
    await pulsar("g-P");
    assert.deepEqual((await paso(2)).potencia.pasivos, ["park"]);
    await pulsar("g-N");
    const n = await paso(2);
    assert.ok(!n.potencia.pasivos.length && n.potencia.rpm.in > 0 && n.potencia.rpm.out === 0);
    await p.selectOption("#example", "D3 D4");
    await paso(0.88);
    for (const width of [320, 390, 720, 920]) {
      await p.setViewportSize({ width, height: 810 });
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
    assert.deepEqual(errores, []);
    console.log(
      "TCC, calado, orden D2 con y sin SSC, palanca de selección, marcha atrás, pausa y vista móvil verificados.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
