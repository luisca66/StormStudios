// volume.ts — Nubes volumétricas y auroras.
//
// Se marchan a baja resolución con ruido por cuadro y se acumulan en el tiempo: el resultado
// final parece de cientos de pasos por el precio de unas decenas. El paisaje queda detrás
// (se detiene en su profundidad); las linternas se dibujan después, para que nunca se pierdan.

import * as THREE from "three";
import { AIR, AIR_GLSL, mood } from "./air";
import { SKY_GLSL } from "./sky";
import { cloudVolume, noiseTextures } from "./noise";
import type { Quality } from "./quality";

/** Forma de las nubes; el suelo y el lago la usan para su sombra. */
export const CLOUD_SHAPE_GLSL = /* glsl */`
uniform vec3 uCover;
float cloudWeather(vec2 xz, sampler2D noise) {
  return texture2D(noise, xz * 0.00085 + uAirMisc.x * vec2(0.00016, 0.00009)).r;
}`;

const VERT = /* glsl */`
varying vec2 vUv; varying vec3 vRay; uniform mat4 uInvView; uniform vec4 uFrustum;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  vRay = mat3(uInvView) * vec3(position.x * uFrustum.x, position.y * uFrustum.y, -1.0);
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const MARCH = /* glsl */`
precision highp sampler3D;
varying vec2 vUv; varying vec3 vRay;
uniform sampler2D tDepth; uniform sampler2D uNoise; uniform sampler3D uVolume;
uniform vec4 uFrustum; uniform vec2 uTexel; uniform float uFrame; uniform vec4 uLamp; uniform vec3 uLampColor;
${AIR_GLSL}
${SKY_GLSL}
${CLOUD_SHAPE_GLSL}
const float TOP = 440.0, FLOOR = 38.0;
float sat(float x) { return clamp(x, 0.0, 1.0); }
float density(vec3 p, bool fine) {
  float y = p.y;
  if (y > TOP || y < FLOOR) return 0.0;
  float r = length(p.xz), w = cloudWeather(p.xz, uNoise), cov;
  if (y < 106.0) {
    // Cúmulos sueltos del valle, siempre fuera del lago donde se vuela.
    float prof = smoothstep(46.0, 58.0, y) * smoothstep(104.0, 72.0, y);
    cov = uCover.x * prof * smoothstep(70.0, 150.0, r) * smoothstep(0.42, 0.62, w) * 1.25;
  } else {
    float hills = texture2D(uNoise, p.xz * 0.0021 + 0.37).r;
    float top = 146.0 + hills * 44.0;
    float deck = smoothstep(116.0, 132.0, y) * smoothstep(top + 6.0, top - 26.0, y) * uCover.y * (0.72 + 0.5 * w);
    // Torres: columnas de cúmulos que abren un cañón alrededor de la ruta.
    float cell = texture2D(uNoise, p.xz * 0.00125 + vec2(0.61, 0.17) + vec2(0.00034, -0.00022) * y).r;
    cell += (texture2D(uNoise, p.xz * 0.0052 + vec2(y * 0.0041, y * 0.0033)).r - 0.5) * 0.2 - max(y - 190.0, 0.0) * 0.00032;
    float mass = smoothstep(0.5, 0.74, cell) * smoothstep(105.0, 210.0, r);
    float crown = 170.0 + mass * 265.0;
    float waist = 0.8 + 0.2 * sin(y * 0.045 + cell * 20.0);
    float tower = smoothstep(120.0, 170.0, y) * smoothstep(crown + 4.0, crown - 60.0, y) * mass * uCover.z * waist * 1.18;
    cov = max(deck, tower);
    // Dentro de la ruta la nube es velo, no muro (salvo el propio mar de nubes).
    cov *= mix(1.0, 0.55, smoothstep(105.0, 80.0, r) * smoothstep(top - 8.0, top + 14.0, y));
  }
  if (cov < 0.02) return 0.0;
  vec3 q = p + vec3(uAirMisc.x * 0.8, 0.0, uAirMisc.x * 0.45);
  // El rayo hacia el sol se conforma con la forma gruesa.
  float n = texture(uVolume, q * 0.0072).r;
  n = fine ? n * 0.74 + texture(uVolume, q * 0.0197 + 0.3).r * 0.26 : n * 0.74 + 0.13;
  float d = sat((n - (1.0 - cov)) / max(cov, 0.05)) * min(cov * 1.6, 1.0);
  if (fine && d > 0.0 && d < 0.75) {
    float e = texture(uVolume, q * 0.043 - vec3(0.0, uAirMisc.x * 0.012, 0.0)).g;
    d = sat(d - (1.0 - d) * (1.0 - e) * 0.42);
  }
  // Claro alrededor de la cuerda que se está cantando y de la propia canasta.
  d *= smoothstep(4.0, 26.0, length(p - cameraPosition));
  if (uLamp.w > 0.0) d *= mix(1.0, smoothstep(9.0, 30.0, length(p - uLamp.xyz)), 0.9);
  return d * 0.13;
}
float hg(float c, float g) { float g2 = g * g; return (1.0 - g2) / pow(1.0 + g2 - 2.0 * g * c, 1.5) * 0.0796; }
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }

