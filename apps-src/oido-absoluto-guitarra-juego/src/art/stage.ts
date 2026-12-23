// stage.ts — Cielo, sol, sombras, reflejos y ambiente del mundo activo.
//
// Todo lee la misma tabla (worlds.ts) a través de ATMO, así que cielo, bruma y luz nunca
// se contradicen. El reflejo (PMREM) se hornea una vez por mundo a partir del propio cielo.

import * as THREE from "three";
import { ATMO, ATMO_GLSL, ENV_GAIN, SKY_GLSL, noiseTextures, setV3 } from "./atmosphere";
import type { Quality } from "./quality";
import type { EnvironmentId } from "../environments";
import { WORLDS, type SkyMode, type World } from "./worlds";

/** 0–1: cuánto ha despertado el mundo con la racha. Lo leen la aurora, las cuerdas y las lámparas. */
export const AWAKE = { value: 0 };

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

/** Cortinas de aurora bajas, a la altura que ve la cámara de juego. `uAwake` las enciende con la racha. */
const AURORA = /* glsl */`
uniform float uAwake;
vec3 aurora(vec3 dir) {
  float az = atan(dir.x, -dir.z), t = uAtmoMisc.z; vec3 sum = vec3(0.0);
  for (int i = 0; i < 3; i++) {
    float k = float(i);
    float fold = texture2D(uNoise, vec2(az * (0.13 + k * 0.05) + t * 0.0016, 0.2 + k * 0.27)).r;
    float base = 0.035 + k * 0.075 + (fold - 0.5) * 0.2;
    float up = dir.y - base;
    float streak = texture2D(uNoise, vec2(az * (1.3 + k * 0.4) + fold * 1.6 - t * 0.004, k * 0.31 + t * 0.002)).r;
    float ray = texture2D(uNoise, vec2(az * 6.0 + fold * 3.0, 0.7 + k * 0.1)).r;
    float body = smoothstep(0.0, 0.022, up) * exp(-max(up, 0.0) * (9.0 + 5.0 * k)) * smoothstep(0.3, 0.72, streak) * (0.5 + 0.8 * ray);
    vec3 tone = mix(vec3(0.1, 0.95, 0.55), vec3(0.42, 0.24, 0.95), clamp(up * 5.5 + k * 0.16, 0.0, 1.0));
    sum += tone * body;
  }
  return sum * (0.3 + 0.5 * uAwake);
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
  aurora: "vec3 c = skyColor(dir, uDetail) + aurora(dir) * smoothstep(-0.01, 0.04, dir.y);",
  cloudsea: "vec3 c = cloudSea(dir, uDetail > 0.5 ? vec3(0.0) : cameraPosition);",
};

export class Stage {
  readonly sun = new THREE.DirectionalLight("#ffffff", 5);
  /** Hacia el disco que se ve en el cielo (bajo, para que entre en cuadro). */
  readonly sunDirection = new THREE.Vector3(0, 1, 0);
  /** Hacia la luz que proyecta sombras: más alta que el disco, o los muros taparían todo el suelo. */
  readonly lightDirection = new THREE.Vector3(0, 1, 0);
  world: World = WORLDS.guitarra;
  private readonly uniforms: Record<string, THREE.IUniform>;
  private readonly pmrem: THREE.PMREMGenerator;
  private readonly fog = new THREE.FogExp2("#ffffff", 0.001);
  private readonly center = new THREE.Vector3();
  private readonly right = new THREE.Vector3();
  private readonly up = new THREE.Vector3();
  private dome: THREE.Mesh | null = null;
  private stars: THREE.Points | null = null;
  private env: THREE.WebGLRenderTarget | null = null;

  constructor(private readonly scene: THREE.Scene, renderer: THREE.WebGLRenderer) {
    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.uniforms = {
      ...ATMO, uNoise: { value: noiseTextures().noise },
      uSkyCloud: { value: new THREE.Vector4() }, uSkyDisc: { value: new THREE.Vector4(1, 0, 0, 0) },
      uSkyRidge: { value: new THREE.Vector4() }, uSkyGround: { value: new THREE.Color() }, uDetail: { value: 0 }, uAwake: AWAKE,
    };
  }

  setWorld(id: EnvironmentId, quality: Quality): void {
    this.clear();
    const w = this.world = WORLDS[id];
    const tone = ([hex, k]: [string, number]) => new THREE.Color(hex).multiplyScalar(k);
    const el = THREE.MathUtils.degToRad(w.elevation);
    this.sunDirection.set(Math.sin(w.azimuth) * Math.cos(el), Math.sin(el), Math.cos(w.azimuth) * Math.cos(el));
    const le = THREE.MathUtils.degToRad(w.lightElevation);
    this.lightDirection.set(Math.sin(w.azimuth) * Math.cos(le), Math.sin(le), Math.cos(w.azimuth) * Math.cos(le));
    const zenith = tone(w.zenith), horizon = tone(w.horizon), sun = tone(w.sun);
    setV3(ATMO.uAtmoSun, this.sunDirection);
    setV3(ATMO.uAtmoZenith, zenith);
    setV3(ATMO.uAtmoHorizon, horizon);
    setV3(ATMO.uAtmoGlow, tone(w.glow));
    setV3(ATMO.uAtmoSunColor, sun, 0.19);
    Object.assign(ATMO.uAtmoFog.value, { x: w.fog[0], y: w.fog[1], z: w.fog[2], w: w.fog[3] });
    Object.assign(ATMO.uAtmoMisc.value, { x: 1, y: w.cloudShade, w: w.wind });
    ATMO.uWater.value.w = ATMO.uWater.value.x = 0;
    ENV_GAIN.value.x = ENV_GAIN.value.y = w.ambient;
    const mid = zenith.clone().lerp(horizon, 0.5);
    setV3(ATMO.uAmbSky, mid, 1.05 * w.ambient);
    const bounce = new THREE.Color(w.ground).multiply(mid.clone().add(sun.clone().multiplyScalar(Math.max(0.08, this.lightDirection.y) * 0.24)));
    setV3(ATMO.uAmbGround, bounce, 0.8 * w.ambient);
    this.uniforms.uSkyGround.value.copy(bounce);
    this.uniforms.uSkyCloud.value.fromArray(w.clouds);
    this.uniforms.uSkyDisc.value.fromArray(w.disc);
    this.uniforms.uSkyRidge.value.fromArray(w.ridge);

    const make = (detail: number, disc: THREE.Vector4) => new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: DOME_VERT,
      uniforms: { ...this.uniforms, uDetail: { value: detail }, uSkyDisc: { value: disc } },
      fragmentShader: `${ATMO_GLSL}${SKY_GLSL}${w.sky === "cloudsea" ? CLOUD_SEA : w.sky === "aurora" ? AURORA : ""}
        uniform float uDetail; varying vec3 vDir;
        void main() { vec3 dir = normalize(vDir); ${BODY[w.sky]} gl_FragColor = vec4(uDetail > 0.5 ? min(c, vec3(12.0)) : c, 1.0); }`,
    }));
    this.dome = make(0, this.uniforms.uSkyDisc.value);
    this.dome.frustumCulled = false;
    this.dome.renderOrder = 0.5; // después de lo opaco: solo pinta lo que quedó libre
    this.scene.add(this.dome, this.sun, this.sun.target);
    if (w.sky === "aurora" || w.sky === "night") this.scene.add(this.stars = starField(1500, 0.55));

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
    this.right.crossVectors(THREE.Object3D.DEFAULT_UP, this.lightDirection).normalize();
    this.up.crossVectors(this.lightDirection, this.right);
    const texel = (2 * s) / this.sun.shadow.mapSize.x;
    const a = this.center.dot(this.right), b = this.center.dot(this.up);
    this.center.addScaledVector(this.right, Math.round(a / texel) * texel - a).addScaledVector(this.up, Math.round(b / texel) * texel - b);
    this.sun.target.position.copy(this.center);
    this.sun.position.copy(this.center).addScaledVector(this.lightDirection, 210);
    this.sun.target.updateMatrixWorld();
    if (this.stars) {
      const u = (this.stars.material as THREE.ShaderMaterial).uniforms;
      u.uTime.value = time; u.uPx.value = pixelRatio;
    }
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
    this.env = null;
  }
}

function starField(count: number, opacity: number): THREE.Points {
  const positions = new Float32Array(count * 3), sizes = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2, y = Math.random() * 0.97 + 0.02, r = Math.sqrt(1 - y * y);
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
