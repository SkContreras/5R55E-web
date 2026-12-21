#pragma once
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdio>
#include <fstream>
#include <iostream>
#include <map>
#include <set>
#include <stdexcept>
#include <vector>
using namespace std;
using Point = array<double, 3>;
struct Triangle {
  Point a,b,c;
  int id,mesh;
};
#include "../tests/cruces.hpp"
int aro=266, porta=267, sol=271;
constexpr double tau=2*M_PI;
struct Pieza {
  Point centro,dir;
  double carrera;
  vector<Triangle> caras;
};
map<int,Pieza> piezas;
void leer(const char *archivo,double escala){
  ifstream f(archivo,ios::binary);
  double d[10];
  while(f.read((char*)d,sizeof d)){
    int i=d[0], m=d[1];
    auto &p=piezas[i];
    p.centro={d[3],d[4],d[5]}; p.carrera=d[6]; p.dir={d[7],d[8],d[9]};
    auto punto=[&]{
      float v[3];
      if(!f.read((char*)v,sizeof v))throw runtime_error("Malla truncada");
      return Point{v[0]*escala,v[1]*escala,v[2]*escala};
    };
    for(int n=0;n<d[2];n++)p.caras.push_back({punto(),punto(),punto(),i,m});
  }
  if(piezas.empty())throw runtime_error("Falta la geometría del tren");
  aro=piezas.begin()->first;
  porta=aro+1;
  sol=piezas.rbegin()->first;
  if((aro==266 && sol!=271)||(aro==359 && sol!=367)||(aro==373 && sol!=381)||
      (aro!=266 && aro!=359 && aro!=373)||piezas.size()!=size_t(sol-aro+1))
    throw runtime_error("Tren incompleto");
}
Point add(Point a,Point b){return {a[0]+b[0],a[1]+b[1],a[2]+b[2]};}
Point mul(Point a,double k){return {a[0]*k,a[1]*k,a[2]*k};}
double radio(Point a){return hypot(a[1],a[2]);}
struct Pose {
  double c,s;
  Point base;
  Pose(double a,Point b={}):c(cos(a)),s(sin(a)),base(b){}
  Point operator()(Point p)const{
    return {base[0]+p[0],base[1]+p[1]*c-p[2]*s,base[2]+p[1]*s+p[2]*c};
  }
  Triangle operator()(const Triangle &t)const{
    return {(*this)(t.a),(*this)(t.b),(*this)(t.c),t.id,t.mesh};
  }
};
struct Caja {
  Point lo,hi;
  Caja(const Triangle &t){
    for(int k=0;k<3;k++){
      lo[k]=min({t.a[k],t.b[k],t.c[k]});
      hi[k]=max({t.a[k],t.b[k],t.c[k]});
    }
  }
  bool cerca(const Caja& b,double margen=0)const{
    for(int k=0;k<3;k++)if(lo[k]>b.hi[k]+margen||b.lo[k]>hi[k]+margen)return false;
    return true;
  }
};
void puntoJSON(Point p){
  cout<<"["<<p[0]<<","<<p[1]<<","<<p[2]<<"]";
}
