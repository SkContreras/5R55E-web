import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { clave, extremo, postura } from "./montaje.js";
import { abrir } from "./superficies.js";

export function escena(datos, zona) {
  const render = new T.WebGLRenderer({ alpha:true, antialias:true, preserveDrawingBuffer:true });
  render.setPixelRatio(Math.min(devicePixelRatio,2));
  render.outputColorSpace = T.SRGBColorSpace;
  render.localClippingEnabled = true;
  const cam = new T.OrthographicCamera(-100,100,100,-100,1,900);
  const scene = new T.Scene(), raiz = new T.Group();
  scene.add(raiz);
  zona.prepend(render.domElement);
  const controles=new OrbitControls(cam,render.domElement);
  controles.minZoom=.4;
  controles.maxZoom=9;
  controles.enablePan=true;
  let montaje=false;
  function centrar(armando=montaje) {
    montaje=armando;
    if(montaje)cam.position.set(-280,120,330);
    else cam.position.set(-360,55,68);
    cam.zoom=1;
    cam.up.set(0,1,0);
    controles.target.set(0,0,0);
    controles.update();
    cam.updateProjectionMatrix();
  }
  centrar();
  const luz = (x,y,z,color,i) => {
    const l=new T.DirectionalLight(color,i);
    l.position.set(x,y,z);
    scene.add(l);
  };
  scene.add(new T.HemisphereLight(0xe0edff,0x7b91b5,1.24));
  luz(-4,6,2,0xfff6e8,2.25);
  luz(3,1,-3,0x91c3ff,2.8);
  luz(-1,-2,2,0xb3d2ff,1.25);
  const grupos={}, centros={}, puntos=[];
  const plano=new T.Plane(new T.Vector3(1,0,0),0);
  const color = (id,index,tipo) => {
    if(id===266)return index===0?0x5992c5:0x385b85;
    if(id===267)return tipo==="brass"?0xc78843:0x346568;
    if(id===271)return index===0?0xe59639:0xf2b35c;
    return index===0?0x98abba:0xbf894e;
  };
  const malla = (geo,mat,padre) => {
    const m=new T.Mesh(geo,mat);
    padre.add(m);return m;
  };
  for(const parte of datos.partes) {
    const {id,centro,mallas}=parte;
    const grupo=grupos[id]=new T.Group();
    centros[id]=new T.Vector3(...centro);
    raiz.add(grupo);
    mallas.forEach((b,i)=>{
      const geo=new T.BufferGeometry();
      geo.setAttribute("position",new T.BufferAttribute(abrir(b.vertices,Float32Array),3));
      geo.setIndex(new T.BufferAttribute(abrir(b.indices,Uint16Array),1));
      geo.scale(datos.mmPerUnit,datos.mmPerUnit,datos.mmPerUnit);
      geo.computeVertexNormals();
      const mat=new T.MeshStandardMaterial({color:color(id,i,b.material),side:T.DoubleSide,flatShading:true,metalness:.37,roughness:.46});
      const m=malla(geo,mat,grupo);
      m.userData={clave:clave(id,b.od),od:b.od,color:mat.color.getHex()};
      if(b.od?.tipo==="extremo"||b.od?.tipo==="perno")m.userData.color=0xbac9db;
      mat.color.setHex(m.userData.color);
    });
    // Marcas ópticas de giro, fuera de las mallas del cálculo.
    const marca=malla(new T.SphereGeometry(id===266?1.15:.9,16,10),new T.MeshBasicMaterial({color:0xf6fdff}),grupo);
    marca.position.set(id===266?-13:id===267?-20:-13.5,id===266?55:id===267?42:13.25,0);
    marca.userData.guia=true;
  }
  const marcador=(radio,color)=>{
    const m=malla(new T.SphereGeometry(radio,20,12),new T.MeshBasicMaterial({color,depthTest:false,depthWrite:false}),scene);
    m.renderOrder=5;m.visible=false;return m;
  };
  for(const a of datos.pares)puntos.push(marcador(1.4,0x51ffce));
  const choque=marcador(2.2,0xff563e);

  const eje=new T.Vector3(1,0,0);
  function recorte(si,transparente=false) {
    for(const m of grupos[267].children){
      m.material.clippingPlanes=si?[plano]:[];
      m.material.transparent=transparente;
      m.material.opacity=transparente ? .27 : 1;
      m.material.depthWrite=!transparente;
      m.material.needsUpdate=true;
    }
  }
  function posar(id,angulo,orbita){
    const g=grupos[id];
    g.position.copy(centros[id]).applyAxisAngle(eje,orbita);g.rotation.x=angulo;
  }
  function actualizar(a){
    restaurar();
    choque.visible=false;
    for(const [id,g] of Object.entries(grupos)){
      g.visible=Object.hasOwn(a.q,id);
      if(g.visible)posar(id,a.q[id],a.q[267]);
    }
    puntos.forEach((m,i)=>{
      const e=a.enlaces[i];
      m.visible=!!e?.par;
      if(m.visible)m.position.fromArray(e.punto).applyAxisAngle(eje,a.q[267]);
    });
    dibujar();
  }
  let desplazadas=false;
  function restaurar(){
    if(!desplazadas)return;
    for(const g of Object.values(grupos))for(const m of g.children){
      m.visible=true;
      if(m.userData.guia)continue;
      m.position.set(0,0,0);
      m.scale.setScalar(1);
      m.material.color.setHex(m.userData.color);
      m.material.emissive.setHex(0);
      m.material.transparent=false;
      m.material.opacity=1;
      m.material.depthWrite=true;
    }
    desplazadas=false;
  }
  function inspeccion(par,recortar){
    restaurar();
    puntos.forEach(m=>m.visible=false);
    for(const [k,g] of Object.entries(grupos)){
      const id=Number(k);
      g.visible=id===par.id||id===par.fija;
      posar(id,0,0);
    }
    recorte(recortar);
    choque.visible=true;
    grupos[par.id].position.add(new T.Vector3(...par.intentos[0].delta));
    choque.position.fromArray(par.intentos[0].punto);
    dibujar();
  }
  function armar(etapas,indice,t,corte){
    const {poses,formado}=postura(etapas,indice,t);
    const e=etapas[indice];
    desplazadas=true;
    choque.visible=false;
    puntos.forEach(m=>m.visible=false);
    for(const [k,g] of Object.entries(grupos)){
      const id=Number(k);
      g.visible=!!poses[k];
      if(!g.visible)continue;
      posar(id,poses[k].angulo,0);
      for(const m of g.children){
        const {clave,od,color,guia}=m.userData,q=poses[clave];
        m.visible=!guia&&!!q;
        if(!m.visible)continue;
        const activo=e.grupo.includes(clave);
        m.position.fromArray(q.delta);
        if(od?.tipo==="extremo"){
          const tr=extremo(datos,od,formado);
          m.scale.fromArray(tr.escala);
          m.position.add(new T.Vector3(...tr.origen));
        }
        const mat=m.material;
        const ocultar=clave==="267"&&corte;
        mat.clippingPlanes=ocultar?[plano]:[];
        mat.color.setHex(activo?0x4bf8d5:color);
        mat.emissive.setHex(activo?0x0a4d40:0);
        mat.transparent=ocultar;
        mat.depthWrite=!ocultar;
        mat.opacity=ocultar ? .52 : 1;
      }
    }
    dibujar();
  }
  function dibujar(){render.render(scene,cam);}
  controles.addEventListener("change",dibujar);
  new ResizeObserver(()=>{
    const w=zona.clientWidth,h=zona.clientHeight;
    const alto=Math.max(100,96*h/w);
    cam.left=-alto*w/h;cam.right=alto*w/h;cam.top=alto;cam.bottom=-alto;
    cam.updateProjectionMatrix();
    render.setSize(w,h,false);
    dibujar();
  }).observe(zona);
  return {centrar,actualizar,inspeccion,armar,recorte,dibujar};
}
