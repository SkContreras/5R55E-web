// Prueba el HTML autónomo y la exportación sin cargar imágenes de terceros.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
(async () => {
  const browser = await chromium.launch({
    executablePath:
      process.env.CHROMIUM || (fs.existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined),
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1000, height: 800 }, offline: true });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.setDefaultTimeout(120000);
    await page.setContent(fs.readFileSync(path.join(__dirname, "../cuerpo-valvulas.html"), "utf8"));
    await page.locator("#status").waitFor({ state: "hidden" });
    async function preview(view) {
      await page.evaluate(
        () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))),
      );
      assert.equal(await page.locator("[data-view][aria-pressed=true]").getAttribute("data-view"), view);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (process.env.PREVIEW)
        await page.screenshot({
          type: "jpeg",
          quality: 90,
          path: path.join(
            process.env.PREVIEW,
            (page.viewportSize().width < 500 ? "vertical" : view) + ".jpg",
          ),
        });
    }
    await preview("montaje");
    await page.click("#labels");
    assert.equal(await page.locator(".tag").count(), 7);
    await page.click("[data-view=canales]");
    assert.equal(await page.locator(".tag").count(), 4);
    await page.click("#labels");
    await preview("canales");
    await page.click("[data-view=placa]");
    await preview("placa");
    await page.click("[data-view=despiece]");
    await preview("despiece");
    const download = page.waitForEvent("download");
    await page.click("#glb");
    const file = await download;
    const bytes = fs.readFileSync(await file.path());
    assert.equal(bytes.toString("ascii", 0, 4), "glTF");
    assert.equal(bytes.readUInt32LE(4), 2);
    assert.equal(bytes.readUInt32LE(8), bytes.length);
    const json = JSON.parse(bytes.toString("utf8", 20, 20 + bytes.readUInt32LE(12)));
    const root = json.nodes[json.scenes[0].nodes[0]];
    assert.equal(root.children.length, 7);
    assert.ok(root.children.every((i) => !json.nodes[i].translation));
    assert.ok(json.meshes.length > 300);
    assert.ok(json.materials.length > 6);
    if (process.env.PREVIEW) await file.saveAs(path.join(process.env.PREVIEW, file.suggestedFilename()));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.click("[data-view=montaje]");
    await page.click("#labels");
    await preview("montaje");
    await page.click("#sources");
    assert.ok(await page.locator("#refs").isVisible());
    assert.deepEqual(errors, []);
    console.log("Cuatro vistas, rótulos, exportación GLB y vista móvil verificados.");
  } finally {
    await browser.close();
  }
})();
