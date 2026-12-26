/**
 * Renders the hero city and the vehicle sprites in a browser tab.
 * Driven by render.mjs; nothing here ships to the website.
 *
 * Light is built up from many passes, each with one shadowed light:
 *   sky   - one direction of the sky dome per pass (soft sky light, contact shade)
 *   sun   - the sun, moved slightly each pass (soft long shadows)
 *   glow  - window light, lamps and reflections, no shadows
 * Every pass also shifts the camera by a fraction of a pixel, which
 * smooths every edge without rendering bigger than the picture.
 */
import * as THREE from "three";
import { buildCity } from "./city.mjs";
import { buildVehicle, makeVehicleMaterials, VEHICLE_SIZE } from "./vehicles.mjs";
import { BAYS, CAMERA, EXTENT, LOOPS, SUN, VIEWS, bayFrame, sunDirection, viewDirection } from "./world.mjs";

// Standard materials add sky light with no shadows. We add shadowed sky light
// ourselves, so keep only the mirror-like part of the environment.
THREE.ShaderChunk.lights_fragment_maps = THREE.ShaderChunk.lights_fragment_maps.replace(
  "iblIrradiance += getIBLIrradiance( geometryNormal );",
  ""
);

const DEG = Math.PI / 180;
const V = viewDirection();
const S = sunDirection();
const viewDir = new THREE.Vector3(V.x, V.y, V.z);
const sunDir = new THREE.Vector3(S.x, S.y, S.z);
const SCENE_TOP = 100;

export const LOOK = {
  passes: { sky: 72, sun: 20, glow: 12 },
  sunColor: [1.0, 0.59, 0.31],
  sunPower: 3.6,
  sunRadius: 1.3, // degrees
  skyPower: 0.2,
  bounce: 0.1, // light off the ground and walls, as a share of sky light
  lights: 0.21, // window and lamp light, relative to the model
  pools: 0.03, // lamp light on the ground
  reflect: 1.0,
  exposure: 3.4,
  haze: 0.62,
  hazeFrom: 0.5,
  hazeTo: 0.62,
  hazeColor: [0.03, 0.05, 0.058],
  bloom: 0.7,
  vignette: 0.22,
  shadowMap: 4096,
};

// ---------- Sky ----------

const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** Light arriving from direction d (unit vector, y up), before scaling. */
function skyColor(d) {
  const up = Math.max(d.y, 0);
  const horizon = Math.pow(1 - up, 2.6);
  const flat = Math.hypot(d.x, d.z) || 1;
  const sunFlat = Math.hypot(S.x, S.z);
  const toward = Math.max(0, (d.x * S.x + d.z * S.z) / (flat * sunFlat));
  const warm = Math.pow(toward, 4);
  const c = mix3([0.075, 0.155, 0.28], mix3([0.105, 0.17, 0.235], [0.95, 0.5, 0.23], warm), horizon);
  const cosSun = d.x * S.x + d.y * S.y + d.z * S.z;
  const halo = Math.pow(Math.max(cosSun, 0), 40) * 2.2;
  return [c[0] + halo, c[1] + halo * 0.55, c[2] + halo * 0.25];
}

/** Evenly spread directions over the upper half of the sky. */
function skyDirection(i, n, phase = 0) {
  const y = Math.max(0.045, (i + 0.5) / n);
  const r = Math.sqrt(1 - y * y);
  const a = i * 2.399963229728653 + phase;
  return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
}

/** Scale that makes open, level ground receive one unit of sky light. */
const SKY_NORM = (() => {
  const n = 4096;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const d = skyDirection(i, n);
    const c = skyColor(d);
    sum += (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) * d.y;
  }
  return 1 / ((2 * Math.PI * sum) / n);
})();

function halton(i, base) {
  let f = 1;
  let r = 0;
  while (i > 0) {
    f /= base;
    r += f * (i % base);
    i = Math.floor(i / base);
  }
  return r;
}

// ---------- Renderer and helpers ----------

const canvas = document.getElementById("out");
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: false,
  alpha: true,
  premultipliedAlpha: false,
  preserveDrawingBuffer: true,
  powerPreference: "high-performance",
});
renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.setClearColor(0x000000, 0);
const gl = renderer.getContext();

const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const fsScene = new THREE.Scene();
const fsMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null);
fsMesh.frustumCulled = false;
fsScene.add(fsMesh);
const FS_VERT = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
const shader = (fragmentShader, uniforms) =>
  new THREE.ShaderMaterial({ vertexShader: FS_VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false });
function run(material, target) {
  fsMesh.material = material;
  renderer.setRenderTarget(target);
  renderer.render(fsScene, fsCam);
}
const target = (w, h, type = THREE.FloatType, filter = THREE.NearestFilter) =>
  new THREE.WebGLRenderTarget(w, h, { type, format: THREE.RGBAFormat, minFilter: filter, magFilter: filter, depthBuffer: false });

