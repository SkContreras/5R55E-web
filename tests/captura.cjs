// Extrae los triángulos completos y sus transformaciones en cada estado.
// Uso: node tests/captura.cjs DIRECTORIO [N R 1 2 ...]
const fs = require("node:fs"),
  path = require("node:path");
const { chromium } = require("playwright");

(async () => {
  const dir = process.argv[2] || "auditoria";
  fs.mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || (fs.existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined),
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 600, height: 400 } });
    page.on("pageerror", (err) => console.error(err));
    await page.goto("about:blank#qa");
    await page.evaluate((raw) => {
      window.rawStock = raw;
      window.rawShapes = [];
      window.requestAnimationFrame = () => 0;
    }, process.env.RAW === "1");
    await page.setContent(fs.readFileSync(process.env.MODEL || path.resolve(__dirname, "../index.html"), "utf8"));
    const data = await page.evaluate(() => {
      document.querySelector("#sim").click();
      document.querySelector("#pause").click();
      const items = qa.master.slice().sort((a, b) => a.number - b.number);
      let len = 0;
      const meshes = [];
      const parts = items.map((p) => {
        for (const mesh of p.r.children) {
          const geo = mesh.geometry;
          if (!mesh.isMesh) continue;
          meshes.push([p.number, mesh]);
          len += 2 + 3 * (geo.index?.count || geo.attributes.position.count);
        }
        return {
          id: p.number,
          n: p.n,
          s: p.s,
          ref: p.ref,
          rot: p.rot,
          role: p.role,
          travel: p.travel,
          b: p.b.toArray(),
        };
      });
      const raw = new Float32Array(len);
      let at = 0;
      for (const [id, mesh] of meshes) {
        const geo = mesh.geometry,
          attr = geo.attributes.position,
          ix = geo.index;
        const n = ix?.count || attr.count;
        raw[at++] = id;
        raw[at++] = n / 3;
        mesh.updateMatrix();
        const v = items[0].b.clone();
        for (let i = 0; i < n; i++) {
          v.fromBufferAttribute(attr, ix ? ix.getX(i) : i).applyMatrix4(mesh.matrix);
          v.toArray(raw, at);
          at += 3;
        }
      }
      window.meshBytes = new Uint8Array(raw.buffer);
      return {
        parts,
        profiles: window.rawShapes.map(([id, ...profile]) => [
          qa.master.find((p) => p.id === id)?.number,
          ...profile,
        ]),
        bytes: meshBytes.length,
      };
    });
    if (data.parts.length !== 410) throw Error("Faltan piezas");
    fs.writeFileSync(path.join(dir, "piezas.json"), JSON.stringify(data.parts, null, 2));
    fs.writeFileSync(path.join(dir, "perfiles.json"), JSON.stringify(data.profiles));
    const fd = fs.openSync(path.join(dir, "geometria.bin"), "w");
    for (let i = 0; i < data.bytes; i += 3 * 1024 * 1024) {
      const chunk = await page.evaluate((i) => {
        let str = "";
        const n = Math.min(meshBytes.length, i + 3 * 1024 * 1024);
        for (; i < n; i += 32768) str += String.fromCharCode(...meshBytes.subarray(i, Math.min(i + 32768, n)));
        return btoa(str);
      }, i);
      fs.writeSync(fd, Buffer.from(chunk, "base64"));
    }
    fs.closeSync(fd);
    for (const state of process.argv.slice(3)) {
      if (!/^[A-Za-z0-9]+(?:_[0-9.]+(?:_[a-z]+)?)?$/.test(state)) throw Error("Estado inválido");
      const matrices = await page.evaluate(async(state) => {
        const [tecla,fase,puerto] = state.split("_");
        if (puerto||tecla==="TCC")throw Error("Esta captura requiere el visor histórico de llenado");
        const [k,selector]=({M1:["1","M1"],M2:["3","M2"],D4off:["4","OFF"]})[tecla]??[tecla,"D"];
        qa.iniciarPausado(k,selector);
        const pasos=Math.round(Number(fase||0)*20000);
        if(pasos)qa.avanzarPasos(pasos);
        const inicio=performance.now();
        while(!qa.actual()||qa.actual().m.t+1e-12<pasos/20000){
          if(qa.fallo())throw Error(qa.fallo());
          if(performance.now()-inicio>240000)throw Error("Sin captura "+state);
          await new Promise(ok=>setTimeout(ok,30));
        }
        qa.actualizar();
        return qa.master
          .slice()
          .sort((a, b) => a.number - b.number)
          .map((p) => {
            p.g.updateMatrix();
            p.r.updateMatrix();
            return p.g.matrix.clone().multiply(p.r.matrix).toArray();
          });
      }, state);
      fs.writeFileSync(path.join(dir, state + ".bin"), Buffer.from(new Float64Array(matrices.flat()).buffer));
    }
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
