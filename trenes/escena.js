import * as T from "three";
import {OrbitControls} from "three/addons/controls/OrbitControls.js";
import {caraOD,ejeOD} from "../src/porta-od.js";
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
      piezas.push({id,satelite:clave!=="ejes"&&index>=2&&index<t.partes.length-1,p,base:new T.Vector3(...centro)});
      mallas.forEach(m=>{
        const geo=new T.BufferGeometry();
        geo.setAttribute("position",new T.BufferAttribute(abrir(m.vertices,Float32Array),3));
        geo.setIndex(new T.BufferAttribute(abrir(m.indices,Uint16Array),1));
        geo.scale(t.mmPerUnit,t.mmPerUnit,t.mmPerUnit);
        geo.computeVertexNormals();
        const d=m.porta;
        const sub=!porta||clave==="o"?id:!d?"J"+id:({perno:"P",arandela:"A",extremo:"E"}[d.tipo]+d.sat);
        const eje=d&&t.partes.find(p=>p.id===d.sat).centro;
        const tono=m.material==="brass"?0xbd823f:color;
        const mat=new T.MeshStandardMaterial({color:tono,metalness:.32,roughness:.43,flatShading:true,side:T.DoubleSide});
        const mesh=new T.Mesh(geo,mat);
        mesh.userData={sub,tono,d,eje,mm:t.mmPerUnit,ocultar:porta&&(clave==="o"?!m.od?.sat:!d)};
        p.add(mesh);
      });
    }
  }
  const x=new T.Vector3(1,0,0);
  let estado,vista,ruta,t,interior;
  const encuadre=new T.Box3();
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
      // Proyectar la caja de los dos extremos sobre los ejes actuales
      // de la cámara. También cuenta el largo axial de una entrada de perno.
      cam.updateMatrixWorld();
      const dim=encuadre.getSize(new T.Vector3()),e=cam.matrixWorld.elements;
      const tam=i=>dim.x*Math.abs(e[i])+dim.y*Math.abs(e[i+1])+dim.z*Math.abs(e[i+2]);
      const diam=k==="o"?194:k==="b"&&!interior?162:124;
      const escala=ruta?1.08*Math.max(tam(4)/h,tam(0)/ancho):
        k==="linea"?Math.max(304/h,640/ancho):diam/Math.min(ancho,h);
      cam.left=-(cam.right=ancho*escala/2);
      cam.bottom=-(cam.top=h*escala/2);
      cam.updateProjectionMatrix();
      render.render(mundo,cam);
    }
  }
  function centrar(){
    if(ruta&&vista!=="linea"){
      // Mostrar las cabezas por el lado de inserción y la brida de baja por delante.
      const lado=vista==="b"&&!ruta.moviles?.some(id=>String(id).startsWith("V"))?-1:1;
      cam.position.set(lado*345,125,380);
    }else if(ruta||vista==="linea")cam.position.set(-220,170,425);
    else cam.position.set(-470,84,105);
    cam.zoom=1;
    controles.target.copy(encuadre.getCenter(new T.Vector3()));
    cam.position.add(controles.target);
    controles.update();
    pintar();
  }
  function colocar(s,r,f){
    const moviles=r?.moviles??[r?.a],fijas=r?.fijas??[r?.b];
    const d=new T.Vector3(...(r?.desde??r?.d??[])).lerp(new T.Vector3(...(r?.hasta??[])),f);
    const giro=d.x*(r?.helice??r?.pendiente??0);
    for(const {id,p,base,satelite} of piezas){
      const orb=s.orbita[id],mueve=moviles.includes(id),gira=mueve||r?.solidarias?.includes(id);
      p.visible=!r&&s.ids.includes(id);
      p.position.copy(base);
      if(!r&&orb)p.position.applyAxisAngle(x,s.q[orb]);
      if(gira)p.position.applyAxisAngle(x,giro);
      if(mueve)p.position.add(d);
      p.rotation.x=r?(gira?giro:0):s.q[id]||0;
      for(const m of p.children){
        const {sub,tono,ocultar,d:parte,eje,mm}=m.userData;
        m.position.set(0,0,0);
        m.scale.set(1,1,1);
        if(!r){
          m.visible=!(interior&&ocultar);
          m.material.color.setHex(tono);
          continue;
        }
        const perno=parte?.tipo==="perno",v=perno&&"V"+parte.sat;
        const recto=v&&(moviles.includes(v)||fijas.includes(v));
        const formar=parte&&moviles.includes("T"+parte.sat);
        const movil=moviles.includes(sub)||(v&&moviles.includes(v));
        m.visible=!!(gira||movil||recto||fijas.includes(id)||fijas.includes(sub)||
          (formar&&parte.tipo!=="arandela"));
        if(!m.visible)continue;
        p.visible=true;
        if(movil&&!mueve)m.position.copy(d);
        if(recto)m.scale.x=ejeOD.largo/(2*caraOD);
        if(formar&&parte.tipo==="extremo"){
          // Variación radial y axial homotética alrededor del eje local.
          const r=.055, k=(r+f*ejeOD.resalte)/(r+ejeOD.resalte),a=1/(k*k);
          m.scale.set(a,k,k);
          m.position.set(parte.lado*caraOD*mm*(1-a),eje[1]*(1-k),eje[2]*(1-k));
        }
        const fijo=parte?.tipo==="arandela"?0xb89968:parte?0x93a6b6:satelite?0xa5b9c8:0x728fa8;
        const destacar=gira||movil||(formar&&parte.tipo!=="arandela");
        m.material.color.setHex(destacar?0xffaf42:fijo);
      }
    }
  }
  function actualizar(s,v,corte,r=null,fraccion=1){
    const cambio=!estado||vista!==v||ruta!==r;
    estado=s;vista=v;interior=corte;ruta=r;t=fraccion;
    if(cambio){
      encuadre.makeEmpty();
      if(r){
        for(const [k,g] of Object.entries(grupos)){
          g.visible=v==="linea"||k===v;
          g.position.x=v==="linea"&&k!=="ejes"?datos[k].x:0;
        }
        for(const extremo of [0,1]){
          colocar(s,r,extremo);
          mundo.updateMatrixWorld();
          for(const {p} of piezas)if(p.visible)for(const m of p.children)if(m.visible)encuadre.expandByObject(m);
        }
      }
    }
    colocar(s,r,t);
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