const addMat = shader(
  "uniform sampler2D tPrev; uniform sampler2D tNew; uniform float w; varying vec2 vUv; void main(){ gl_FragColor = texture2D(tPrev, vUv) + texture2D(tNew, vUv) * w; }",
  { tPrev: { value: null }, tNew: { value: null }, w: { value: 1 } }
);

/** A running sum of frames. */
class Sum {
  constructor(w, h) {
    this.a = target(w, h);
    this.b = target(w, h);
    this.clear();
  }
  clear() {
    for (const t of [this.a, this.b]) {
      renderer.setRenderTarget(t);
      renderer.clear();
    }
  }
  add(texture, weight) {
    addMat.uniforms.tPrev.value = this.a.texture;
    addMat.uniforms.tNew.value = texture;
    addMat.uniforms.w.value = weight;
    run(addMat, this.b);
    [this.a, this.b] = [this.b, this.a];
  }
  get texture() {
    return this.a.texture;
  }
  dispose() {
    this.a.dispose();
    this.b.dispose();
  }
}

const pause = () => new Promise((r) => setTimeout(r, 0));

// ---------- Environment (what glass and metal reflect) ----------

function makeEnvironment() {
  const W = 512;
  const H = 256;
  const data = new Uint16Array(W * H * 4);
  const rng = (() => {
    let a = 12345;
    return () => ((a = (a * 1664525 + 1013904223) >>> 0) / 4294967296);
  })();
  const put = (x, y, c) => {
    const i = (y * W + x) * 4;
    data[i] = THREE.DataUtils.toHalfFloat(Math.min(c[0], 60000));
    data[i + 1] = THREE.DataUtils.toHalfFloat(Math.min(c[1], 60000));
    data[i + 2] = THREE.DataUtils.toHalfFloat(Math.min(c[2], 60000));
    data[i + 3] = THREE.DataUtils.toHalfFloat(1);
  };
  for (let y = 0; y < H; y++) {
    const el = ((y + 0.5) / H - 0.5) * Math.PI;
    for (let x = 0; x < W; x++) {
      const az = ((x + 0.5) / W - 0.5) * 2 * Math.PI;
      const d = { x: Math.cos(az) * Math.cos(el), y: Math.sin(el), z: Math.sin(az) * Math.cos(el) };
      let c;
      if (d.y >= 0) {
        c = skyColor(d).map((v) => v * SKY_NORM);
      } else {
        // Below the horizon: streets and lower buildings, lit by the sky above them.
        const up = skyColor({ x: d.x, y: 0.25, z: d.z }).map((v) => v * SKY_NORM);
        const k = 0.22 - 0.1 * Math.min(1, -d.y * 1.4);
        c = [up[0] * k + 0.012, up[1] * k + 0.02, up[2] * k + 0.024];
      }
      put(x, y, c);
    }
  }
  // Scattered warm lights below the horizon, so glass picks up a little street life.
  for (let i = 0; i < 420; i++) {
    const x = Math.floor(rng() * W);
    const y = Math.floor(H * (0.12 + rng() * 0.36));
    const k = 0.8 + rng() * 2.4;
    put(x, y, [k, k * 0.72, k * 0.42]);
    if (rng() < 0.5) put((x + 1) % W, y, [k, k * 0.72, k * 0.42]);
  }
  const tex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.LinearSRGBColorSpace;
  tex.minFilter = tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const out = pmrem.fromEquirectangular(tex).texture;
  pmrem.dispose();
  return out;
}

// ---------- Light rig ----------

const tmpCam = new THREE.OrthographicCamera();
const tmpV = new THREE.Vector3();

function makeLight(mapSize) {
  const light = new THREE.DirectionalLight(0xffffff, 1);
  light.castShadow = true;
  light.shadow.mapSize.set(mapSize, mapSize);
  light.shadow.bias = -0.0003;
  light.shadow.normalBias = 0.1;
  return light;
}

/**
 * Point the light from `dir` and fit its shadow map around `receivers`
 * (what the camera sees), reaching back far enough to include `casters`.
 */
function aimLight(light, dir, centre, receivers, casters) {
  light.target.position.copy(centre);
  light.target.updateMatrixWorld();
  light.position.copy(centre).addScaledVector(dir, 1200);
  light.updateMatrixWorld();
  tmpCam.position.copy(light.position);
  tmpCam.lookAt(centre);
  tmpCam.updateMatrixWorld();
  const inv = tmpCam.matrixWorld.clone().invert();
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  let zFar = Infinity;
  let zNear = -Infinity;
  for (const p of receivers) {
    tmpV.copy(p).applyMatrix4(inv);
    x0 = Math.min(x0, tmpV.x);
    x1 = Math.max(x1, tmpV.x);
    y0 = Math.min(y0, tmpV.y);
    y1 = Math.max(y1, tmpV.y);
    zFar = Math.min(zFar, tmpV.z);
    zNear = Math.max(zNear, tmpV.z);
  }
  for (const p of casters) {
    tmpV.copy(p).applyMatrix4(inv);
    zNear = Math.max(zNear, tmpV.z);
  }
  const cam = light.shadow.camera;
  cam.left = x0 - 2;
  cam.right = x1 + 2;
  cam.bottom = y0 - 2;
  cam.top = y1 + 2;
  cam.near = Math.max(1, -zNear - 5);
  cam.far = -zFar + 5;
  cam.updateProjectionMatrix();
}

