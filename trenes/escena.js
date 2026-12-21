import * as T from "three";
import {OrbitControls} from "three/addons/controls/OrbitControls.js";
import {abrir} from "../od/superficies.js";

export function escena(datos,zona){
  const render=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
  render.setPixelRatio(Math.min(devicePixelRatio,2));
  zona.prepend(render.domElement);
  const mundo=new T.Scene(),cam=new T.OrthographicCamera(-100,100,100,-100,1,2000);
  const controles=new OrbitControls(cam,render.domElement);
  controles.minZoom=.5;
  controles.maxZoom=15;
  const grupos={},piezas=[],puntos=[];
  mundo.add(new T.HemisphereLight(0xeaf4ff,0x7995ac,1.45));
  for(const [x,y,z,color,k] of [[-3,4,2,0xfff8df,2.6],[4,1,-2,0xbedaff,2.6],[-1,-2,1,0x98bdff,1.5]]){
    const luz=new T.DirectionalLight(color,k);
    luz.position.set(x,y,z);
    mundo.add(luz);
  }
  for(const clave of ["o","f","b","ejes"]){
    const t=datos[clave],g=grupos[clave]=new T.Group();
    mundo.add(g);
    for(const [index,{id,centro,mallas}] of t.partes.entries()){
      const p=new T.Group();
      g.add(p);
      const porta=clave!=="ejes"&&index===1;
      const color=clave==="ejes"?0x617784:index===0?0x4685c1:porta?0x2b9182:
        index===t.partes.length-1?0xe29a35:0xacbdcc;
      piezas.push({id,clave,p,base:new T.Vector3(...centro)});
      const inicio=mallas.length-7*(t.partes.length-3);
      mallas.forEach((m,i)=>{
        const geo=new T.BufferGeometry();
        geo.setAttribute("position",new T.BufferAttribute(abrir(m.vertices,Float32Array),3));
        geo.setIndex(new T.BufferAttribute(abrir(m.indices,Uint16Array),1));
        geo.scale(t.mmPerUnit,t.mmPerUnit,t.mmPerUnit);
        geo.computeVertexNormals();
        let sub=id;
        if(porta&&clave!=="o"){
          const sat=id+1+Math.floor((i-inicio)/7),n=(i-inicio)%7;
          sub=i<inicio?"J"+id:n===0?"P"+sat:n===1||n===4?"A"+sat:id;
        }
        const tono=m.material==="brass"?0xbd823f:color;
        const mat=new T.MeshStandardMaterial({color:tono,metalness:.32,roughness:.43,flatShading:true,side:T.DoubleSide});
        const mesh=new T.Mesh(geo,mat);
        mesh.userData={sub,tono,ocultar:porta&&(clave==="o"?!m.od?.sat:i<inicio)};
        p.add(mesh);
      });
    }
  }
  const x=new T.Vector3(1,0,0);
  let estado,vista,ruta,t,interior;
  function marca(i,color,radio){
    if(!puntos[i]){
      const m=new T.Mesh(new T.SphereGeometry(1,16,10),new T.MeshBasicMaterial({depthTest:false}));
      m.renderOrder=10;
      puntos.push(m);
    }
    const m=puntos[i];
    m.visible=true;
    m.material.color.setHex(color);m.scale.setScalar(radio);
    return m;
  }
  function pintar(){
    if(!estado)return;
    const w=zona.clientWidth,h=zona.clientHeight;
    if(!w||!h)return;
    const triple=vista==="tres";
    const lista=triple?["o","f","b"]:[vista];
    render.setScissorTest(true);
    for(const [i,k] of lista.entries()){
      const izq=Math.round(i*w/lista.length),ancho=Math.round((i+1)*w/lista.length)-izq;
      render.setViewport(izq,0,ancho,h);
      render.setScissor(izq,0,ancho,h);
      for(const [nombre,g] of Object.entries(grupos)){
        g.visible=k==="linea"||k===nombre;
        g.position.x=k==="linea"&&nombre!=="ejes"?datos[nombre].x:0;
      }
      // Encuadre visual en mm. El barrido radial o axial puede empezar
      // fuera de la envolvente del porta. Mantenerlo dentro de la vista.
      const montaje=ruta?(k==="f"?112:166)+2*(1-t)*Math.hypot(...ruta.d):0;
      const diam=k==="linea"?Math.max(304,640*h/ancho):ruta?montaje:k==="o"?194:k==="b"&&!interior?162:124;
      const escala=diam/Math.min(ancho,h);
      cam.left=-(cam.right=ancho*escala/2);
      cam.bottom=-(cam.top=h*escala/2);
      cam.updateProjectionMatrix();
      render.render(mundo,cam);
    }
  }
  function centrar(){
    if(ruta||vista==="linea")cam.position.set(-220,170,425);
    else cam.position.set(-470,84,105);
    cam.zoom=1;
    controles.target.set(0,0,0);
    controles.update();
    pintar();
  }
  function actualizar(s,v,corte,r=null,fraccion=1){
    const cambio=!estado||vista!==v||!!ruta!==!!r;
    estado=s;vista=v;interior=corte;ruta=r;t=fraccion;
    for(const {id,p,base} of piezas){
      const orb=s.orbita[id];
      p.visible=r?false:s.ids.includes(id);
      p.position.copy(base);
      if(!r&&orb)p.position.applyAxisAngle(x,s.q[orb]);
      p.rotation.x=r?0:s.q[id]||0;
      let movil=false;
      for(const m of p.children){
        const {sub,tono,ocultar}=m.userData;
        if(r){
          const mueve=id===r.a||sub===r.a;
          m.visible=mueve||id===r.b||sub===r.b;
          movil||=mueve;
          p.visible||=m.visible;
          if(m.visible)m.material.color.setHex(mueve?0xffaf42:0x728fa8);
        }else{
          m.visible=!(interior&&ocultar);
          m.material.color.setHex(tono);
        }
      }
      if(movil){
        p.position.addScaledVector(new T.Vector3(...r.d),1-t);
        p.rotation.x=r.d[0]*(1-t)*r.pendiente;
      }
    }
    for(const m of puntos)m.visible=false;
    if(r){
      if(r.punto&&Math.abs(t-r.t)<1e-8){
        const m=marca(0,0xff355d,2.1);
        grupos[vista].add(m);m.position.set(...r.punto);m.position.x-=datos[vista].x;
      }
    }else{
      let i=0;
      for(const f of s.contactos)if(f.punto&&f.impulso>0){
        const k=f.c===267?"o":f.c===360?"f":"b";
        const m=marca(i++,0x87ff70,k==="o"?2.1:1.45);
        grupos[k].add(m);
        m.position.set(...f.punto).applyAxisAngle(x,s.q[f.c]);
      }
    }
    if(cambio)centrar();else pintar();
  }
  controles.addEventListener("change",pintar);
  new ResizeObserver(()=>{render.setSize(zona.clientWidth,zona.clientHeight);pintar();}).observe(zona);
  return {actualizar,centrar};
}
