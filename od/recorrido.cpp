#include "intervalos.hpp"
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