function boxCorners(x0, x1, y0, y1, z0, z1) {
  const out = [];
  for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) out.push(new THREE.Vector3(x, y, z));
  return out;
}

/** A direction near `dir`, within `radius` degrees. */
function wobble(dir, radius, i) {
  const a = halton(i + 1, 5) * Math.PI * 2;
  const r = Math.sqrt(halton(i + 1, 7)) * radius * DEG;
  const side = new THREE.Vector3(0, 1, 0).cross(dir).normalize();
  const up = dir.clone().cross(side).normalize();
  return dir
    .clone()
    .addScaledVector(side, Math.cos(a) * Math.tan(r))
    .addScaledVector(up, Math.sin(a) * Math.tan(r))
    .normalize();
}

/** Switch a set of materials between the three kinds of pass. */
function setPass(kind, rig, o) {
  const { light, ambient, emissive, env, glow } = rig;
  const lit = kind === "glow";
  for (const m of emissive) {
    if (m.userData.glow === undefined) m.userData.glow = m.emissiveIntensity;
    m.emissiveIntensity = lit ? m.userData.glow * o.lights : 0;
  }
  for (const m of env) m.envMapIntensity = lit ? o.reflect : 0;
  if (glow) {
    glow.visible = lit;
    if (glow.userData.material) glow.userData.material.color.setScalar(o.pools);
  }
  ambient.intensity = 0;
  light.intensity = 0;
  renderer.shadowMap.autoUpdate = !lit;
  if (lit) light.shadow.needsUpdate = false;
}

// ---------- City ----------

let cityRig = null;
function getCity() {
  if (cityRig) return cityRig;
  const envMap = makeEnvironment();
  const vehicleMats = makeVehicleMaterials(envMap);
  const built = buildCity({ envMap, vehicleMats });
  const light = makeLight(LOOK.shadowMap);
  const ambient = new THREE.AmbientLight(0xffffff, 0);
  built.scene.add(light, light.target, ambient);
  cityRig = { ...built, light, ambient, envMap, vehicleMats };
  return cityRig;
}

/** Boxes that enclose every place a moving vehicle can be. */
function vehicleVolumes() {
  const group = new THREE.Group();
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const mat = new THREE.ShaderMaterial({
    uniforms: { tDepth: { value: null }, res: { value: new THREE.Vector2() } },
    vertexShader: "void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader:
      "uniform sampler2D tDepth; uniform vec2 res; void main(){ float d = texture2D(tDepth, gl_FragCoord.xy / res).r; float hit = d < gl_FragCoord.z - 0.00004 ? 1.0 : 0.0; gl_FragColor = vec4(hit, hit, hit, hit); }",
    depthTest: false,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendEquation: THREE.MaxEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
  });
  const add = (cx, cz, along, across, heading) => {
    const m = new THREE.Mesh(geo, mat);
    m.scale.set(along, 4.1, across);
    m.position.set(cx, 0.12 + 2.05, cz);
    m.rotation.y = -heading;
    group.add(m);
  };
  for (const lane of LOOPS) {
    const n = lane.pts.length;
    for (let i = 0; i < n; i++) {
      const p = lane.pts[i];
      const q = lane.pts[(i + 1) % n];
      const len = Math.hypot(q.x - p.x, q.z - p.z);
      add((p.x + q.x) / 2, (p.z + q.z) / 2, len + 1.2, 2.9, Math.atan2(q.z - p.z, q.x - p.x));
    }
  }
  for (const bay of BAYS) {
    const f = bayFrame(bay);
    add(bay.x + (f.lx * bay.depth) / 2, bay.z + (f.lz * bay.depth) / 2, bay.length + 16, 2.9 + bay.depth, Math.atan2(f.tz, f.tx));
  }
  group.userData.material = mat;
  return group;
}

const auxMat = shader(
  "uniform sampler2D tPrev; uniform sampler2D tMask; uniform sampler2D tDepth; uniform float w; varying vec2 vUv; void main(){ gl_FragColor = texture2D(tPrev, vUv) + vec4(texture2D(tMask, vUv).r, texture2D(tDepth, vUv).r, 0.0, 0.0) * w; }",
  { tPrev: { value: null }, tMask: { value: null }, tDepth: { value: null }, w: { value: 1 } }
);

