const {chromium}=require("playwright");
const {existsSync,readFileSync}=require("node:fs");
const {join}=require("node:path");
(async()=>{
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM||(existsSync("/usr/bin/chromium")?"/usr/bin/chromium":undefined),
    args:["--enable-unsafe-swiftshader"],
  });
  try{
    const page=await browser.newPage({viewport:{width:993,height:730},offline:true});
    const errors=[];
    page.on("pageerror",e=>errors.push(e.message));
    await page.goto("about:blank#qa");
    await page.evaluate(()=>{window.requestAnimationFrame=()=>0;});
    await page.setContent(readFileSync(join(__dirname,"../index.html"),"utf8"),{timeout:120000});
    const resultado=await page.evaluate(async()=>{
      function check(ok,msg){if(!ok)throw Error(msg);}
      const el=id=>document.getElementById(id);
      const click=id=>el(id).click();
      async function hasta(fn){
        const limite=performance.now()+30000;
        while(!fn()){
          check(!qa.fallo(),qa.fallo());
          check(performance.now()<limite,"No responde el banco: "+fn);
          await new Promise(res=>setTimeout(res,12));
        }
        qa.actualizar();
      }
      location.hash="#simulacion";
      await hasta(()=>qa.actual()?.m.t>0);
      click("pause");
      await new Promise(res=>setTimeout(res,150));
      check(el("livePart").options.length===410,"Selección de piezas");
      check(qa.actual().m.rpm>0,"Motor");
      check(qa.actual().c.elementos.fwd.F>0,"Embrague");
      el("gears").querySelector('[data-gear="2"]').click();
      await hasta(()=>qa.actual()?.c.solicitud.bits==="1010");
      const inicial=qa.actual();
      check(inicial.c.elementos.od.F>0,"Servo OD");
      const anterior=inicial.c.p.EPC;
      el("load").value=60;
      el("load").oninput();
      await hasta(()=>qa.actual()?.c.solicitud.epc===.60);
      check(qa.actual().c.p.EPC>anterior,"Demanda EPC");
      check(qa.actual().m.t===inicial.m.t,"Tiempo pausado");
      click("stepPhysics");
      await hasta(()=>qa.actual().m.t-inicial.m.t>=.01-1e-12);
      const {c,m}=qa.actual();
      check(Math.abs(m.t-inicial.m.t-.01)<1e-12,"Paso de 10 ms");
      check(m.error<1e-6,"Energía");
      const giros=qa.master.filter(p=>p.orbit||p.travel==="pack");
      for(const p of giros){
        check(p.r.rotation.x===m.q[c.pos[+p.number].giro],"Ángulo "+p.number);
      }
      check(giros.some(p=>p.r.rotation.x!==0),"Giro de componentes");
      check(qa.master.some(p=>p.carrete&&p.r.position.x!==0),"Carrera de carrete");
      el("livePart").value="273";el("livePart").onchange();click("focusPart");
      qa.actualizar();
      check(qa.get().vis===1&&qa.master[272].g.visible,"Aislar 273");
      click("focusPart");click("train");qa.actualizar();
      check(qa.get().vis===24,"Trenes");
      el("history").value=0;el("history").oninput();qa.actualizar();
      check(qa.actual().m.t===0,"Historial desde reposo");
      click("live");click("pause");
      check(qa.actual().m.t>=m.t,"Volver al estado integrado");
      click("dis");
      check(!qa.get().sim,"Cerrar el banco");
      return {giros:giros.length,tiempo:m.t,EPC:c.p.EPC};
    });
    if(errors.length)throw Error(errors.join("\n"));
    console.log(resultado);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
