double norm2(Point p){return dot(p,p);}
double unit(double a){return min(max(a,0.),1.);}
double tramo(Point a,Point b,Point c,Point d){
 // Mínimo entre dos segmentos, incluidos los casos degenerados.
 Point u=sub(b,a),v=sub(d,c),w=sub(a,c);
 double uu=dot(u,u),vv=dot(v,v),uv=dot(u,v),uw=dot(u,w),vw=dot(v,w);
 if(uu<=1e-22)return norm2(sub(w,mul(v,vv>1e-22?unit(vw/vv):0.)));
 if(vv<=1e-22)return norm2(sub(w,mul(u,unit(-uw/uu)*-1)));
 double det=norm2(cross(u,v));
 double s=det>1e-24?unit((uv*vw-vv*uw)/det):0;
 double t=(uv*s+vw)/vv;
 if(t<0){s=unit(-uw/uu);t=0;}
 if(t>1){s=unit((uv-uw)/uu);t=1;}
 return norm2(sub(sub(w,mul(u,-s)),mul(v,t)));
}
double cara(Point p,const Triangle &a){
 Point e=sub(a.b,a.a),f=sub(a.c,a.a),w=sub(p,a.a),n=cross(e,f);
 double nn=dot(n,n),s=dot(cross(w,f),n),t=dot(cross(e,w),n);
 if(nn<1e-24||s<0||t<0||s+t>nn)return 1e20;
 double h=dot(n,w);return h*h/nn;
}
double caras(const Triangle &a,const Triangle &b,double best){
 for(int k=0;k<3;k++){
  double gap=max(min({a.a[k],a.b[k],a.c[k]})-max({b.a[k],b.b[k],b.c[k]}),
                 min({b.a[k],b.b[k],b.c[k]})-max({a.a[k],a.b[k],a.c[k]}));
  if(gap>0&&gap*gap>=best)return best;
 }
 Point h;
 if(intersect(a,b,h)||intersect(b,a,h))return 0;
 Point p[]={a.a,a.b,a.c,a.a},q[]={b.a,b.b,b.c,b.a};
 for(int i=0;i<3;i++){
  best=min(best,min(cara(p[i],b),cara(q[i],a)));
  for(int j=0;j<3;j++)best=min(best,tramo(p[i],p[i+1],q[j],q[j+1]));
 }
 return best;
}
