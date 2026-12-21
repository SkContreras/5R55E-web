// Generar una lista local de caras candidatas por intervalo. Esta lista
// sólo acelera la búsqueda. El límite final se calcula con los vértices
// originales del diente que corresponde a la vuelta actual.
#include "malla.hpp"
#include "distancia.hpp"
#include "separacion.hpp"
#include <limits>
struct Cara {
  Triangle t;
  Caja caja;
  int i;
  Cara(Triangle t,int i):t(t),caja(t),i(i){}
};
vector<Cara> laterales(int id,double u){
  vector<Cara> v;
  const auto &p=piezas.at(id);
  Pose pose(u,p.centro);
  for(int i=0;i<int(p.caras.size());i++){
    auto &f=p.caras[i];
    if(f.mesh==0&&(f.a[0]!=f.b[0]||f.b[0]!=f.c[0]))v.emplace_back(pose(f),i);
  }
  return v;
}
double radioMax(int id){
  double r=0;
  for(auto &t:piezas.at(id).caras)if(t.mesh==0)for(auto x:{t.a,t.b,t.c})r=max(r,radio(x));
  return r;
}
int main(int argc,char **argv){
  if(argc!=3)return 1;
  leer(argv[1],stod(argv[2]));
  int g,p;
  double u,du,l,r,dl,dr;
  while(cin>>g>>p>>u>>du>>l>>r>>dl>>dr){
    double rg=radioMax(g),rp=radioMax(p);
    vector<Cara> f;
    auto centro=piezas.at(p).centro;
    for(auto &a:laterales(g,u)){
      auto &b=a.caja;
      double y=clamp(centro[1],b.lo[1],b.hi[1])-centro[1];
      double z=clamp(centro[2],b.lo[2],b.hi[2])-centro[2];
      if(hypot(y,z)<rp+rg*du)f.push_back(a);
    }
    for(int lado:{0,1}){
      // Un paso angular entero para el filtro de media celda.
      double dv=lado?dr:dl;
      double d=rg*abs(du)+rp*abs(dv);
      double cota=(rg*du*du+rp*dv*dv)/8+2*sqrt(2.)*numeric_limits<float>::epsilon()*(rg+rp);
      bool primero=true;
      cout<<"[";
      for(auto &a:laterales(p,lado?r:l)){
        auto &b=a.caja;
        double ri=hypot(clamp(0.,b.lo[1],b.hi[1]),clamp(0.,b.lo[2],b.hi[2]));
        if(ri>rg+d)continue;
        for(auto &c:f)if(b.cerca(c.caja,d)&&caras(a.t,c.t,d*d)<d*d){
          if(apartadas(Barrido(a.t,centro,dv),Barrido(c.t,{},du),cota))continue;
          if(!primero)cout<<",";
          cout<<a.i<<","<<c.i;
          primero=false;
        }
      }
      cout<<"]\n";
    }
  }
}
