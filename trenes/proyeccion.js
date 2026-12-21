// Proyección de mínima distancia en coordenadas sqrt(I)·ω.
// Cada fila exige b+N·x >= 0. Mantener N_activo = L·U, con U ortonormal.
// Se retira una restricción cuando su impulso tendría que tirar del diente.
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
    const f=producto(d,u);
    l.push(f);
    sumar(d,u,-f);
  }
  return {d,l,cuadrado:producto(d,d)};
}

export function proyectar(filas,libre){
  const x=libre.slice(), activas=[], U=[], L=[];
  const margen=f=>f.b+producto(f.n,x);
  function anexar({d,l,cuadrado}){
    const r=Math.sqrt(cuadrado);
    for(let i=0;i<d.length;i++)d[i]/=r;
    U.push(d);
    l.push(r);
    L.push(l);
  }
  for(let iter=0;iter<4*filas.length+1;iter++){
    let peor=-1e-9, f;
    for(const a of filas){
      const hueco=margen(a);
      if(hueco<peor){peor=hueco; f=a;}
    }
    if(!f)return {x,activas};
    if(activas.includes(f))throw Error("Residuo en una cara activa");
    for(;;){
      const qr=ortogonal(f.n,U);
      const a=qr.l.slice();
      // Lᵀa = U·n da el cambio de impulso de los apoyos anteriores.
      let maximo=Infinity,soltar=-1;
      for(let i=a.length-1;i>=0;i--){
        for(let j=i+1;j<a.length;j++)a[i]-=L[j][i]*a[j];
        a[i]/=L[i][i];
        if(a[i]>1e-13&&activas[i].impulso/a[i]<maximo){
          maximo=activas[i].impulso/a[i];soltar=i;
        }
      }
      const necesario=qr.cuadrado>1e-24*producto(f.n,f.n)?-margen(f)/qr.cuadrado:Infinity;
      const paso=Math.min(maximo,necesario);
      if(!Number.isFinite(paso))throw Error("Restricciones incompatibles en "+f.a+" / "+f.z);
      sumar(x,qr.d,paso);
      f.impulso+=paso;
      for(let i=0;i<a.length;i++)activas[i].impulso-=paso*a[i];
      if(necesario<=maximo){
        activas.push(f);anexar(qr);break;
      }
      activas[soltar].impulso=0;
      activas.splice(soltar,1);
      U.length=L.length=soltar;
      for(let i=soltar;i<activas.length;i++)anexar(ortogonal(activas[i].n,U));
    }
  }
  throw Error("No convergió la proyección de los contactos");
}
