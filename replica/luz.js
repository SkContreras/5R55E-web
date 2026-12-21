// Iluminación de estudio para el visor. Se calcula un mapa de profundidad
// ortogonal de cada cara directamente de sus triángulos, sin imágenes externas.
import * as T from "three";

function relief(groups, sign) {
  const W = 1700,
    H = 1128;
  const depth = new Float32Array(W * H).fill(-200);
  for (const group of groups)
    group.traverse((o) => {
      if (!o.isMesh) return;
      const { index, attributes } = o.geometry;
      const pos = attributes.position.array;
      const ids = index?.array;
      const n = ids ? ids.length : pos.length / 3;
      const u = 2 * (o.position.x + 425),
        v = 2 * (o.position.z + 282);
      for (let i = 0; i < n; i += 3) {
        const a = 3 * (ids ? ids[i] : i),
          b = 3 * (ids ? ids[i + 1] : i + 1),
          c = 3 * (ids ? ids[i + 2] : i + 2);
        const x0 = 2 * pos[a] + u,
          z0 = 2 * pos[a + 2] + v;
        const x1 = 2 * pos[b] + u,
          z1 = 2 * pos[b + 2] + v;
        const x2 = 2 * pos[c] + u,
          z2 = 2 * pos[c + 2] + v;
        const dx = x1 - x0,
          dz = z1 - z0,
          ex = x2 - x0,
          ez = z2 - z0;
        const det = dx * ez - ex * dz;
        if (det * sign >= -1e-8) continue;
        const xMin = Math.max(0, Math.ceil(Math.min(x0, x1, x2)));
        const xMax = Math.min(W - 1, Math.floor(Math.max(x0, x1, x2)));
        const zMin = Math.max(0, Math.ceil(Math.min(z0, z1, z2)));
        const zMax = Math.min(H - 1, Math.floor(Math.max(z0, z1, z2)));
        const y0 = o.position.y + pos[a + 1],
          dy = pos[b + 1] - pos[a + 1],
          ey = pos[c + 1] - pos[a + 1];
        for (let z = zMin; z <= zMax; z++) {
          for (let x = xMin; x <= xMax; x++) {
            const s = ((x - x0) * ez - (z - z0) * ex) / det;
            const t = ((z - z0) * dx - (x - x0) * dz) / det;
            if (s >= -1e-5 && t >= -1e-5 && s + t <= 1.00001) {
              const at = z * W + x;
              depth[at] = Math.max(depth[at], sign * (y0 + s * dy + t * ey));
            }
          }
        }
      }
    });
  const pixels = new Uint8Array(W * H * 2);
  const taps = [];
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * i) / 6;
    taps.push([3, 9, 21, 48].map((d) => Math.round(Math.cos(a) * d) + W * Math.round(Math.sin(a) * d)));
  }
  for (let k = 0; k < depth.length; k++) {
    const h = depth[k];
    let occlusion = 0;
    if (h > -195)
      for (let j = 0; j < taps.length; j++) {
        const p = taps[j];
        const slope = Math.max(
          0,
          (depth[k + p[0]] - h - 0.5) * 0.55 || 0,
          (depth[k + p[1]] - h - 1) * 0.18 || 0,
          (depth[k + p[2]] - h - 1) * 0.07 || 0,
          (depth[k + p[3]] - h - 1) * 0.024 || 0,
        );
        occlusion += slope / (0.65 + slope);
      }
    pixels[k * 2] = Math.round(255 * Math.pow(Math.max(0.09, 1 - occlusion / 10.7), 2.9));
    pixels[k * 2 + 1] = Math.max(0, Math.round(h + 120));
  }
  const tex = new T.DataTexture(pixels, W, H, T.RGFormat);
  tex.minFilter = tex.magFilter = T.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function illuminate({ root, body, actuators, brackets, balls, fasteners, servo, plate }) {
  const up = relief([body, balls, actuators], 1);
  const down = relief([body, actuators, fasteners, brackets, servo], -1);
  const separated = { value: 0 };
  root.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material;
    // Los materiales PBR originales quedan disponibles para exportar el GLB.
    o.material = new T.ShaderMaterial({
      uniforms: {
        base: { value: m.color },
        shine: { value: m.metalness },
        rough: { value: m.roughness },
        offset: { value: o.position },
        upper: { value: up },
        lower: { value: down },
        separated,
        isPlate: { value: Number(o.parent === plate) },
      },
      vertexColors: true,
      vertexShader: `
        uniform vec3 offset;
        varying vec3 localPos, n, fixedNormal, tint;
        void main(){
          localPos=position+offset;
          fixedNormal=normal;
          tint=color;
          n=normalMatrix*normal;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader: `
        varying vec3 localPos, n, fixedNormal, tint;
        uniform vec3 base;
        uniform sampler2D upper,lower;
        uniform float rough,shine,isPlate,separated;
        float noise(vec2 p){
          vec3 a=fract(p.xyx*vec3(.1031,.11369,.13787));
          a+=dot(a,a.yzx+19.19);
          return fract((a.x+a.y)*a.z);
        }
        void main(){
          vec3 norm=normalize(n);
          vec2 uv=localPos.xz/vec2(850.,564.)+.5;
          bool top=fixedNormal.y>0.;
          vec2 sampleAO=top?texture2D(upper,uv).rg:texture2D(lower,uv).rg;
          float depth=sampleAO.g*255.-120.;
          float dist=abs(depth-(top?1.:-1.)*localPos.y);
          float ao=mix(sampleAO.r,.82,smoothstep(1.7,5.5,dist));
          ao=mix(ao,1.,max(isPlate,separated*.58));
          vec3 l=normalize(vec3(-.72,.9,.98));
          float key=max(0.,dot(l,norm));
          float rim=max(0.,dot(norm,normalize(vec3(.9,.4,-.15))));
          float light=.32+.78*key+.14*norm.y+.58*rim;
          vec3 R=reflect(vec3(0.,0.,-1.),norm);
          float band=pow(max(0.,1.-abs(dot(R,normalize(vec3(.88,-.38,.26))))),7.);
          float spec=pow(max(dot(l,R),0.),13./rough);
          float edge=pow(1.-abs(norm.z),3.);
          float grain=noise(floor(localPos.xz*3.+localPos.y*.55))-.5;
          float brush=noise(vec2(floor(localPos.z*2.),1.))-.5;
          float micro=1.+grain*.22+brush*.065;
          float sweep=.96+.12*sin(7.*uv.x+4.*uv.y)+.07*cos(10.*uv.y-14.*uv.x);
          vec3 color=base*tint*light*sweep*micro;
          color+=(base+.08)*shine*(.37*band+1.23*spec)+.12*edge;
          color*=ao;
          gl_FragColor=vec4(color,1.);
          #include <colorspace_fragment>
        }`,
    });
    o.material.standard = m;
  });
  return separated;
}
