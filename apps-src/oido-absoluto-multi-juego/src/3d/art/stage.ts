// stage.ts — Cielo, sol, sombras, reflejos y ambiente del mundo activo.
//
// Todo lee la misma tabla (worlds.ts) a través de ATMO, así que cielo, bruma y luz nunca
// se contradicen. El reflejo (PMREM) se hornea una vez por mundo a partir del propio cielo.

import * as THREE from "three";
import { ATMO, ATMO_GLSL, ENV_GAIN, SKY_GLSL, noiseTextures, setV3 } from "./atmosphere";
import type { Quality } from "./quality";
import { WORLDS, type SkyMode, type World } from "./worlds";

const DOME_VERT = /* glsl */`
varying vec3 vDir;
void main() {
  vDir = (modelMatrix * vec4(position, 0.0)).xyz;
  vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * vDir, 1.0);
  gl_Position = p.xyww;
}`;

/** Mar de nubes: relieve marchado bajo la cámara, y torres de cúmulos sobre el horizonte. */
const CLOUD_SEA = /* glsl */`
float seaHeight(vec2 p) {
  vec2 q = p * 0.0011 + vec2(uAtmoMisc.z * 0.0007, 0.0);
  float a = texture2D(uNoise, q).r, b = texture2D(uNoise, q * 3.3 + 0.4).r, c = texture2D(uNoise, q * 10.7).g;
  return a * 0.68 + b * 0.27 + c * 0.05;
}
vec3 cloudTowers(vec3 col, vec3 dir) {
  float az = atan(dir.x, dir.z) / 6.2831853;
  for (int i = 0; i < 2; i++) {
    float k = float(i);
    vec2 q = vec2(az * (2.0 + k), 0.21 + k * 0.4);
    float bump = texture2D(uNoise, vec2(az * (9.0 + k * 6.0), dir.y * 2.6 + k * 0.3)).r;
    float puff = texture2D(uNoise, vec2(az * 27.0, dir.y * 7.0 + k)).r;
    float h = (texture2D(uNoise, q).r - 0.3) * (0.42 - k * 0.2) + (bump - 0.5) * 0.12 + (puff - 0.5) * 0.045;
    float m = smoothstep(0.0, 0.012, h - dir.y);
    float up = clamp(dir.y / max(h, 0.02), 0.0, 1.0);
    float s = max(dot(dir, uAtmoSun), 0.0);
    float edge = smoothstep(0.055, 0.0, h - dir.y);
    vec3 c = mix(mix(uAtmoZenith, uAtmoHorizon, 0.62) * 0.92, uAtmoHorizon * 0.75 + uAtmoSunColor * 0.62, smoothstep(0.1, 0.95, up * 0.55 + bump * 0.5 + (puff - 0.5) * 0.5));
    c += uAtmoSunColor * edge * pow(s, 5.0) * 1.6;
    c = mix(c, atmoHaze(dir), (0.62 - k * 0.3) * (1.0 - up * 0.45));
    col = mix(col, c, m);
  }
  return col;
}
vec3 cloudSea(vec3 dir, vec3 eye) {
  if (dir.y >= -0.004) return cloudTowers(skyColor(dir, 0.0), dir);
  float top = -62.0, thick = 46.0;
  float t0 = (top - eye.y) / dir.y, dt = (thick / -dir.y) / 9.0;
  dt = min(dt, 90.0);
  vec3 p = eye + dir * t0; float h = 0.0, prev = 0.0;
  for (int i = 0; i < 9; i++) {
    h = seaHeight(p.xz) * thick - thick;
    float y = p.y - top;
    if (y < h) { p -= dir * dt * clamp((h - y) / max(h - y + prev, 0.01), 0.0, 1.0); break; }
    prev = y - h; p += dir * dt;
  }
  float e = 9.0 + length(p.xz - eye.xz) * 0.05, hc = seaHeight(p.xz);
  vec3 n = normalize(vec3((hc - seaHeight(p.xz + vec2(e, 0.0))) * thick, e, (hc - seaHeight(p.xz + vec2(0.0, e))) * thick));
  float lit = clamp(dot(n, uAtmoSun) * 0.9 + 0.28, 0.0, 1.0);
  float shade = smoothstep(0.02, 0.16, hc - seaHeight(p.xz + normalize(uAtmoSun.xz) * 34.0) + 0.1);
  vec3 low = uAtmoZenith * 0.62 + uAtmoHorizon * vec3(0.2, 0.13, 0.2), high = uAtmoHorizon * 0.62 + uAtmoSunColor * 0.85;
  vec3 c = mix(low, high, lit * (0.45 + 0.55 * shade)) * (0.7 + 0.42 * smoothstep(0.25, 0.75, hc));
  c += uAtmoSunColor * pow(max(dot(dir, uAtmoSun), 0.0), 6.0) * 0.5;
  float far = 1.0 - exp(-length(p.xz - eye.xz) * 0.00055);
  vec3 lowDir = normalize(vec3(dir.x, 0.004, dir.z));
  return mix(c, atmoHaze(lowDir), clamp(far, 0.0, 0.97));
}`;

