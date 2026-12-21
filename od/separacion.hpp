// Descartar pares con eje separador durante la celda. Proyectamos sobre
// una dirección fija, usando el término lineal del giro y una cota de
// segundo orden para el arco y la precisión de los vértices Float32.
struct Barrido {
  Point x[3],desp[3],arista[3];
  Barrido(const Triangle &t,Point centro,double da){
    x[0]=t.a;x[1]=t.b;x[2]=t.c;
    for(int k=0;k<3;k++){
      auto r=sub(x[k],centro);
      desp[k]={0,-r[2]*da/2,r[1]*da/2};
      arista[k]=sub(x[(k+1)%3],x[k]);
    }
  }
};
bool apartadas(const Barrido &a,const Barrido &b,double cota){
  auto separador=[&](Point n){
    double error=cota*sqrt(dot(n,n));
    bool izq=true,der=true;
    for(int i=0;i<3;i++)for(int j=0;j<3;j++){
      double base=dot(n,sub(a.x[i],b.x[j]));
      double margen=abs(dot(n,sub(a.desp[i],b.desp[j])))+error;
      if(base<=margen)der=false;
      if(base>=-margen)izq=false;
      if(!izq&&!der)return false;
    }
    return true;
  };
  if(separador(cross(a.arista[0],a.arista[1]))||separador(cross(b.arista[0],b.arista[1])))return true;
  for(auto e:a.arista)for(auto f:b.arista)if(separador(cross(e,f)))return true;
  return false;
}
