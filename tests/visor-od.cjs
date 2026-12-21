const { chromium } = require("playwright");
const { readFileSync,existsSync } = require("node:fs");
const assert = require("node:assert/strict");

(async()=>{
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM||(existsSync("/usr/bin/chromium")?"/usr/bin/chromium":undefined),
    args:["--enable-unsafe-swiftshader"]
  });
  try {
    const p=await browser.newPage({viewport:{width:1340,height:870},offline:true});
    p.setDefaultTimeout(120000);
    const errores=[];
    p.on("pageerror",err=>{errores.push(err.message);console.error(err.message);});
    await p.goto("about:blank#qa");
    await p.setContent(readFileSync("od.html","utf8"));
    assert.deepEqual(errores,[]);
    await p.evaluate(()=>{od.pausa(true);document.getElementById("reiniciar").click();od.avanzar(500);});
    assert.ok(await p.evaluate(()=>od.medir().w[266]>0));
    const foto=async id=>{
      if(process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+"/"+id+".png"});
    };
    await foto("banco");
    const click=id=>p.locator("#"+id).click();
    await click("reiniciar");
    await click("paso");
    assert.equal(await p.evaluate(()=>od.medir().tiempo),.00005);
    await click("armar");
    assert.match(await p.locator("#veredicto").innerText(),/Fabricación/);
    assert.equal(await p.locator("#etapa option").count(),20);
    await foto("entrada");
    await click("siguiente");
    await click("anterior");
    await click("reproducir");
    await p.waitForFunction(()=>+document.getElementById("avance").value>500);
    await click("reproducir");
    await p.locator("#etapa").selectOption("14");
    assert.match(await p.locator("#tituloPaso").innerText(),/Perno del 268/);
    await foto("armado");
    await p.locator("#etapa").selectOption("17");
    assert.match(await p.locator("#explica").innerText(),/volumen/);
    assert.ok(await p.locator("#seccion").isVisible());
    const radio=await p.locator("#cota").textContent();
    await p.locator("#avance").press("End");
    assert.notEqual(await p.locator("#cota").textContent(),radio);
    await foto("estacado");
    await p.locator("#etapa").selectOption("18");
    await foto("corona");
    await p.locator("#etapa").selectOption("19");
    await p.locator("#avance").press("End");
    assert.match(await p.locator("#fraccion").innerText(),/100/);
    await click("corte");
    await foto("cerrado");
    await click("corte");
    await p.locator("#modo").selectOption("solar");
    assert.match(await p.locator("#resultado").innerText(),/2,898/);
    await p.locator('[data-ver="270"]').click();
    await p.locator("#modo").selectOption("porta");
    assert.match(await p.locator("#resultado").innerText(),/270/);
    await click("giro");
    await click("corte");
    await click("corte");
    await p.evaluate(()=>{
      document.querySelectorAll("[data-id]").forEach(b=>b.click());od.avanzar(300);
    });
    const q=await p.evaluate(()=>od.medir());
    assert.equal(q.w[266],0);
    assert.ok(q.w[267]>0);
    await p.setViewportSize({width:390,height:844});
    await p.evaluate(()=>{
      document.querySelectorAll("[data-id]").forEach(b=>b.click());od.avanzar(200);
    });
    await foto("movil");
    await click("armar");
    await p.locator("#modo").selectOption("secuencia");
    await p.locator("#etapa").selectOption("16");
    await foto("movil-armado");
    assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));
    assert.deepEqual(errores,[]);
    console.log("Banco OD, paso físico, montaje, satélites y móvil comprobados sin red.");
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