const NEBULA = /* glsl */`
varying vec3 vDir;
float h31(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float vn(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p, int n) { float a = 0.5, s = 0.0; for (int i = 0; i < 8; i++) { if (i >= n) break; s += a * vn(p); p = p * 2.03 + 11.3; a *= 0.5; } return s; }
float ridge(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 6; i++) { s += a * (1.0 - abs(vn(p) * 2.0 - 1.0)); p = p * 2.1 + 7.7; a *= 0.5; } return s; }
void main() {
  vec3 d = normalize(vDir);
  vec3 w = vec3(fbm(d * 1.6 + 3.0, 5), fbm(d * 1.6 + 17.0, 5), fbm(d * 1.6 + 31.0, 5)) - 0.5;
  vec3 q = d * 1.9 + w * 1.9;
  float gas = fbm(q + 5.0, 8), fil = ridge(q * 1.35 + 2.0), dust = fbm(q * 1.7 + 40.0, 8);
  // La nebulosa vive en una banda ancha inclinada: el resto queda en azul profundo.
  float band = exp(-pow(dot(d, normalize(vec3(0.35, 0.82, -0.3))) + w.x * 0.7, 2.0) * 3.4);
  float body = smoothstep(0.34, 0.78, gas) * band;
  vec3 teal = vec3(0.06, 0.52, 0.62), rose = vec3(0.86, 0.16, 0.46), violet = vec3(0.3, 0.14, 0.78), amber = vec3(1.0, 0.5, 0.18);
  vec3 tone = mix(violet, teal, smoothstep(0.38, 0.64, fbm(d * 1.3 + 9.0, 4)));
  tone = mix(tone, rose, smoothstep(0.46, 0.68, fbm(d * 1.5 + 60.0, 4)));
  vec3 c = mix(vec3(0.006, 0.01, 0.034), vec3(0.018, 0.02, 0.07), fbm(d * 2.0, 4));
  c += tone * body * (0.3 + 0.7 * fil) * 0.85;
  c += amber * pow(smoothstep(0.52, 0.9, fil) * body, 1.7) * 1.25;
  c += mix(rose, amber, 0.5) * pow(body, 4.0) * 0.8;
  float lane = smoothstep(0.42, 0.66, dust) * band;
  c *= 1.0 - lane * 0.8;
  c += vec3(0.5, 0.6, 1.0) * pow(vn(d * 210.0), 26.0) * (0.5 + 1.8 * band);
  gl_FragColor = vec4(c, 1.0);
}`;

const STAR_VERT = /* glsl */`
attribute float aSize; varying float vTw; varying vec3 vTint; uniform float uTime; uniform float uPx;
void main() {
  float h = fract(position.x * 12.9 + position.z * 7.7);
  vTw = 0.72 + 0.28 * sin(uTime * (1.2 + h * 2.6) + h * 40.0);
  vTint = mix(vec3(0.66, 0.8, 1.0), vec3(1.0, 0.82, 0.62), fract(h * 9.0));
  vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
  gl_Position = vec4(p.xy, p.w * 0.99999, p.w);
  gl_PointSize = aSize * uPx;
}`;

const BODY: Record<SkyMode, string> = {
  earth: "vec3 c = skyColor(dir, uDetail);",
  night: "vec3 c = skyColor(dir, uDetail);",
  water: "vec3 c = waterScatter(dir, cameraPosition.y);",
  space: "vec3 c = textureCube(uSpace, dir).rgb * mix(1.0, 1.6, uDetail); float sd = max(dot(dir, uAtmoSun), 0.0); c += uAtmoSunColor * (smoothstep(0.99965, 0.9998, sd) * 60.0 * (1.0 - uDetail) + pow(sd, 900.0) * 2.2 + pow(sd, 60.0) * 0.16);",
  cloudsea: "vec3 c = cloudSea(dir, uDetail > 0.5 ? vec3(0.0) : cameraPosition);",
};