const GRADE = `
vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
vec3 grade(vec3 c){
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  // Shadows lean teal, highlights stay warm.
  c *= mix(vec3(0.72, 1.02, 1.12), vec3(1.05, 1.0, 0.92), smoothstep(0.0, 0.45, l));
  l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, 0.9);
  // The darkest parts settle on the site's night colour instead of black.
  c += vec3(0.0030, 0.0125, 0.0170) * (1.0 - smoothstep(0.0, 0.16, l));
  return c;
}
vec3 encode(vec3 c){ c = clamp(c, 0.0, 1.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
`;

const hdrMat = shader(
  `uniform sampler2D tSky; uniform sampler2D tSun; uniform sampler2D tGlow; uniform sampler2D tAux;
   uniform float exposure; uniform float haze; uniform float hazeFrom; uniform float hazeTo; uniform vec3 hazeColor; uniform float bright;
   varying vec2 vUv;
   void main(){
     vec3 c = texture2D(tSky, vUv).rgb + texture2D(tSun, vUv).rgb + texture2D(tGlow, vUv).rgb;
     float d = texture2D(tAux, vUv).g;
     c = mix(c, hazeColor, smoothstep(hazeFrom, hazeTo, d) * haze) * exposure;
     if (bright > 0.5) c = max(c - 1.0, 0.0) + c * 0.015;
     gl_FragColor = vec4(c, 1.0);
   }`,
  {
    tSky: { value: null },
    tSun: { value: null },
    tGlow: { value: null },
    tAux: { value: null },
    exposure: { value: 1 },
    haze: { value: 0 },
    hazeFrom: { value: 0 },
    hazeTo: { value: 1 },
    hazeColor: { value: new THREE.Vector3() },
    bright: { value: 0 },
  }
);

const blurMat = shader(
  `uniform sampler2D tSrc; uniform vec2 step; varying vec2 vUv;
   void main(){
     vec3 c = texture2D(tSrc, vUv).rgb * 0.1964825501511404;
     c += (texture2D(tSrc, vUv + step * 1.411764705882353).rgb + texture2D(tSrc, vUv - step * 1.411764705882353).rgb) * 0.2969069646728344;
     c += (texture2D(tSrc, vUv + step * 3.2941176470588234).rgb + texture2D(tSrc, vUv - step * 3.2941176470588234).rgb) * 0.09447039785044732;
     c += (texture2D(tSrc, vUv + step * 5.176470588235294).rgb + texture2D(tSrc, vUv - step * 5.176470588235294).rgb) * 0.010381362401148057;
     gl_FragColor = vec4(c, 1.0);
   }`,
  { tSrc: { value: null }, step: { value: new THREE.Vector2() } }
);

const finalMat = shader(
  `uniform sampler2D tHdr; uniform sampler2D tB1; uniform sampler2D tB2; uniform sampler2D tAux;
   uniform float bloom; uniform float vignette; uniform float overlay;
   varying vec2 vUv;
   ${GRADE}
   void main(){
     vec3 c = texture2D(tHdr, vUv).rgb + (texture2D(tB1, vUv).rgb * 0.55 + texture2D(tB2, vUv).rgb * 0.45) * bloom;
     c = grade(aces(c));
     vec2 q = vUv - 0.5;
     c *= 1.0 - vignette * dot(q, q) * 1.8;
     float a = 1.0;
     if (overlay > 0.5) { a = smoothstep(0.02, 0.9, texture2D(tAux, vUv).r); if (a < 0.004) c = vec3(0.0); }
     gl_FragColor = vec4(encode(c), a);
   }`,
  {
    tHdr: { value: null },
    tB1: { value: null },
    tB2: { value: null },
    tAux: { value: null },
    bloom: { value: 0 },
    vignette: { value: 0 },
    overlay: { value: 0 },
  }
);

const copyMat = shader("uniform sampler2D tSrc; varying vec2 vUv; void main(){ gl_FragColor = texture2D(tSrc, vUv); }", { tSrc: { value: null } });

function blur(src, w, h, spread) {
  const a = target(w, h, THREE.HalfFloatType, THREE.LinearFilter);
  const b = target(w, h, THREE.HalfFloatType, THREE.LinearFilter);
  copyMat.uniforms.tSrc.value = src;
  run(copyMat, a);
  for (let i = 0; i < 2; i++) {
    blurMat.uniforms.tSrc.value = a.texture;
    blurMat.uniforms.step.value.set(spread / w, 0);
    run(blurMat, b);
    blurMat.uniforms.tSrc.value = b.texture;
    blurMat.uniforms.step.value.set(0, spread / h);
    run(blurMat, a);
  }
  b.dispose();
  return a;
}

let cityState = null;