vec3 aurora(vec3 d, float jitter) {
  vec3 sum = vec3(0.0), avg = vec3(0.0);
  float t = uAirMisc.x;
  for (int i = 0; i < 18; i++) {
    float k = (float(i) + jitter) / 18.0;
    float h = 0.75 + k * k * 0.95;
    vec2 p = d.xz * h / (d.y * 1.9 + 0.32);
    // Cortinas: pliegues finos a lo largo de una línea que serpentea.
    vec2 w = vec2(texture2D(uNoise, p * 0.12 + t * 0.0014).r, texture2D(uNoise, p * 0.12 + 0.5 - t * 0.0011).r) - 0.5;
    p += w * 1.7;
    float line = abs(fract(p.x * 0.32 + p.y * 0.12 + 0.1) - 0.5) * 2.0;
    float fold = smoothstep(0.13, 0.0, abs(line - 0.45)) * (0.12 + 1.7 * smoothstep(0.3, 0.8, texture2D(uNoise, vec2(p.y * 1.5 + w.x * 2.0, t * 0.006)).r));
    fold *= smoothstep(0.35, 0.62, texture2D(uNoise, p * 0.055 + 0.2 + t * 0.0007).r);
    vec3 col = mix(vec3(0.1, 1.0, 0.52), mix(vec3(0.1, 0.55, 0.95), vec3(0.78, 0.22, 0.85), smoothstep(0.45, 1.0, k)), smoothstep(0.15, 0.65, k));
    avg = mix(avg, col * fold, 0.5);
    sum += avg * exp(-k * 2.7) * smoothstep(0.0, 0.1, k + 0.02);
  }
  return sum * 0.245 * smoothstep(0.03, 0.22, d.y);
}

