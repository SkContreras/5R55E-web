import {
  ACESFilmicToneMapping,
  DataTexture,
  DepthTexture,
  DirectionalLight,
  DoubleSide,
  EquirectangularReflectionMapping,
  FloatType,
  GridHelper,
  Group,
  HalfFloatType,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  OrthographicCamera,
  PMREMGenerator,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  RGBAFormat,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  WebGLRenderer,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const byId = (i) => document.getElementById(i);

const vec3 = (...i) => new Vector3(...i),
  axisX = vec3(1, 0, 0),
  axisY = vec3(0, 1, 0),
  axisZ = vec3(0, 0, 1),
  axes = [axisX, axisY, axisZ];

const scene = new Scene(),
  modelRoot = new Group(),
  stage = byId("stage"),
  mainCamera = new PerspectiveCamera(33, 1, 0.012, 130);

modelRoot.name = "Ford_5R55E_Didactica";
scene.add(modelRoot);
let renderer;
try {
  renderer = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
} catch (i) {
  throw ((byId("fail").hidden = false), i);
}
stage.prepend(renderer.domElement);
renderer.localClippingEnabled = true;
renderer.info.autoReset = false;
renderer.toneMapping = ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.72;
let controls = new OrbitControls(mainCamera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.13;
controls.minDistance = 0.16;
controls.maxDistance = 92;
controls.zoomSpeed = 1.25;
let envPixels = new Float32Array(512 * 256 * 4);
for (let i = 0; i < 256; i++)
  for (let e = 0; e < 512; e++) {
    let t = e / 512,
      n = i / 256,
      s = (i * 512 + e) * 4,
      r = 0.035 + 0.17 * n + (n > 0.5 ? 0.17 : 0);
    for (let [a, o, l, c, h] of [
      [0.28, 0.64, 0.11, 0.11, 3.4],
      [0.61, 0.7, 0.12, 0.08, 3],
      [0.48, 0.87, 0.49, 0.035, 2],
      [0.85, 0.41, 0.025, 0.29, 2.4],
      [0.06, 0.45, 0.06, 0.28, 1.9],
      [0.32, 0.36, 0.21, 0.027, 1.8],
    ])
      Math.abs(t - a) < l && Math.abs(n - o) < c && (r += h);
    envPixels.set([r, r, r * 1.025, 1], s);
  }
let envTexture = new DataTexture(envPixels, 512, 256, RGBAFormat, FloatType);
envTexture.mapping = EquirectangularReflectionMapping;
envTexture.needsUpdate = true;
let pmrem = new PMREMGenerator(renderer);
scene.environment = pmrem.fromEquirectangular(envTexture).texture;
pmrem.dispose();
envTexture.dispose();
scene.add(new HemisphereLight(0xfffafa, 0x8b8280, 0.49));
function addLight(i, e, t, n, s) {
  let r = new DirectionalLight(i, e);
  (r.position.set(t, n, s), scene.add(r));
}
addLight(0xfff5ec, 2.55, -4, 7, 4);
addLight(0xddeaff, 1.95, 3, 4, -6);
addLight(13359615, 0.46, 2, -3, 4);
let grid = new GridHelper(55, 55, 6917286, 5534091);
grid.position.y = -2.687;
grid.material.transparent = true;
grid.material.opacity = 0.105;
scene.add(grid);

const palette = {
    al: [0x999b9a, 0.61, 0.52],
    bronze: [0xaf8358, 0.77, 0.37],
    cast: [0x818281, 0.63, 0.49],
    dark: [3424851, 0.69, 0.32],
    steel: [0x858383, 0.82, 0.31],
    bright: [0xcac8bf, 0.82, 0.235],
    gold: [14191160, 0.76, 0.29],
    brass: [15184738, 0.71, 0.29],
    friction: [10044706, 0.36, 0.54],
    rubber: [1647667, 0.15, 0.56],
    blue: [1667977, 0.64, 0.32],
    green: [2929058, 0.55, 0.32],
    red: [13715250, 0.42, 0.36],
    paper: [5272948, 0.15, 0.78],
    yellow: [16757802, 0.58, 0.22],
  },
  cutPlane = new Plane(vec3(0, -0.31, -1).normalize(), 0.195);

function makeMaterial(i, e = false) {
  let [t, n, s] = palette[i],
    r = new MeshStandardMaterial({ color: t, metalness: n, roughness: s, side: DoubleSide });
  metalFinish(r, i);
  return ((r.name = i), (r.userData = { cut: e }), e && (r.clippingPlanes = [cutPlane]), r);
}
// Sombras de contacto en pantalla. Una sola pasada de geometría mantiene
// sincronizados el corte, la separación y los elementos en movimiento.
function createContactPass() {
  if (!renderer.capabilities.isWebGL2 || !renderer.extensions.has("EXT_color_buffer_float")) {
    return () => renderer.render(scene, mainCamera);
  }
  const gl = renderer.getContext();
  const samples = gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES);
  const target = new WebGLRenderTarget(1, 1, {
    type: HalfFloatType,
    depthTexture: new DepthTexture(1, 1),
    samples: samples.length ? 2 : 0,
  });
  const output = new Scene(),
    camera = new OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const size = new Vector2();
  const material = new ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      surface: { value: target.texture },
      depth: { value: target.depthTexture },
      size: { value: size },
      near: { value: mainCamera.near },
      far: { value: mainCamera.far },
    },
    vertexShader: `varying vec2 p;
      void main() { p=uv; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader: `varying vec2 p;
      uniform sampler2D surface, depth;
      uniform float near, far;
      uniform vec2 size;
      float distanceAt(vec2 uv) {
        float d=texture2D(depth,uv).x;
        return near*far/(far-d*(far-near));
      }
      float contribution(float dz,float radius) {
        return dz*inversesqrt(dz*dz+radius*radius)*(1.-smoothstep(.08,.53,abs(dz)));
      }
      void main() {
        vec4 c=texture2D(surface,p);
        if(c.a<.001) {gl_FragColor=vec4(0.);return;}
        float z=distanceAt(p);
        float unit=max(.00001,z*.5924/size.y);
        float shading=0.;
        if(z<far*.99) {
          vec2 direction=vec2(.924,.382);
          for(int j=0;j<10;j++){
            float radius=1.35+float(j)*min(2.7,.018/unit);
            vec2 dp=direction*radius/size;
            float a=z-distanceAt(p+dp), b=z-distanceAt(p-dp);
            shading+=max(0.,contribution(a,radius*unit)+contribution(b,radius*unit)-.06);
            direction=mat2(.0872,.9962,-.9962,.0872)*direction;
          }
        }
        gl_FragColor=vec4(c.rgb*exp(-.175*shading),c.a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  output.add(new Mesh(new PlaneGeometry(2, 2), material));
  return () => {
    renderer.getDrawingBufferSize(size);
    target.setSize(size.x, size.y);
    renderer.setRenderTarget(target);
    renderer.render(scene, mainCamera);
    renderer.setRenderTarget(null);
    renderer.render(output, camera);
  };
}
const contacto = createContactPass();
function drawScene(enMovimiento){
  if(enMovimiento)renderer.render(scene,mainCamera);
  else contacto();
}
// Grano de fundición y trazas de torneado ancladas a la superficie local.
function metalFinish(mat, kind) {
  const cast = kind === "al" || kind === "cast";
  if (!cast && kind !== "steel" && kind !== "bright") return;
  mat.customProgramCacheKey = () => (cast ? "fundicion" : "torneado");
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 localPoint;\n" +
      shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nlocalPoint=position;");
    shader.fragmentShader =
      "varying vec3 localPoint;\n" +
      shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
      vec3 atom=fract(floor(localPoint*231.)*.1031);
      atom+=dot(atom,atom.yzx+33.33);
      float grain=fract((atom.x+atom.y)*atom.z)-.5;
      float streak=sin(701.*localPoint.x)*sin(77.*localPoint.x);
      float deviation=${cast ? "grain*.23" : "streak*.055+grain*.045"};
      roughnessFactor+=deviation*.46;
      diffuseColor.rgb*=1.+deviation;`,
      );
  };
}

export {
  axes,
  axisX,
  axisY,
  byId,
  controls,
  cutPlane,
  drawScene,
  grid,
  mainCamera,
  makeMaterial,
  modelRoot,
  renderer,
  stage,
  vec3,
};