/** Build up the light for one view. Returns nothing; `develop` turns it into pictures. */
async function exposeCity(viewName, opts = {}) {
  const o = { ...LOOK, ...opts, passes: { ...LOOK.passes, ...(opts.passes || {}) } };
  const view = VIEWS[viewName];
  const scale = o.scale ?? 1;
  const w = Math.round(view.w * scale);
  const h = Math.round(view.h * scale);
  const ppm = view.ppm * scale;
  const rig = getCity();
  const look = new THREE.Vector3(view.look.x, 0, view.look.z);
  const cam = new THREE.OrthographicCamera(-w / 2 / ppm, w / 2 / ppm, h / 2 / ppm, -h / 2 / ppm, 1, 3000);
  cam.position.copy(look).addScaledVector(viewDir, -1400);
  cam.lookAt(look);
  cam.updateMatrixWorld();
  const shift = (i) => {
    const dx = (halton(i + 1, 2) - 0.5) / ppm;
    const dy = (halton(i + 1, 3) - 0.5) / ppm;
    cam.left = -w / 2 / ppm + dx;
    cam.right = w / 2 / ppm + dx;
    cam.top = h / 2 / ppm + dy;
    cam.bottom = -h / 2 / ppm + dy;
    cam.updateProjectionMatrix();
  };

  // What the camera can see: the picture's four corners on the ground, and the same lifted to roof height.
  const right = new THREE.Vector3(Math.cos(CAMERA.azimuth * DEG), 0, Math.sin(CAMERA.azimuth * DEG));
  const fwd = new THREE.Vector3(Math.sin(CAMERA.azimuth * DEG), 0, -Math.cos(CAMERA.azimuth * DEG));
  const receivers = [];
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const g = look
        .clone()
        .addScaledVector(right, (sx * w) / 2 / ppm)
        .addScaledVector(fwd, (sy * h) / 2 / ppm / Math.sin(CAMERA.elevation * DEG));
      receivers.push(g, g.clone().addScaledVector(viewDir, -SCENE_TOP / -viewDir.y));
    }
  }
  const casters = boxCorners(EXTENT.x0, EXTENT.x1, 0, SCENE_TOP, EXTENT.z0, EXTENT.z1);

  if (cityState) for (const k of ["sky", "sun", "glow", "aux", "frame", "mask"]) cityState[k].dispose();
  const frame = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  frame.depthTexture = new THREE.DepthTexture(w, h);
  frame.depthTexture.type = THREE.UnsignedIntType;
  const mask = target(w, h, THREE.UnsignedByteType);
  const sums = { sky: new Sum(w, h), sun: new Sum(w, h), glow: new Sum(w, h), aux: new Sum(w, h) };
  const volumes = vehicleVolumes();
  const volScene = new THREE.Scene();
  volScene.add(volumes);
  volumes.userData.material.uniforms.res.value.set(w, h);

  const t0 = performance.now();
  const { light, ambient, scene } = rig;
  const phase = 0.7;

  // Sky
  setPass("sky", rig, o);
  for (let i = 0; i < o.passes.sky; i++) {
    const d = skyDirection(i, o.passes.sky, phase);
    const c = skyColor(d);
    light.color.setRGB(c[0], c[1], c[2]);
    light.intensity = 2 * Math.PI * SKY_NORM * o.skyPower;
    ambient.color.setRGB(0.75, 0.9, 1.0);
    ambient.intensity = o.bounce * o.skyPower;
    aimLight(light, d, look, receivers, casters);
    shift(i);
    renderer.setRenderTarget(frame);
    renderer.render(scene, cam);
    sums.sky.add(frame.texture, 1 / o.passes.sky);
    if (i % 6 === 5) {
      gl.finish();
      await pause();
    }
  }
  // Sun
  setPass("sun", rig, o);
  for (let i = 0; i < o.passes.sun; i++) {
    light.color.setRGB(o.sunColor[0], o.sunColor[1], o.sunColor[2]);
    light.intensity = o.sunPower;
    aimLight(light, wobble(sunDir, o.sunRadius, i), look, receivers, casters);
    shift(i);
    renderer.setRenderTarget(frame);
    renderer.render(scene, cam);
    sums.sun.add(frame.texture, 1 / o.passes.sun);
    if (i % 6 === 5) {
      gl.finish();
      await pause();
    }
  }
  // Lights, reflections, and the depth and mask layers
  setPass("glow", rig, o);
  for (let i = 0; i < o.passes.glow; i++) {
    shift(i);
    renderer.setRenderTarget(frame);
    renderer.render(scene, cam);
    sums.glow.add(frame.texture, 1 / o.passes.glow);
    volumes.userData.material.uniforms.tDepth.value = frame.depthTexture;
    renderer.setRenderTarget(mask);
    renderer.render(volScene, cam);
    auxMat.uniforms.tPrev.value = sums.aux.a.texture;
    auxMat.uniforms.tMask.value = mask.texture;
    auxMat.uniforms.tDepth.value = frame.depthTexture;
    auxMat.uniforms.w.value = 1 / o.passes.glow;
    run(auxMat, sums.aux.b);
    [sums.aux.a, sums.aux.b] = [sums.aux.b, sums.aux.a];
    if (i % 6 === 5) {
      gl.finish();
      await pause();
    }
  }
  renderer.shadowMap.autoUpdate = true;
  gl.finish();
  cityState = { ...sums, frame, mask, w, h };
  return { w, h, ms: Math.round(performance.now() - t0), calls: renderer.info.render.calls, tris: renderer.info.render.triangles };
}

