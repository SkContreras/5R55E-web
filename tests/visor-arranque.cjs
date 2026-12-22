const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const {readFileSync,existsSync}=require("node:fs");
const root=process.env.SITIO||process.cwd();

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:["--enable-unsafe-swiftshader"]});
  try{
    const p=await browser.newPage({offline:true});
    const errores=[];
    p.on("pageerror",e=>errores.push(e.message));
    await p.route("**/*",route=>{
      const url=new URL(route.request().url()),path=root+url.pathname;
      if(url.origin!=="http://localhost"||!existsSync(path))return route.abort();
      return route.fulfill({path});
    });
    const series=["","-ranger","-freno"].map(nombre=>
      readFileSync(root+"/docs/trenes-arranque"+nombre+".csv","utf8").trim().split("\n").slice(1)
      .map(r=>r.split(",")));
    for(const width of [320,390,1040]){
      await p.setViewportSize({width,height:850});
      await p.goto("http://localhost/docs/armado-pistas.html#relaciones");
      await p.waitForSelector("#intervalo");
      await p.click("#original");
      for(let i=0;i<14;i++){
        await p.locator("#ventana").fill(String(i));
        assert.equal(await p.textContent("#periodo"),i*50+"–"+(i+1)*50+" ms");
        const filas=await p.locator("#comparacion tr").evaluateAll(r=>r.map(f=>Array.from(f.cells,c=>c.textContent)));
        assert.equal(filas.length,6);
        for(const fila of filas){
          for(const [j,s] of series.entries()){
            const f=s.find(a=>a[0]===fila[0]&&+a[1]===i*50);
            assert.equal(fila[j+1],f[5]?Number(f[5]).toFixed(4).replace(".",",").replace("-","−"):"—");
          }
        }
        assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      }
      for(const id of ["D1","D2","D3","D4","D5","R"]){
        await p.getByRole("button",{name:id,exact:true}).click();
        assert.equal(await p.textContent("#marchaVista"),id);
        assert.equal(await p.locator("#grafica polyline").count(),3);
        assert.ok(!/NaN|Infinity/.test(await p.innerHTML("#grafica")));
      }
      await p.click("#original");
      await p.getByRole("button",{name:"D1",exact:true}).click();
      await p.locator("#relaciones").evaluate(e=>e.scrollIntoView());
      if(process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+"/comparar"+width+".png"});
      await p.click("#ultimo");
      assert.equal(await p.textContent("#periodo"),"650–700 ms");
      console.log(width+" px · 252 lecturas y 6 gráficas comprobadas");
    }
    assert.deepEqual(errores,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
