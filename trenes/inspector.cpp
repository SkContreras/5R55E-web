// Todas las coordenadas corresponden a la posición real de las mallas,
// en mm. BVH locales. No se modifica el estado del integrador.
#include "../od/intervalos.hpp"
#include "../od/distancia.hpp"
map<string,Cuerpo> piezas3d;
using Id=string;
struct Cruces {
  const Cuerpo &a,&b;
  Point testigo{};
  bool estricto=false;
  // Para acotar el instante de toma de juego de estrías, comprobar el
  // interior abierto de segmento y cara sin el margen del test transversal.
  bool interior(Point p,Point q,const Triangle &f){
    auto d=sub(q,p),e=sub(f.b,f.a),v=sub(f.c,f.a),s=sub(p,f.a);
    auto h=cross(d,v),u=cross(s,e);
    double det=dot(e,h);
    if(!det)return false;
    double x=dot(s,h)/det,y=dot(d,u)/det,t=dot(v,u)/det;
    return x>0&&y>0&&x+y<1&&t>0&&t<1;
  }
  bool corta(const Triangle &x,const Triangle &y){
    if(estricto)return interior(x.a,x.b,y)||interior(x.b,x.c,y)||interior(x.c,x.a,y);
    return straddles(x,y)&&straddles(y,x)&&intersect(x,y,testigo);
  }
  bool buscar(int i,int j,const Pose &p){
    const auto &m=a.arbol.nodes[i],&n=b.arbol.nodes[j];
    auto r=mul(sub(m.hi,m.lo),.5),c=p(mul(add(m.lo,m.hi),.5));
    Point d{r[0],abs(p.c)*r[1]+abs(p.s)*r[2],abs(p.s)*r[1]+abs(p.c)*r[2]};
    for(int k=0;k<3;k++)if(c[k]+d[k]<n.lo[k]||c[k]-d[k]>n.hi[k])return false;
    if(m.r&&(!n.r||m.last-m.first>=n.last-n.first))return buscar(m.l,j,p)||buscar(m.r,j,p);
    if(n.r)return buscar(i,n.l,p)||buscar(i,n.r,p);
    for(int l=m.first;l<m.last;l++){
      auto t=p(a.caras[l]);
      Caja caja(t);
      for(int k=n.first;k<n.last;k++){
        const auto &v=b.caras[k];
        if(caja.cerca(Caja(v))&&(corta(t,v)||corta(v,t)))return true;
      }
    }
    return false;
  }
  bool colision(double r,Point delta={}){
    return buscar(a.raiz,b.raiz,Pose(r,delta));
  }
  double minimo(int i,int j,const Pose &p,double best){
    auto &m=a.arbol.nodes[i],&n=b.arbol.nodes[j];
    auto r=mul(sub(m.hi,m.lo),.5),c=p(mul(add(m.lo,m.hi),.5));
    Point d{r[0],abs(p.c)*r[1]+abs(p.s)*r[2],abs(p.s)*r[1]+abs(p.c)*r[2]};
    double dist=0;
    for(int k=0;k<3;k++){
      double hueco=max({n.lo[k]-c[k]-d[k],c[k]-d[k]-n.hi[k],0.});
      dist+=hueco*hueco;
    }
    if(dist>=best)return best;
    if(m.r&&(!n.r||m.last-m.first>=n.last-n.first))return minimo(m.l,j,p,minimo(m.r,j,p,best));
    if(n.r)return minimo(i,n.l,p,minimo(i,n.r,p,best));
    for(int l=m.first;l<m.last;l++)for(int k=n.first;k<n.last;k++)
      best=caras(p(a.caras[l]),b.caras[k],best);
    return best;
  }
  double limite(int signo){
    // Una vuelta relativa, búsqueda de bloqueo y bisección por flancos.
    double lo=0;
    for(int k=1;k<=720;k++){
      double hi=signo*tau*k/720;
      if(colision(hi)){
        estricto=true;
        if(colision(0)){estricto=false;return 0;}
        for(int n=0;n<36;n++){
          double medio=(lo+hi)/2;
          if(colision(medio))hi=medio;else lo=medio;
        }
        estricto=false;
        return lo;
      }
      lo=hi;
    }
    return signo*tau;
  }
};

int main(int argc,char**argv){
  if(argc!=2)return 1;
  ifstream f(argv[1],ios::binary);
  string op,i,j;
  int n;
  while(cin>>i&&i!="-"){
    cin>>n;
    piezas3d[i].cargar(f,n);
  }
  cout<<setprecision(16);
  while(cin>>op>>i>>j){
    Cruces par{piezas3d.at(i),piezas3d.at(j)};
    if(op=="unir"||op=="separar"){
      double d=sqrt(par.minimo(par.a.raiz,par.b.raiz,Pose(0),1e12));
      if(op=="separar"){cout<<d<<" 0 0 0"<<endl;continue;}
      bool inicial=par.colision(0);
      cout<<d<<" "<<inicial<<" "<<par.limite(-1)<<" "<<par.limite(1)<<endl;
    }else if(op=="ruta"||op=="giro"){
      Camino c;
      for(auto p:{&c.inicio,&c.fin})for(auto &x:*p)cin>>x;
      cin>>c.helice;
      if(op=="giro")cin>>c.giroInicial;
      // Un testigo basta para rechazar. Para aceptar, exigir separación
      // por intervalos en todo el recorrido, no sólo en los 32 cortes.
      int estado=0;Point q{};double t=0;
      for(int k=0;k<=32;k++){
        t=1-k/32.;
        auto d=c.delta(t);
        if(par.colision(c.angulo(t),d)){estado=1;q=par.testigo;break;}
      }
      if(!estado){
        Prueba prueba{par.a,par.b,c};
        estado=prueba.comprobar();
        t=prueba.instante;q=prueba.punto;
      }
      cout<<estado<<" "<<t<<" ";puntoJSON(q);cout<<endl;
    }else if(op=="pose"){
      double u;Point p{};int contacto;
      cin>>u>>p[0]>>p[1]>>p[2]>>contacto;
      cout<<par.colision(u,p)<<" ";
      if(contacto)cout<<sqrt(par.minimo(par.a.raiz,par.b.raiz,Pose(u,p),1e12));else cout<<"-";
      cout<<"\n";
    }else throw runtime_error("Operación desconocida");
  }
}
