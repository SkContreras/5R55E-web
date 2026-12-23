// Proyección de mínima distancia en coordenadas sqrt(I)·ω.
// Los dientes admiten impulsos positivos. Para fricción resolver el
// mismo problema dual en la caja [min,max]. En el interior hay adherencia,
// en un extremo el impulso se opone al deslizamiento. N_activo = L·U.
function producto(a,b){
  let s=0;
  for(let i=0;i<a.length;i++)s+=a[i]*b[i];
  return s;
}
function sumar(a,b,t){
  for(let i=0;i<a.length;i++)a[i]+=b[i]*t;
}
function ortogonal(n,U){
  const d=n.slice(),l=[];
  for(const u of U){
    // Se omiten sólo los ceros exactos de cada vector normalizado.
    // Se conserva el orden de los términos y la doble precisión.
    let f=0;
    const is=u.soporte;
    for(let j=0;j<is.length;j++)f+=d[is[j]]*u[is[j]];
    l.push(f);
    if(f)for(let j=0;j<is.length;j++)d[is[j]]-=f*u[is[j]];
  }
  return {d,l,cuadrado:producto(d,d)};
}

export function proyectar(filas,libre){
  const x=libre.slice(), activas=[], U=[], L=[];
  function margen(f){
    if(!f.indices)return f.b+producto(f.n,x);
    let v=0;
    for(const i of f.indices)v+=f.n[i]*x[i];
    return f.b+v;
  }
  function anexar({d,l,cuadrado}){
    const r=Math.sqrt(cuadrado);
    d.soporte=[];
    for(let i=0;i<d.length;i++){d[i]/=r;if(d[i]!==0)d.soporte.push(i);}
    U.push(d);
    l.push(r);
    L.push(l);
  }
  for(let iter=0;iter<4*filas.length+1;iter++){
    let peor=-1e-9, f,signo;
    for(const a of filas){
      const hueco=margen(a);
      if(hueco<peor&&a.impulso<(a.max??Infinity)){peor=hueco;f=a;signo=1;}
      if(-hueco<peor&&a.impulso>(a.min??0)){peor=-hueco;f=a;signo=-1;}
    }
    if(!f)return {x,activas:filas.filter(a=>a.impulso!==0)};
    if(activas.includes(f))throw Error("Residuo en una cara activa");
    for(;;){
      const qr=ortogonal(f.n,U);
      const a=qr.l.slice();
      // Lᵀa = U·n da el cambio de impulso de los apoyos anteriores.
      let maximo=Infinity,soltar=-1,extremo;
      for(let i=a.length-1;i>=0;i--){
        for(let j=i+1;j<a.length;j++)a[i]-=L[j][i]*a[j];
        a[i]/=L[i][i];
        const fila=activas[i],k=signo*a[i];
        if(Math.abs(k)<=1e-13)continue;
        const borde=k>0?(fila.min??0):(fila.max??Infinity);
        const distancia=(fila.impulso-borde)/k;
        if(distancia<maximo){maximo=distancia;soltar=i;extremo=borde;}
      }
      const necesario=qr.cuadrado>1e-24*producto(f.n,f.n)?-signo*margen(f)/qr.cuadrado:Infinity;
      const limite=signo>0?(f.max??Infinity):(f.min??0);
      const disponible=signo*(limite-f.impulso);
      const paso=signo*Math.min(maximo,necesario,disponible);
      if(!Number.isFinite(paso))throw Error("Restricciones incompatibles en "+f.a+" / "+f.z);
      sumar(x,qr.d,paso);
      f.impulso+=paso;
      for(let i=0;i<a.length;i++)activas[i].impulso-=paso*a[i];
      if(disponible<=maximo&&disponible<=necesario){
        f.impulso=limite;
        break;
      }
      if(necesario<=maximo){
        activas.push(f);anexar(qr);break;
      }
      activas[soltar].impulso=extremo;
      activas.splice(soltar,1);
      U.length=L.length=soltar;
      for(let i=soltar;i<activas.length;i++)anexar(ortogonal(activas[i].n,U));
    }
  }
  throw Error("No convergió la proyección de los contactos");
}
