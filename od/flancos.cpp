// Configuración admisible del satélite, medida en la geometría 3D con el
// porta de referencia. Las velocidades y las relaciones no intervienen.
#include "malla.hpp"
#include <iomanip>
struct Dientes {
  vector<Triangle> lateral;
  double rmax=0, paso, rmin=1e9;
  int z;
  Dientes(int id){
    double x=1e9;
    for(auto &t:piezas.at(id).caras)if(t.mesh==0){
      for(auto a:{t.a,t.b,t.c}){
        x=min(x,a[0]);rmax=max(rmax,radio(a));rmin=min(rmin,radio(a));
      }
      // Superficie helicoidal. Las dos tapas terminan en las mismas aristas.
      if(t.a[0]!=t.b[0]||t.b[0]!=t.c[0])lateral.push_back(t);
    }
    // En la sección extrema, cada cabeza tiene dos vértices.
    set<Point> puntas;
    for(auto &t:lateral)for(auto a:{t.a,t.b,t.c})
      if(a[0]==x && abs(radio(a)-(id==aro?rmin:rmax))<1e-5)puntas.insert(a);
    if(puntas.size()<6||puntas.size()%2)throw runtime_error("Perfil sin puntas identificables");
    z=puntas.size()/2; paso=tau/z;
  }
};
// Para localizar la frontera de contacto se necesita el cruce estricto,
// sin el margen de penetración de la inspección de armado.
bool cortar(Point a,Point b,const Triangle &t,Point &p){
  Point d=sub(b,a), e=sub(t.b,t.a), f=sub(t.c,t.a);
  Point h=cross(d,f), s=sub(a,t.a), q=cross(s,e);
  double det=dot(e,h);
  if(abs(det)<1e-14)return false;
  double u=dot(s,h)/det, v=dot(d,q)/det, k=dot(f,q)/det;
  if(u<0||v<0||u+v>1||k<0||k>1)return false;
  p=add(a,mul(d,k));return true;
}
bool inter(const Triangle&a,const Triangle&b,Point&p){
  return cortar(a.a,a.b,b,p)||cortar(a.b,a.c,b,p)||cortar(a.c,a.a,b,p);
}
struct Vecinas {
  Triangle t;
  Caja caja;
  Vecinas(Triangle x):t(x),caja(x){}
};
struct Candidata {
  Triangle cara;
  vector<int> indices;
};
struct Limite { double ang;Point testigo; };
struct Pareja {
  int g,p;
  Dientes central,satelite;
  Point centro;
  double margen;
  Pareja(int g,int p):g(g),p(p),central(g),satelite(p),centro(piezas.at(p).centro){
    // Intervalo de búsqueda. Se exige observar tanto la zona libre como
    // material atravesado a ambos lados. Nunca se infiere un apoyo ausente.
    margen=satelite.paso/8;
  }
  array<Limite,2> medir(double u,double anterior){
    Pose fija(u),medio(anterior,centro);
    vector<Vecinas> f;
    double barrido=margen*satelite.rmax;
    for(auto &t:central.lateral){
      auto b=fija(t);
      // Cota por el disco que contiene al satélite.
      Caja caja(b);
      double y=clamp(centro[1],caja.lo[1],caja.hi[1])-centro[1],
             z=clamp(centro[2],caja.lo[2],caja.hi[2])-centro[2];
      if(y*y+z*z<=satelite.rmax*satelite.rmax)f.emplace_back(b);
    }
    vector<Candidata> posibles;
    for(auto &t:satelite.lateral){
      auto b=medio(t);
      Caja caja(b);
      if(g==aro && max({radio(b.a),radio(b.b),radio(b.c)})+barrido<central.rmin*cos(central.paso/2))continue;
      if(g==sol && hypot(clamp(0.,caja.lo[1],caja.hi[1]),clamp(0.,caja.lo[2],caja.hi[2]))>central.rmax+barrido)continue;
      vector<int> ids;
      for(int j=0;j<int(f.size());j++)
        if(caja.lo[0]<=f[j].caja.hi[0]&&caja.hi[0]>=f[j].caja.lo[0]&&caja.cerca(f[j].caja,barrido))ids.push_back(j);
      if(!ids.empty())posibles.push_back({t,move(ids)});
    }
    auto colision=[&](double a,Point &hit){
      Pose rot(a,centro);
      for(const auto &m:posibles){
        auto b=rot(m.cara);
        Caja caja(b);
        for(int j:m.indices){
          const auto &v=f[j];
          if(caja.cerca(v.caja)&&(inter(b,v.t,hit)||inter(v.t,b,hit)))return true;
        }
      }
      return false;
    };
    Point hit;
    if(colision(anterior,hit))throw runtime_error("No hay continuidad desde el hueco anterior");
    array<Limite,2> resultado;
    for(int lado:{0,1}){
      double libre=anterior,tope=anterior+(lado?margen:-margen);
      if(!colision(tope,hit))throw runtime_error("No se localizó el flanco opuesto");
      for(int j=0;j<28;j++){
        double a=(libre+tope)/2;
        if(colision(a,hit))tope=a;else libre=a;
      }
      resultado[lado]={libre,hit};
    }
    return resultado;
  }
  void mapa(int N){
    cout<<"{\"central\":"<<g<<",\"satelite\":"<<p<<",\"z\":"<<central.z<<",\"zp\":"<<satelite.z<<",\"muestras\":[";
    double centroLibre=0;
    for(int j=0;j<=N;j++){
      auto [l,r]=medir(j*central.paso/N,centroLibre);
      centroLibre=(l.ang+r.ang)/2;
      if(j)cout<<",";
      cout<<"["<<l.ang<<","<<r.ang<<",";
      puntoJSON(l.testigo);cout<<",";puntoJSON(r.testigo);cout<<"]";
    }
    cout<<"]}"<<flush;
  }
};
int main(int argc,char**argv){
  if(argc!=4)return 1;
  leer(argv[1],stod(argv[2]));
  cout<<setprecision(12)<<"[";
  bool primero=true;
  for(auto &[id,p]:piezas)if(radio(p.centro)>0){
    for(int k:{sol,aro}){
      if(!primero)cout<<",\n";
      Pareja(k,id).mapa(stoi(argv[3]));
      primero=false;
    }
  }
  cout<<"]\n";
}
