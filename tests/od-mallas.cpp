// Inspección independiente de las poses dinámicas. Los ángulos provienen
// del banco. No se carga el mapa de contactos ni se sustituye el dentado.
#include "../od/malla.hpp"
#include <iomanip>
#include "../od/distancia.hpp"
double cota(const Node &a,const Node &b){
 double s=0;
 for(int k=0;k<3;k++){double d=max({0.,a.lo[k]-b.hi[k],b.lo[k]-a.hi[k]});s+=d*d;}
 return s;
}
double minimo(Tree &t,int i,int j,double best){
 const auto &a=t.nodes[i],&b=t.nodes[j];
 if(best<=1e-18||cota(a,b)>=best)return best;
 if(b.last-b.first>a.last-a.first)return minimo(t,j,i,best);
 if(a.r){
  int l=a.l,r=a.r;
  if(cota(t.nodes[l],b)>cota(t.nodes[r],b))swap(l,r);
  return minimo(t,r,j,minimo(t,l,j,best));
 }
 for(int l=a.first;l<a.last;l++)for(int k=b.first;k<b.last;k++)best=caras(t.t[l],t.t[k],best);
 return best;
}
int main(int argc,char**argv){
 if(argc!=3)return 1;
 leer(argv[1],stod(argv[2]));
 int signo,paso; double q[272]={};
 cout<<setprecision(10);
 while(cin>>signo>>paso){
   vector<Triangle> v;
   Tree t{v,{}};
   int raiz[272];
   for(int k=aro;k<=sol;k++)if(!(cin>>q[k]))throw runtime_error("Pose incompleta");
   for(const auto &[id,p]:piezas){
     int i=v.size();
     // Marco del porta. Conservar todas las submallas y sus posiciones.
     Pose pose(q[id]-q[porta],p.centro);
     for(const auto &f:p.caras)v.push_back(pose(f));
     raiz[id]=t.build(i,v.size());
   }
   for(int i=aro;i<sol;i++)for(int j=i+1;j<=sol;j++){
     Point punto{};
     int n=t.compare(raiz[i],raiz[j],punto);
     cout<<signo<<" "<<paso<<" "<<i<<" "<<j<<" "<<n<<" ";
     if((i==aro&&j>porta&&j<sol)||(j==sol&&i>porta))
       cout<<sqrt(minimo(t,raiz[i],raiz[j],1e9));
     else cout<<"-";
     cout<<"\n";
   }
   cout<<flush;
 }
}