export class Stage {
  readonly sun = new THREE.DirectionalLight("#ffffff", 5);
  readonly sunDirection = new THREE.Vector3(0, 1, 0);
  world: World = WORLDS[1];
  private readonly uniforms: Record<string, THREE.IUniform>;
  private readonly pmrem: THREE.PMREMGenerator;
  private readonly fog = new THREE.FogExp2("#ffffff", 0.001);
  private readonly center = new THREE.Vector3();
  private readonly right = new THREE.Vector3();
  private readonly up = new THREE.Vector3();
  private dome: THREE.Mesh | null = null;
  private stars: THREE.Points | null = null;
  private env: THREE.WebGLRenderTarget | null = null;
  private space: THREE.WebGLCubeRenderTarget | null = null;

  constructor(private readonly scene: THREE.Scene, private readonly renderer: THREE.WebGLRenderer) {
    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.uniforms = {
      ...ATMO, uNoise: { value: noiseTextures().noise }, uSpace: { value: null },
      uSkyCloud: { value: new THREE.Vector4() }, uSkyDisc: { value: new THREE.Vector4(1, 0, 0, 0) },
      uSkyRidge: { value: new THREE.Vector4() }, uSkyGround: { value: new THREE.Color() }, uDetail: { value: 0 },
    };
  }