void main() {
  float len = length(vRay); vec3 d = vRay / len;
  // La profundidad más lejana de la vecindad: los bordes finos no dejan halo.
  float z = max(max(texture2D(tDepth, vUv + uTexel).r, texture2D(tDepth, vUv - uTexel).r), max(texture2D(tDepth, vUv + vec2(uTexel.x, -uTexel.y)).r, texture2D(tDepth, vUv + vec2(-uTexel.x, uTexel.y)).r));
  float view = uFrustum.z * uFrustum.w / (uFrustum.w - z * (uFrustum.w - uFrustum.z));
  float stopAt = z > 0.99999 ? 1e5 : view * len;
  float jitter = fract(ign(gl_FragCoord.xy) + uFrame * 0.61803399);
  vec3 sum = vec3(0.0); float T = 1.0;

  float fade = 1.0 - uAirMisc.y;
  if (fade > 0.01 && uCover.x + uCover.y + uCover.z > 0.02) {
    float t0 = 0.5, t1 = min(stopAt, 1700.0);
    float inv = 1.0 / (abs(d.y) < 1e-4 ? 1e-4 : d.y);
    float a = (FLOOR - cameraPosition.y) * inv, b = (TOP - cameraPosition.y) * inv;
    t0 = max(t0, min(a, b)); t1 = min(t1, max(a, b));
    if (t1 > t0) {
      float c = dot(d, uAirKey);
      float phase = mix(hg(min(c, 0.93), 0.74), hg(c, -0.18), 0.45) * 5.0 + 0.36;
      vec3 bright = uAirKeyColor * 0.42;
      // Paso que crece con la distancia: fino junto a la canasta, largo en el horizonte.
      float grow = pow((t1 + 14.0) / (t0 + 14.0), 1.0 / float(STEPS)), t = t0, haze = 0.0, weight = 0.0;
      t = (t0 + 14.0) * pow(grow, jitter) - 14.0;
      for (int i = 0; i < STEPS; i++) {
        float dt = (t + 14.0) * (grow - 1.0);
        vec3 p = cameraPosition + d * t;
        float den = density(p, true);
        if (den > 0.0005) {
          float tau = density(p + uAirKey * 10.0, false) * 17.0 + density(p + uAirKey * 38.0, false) * 47.0;
          float direct = exp(-tau) + 0.42 * exp(-tau * 0.24) + 0.1 * exp(-tau * 0.07);
          float powder = 1.0 - 0.6 * exp(-den * 34.0);
          float up = sat((p.y - 120.0) / 150.0);
          vec3 L = bright * direct * phase * powder + mix(uAmbGround, uAmbSky, 0.35 + 0.6 * up) * (0.5 + 0.5 * exp(-tau * 0.35));
          vec3 fr = uAirFire.xyz - p; L += vec3(1.0, 0.46, 0.15) * uAirFire.w / (1.0 + dot(fr, fr) * 0.02);
          if (uLamp.w > 0.0) { vec3 lr = uLamp.xyz - p; L += uLampColor * uLamp.w / (1.0 + dot(lr, lr) * 0.012); }
          float step_ = exp(-den * dt);
          sum += T * (1.0 - step_) * L;
          haze += T * (1.0 - step_) * t; weight += T * (1.0 - step_);
          T *= step_;
          if (T < 0.03) { T = 0.0; break; }
        }
        t += dt;
      }
      if (weight > 0.0) {
        float am = airAmount(d * (haze / weight));
        am = max(am, smoothstep(900.0, 1600.0, haze / weight));
        sum = mix(sum, airHaze(d) * weight, am);
      }
      sum *= fade; T = mix(1.0, T, fade);
    }
  }
  if (uAirMisc.w > 0.01 && d.y > 0.02 && z > 0.99999) sum += aurora(d, jitter) * uAirMisc.w * T;
  gl_FragColor = vec4(min(sum, vec3(30.0)), T);
}`;

const RESOLVE = /* glsl */`
varying vec2 vUv; varying vec3 vRay;
uniform sampler2D tNow; uniform sampler2D tPast; uniform vec2 uTexel; uniform mat4 uPastViewProj; uniform float uKeep;
void main() {
  vec4 now = texture2D(tNow, vUv), lo = now, hi = now, mean = now;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    if (i == 0 && j == 0) continue;
    vec4 s = texture2D(tNow, vUv + vec2(float(i), float(j)) * uTexel);
    lo = min(lo, s); hi = max(hi, s); mean += s;
  }
  mean /= 9.0;
  vec4 clip = uPastViewProj * vec4(cameraPosition + normalize(vRay) * 130.0, 1.0);
  vec2 uv = clip.xy / clip.w * 0.5 + 0.5;
  float ok = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0) * uKeep;
  vec4 past = clamp(texture2D(tPast, uv), lo, hi);
  gl_FragColor = mix(mix(now, mean, 0.5), past, 0.91 * ok);
}`;

const COMPOSITE = /* glsl */`
varying vec2 vUv; uniform sampler2D tNow; uniform vec2 uTexel;
void main() {
  // Ampliación bicúbica barata: cuatro lecturas bilineales con pesos de B-spline.
  vec2 st = vUv / uTexel - 0.5, i = floor(st), f = st - i;
  vec2 w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0, w1 = (4.0 - 6.0 * f * f + 3.0 * f * f * f) / 6.0;
  vec2 w3 = f * f * f / 6.0, w2 = 1.0 - w0 - w1 - w3, g0 = w0 + w1, g1 = w2 + w3;
  vec2 a = (i - 0.5 + w1 / g0) * uTexel, b = (i + 1.5 + w3 / g1) * uTexel;
  gl_FragColor = (texture2D(tNow, a) * g0.x + texture2D(tNow, vec2(b.x, a.y)) * g1.x) * g0.y
    + (texture2D(tNow, vec2(a.x, b.y)) * g0.x + texture2D(tNow, b) * g1.x) * g1.y;
}`;

export class Volume {
  private readonly scene = new THREE.Scene();
  private readonly flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly quad: THREE.Mesh;
  private readonly march: THREE.ShaderMaterial;
  private readonly resolve: THREE.ShaderMaterial;
  private readonly composite: THREE.ShaderMaterial;
  private now!: THREE.WebGLRenderTarget;
  private history: THREE.WebGLRenderTarget[] = [];
  private frame = 0;
  private keep = 0;
  private readonly pastViewProj = new THREE.Matrix4();
  private readonly pastEye = new THREE.Vector3();
  /** Cobertura viva: se comparte con las sombras del suelo. */
  readonly cover = { value: mood.clouds };
  /** Cuerda amarrada: abre un claro y tiñe la niebla a su alrededor. */
  readonly lamp = new THREE.Vector4(0, 0, 0, 0);
  readonly lampColor = new THREE.Color(1, 1, 1);

  constructor(private readonly quality: Quality) {
    const rays = { uInvView: { value: new THREE.Matrix4() }, uFrustum: { value: new THREE.Vector4() } };
    const base = { depthTest: false, depthWrite: false, toneMapped: false, vertexShader: VERT };
    this.march = new THREE.ShaderMaterial({
      ...base, defines: { STEPS: quality.cloudSteps }, fragmentShader: MARCH,
      uniforms: {
        ...AIR, ...rays, uCover: this.cover, tDepth: { value: null }, uNoise: { value: noiseTextures().noise }, uVolume: { value: cloudVolume() },
        uTexel: { value: new THREE.Vector2() }, uFrame: { value: 0 }, uLamp: { value: this.lamp }, uLampColor: { value: this.lampColor },
      },
    });
    this.resolve = new THREE.ShaderMaterial({
      ...base, fragmentShader: RESOLVE,
      uniforms: { ...rays, tNow: { value: null }, tPast: { value: null }, uTexel: { value: new THREE.Vector2() }, uPastViewProj: { value: this.pastViewProj }, uKeep: { value: 0 } },
    });
    this.composite = new THREE.ShaderMaterial({
      ...base, fragmentShader: COMPOSITE, uniforms: { ...rays, tNow: { value: null }, uTexel: { value: new THREE.Vector2() } },
      transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor,
      blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.march);
    this.quad.frustumCulled = false;
    this.scene.add(this.quad);
  }

  resize(width: number, height: number): void {
    this.now?.dispose();
    for (const h of this.history) h.dispose();
    const w = Math.max(4, Math.round(width * this.quality.cloudScale)), h = Math.max(4, Math.round(height * this.quality.cloudScale));
    const make = () => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false });
    this.now = make();
    this.history = [make(), make()];
    for (const m of [this.march, this.resolve, this.composite]) m.uniforms.uTexel.value.set(1 / w, 1 / h);
    this.keep = 0;
  }

  private pass(renderer: THREE.WebGLRenderer, material: THREE.ShaderMaterial, target: THREE.WebGLRenderTarget, eye: THREE.Camera): void {
    this.quad.material = material;
    // `cameraPosition` debe ser la del vuelo, no la de este plano.
    this.flat.matrixWorld.copy(eye.matrixWorld);
    this.flat.matrixWorldInverse.copy(eye.matrixWorldInverse);
    renderer.setRenderTarget(target);
    renderer.render(this.scene, this.flat);
  }

  /** Marcha, acumula y compone sobre el lienzo ya dibujado. */
  render(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera, target: THREE.WebGLRenderTarget): void {
    const active = mood.clouds.x + mood.clouds.y + mood.clouds.z > 0.02 || mood.aurora > 0.08;
    if (!active) { this.keep = 0; return; }
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), u = this.march.uniforms;
    u.uInvView.value.copy(camera.matrixWorld);
    u.uFrustum.value.set(tan * camera.aspect, tan, camera.near, camera.far);
    u.tDepth.value = target.depthTexture;
    u.uFrame.value = this.frame++ % 64;
    const auto = renderer.autoClear;
    renderer.autoClear = false;
    this.flat.matrixAutoUpdate = this.flat.matrixWorldAutoUpdate = false;
    this.pass(renderer, this.march, this.now, camera);

    const eye = new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld);
    if (eye.distanceTo(this.pastEye) > 25) this.keep = 0; // salto de cámara: sin fantasmas
    const [past, next] = this.history;
    this.resolve.uniforms.tNow.value = this.now.texture;
    this.resolve.uniforms.tPast.value = past.texture;
    this.resolve.uniforms.uKeep.value = this.keep;
    this.pass(renderer, this.resolve, next, camera);
    this.history = [next, past];
    this.keep = 1;
    this.pastEye.copy(eye);
    this.pastViewProj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);

    this.composite.uniforms.tNow.value = next.texture;
    this.pass(renderer, this.composite, target, camera);
    renderer.autoClear = auto;
  }
}
