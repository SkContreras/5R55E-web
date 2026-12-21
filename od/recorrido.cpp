// Certificación numérica de separación por intervalos, con los triángulos
// de cada subpieza. No se deduce paso libre de una lista de poses.
#include "malla.hpp"
#include "separacion.hpp"
#include <iomanip>

struct Camino {
  Point inicio, fin;
  double helice;
  Point delta(double t)const{return add(mul(inicio,1-t),mul(fin,t));}
};
struct Cuerpo {
  vector<Triangle> caras;
  Tree arbol{caras,{}};
  int raiz;
  double radioMax=0;
  void cargar(ifstream& f,int n){
    for(int i=0;i<n;i++){
      Triangle a{};
      for(auto p:{&a.a,&a.b,&a.c}){
        if(!f.read((char*)p->data(),sizeof(Point)))throw runtime_error("Vértices incompletos");
        radioMax=max(radioMax,radio(*p));
      }
      auto normal=cross(sub(a.b,a.a),sub(a.c,a.a));
      if(dot(normal,normal)>0)caras.push_back(a);
    }
    if(caras.empty())throw runtime_error("Grupo sin caras");
    raiz=arbol.build(0,caras.size());
  }
};

struct Prueba {
  const Cuerpo &a,&b;
  Camino camino;
  double instante=0;
  Point punto{};

  // Proyección de la velocidad en el centro del intervalo, más la
  // envolvente del resto de Taylor r*dtheta^2/8 en todo el intervalo.
  int separar(const Triangle &u,const Triangle &v,double l,double h,int nivel){
    const double t=(l+h)/2;
    auto c=camino.delta(t), paso=mul(sub(camino.fin,camino.inicio),h-l);
    double da=paso[0]*camino.helice;
    auto cara=Pose(c[0]*camino.helice,c)(u);
    Barrido m(cara,c,da), fija(v,{},0);
    for(auto &d:m.desp)d=add(d,mul(paso,.5));
    double error=a.radioMax*da*da/8;
    // Ejes cartesianos, también para las caras planas que se tocan en
    // el plano de apoyo. Un apoyo axial sólo se admite sin solapamiento.
    for(int k=0;k<3;k++){
      double inf=1e9,sup=-1e9;
      for(int j=0;j<3;j++){
        inf=min(inf,m.x[j][k]-abs(m.desp[j][k]));
        sup=max(sup,m.x[j][k]+abs(m.desp[j][k]));
      }
      double d=k?error:0;
      if(inf-d>=max({v.a[k],v.b[k],v.c[k]})||sup+d<=min({v.a[k],v.b[k],v.c[k]}))return 0;
    }
    if(apartadas(m,fija,error))return 0;
    // En el instante en que dos tapas son coplanares también cuenta
    // la separación en su plano (normal de la cara por cada arista).
    for(auto *barrido:{&m,&fija}){
      Point n=cross(barrido->arista[0],barrido->arista[1]);
      for(auto e:barrido->arista){
        auto eje=cross(n,e);
        double tol=error*sqrt(dot(eje,eje));
        bool mas=true,menos=true;
        for(int i=0;i<3;i++)for(auto f:fija.x){
          double val=dot(sub(m.x[i],f),eje),d=abs(dot(m.desp[i],eje))+tol;
          mas&=val>d;
          menos&=val<-d;
        }
        if(mas||menos)return 0;
      }
    }
    instante=t;
    if(straddles(cara,v)&&straddles(v,cara)&&(intersect(cara,v,punto)||intersect(v,cara,punto)))return 1;
    // Un intervalo indeterminado también hace fallar la prueba. Buscar un
    // cruce demostrado en el otro subintervalo antes de devolver la duda.
    if(nivel>=32||camino.inicio==camino.fin){
      return 2;
    }
    int izq=separar(u,v,l,t,nivel+1);
    if(izq==1)return 1;
    int der=separar(u,v,t,h,nivel+1);
    return der?der:izq;
  }
  int visitar(int i,int j,const Pose &p,Point margen,double l,double h){
    auto &x=a.arbol.nodes[i],&y=b.arbol.nodes[j];
    Point centro=p(mul(add(x.lo,x.hi),.5)),r=mul(sub(x.hi,x.lo),.5);
    Point d=add(margen,{r[0],abs(p.c)*r[1]+abs(p.s)*r[2],abs(p.s)*r[1]+abs(p.c)*r[2]});
    for(int k=0;k<3;k++)if(centro[k]+d[k]<y.lo[k]||centro[k]-d[k]>y.hi[k])return 0;
    if(x.r&&(!y.r||x.last-x.first>=y.last-y.first)){
      int izq=visitar(x.l,j,p,margen,l,h);
      return izq?izq:visitar(x.r,j,p,margen,l,h);
    }
    if(y.r){
      int izq=visitar(i,y.l,p,margen,l,h);
      return izq?izq:visitar(i,y.r,p,margen,l,h);
    }
    for(int k=x.first;k<x.last;k++)for(int w=y.first;w<y.last;w++){
      int res=separar(a.caras[k],b.caras[w],l,h,0);
      if(res)return res;
    }
    return 0;
  }
  int comprobar(){
    Point paso=sub(camino.fin,camino.inicio);
    // Sólo afecta a la subdivisión inicial de la búsqueda espacial.
    int n=max(1,(int)ceil(abs(paso[0]*camino.helice)*64));
    double r=a.radioMax*abs(paso[0]*camino.helice);
    Point margen=mul({abs(paso[0]),abs(paso[1])+r,abs(paso[2])+r},.5/n);
    for(int k=0;k<n;k++){
      auto c=camino.delta((k+.5)/n);
      int q=visitar(a.raiz,b.raiz,Pose(c[0]*camino.helice,c),margen,double(k)/n,double(k+1)/n);
      if(q)return q;
    }
    return 0;
  }
};
int main(int argc,char **argv){
  if(argc!=2)return 1;
  map<string,Cuerpo> cuerpos;
  ifstream f(argv[1],ios::binary);
  string clave,a,b;
  int n;
  while(cin>>clave&&clave!="-"){
    cin>>n;
    cuerpos[clave].cargar(f,n);
  }
  cout<<setprecision(13);
  while(cin>>a>>b){
    Camino c;
    for(auto v:{&c.inicio,&c.fin})for(auto &x:*v)cin>>x;
    if(!(cin>>c.helice))throw runtime_error("Falta trayectoria");
    Prueba p{cuerpos.at(a),cuerpos.at(b),c};
    int estado=p.comprobar();
    cout<<estado<<" "<<p.instante<<" ";
    puntoJSON(p.punto);cout<<"\n";
  }
}
