// Cotas del constructor ddd87b4. No representan tolerancias de fabricación.
// La corona recibe las lengüetas que ya figuraban en la flecha o el cubo.
import {addGear,addRing,axialPlate,revolve,sector,teeth} from "./geometria.js";
import {PI,trains} from "./datos.js";

export const encajes={
  o:{z:28,fondo:.7,punta:.762,ancho:.081,x:-.729-.821},
  b:{z:32,fondo:.61,punta:.627,ancho:.058,x:2.681-.012},
};
export function alojamiento(p,key,rim){
  const f=encajes[key],cx=f.x-trains[key].x;
  // El manguito trasero anterior acababa delante de las lengüetas.
  // Continuar su pared exterior a lo largo del ancho del macho.
  if(key==="b"){
    const fondo=f.punta+(f.punta-f.fondo);
    const inicio=.261+.17/2,fin=cx+f.ancho/2;
    addRing(p,rim,fondo,fin-inicio,"steel",(inicio+fin)/2,0,0,0,true,56,0);
  }
  const pie=key==="b"?rim-.045:(f.fondo+f.punta)/2;
  teeth(p,f.z,pie,rim,f.ancho,cx,"bright",.46,PI/f.z);
}
export function lenguetas(p,key,x,taladro,espesor,plano,material){
  // Un contorno cerrado incluye TODOS los flancos y los fondos. No
  // colocar prismas sueltos sobre un cilindro facetado. El corte entre
  // disco y borde es el apotema de la antigua discretización de 56 lados.
  // Las dos caras comparten la misma poligonal, sin volumen duplicado.
  const f=encajes[key], borde=[],costura=[];
  const paso=2*PI/f.z, mitad=.46*paso/2;
  const polar=(r,a)=>[r*Math.cos(a),r*Math.sin(a)];
  for(let i=0;i<f.z;i++){
    const a=i*paso;
    for(let j=0;j<=3;j++)borde.push(polar(f.punta,a-mitad+j*2*mitad/3));
    for(let j=0;j<=3;j++)borde.push(polar(f.fondo,a+mitad+j*(paso-2*mitad)/3));
    for(let j=0;j<6;j++)costura.push(polar(f.fondo*Math.cos(PI/56),a+j*paso/6));
  }
  axialPlate(p,costura,[taladro],espesor,material,plano,0,0);
  axialPlate(p,borde,[costura],f.ancho,"bright",x,0,0);

}

// Secciones contiguas del mismo cuerpo 7D063 (ATSG 75–77).
// Las superficies de partición se conservan para integrar masas por zona.
// El banco exige la continuidad de los dos contornos en cada partición.
export const centroSolar=(trains.f.x+trains.b.x)/2;
const fin=.249+.148/2, mitad=centroSolar-trains.f.x-fin;
const seccion=[.151,.199];
function zona(p,a,b){
  const [ri,re]=seccion;
  const m=revolve(p,[[a,ri],[a,re],[b,re],[b,ri]],"steel",0,0,0,0,true,22);
  m.userData.cuerpo="7D063-doble";
}
export function munon(p,signo){
  const inicio=.249-.148/2;
  zona(p,signo>0?inicio:-fin,signo>0?fin:-inicio);
}
// Hipótesis de fabricación. El cuello repite el perfil de 27 dientes del
// solar trasero entre los seguros. La camisa entra siguiendo esa hélice.
const radio=trains.b.module*trains.b.sun/2;
const ancho=.072, cara=.727+1.067, paso=.22/radio;
export function solarDoble(p){
  zona(p,-mitad,mitad);
  const perfil=addGear(p,trains.b.sun,radio,ancho,seccion[0],"steel",cara-centroSolar,0,0,0,false,.22);
  perfil.rotation.x=paso*(cara-trains.b.x);
  p.helice=paso;
}
export const abertura=.301; // paso central existente en el porta trasero
export function estriarCamisa(p){
  // Las ventanas emplean el módulo y la fase de la herramienta virtual
  // de tallado del solar. Estimado, sin plano de estrías Ford.
  addRing(p,.355,abertura,ancho,"bright",1.067,0,0,0,true,56,0);
  const z=trains.b.sun, medio=PI*.46/z;
  for(let i=0;i<z;i++){
    const a=(2*i+1)*PI/z+paso*(cara-trains.b.x);
    const m=sector(p,radio,.355,a-medio,a+medio,ancho,1.067,"steel");
    // La plantilla de sector está en caché y se usa también en otros grupos.
    m.geometry=m.geometry.clone();
    const v=m.geometry.attributes.position;
    for(let j=0;j<v.count;j++){
      const u=v.getX(j)*paso,y=v.getY(j),w=v.getZ(j);
      v.setXYZ(j,v.getX(j),y*Math.cos(u)-w*Math.sin(u),w*Math.cos(u)+y*Math.sin(u));
    }
    m.geometry.computeVertexNormals();
  }
}

// Un adorno de revolución continuo en la cara de los ejes tapaba los
// taladros. Fresar cada escotadura con la envolvente de la arandela.
// Todas las cotas axiales y el diámetro exterior de la pista se mantienen.
export function contorno(R,orbita,r,n){
  const a=Math.acos((R*R+orbita*orbita-r*r)/(2*R*orbita));
  const b=Math.acos((R*R-orbita*orbita-r*r)/(2*orbita*r));
  const puntos=[];
  for(let i=0;i<n;i++){
    const fase=2*PI*i/n,c=Math.cos(fase),s=Math.sin(fase);
    const insertar=(y,z)=>puntos.push([c*y-s*z,s*y+c*z]);
    for(let j=0;j<24;j++){
      const t=-b-(2*PI-2*b)*j/24;
      insertar(orbita+r*Math.cos(t),r*Math.sin(t));
    }
    for(let j=0;j<12;j++){
      const t=a+(2*PI/n-2*a)*j/12;
      insertar(R*Math.cos(t),R*Math.sin(t));
    }
  }
  return puntos;
}