/** Turn the stored light into a picture. `overlay` gives only what stands in front of vehicles. */
function develop(opts = {}, overlay = false) {
  const o = { ...LOOK, ...opts };
  const { w, h } = cityState;
  const u = hdrMat.uniforms;
  u.tSky.value = cityState.sky.texture;
  u.tSun.value = cityState.sun.texture;
  u.tGlow.value = cityState.glow.texture;
  u.tAux.value = cityState.aux.texture;
  u.exposure.value = o.exposure;
  u.haze.value = o.haze;
  u.hazeFrom.value = o.hazeFrom;
  u.hazeTo.value = o.hazeTo;
  u.hazeColor.value.set(o.hazeColor[0], o.hazeColor[1], o.hazeColor[2]);
  const hdr = target(w, h, THREE.HalfFloatType, THREE.LinearFilter);
  u.bright.value = 0;
  run(hdrMat, hdr);
  const half = target(Math.ceil(w / 2), Math.ceil(h / 2), THREE.HalfFloatType, THREE.LinearFilter);
  u.bright.value = 1;
  run(hdrMat, half);
  const b1 = blur(half.texture, Math.ceil(w / 4), Math.ceil(h / 4), 1.0);
  const b2 = blur(b1.texture, Math.ceil(w / 12), Math.ceil(h / 12), 1.2);
  renderer.setSize(w, h, false);
  const f = finalMat.uniforms;
  f.tHdr.value = hdr.texture;
  f.tB1.value = b1.texture;
  f.tB2.value = b2.texture;
  f.tAux.value = cityState.aux.texture;
  f.bloom.value = o.bloom;
  f.vignette.value = overlay ? o.vignette : o.vignette;
  f.overlay.value = overlay ? 1 : 0;
  run(finalMat, null);
  gl.finish();
  const url = canvas.toDataURL("image/png");
  for (const t of [hdr, half, b1, b2]) t.dispose();
  return url;
}

// ---------- Vehicle sprites ----------

const spriteMat = shader(
  `uniform sampler2D tAll; uniform sampler2D tSky; uniform sampler2D tSun; uniform sampler2D tGlow;
   uniform vec3 ground; uniform float exposure; uniform vec2 cells; uniform float shade;
   varying vec2 vUv;
   ${GRADE}
   void main(){
     // Top half: the vehicle in shade. Bottom half: the same vehicle in sun.
     bool sunny = vUv.y < 0.5;
     vec2 uv = vec2(vUv.x, fract(vUv.y * 2.0));
     vec4 sky = texture2D(tSky, uv);
     vec3 sun = texture2D(tSun, uv).rgb;
     vec3 glow = texture2D(tGlow, uv).rgb;
     vec3 all = texture2D(tAll, uv).rgb;
     float m = clamp(sky.a, 0.0, 1.0);
     // What is left of the ground's light around the vehicle.
     float lit = dot(max(all - sky.rgb, 0.0), vec3(0.2126, 0.7152, 0.0722)) / max(dot(ground, vec3(0.2126, 0.7152, 0.0722)) * (1.0 - m), 1e-4);
     float dark = clamp((1.0 - lit - 0.075) * shade, 0.0, 1.0) * step(m, 0.995);
     // Fade the ground shade out before the edge of each cell.
     vec2 cell = fract(uv * cells);
     vec2 edge = min(cell, 1.0 - cell) * 2.0;
     dark *= smoothstep(0.0, 0.16, edge.x) * smoothstep(0.0, 0.16, edge.y);
     vec3 body = (sky.rgb + glow + (sunny ? sun : vec3(0.0))) / max(m, 1e-4);
     body = grade(aces(body * exposure));
     float a = m + (1.0 - m) * dark;
     vec3 c = body * (m / max(a, 1e-4));
     if (a < 0.012) { a = 0.0; c = vec3(0.0); }
     gl_FragColor = vec4(encode(c), a);
   }`,
  {
    tAll: { value: null },
    tSky: { value: null },
    tSun: { value: null },
    tGlow: { value: null },
    ground: { value: new THREE.Vector3(1, 1, 1) },
    exposure: { value: 1 },
    cells: { value: new THREE.Vector2(8, 4) },
    shade: { value: 1 },
  }
);