  setWorld(id: number, quality: Quality): void {
    this.clear();
    const w = this.world = WORLDS[id] ?? WORLDS[1];
    const tone = ([hex, k]: [string, number]) => new THREE.Color(hex).multiplyScalar(k);
    const el = THREE.MathUtils.degToRad(w.elevation);
    this.sunDirection.set(Math.sin(w.azimuth) * Math.cos(el), Math.sin(el), Math.cos(w.azimuth) * Math.cos(el));
    const zenith = tone(w.zenith), horizon = tone(w.horizon), sun = tone(w.sun);
    setV3(ATMO.uAtmoSun, this.sunDirection);
    setV3(ATMO.uAtmoZenith, zenith);
    setV3(ATMO.uAtmoHorizon, horizon);
    setV3(ATMO.uAtmoGlow, tone(w.glow));
    setV3(ATMO.uAtmoSunColor, sun, 0.19);
    Object.assign(ATMO.uAtmoFog.value, { x: w.fog[0], y: w.fog[1], z: w.fog[2], w: w.fog[3] });
    Object.assign(ATMO.uAtmoMisc.value, { x: 1, y: w.cloudShade, w: w.wind });
    ATMO.uWater.value.w = w.sky === "water" ? 1 : 0;
    ATMO.uWater.value.x = w.sky === "water" ? 1 : 0;
    ENV_GAIN.value.x = ENV_GAIN.value.y = w.ambient;
    const mid = zenith.clone().lerp(horizon, 0.5);
    setV3(ATMO.uAmbSky, mid, 1.05 * w.ambient);
    const bounce = new THREE.Color(w.ground).multiply(mid.clone().add(sun.clone().multiplyScalar(Math.max(0.08, this.sunDirection.y) * 0.24)));
    setV3(ATMO.uAmbGround, bounce, 0.8 * w.ambient);
    this.uniforms.uSkyGround.value.copy(bounce);
    this.uniforms.uSkyCloud.value.fromArray(w.clouds);
    this.uniforms.uSkyDisc.value.fromArray(w.disc);
    this.uniforms.uSkyRidge.value.fromArray(w.ridge);
    if (w.sky === "space") this.uniforms.uSpace.value = this.bakeSpace();

    const make = (detail: number, disc: THREE.Vector4) => new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: DOME_VERT,
      uniforms: { ...this.uniforms, uDetail: { value: detail }, uSkyDisc: { value: disc } },
      fragmentShader: `${ATMO_GLSL}${SKY_GLSL}${w.sky === "cloudsea" ? CLOUD_SEA : ""}
        uniform float uDetail; uniform samplerCube uSpace; varying vec3 vDir;
        void main() { vec3 dir = normalize(vDir); ${BODY[w.sky]} gl_FragColor = vec4(uDetail > 0.5 ? min(c, vec3(12.0)) : c, 1.0); }`,
    }));
    this.dome = make(0, this.uniforms.uSkyDisc.value);
    this.dome.frustumCulled = false;
    this.dome.renderOrder = 0.5; // después de lo opaco: solo pinta lo que quedó libre
    this.scene.add(this.dome, this.sun, this.sun.target);
    if (w.sky === "space" || w.sky === "night") this.scene.add(this.stars = starField(w.sky === "space" ? 5200 : 1100, w.sky === "space", w.sky === "space" ? 1 : 0.4));

    this.sun.color.copy(sun).multiplyScalar(0.2);
    this.sun.intensity = 5;
    this.fog.color.copy(horizon);
    this.scene.fog = this.fog;
    this.scene.background = null;
    this.configureShadows(quality);

    // Reflejo: el cielo sin disco (el sol directo ya lo pone la luz).
    const envScene = new THREE.Scene(), mirror = make(1, new THREE.Vector4(1, 0, 0, 0));
    envScene.add(mirror);
    this.env = this.pmrem.fromScene(envScene, 0, 0.1, 100);
    this.scene.environment = this.env.texture;
    mirror.geometry.dispose();
    (mirror.material as THREE.Material).dispose();
  }

  configureShadows(quality: Quality): void {
    const { shadow } = this.sun;
    this.sun.castShadow = true;
    shadow.mapSize.set(quality.shadowSize, quality.shadowSize);
    shadow.map?.dispose();
    shadow.map = null;
    const s = this.world.shadow;
    Object.assign(shadow.camera, { left: -s, right: s, bottom: -s, top: s, near: 1, far: 420 });
    shadow.camera.updateProjectionMatrix();
    shadow.bias = -0.0004;
    shadow.normalBias = 0.05;
  }

  /** La caja de sombras viaja con el jugador y se clava a la rejilla de téxeles (sin hormigueo). */
  update(focus: THREE.Vector3, forward: THREE.Vector3, time: number, pixelRatio: number): void {
    ATMO.uAtmoMisc.value.z = time;
    const s = this.world.shadow;
    this.center.copy(focus).addScaledVector(forward, s * 0.55);
    this.right.crossVectors(THREE.Object3D.DEFAULT_UP, this.sunDirection).normalize();
    this.up.crossVectors(this.sunDirection, this.right);
    const texel = (2 * s) / this.sun.shadow.mapSize.x;
    const a = this.center.dot(this.right), b = this.center.dot(this.up);
    this.center.addScaledVector(this.right, Math.round(a / texel) * texel - a).addScaledVector(this.up, Math.round(b / texel) * texel - b);
    this.sun.target.position.copy(this.center);
    this.sun.position.copy(this.center).addScaledVector(this.sunDirection, 210);
    this.sun.target.updateMatrixWorld();
    if (this.stars) {
      const u = (this.stars.material as THREE.ShaderMaterial).uniforms;
      u.uTime.value = time; u.uPx.value = pixelRatio;
    }
  }

  private bakeSpace(): THREE.CubeTexture {
    this.space = new THREE.WebGLCubeRenderTarget(1024, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    const scene = new THREE.Scene(), camera = new THREE.CubeCamera(0.1, 50, this.space);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), new THREE.ShaderMaterial({
      side: THREE.BackSide, fog: false, fragmentShader: NEBULA,
      vertexShader: "varying vec3 vDir; void main() { vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    }));
    scene.add(mesh);
    camera.update(this.renderer, scene);
    mesh.geometry.dispose();
    (mesh.material as THREE.Material).dispose();
    return this.space.texture;
  }

  private clear(): void {
    for (const object of [this.dome, this.stars]) {
      if (!object) continue;
      this.scene.remove(object);
      object.geometry.dispose();
      (object.material as THREE.Material).dispose();
    }
    this.dome = this.stars = null;
    this.env?.dispose();
    this.space?.dispose();
    this.env = this.space = null;
  }
}

function starField(count: number, whole: boolean, opacity: number): THREE.Points {
  const positions = new Float32Array(count * 3), sizes = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2, y = whole ? Math.random() * 2 - 1 : Math.random() * 0.97 + 0.02, r = Math.sqrt(1 - y * y);
    positions.set([Math.cos(theta) * r, y, Math.sin(theta) * r], i * 3);
    const m = Math.random();
    sizes[i] = m < 0.015 ? 6.5 : m < 0.1 ? 3.6 : 1.5 + Math.random() * 1.1;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  const points = new THREE.Points(geometry, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
    uniforms: { uOpacity: { value: opacity }, uTime: { value: 0 }, uPx: { value: 1 } }, vertexShader: STAR_VERT,
    fragmentShader: `uniform float uOpacity; varying float vTw; varying vec3 vTint;
      void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vTint * 1.7, smoothstep(0.5, 0.0, d) * uOpacity * vTw); }`,
  }));
  points.frustumCulled = false;
  points.renderOrder = 0.6;
  return points;
}
