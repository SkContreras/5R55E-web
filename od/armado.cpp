// Interferencias de inserción y obstrucción topológica de las piezas rígidas.
#include "malla.hpp"
#include <iomanip>
#include <queue>
// Cruce en un punto interior de una cara. Para el test de enlace también
// se conservan los triángulos incidentes en el propio portaplanetas.
struct Testigo { Point punto;int i,j; };
bool choque(Tree &t,int a,int b,Point despl,Testigo &h){
  const auto &x=t.nodes[a],&y=t.nodes[b];
  for(int k=0;k<3;k++)
    if(x.hi[k]+despl[k]<y.lo[k]||x.lo[k]+despl[k]>y.hi[k])return false;
  if(x.r && (!y.r||x.last-x.first>=y.last-y.first))
    return choque(t,x.l,b,despl,h)||choque(t,x.r,b,despl,h);
  if(y.r)return choque(t,a,y.l,despl,h)||choque(t,a,y.r,despl,h);
  for(int i=x.first;i<x.last;i++){
    auto u=Pose(0,despl)(t.t[i]);
    for(int j=y.first;j<y.last;j++){
      auto &v=t.t[j];
      if(straddles(u,v)&&straddles(v,u)&&(intersect(u,v,h.punto)||intersect(v,u,h.punto))){
        h.i=i;h.j=j;return true;
      }
    }
  }
  return false;
}
struct AroInterior {
  Point centro;
  double r;
  // Buscar una circunferencia entera contenida en el metal del satélite.
  // En esta sección ninguna de las aristas puede ser coplanar con el disco.
  AroInterior(Pieza &p){
    double x=1e9;
    for(auto &t:p.caras)if(!t.mesh)for(auto q:{t.a,t.b,t.c})if(q[0]>.001)x=min(x,q[0]);
    x/=2;
    centro=p.centro;centro[0]+=x;
    vector<pair<double,double>> intervalos;
    vector<double> cortes;
    double ang=.123456789;
    for(auto &t:p.caras)if(!t.mesh){
      Point v[]={t.a,t.b,t.c,t.a},q[2];
      int n=0;
      for(int i=0;i<3;i++){
        auto a=v[i],b=v[i+1];
        if((a[0]>x)==(b[0]>x))continue;
        auto d=sub(b,a);
        q[n++]=Pose(ang)(add(a,mul(d,(x-a[0])/d[0])));
      }
      if(n!=2)continue;
      auto a=q[0],b=q[1],d=sub(b,a);
      d[0]=0;
      if(dot(d,d)==0)continue;
      double k=clamp(-dot(a,d)/dot(d,d),0.,1.);
      intervalos.push_back({radio(add(a,mul(d,k))),max(radio(a),radio(b))});
      if((a[2]>0)!=(b[2]>0))cortes.push_back(a[1]-d[1]*a[2]/d[2]);
    }
    sort(intervalos.begin(),intervalos.end());
    double fin=0,ancho=0;
    for(auto [l,h]:intervalos){
      if(l-fin>ancho){
        double medio=(fin+l)/2;
        if(count_if(cortes.begin(),cortes.end(),[&](double y){return y>medio;})%2){
          ancho=l-fin;r=medio;
        }
      }
      fin=max(fin,h);
    }
    if(ancho<=0)throw runtime_error("No se encontró un aro en el satélite");
  }
  bool cruza(Point a,Point b)const{
    a=sub(a,centro);b=sub(b,centro);
    if((a[0]>0)==(b[0]>0))return false;
    auto d=sub(b,a);
    return radio(add(a,mul(d,-a[0]/d[0])))<r;
  }
};
struct Red {
  vector<Point> puntos;
  map<Point,int> indice;
  vector<vector<int>> enlaces;
  int nodo(Point x){
    auto [it,nuevo]=indice.emplace(x,puntos.size());
    if(nuevo){puntos.push_back(x);enlaces.emplace_back();}
    return it->second;
  }
  void segmento(Point a,Point b){
    int i=nodo(a),j=nodo(b);
    enlaces[i].push_back(j);enlaces[j].push_back(i);
  }
  // Colorear por paridad de intersecciones con el disco. Un ciclo impar
  // certifica enlace. Si no aparece un ciclo el resultado es inconcluso.
  vector<Point> ciclo(const AroInterior &d){
    vector<int> color(puntos.size(),-1),prev(puntos.size(),-1);
    for(int i=0;i<(int)puntos.size();i++)if(color[i]<0){
      queue<int> q;
      q.push(i);color[i]=0;
      while(!q.empty()){
        int a=q.front();q.pop();
        for(int b:enlaces[a]){
          int par=color[a]^d.cruza(puntos[a],puntos[b]);
          if(color[b]<0){color[b]=par;prev[b]=a;q.push(b);}
          else if(color[b]!=par){
            vector<Point> ruta;
            for(int j=a;j!=-1;j=prev[j])ruta.push_back(puntos[j]);
            reverse(ruta.begin(),ruta.end());
            for(int j=b;j!=-1;j=prev[j])ruta.push_back(puntos[j]);
            return ruta;
          }
        }
      }
    }
    return {};
  }
};
Red superficie(){
  auto v=piezas.at(porta).caras;
  Red red;
  Tree arbol{v,{}};
  vector<int> m;
  for(int i=0,j;i<(int)v.size();i=j){
    for(j=i;j<(int)v.size()&&v[j].mesh==v[i].mesh;j++){
      auto &t=v[j];
      red.segmento(t.a,t.b);red.segmento(t.b,t.c);red.segmento(t.c,t.a);
    }
    int nueva=arbol.build(i,j);
    for(int otra:m){
      Testigo h;
      if(choque(arbol,nueva,otra,{},h)){
        // Ambos segmentos quedan contenidos en sus triángulos.
        red.segmento(v[h.i].a,h.punto);red.segmento(h.punto,v[h.j].a);
      }
    }
    m.push_back(nueva);
  }
  return red;
}
int main(int argc,char**argv){
  if(argc!=3)return 1;
  leer(argv[1],stod(argv[2]));
  cout<<setprecision(14);
  auto red=superficie();
  cout<<"{\"enlaces\":[";
  bool primero=true;
  for(auto &[id,p]:piezas)if(radio(p.centro)){
    AroInterior aro(p);
    auto ruta=red.ciclo(aro);
    if(!primero)cout<<",";
    primero=false;
    cout<<"{\"id\":"<<id<<",\"radio\":"<<aro.r<<",\"centro\":";
    puntoJSON(aro.centro);cout<<",\"ciclo\":[";
    for(int k=0;k<(int)ruta.size();k++){if(k)cout<<",";puntoJSON(ruta[k]);}
    cout<<"]}";
  }
  vector<Triangle> v;
  Tree t{v,{}};map<int,int> raiz;
  for(auto &[id,p]:piezas){
    int inicio=v.size();
    for(auto &f:p.caras)v.push_back(Pose(0,p.centro)(f));
    raiz[id]=t.build(inicio,v.size());
  }
  cout<<"],\"pares\":[";
  primero=true;
  for(auto &[id,p]:piezas)for(auto &[otro,fija]:piezas)if(id<otro){
    if(!primero)cout<<",";
    primero=false;
    Testigo h;
    cout<<"{\"id\":"<<id<<",\"fija\":"<<otro<<",\"reposo\":"<<choque(t,raiz[id],raiz[otro],{},h)<<",\"intentos\":[";
    for(int signo:{1,-1}){
      if(signo<0)cout<<",";
      bool ok=false;
      for(int k=1;k<=32;k++){
        Point d=mul(p.dir,signo*p.carrera*k/32);
        if(choque(t,raiz[id],raiz[otro],d,h)){
          cout<<"{\"delta\":";puntoJSON(d);cout<<",\"punto\":";puntoJSON(h.punto);cout<<"}";
          ok=true;break;
        }
      }
      if(!ok)cout<<"null";
    }
    cout<<"]}";
  }
  cout<<"]}\n";
}