let spriteRig = null;
function getSpriteRig() {
  if (spriteRig) return spriteRig;
  const envMap = getCity().envMap;
  const mats = makeVehicleMaterials(envMap);
  const scene = new THREE.Scene();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshLambertMaterial({ color: 0xffffff }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  const light = makeLight(1024);
  light.shadow.bias = -0.0006;
  light.shadow.normalBias = 0.02;
  const ambient = new THREE.AmbientLight(0xffffff, 0);
  scene.add(light, light.target, ambient);
  spriteRig = { scene, ground, light, ambient, mats, emissive: mats.emissive, env: mats.env, glow: null };
  return spriteRig;
}

const HEADINGS = 32;
const COLS = 8;
const ROWS = 4;

/** One sheet for one kind of vehicle: 32 headings in shade (top half) and in sun (bottom half). */
async function sprites(kind, opts = {}) {
  const o = { ...LOOK, ...opts, passes: { ...LOOK.passes, ...(opts.passes || {}) } };
  const ppm = o.ppm ?? 12.8;
  const size = VEHICLE_SIZE[kind];
  const rig = getSpriteRig();
  const el = CAMERA.elevation * DEG;
  const diag = Math.hypot(size.l, size.w);
  const margin = 1.0;
  const cw = Math.ceil(((diag + margin * 2) * ppm) / 2) * 2;
  const upM = size.h * Math.cos(el) + (diag / 2) * Math.sin(el) + margin * 0.6;
  const downM = (diag / 2) * Math.sin(el) + margin;
  const ch = Math.ceil(((upM + downM) * ppm) / 2) * 2;
  const top = (ch / ppm) * (upM / (upM + downM));
  const bottom = ch / ppm - top;
  const W = cw * COLS;
  const H = ch * ROWS;

  const vehicle = buildVehicle(kind, rig.mats, o.tint ?? 0);
  rig.scene.add(vehicle);
  const origin = new THREE.Vector3(0, 0, 0);
  const cam = new THREE.OrthographicCamera(-cw / 2 / ppm, cw / 2 / ppm, top, -bottom, 1, 400);
  cam.position.copy(origin).addScaledVector(viewDir, -200);
  cam.lookAt(origin);
  cam.updateMatrixWorld();
  const shift = (i) => {
    const dx = (halton(i + 1, 2) - 0.5) / ppm;
    const dy = (halton(i + 1, 3) - 0.5) / ppm;
    cam.left = -cw / 2 / ppm + dx;
    cam.right = cw / 2 / ppm + dx;
    cam.top = top + dy;
    cam.bottom = -bottom + dy;
    cam.updateProjectionMatrix();
  };
  const reach = diag / 2 + 2;
  const receivers = boxCorners(-reach, reach, 0, size.h + 0.5, -reach, reach);

  const frame = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  frame.scissorTest = true;
  const sums = { all: new Sum(W, H), sky: new Sum(W, H), sun: new Sum(W, H), glow: new Sum(W, H) };
  const { light, ambient, scene, ground } = rig;

  /** Draw all 32 headings into the frame. */
  const drawAll = (withGround) => {
    ground.visible = withGround;
    for (let k = 0; k < HEADINGS; k++) {
      vehicle.rotation.y = -(k / HEADINGS) * Math.PI * 2;
      vehicle.updateMatrixWorld(true);
      const col = k % COLS;
      const row = Math.floor(k / COLS);
      frame.viewport.set(col * cw, (ROWS - 1 - row) * ch, cw, ch);
      frame.scissor.set(col * cw, (ROWS - 1 - row) * ch, cw, ch);
      renderer.setRenderTarget(frame);
      renderer.render(scene, cam);
    }
  };

  // Sky: once with the ground (for the shade around the vehicle), once without.
  setPass("sky", rig, o);
  const groundLight = [0, 0, 0];
  for (let i = 0; i < o.passes.sky; i++) {
    const d = skyDirection(i, o.passes.sky, 0.7);
    const c = skyColor(d);
    const power = 2 * Math.PI * SKY_NORM * o.skyPower;
    light.color.setRGB(c[0], c[1], c[2]);
    light.intensity = power;
    ambient.color.setRGB(0.75, 0.9, 1.0);
    ambient.intensity = o.bounce * o.skyPower;
    for (let j = 0; j < 3; j++) groundLight[j] += ((c[j] * power * d.y) / Math.PI + ([0.75, 0.9, 1.0][j] * ambient.intensity) / Math.PI) / o.passes.sky;
    aimLight(light, d, origin, receivers, receivers);
    shift(i);
    drawAll(true);
    sums.all.add(frame.texture, 1 / o.passes.sky);
    drawAll(false);
    sums.sky.add(frame.texture, 1 / o.passes.sky);
    if (i % 4 === 3) {
      gl.finish();
      await pause();
    }
  }
  setPass("sun", rig, o);
  for (let i = 0; i < o.passes.sun; i++) {
    light.color.setRGB(o.sunColor[0], o.sunColor[1], o.sunColor[2]);
    light.intensity = o.sunPower;
    aimLight(light, wobble(sunDir, o.sunRadius, i), origin, receivers, receivers);
    shift(i);
    drawAll(false);
    sums.sun.add(frame.texture, 1 / o.passes.sun);
    if (i % 4 === 3) {
      gl.finish();
      await pause();
    }
  }
  setPass("glow", rig, o);
  for (let i = 0; i < o.passes.glow; i++) {
    shift(i);
    drawAll(false);
    sums.glow.add(frame.texture, 1 / o.passes.glow);
  }
  renderer.shadowMap.autoUpdate = true;
  ground.visible = true;
  rig.scene.remove(vehicle);

  renderer.setSize(W, H * 2, false);
  const u = spriteMat.uniforms;
  u.tAll.value = sums.all.texture;
  u.tSky.value = sums.sky.texture;
  u.tSun.value = sums.sun.texture;
  u.tGlow.value = sums.glow.texture;
  u.ground.value.set(groundLight[0], groundLight[1], groundLight[2]);
  u.exposure.value = o.exposure;
  u.cells.value.set(COLS, ROWS);
  u.shade.value = o.contact ?? 1.3;
  run(spriteMat, null);
  gl.finish();
  const png = canvas.toDataURL("image/png");
  for (const s of Object.values(sums)) s.dispose();
  frame.dispose();
  return { png, cw, ch, cols: COLS, rows: ROWS * 2, anchorX: cw / 2, anchorY: Math.round(top * ppm * 100) / 100, ppm };
}

// ---------- Lane flags ----------

function hitsBox(o, d, b, maxT) {
  let t0 = 0.001;
  let t1 = maxT;
  for (const [oo, dd, lo, hi] of [
    [o.x, d.x, b.x0, b.x1],
    [o.y, d.y, b.y0, b.y1],
    [o.z, d.z, b.z0, b.z1],
  ]) {
    if (Math.abs(dd) < 1e-9) {
      if (oo < lo || oo > hi) return false;
    } else {
      let a = (lo - oo) / dd;
      let c = (hi - oo) / dd;
      if (a > c) [a, c] = [c, a];
      t0 = Math.max(t0, a);
      t1 = Math.min(t1, c);
      if (t0 > t1) return false;
    }
  }
  return true;
}
function hitsSphere(o, d, s) {
  const x = s.x - o.x;
  const y = s.y - o.y;
  const z = s.z - o.z;
  const t = x * d.x + y * d.y + z * d.z;
  if (t < 0) return false;
  return x * x + y * y + z * z - t * t < s.r * s.r;
}
function blocked(o, d, rig) {
  for (const b of rig.boxes) if (hitsBox(o, d, b, 2000)) return true;
  for (const s of rig.spheres) if (hitsSphere(o, d, s)) return true;
  return false;
}

/** For every lane point: how much sun and sky reach it, and whether the camera can see a vehicle there. */
function flags() {
  const rig = getCity();
  const toCam = { x: -V.x, y: -V.y, z: -V.z };
  const sunRays = [];
  for (let i = 0; i < 7; i++) sunRays.push(wobble(sunDir, LOOK.sunRadius, i));
  const skyRays = [];
  for (let i = 0; i < 28; i++) skyRays.push(skyDirection(i, 28, 0.3));
  const skyTotal = skyRays.reduce((a, d) => a + d.y, 0);
  const at = (x, z) => {
    let sun = 0;
    for (const d of sunRays) if (!blocked({ x, y: 1.6, z }, d, rig)) sun++;
    let sky = 0;
    for (const d of skyRays) if (!blocked({ x, y: 1.2, z }, d, rig)) sky += d.y;
    let hid = 0;
    for (const y of [0.6, 1.9, 3.2]) if (blocked({ x, y, z }, toCam, rig)) hid++;
    return [Math.round((sun / sunRays.length) * 100) / 100, Math.round((sky / skyTotal) * 100) / 100, hid >= 2 ? 1 : 0];
  };
  const loops = {};
  for (const lane of LOOPS) loops[lane.id] = lane.pts.map((p) => at(p.x, p.z));
  const bays = {};
  for (const bay of BAYS) {
    const f = bayFrame(bay);
    bays[bay.id] = at(bay.x + f.lx * bay.depth, bay.z + f.lz * bay.depth);
  }
  return { loops, bays, boxes: rig.boxes.length, spheres: rig.spheres.length };
}

window.hero = { exposeCity, develop, sprites, flags, LOOK, info: () => ({ sun: SUN, norm: SKY_NORM }) };
window.heroReady = true;
