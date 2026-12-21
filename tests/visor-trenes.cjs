const {chromium}=require("playwright");
const {existsSync,readFileSync}=require("node:fs");
const assert=require("node:assert/strict");

(async()=>{
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM||(existsSync("/usr/bin/chromium")?"/usr/bin/chromium":undefined),
    args:["--enable-unsafe-swiftshader"],timeout:120000
  });
  try{
    const p=await browser.newPage({viewport:{width:1370,height:920},offline:true});
    const errores=[];
    p.setDefaultTimeout(180000);
    p.on("pageerror",e=>{errores.push(e.message);console.error(e.message);});
    await p.goto("about:blank#qa");
    await p.setContent(readFileSync("trenes.html","utf8"));
    assert.deepEqual(errores,[]);
    const txt=id=>p.locator("#"+id).textContent();
    const foto=async nombre=>{
      if(process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+"/"+nombre+".png",fullPage:true});
    };
    assert.equal(await txt("rpmS"),"0,0 rpm");
    await p.click("#paso");
    assert.equal(await txt("tiempo"),"0,05 ms");
    await p.selectOption("#ritmo","20");
    await p.click("#inicio");
    await p.waitForFunction(()=>document.querySelector("progress").value>1||!document.querySelector("#error").hidden);
    await p.evaluate(()=>window.trenes.hasta(1200));
    assert.equal(await txt("tiempo"),"60,00 ms");
    assert.equal(await txt("error"),"");
    assert.notEqual(await txt("rpmS"),"0,0 rpm");
    await foto("trenes");
    console.log("Giro por contacto a los 60 ms verificado.");
    await p.click("#estricto");
    assert.match(await txt("aviso"),/274/);
    await p.selectOption("#vista","linea");
    await foto("linea");
    await p.selectOption("#modo","b");
    await p.locator("#ajustes details:visible summary").last().click();
    await p.locator('#satelites input[value="375"]').check();
    assert.match(await txt("rpm"),/—/);
    await p.click("#armado");
    await p.waitForSelector("#trayecto");
    assert.equal(await txt("resultado"),"Interferencia");
    assert.match(await txt("detalle"),/Cruce medido/);
    await foto("cruce");
    console.log("Testigo de interferencia verificado.");
    await p.selectOption("#tren","b");
    await p.selectOption("#tipo","radial");
    assert.equal(await txt("resultado"),"Recorrido libre");
    await p.selectOption("#tipo","perno en asiento");
    assert.equal(await txt("resultado"),"Interferencia");
    await p.setViewportSize({width:390,height:844});
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await p.click("#giro");
    await p.waitForSelector("#mando");
    await p.selectOption("#modo","conjunto");
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await foto("movil");
    assert.deepEqual(errores,[]);
    console.log("Banco 3D sin red, giro, puentes, satélites, interferencias y móvil comprobados.");
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
