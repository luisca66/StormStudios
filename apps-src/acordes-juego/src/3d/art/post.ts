// post.ts — Cadena de imagen: lienzo HDR → resplandor → revelado.
//
// El mundo se dibuja en luz lineal de 16 bits y solo al final se «revela» como película:
// AgX, contraste, color por mundo, viñeta y grano. Todo lo caro va a media resolución o menos.

import * as THREE from "three";
import type { Quality } from "./quality";

const VERT = /* glsl */`
varying vec2 vUv;
void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const DOWN = /* glsl */`
uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uFirst; uniform float uThreshold;
varying vec2 vUv;
vec3 tap(vec2 o) {
  vec3 c = min(texture2D(tSrc, vUv + o * uTexel).rgb, vec3(40.0));
  if (uFirst > 0.5) {
    float l = max(c.r, max(c.g, c.b));
    c *= max(l - uThreshold, 0.0) / max(l, 1e-4);
    c /= 1.0 + l * 0.12;
  }
  return c;
}
void main() {
  vec3 c = tap(vec2(0.0)) * 4.0;
  c += tap(vec2(-1.0, -1.0)) + tap(vec2(1.0, -1.0)) + tap(vec2(-1.0, 1.0)) + tap(vec2(1.0, 1.0));
  gl_FragColor = vec4(c / 8.0, 1.0);
}`;

const UP = /* glsl */`
uniform sampler2D tSrc; uniform vec2 uTexel; varying vec2 vUv;
void main() {
  vec3 c = texture2D(tSrc, vUv + vec2(-2.0, 0.0) * uTexel).rgb + texture2D(tSrc, vUv + vec2(2.0, 0.0) * uTexel).rgb
         + texture2D(tSrc, vUv + vec2(0.0, 2.0) * uTexel).rgb + texture2D(tSrc, vUv + vec2(0.0, -2.0) * uTexel).rgb;
  c += 2.0 * (texture2D(tSrc, vUv + vec2(-1.0, 1.0) * uTexel).rgb + texture2D(tSrc, vUv + vec2(1.0, 1.0) * uTexel).rgb
         + texture2D(tSrc, vUv + vec2(-1.0, -1.0) * uTexel).rgb + texture2D(tSrc, vUv + vec2(1.0, -1.0) * uTexel).rgb);
  gl_FragColor = vec4(c / 12.0, 1.0);
}`;

const FINAL = /* glsl */`
uniform sampler2D tSrc; uniform sampler2D tBloom;
uniform float uBloom; uniform float uExposure; uniform float uTime; uniform float uFlash;
uniform vec3 uFlashTint; uniform vec3 uShadowTint; uniform vec3 uLightTint; uniform vec2 uLook; uniform vec2 uTexel; uniform float uFxaa;
varying vec2 vUv;
// AgX (ajuste polinómico de Benjamin Wrensch sobre el original de Troy Sobotka).
vec3 agx(vec3 v) {
  const mat3 inset = mat3(0.842479062253094, 0.0423282422610123, 0.0423756549057051,
    0.0784335999999992, 0.878468636469772, 0.0784336, 0.0792237451477643, 0.0791661274605434, 0.879142973793104);
  v = inset * v;
  v = clamp((log2(max(v, 1e-10)) + 12.47393) / (4.026069 + 12.47393), 0.0, 1.0);
  vec3 x2 = v * v, x4 = x2 * x2;
  return 15.5 * x4 * x2 - 40.14 * x4 * v + 31.96 * x4 - 6.868 * x2 * v + 0.4298 * x2 + 0.1191 * v - 0.00232;
}
vec3 agxOut(vec3 v) {
  const mat3 outset = mat3(1.19687900512017, -0.0528968517574562, -0.0529716355144438,
    -0.0980208811401368, 1.15190312990417, -0.0980434501171241, -0.0990297440797205, -0.0989611768448433, 1.15107367264116);
  return outset * v;
}
float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 hdr(vec2 uv) { return min(texture2D(tSrc, uv).rgb, vec3(60.0)); }
vec3 source() {
  vec3 m = hdr(vUv);
  if (uFxaa < 0.5) return m;
  // Suavizado de bordes en luminancia comprimida: barato y suficiente a esta escala.
  vec3 a = hdr(vUv + vec2(-0.75, -0.75) * uTexel), b = hdr(vUv + vec2(0.75, -0.75) * uTexel);
  vec3 c = hdr(vUv + vec2(-0.75, 0.75) * uTexel), d = hdr(vUv + vec2(0.75, 0.75) * uTexel);
  float la = luma(a / (1.0 + a)), lb = luma(b / (1.0 + b)), lc = luma(c / (1.0 + c)), ld = luma(d / (1.0 + d)), lm = luma(m / (1.0 + m));
  float lo = min(lm, min(min(la, lb), min(lc, ld))), hi = max(lm, max(max(la, lb), max(lc, ld)));
  if (hi - lo < max(0.03, hi * 0.1)) return m + (m - (a + b + c + d) * 0.25) * 0.22;
  vec2 dir = vec2(-((la + lb) - (lc + ld)), (la + lc) - (lb + ld));
  float rcp = 1.0 / (min(abs(dir.x), abs(dir.y)) + max((la + lb + lc + ld) * 0.03, 0.008));
  dir = clamp(dir * rcp, -6.0, 6.0) * uTexel;
  vec3 r1 = 0.5 * (hdr(vUv + dir * -0.1667) + hdr(vUv + dir * 0.1667));
  vec3 r2 = r1 * 0.5 + 0.25 * (hdr(vUv - dir * 0.5) + hdr(vUv + dir * 0.5));
  float l2 = luma(r2 / (1.0 + r2));
  return (l2 < lo || l2 > hi) ? r1 : r2;
}
void main() {
  vec3 c = max(source(), 0.0);
  c += texture2D(tBloom, vUv).rgb * uBloom;
  c += uFlashTint * uFlash * 0.05; c *= uExposure * 1.62;
  vec2 q = vUv - vec2(0.5, 0.52);
  c *= 1.0 - dot(q, q) * 0.55;
  c = agx(c);
  // Revelado: contraste, sombras frías / luces cálidas y saturación por mundo.
  float l = luma(c);
  c = clamp(c, 0.0, 1.0);
  // Contraste con pivote en el gris medio: ni hunde las sombras ni quema el cielo.
  c = pow(c, vec3(uLook.x)) / (pow(c, vec3(uLook.x)) + pow(max(1.0 - c, 0.0), vec3(uLook.x)) * 1.18);
  c = max(c - 0.018, 0.0) * 1.018;
  c *= mix(uShadowTint, uLightTint, smoothstep(0.1, 0.75, l));
  c = mix(vec3(luma(c)), c, uLook.y);
  c = clamp(agxOut(c), 0.0, 1.0);
  c += (hash(gl_FragCoord.xy + fract(uTime) * 91.0) - 0.5) * 0.022 * (1.0 - l * 0.6);
  gl_FragColor = vec4(c, 1.0);
}`;

export interface Look { exposure: number; contrast: number; saturation: number; shadow: THREE.Color; light: THREE.Color; bloom: number }

export class PostChain {
  /** Lienzo HDR donde se componen mundo tras el cristal y cabina. */
  target!: THREE.WebGLRenderTarget;
  private levels: THREE.WebGLRenderTarget[] = [];
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly quad: THREE.Mesh;
  private readonly down: THREE.ShaderMaterial;
  private readonly up: THREE.ShaderMaterial;
  private readonly final: THREE.ShaderMaterial;
  private bloomStrength = 0.5;

  constructor(private readonly renderer: THREE.WebGLRenderer, private readonly quality: Quality) {
    const make = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>, extra: Partial<THREE.ShaderMaterialParameters> = {}) =>
      new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...extra });
    this.down = make(DOWN, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uFirst: { value: 0 }, uThreshold: { value: 0.85 } });
    this.up = make(UP, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() } }, { blending: THREE.AdditiveBlending, transparent: true });
    this.final = make(FINAL, {
      tSrc: { value: null }, tBloom: { value: null }, uBloom: { value: 0.5 }, uExposure: { value: 1 }, uTime: { value: 0 },
      uFlash: { value: 0 }, uFlashTint: { value: new THREE.Color(1, 1, 1) },
      uShadowTint: { value: new THREE.Color(1, 1, 1) }, uLightTint: { value: new THREE.Color(1, 1, 1) },
      uLook: { value: new THREE.Vector2(1.2, 1.2) }, uTexel: { value: new THREE.Vector2() }, uFxaa: { value: 0 },
    });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.final);
    this.quad.frustumCulled = false;
    this.scene.add(this.quad);
  }

  setLook(look: Look): void {
    const u = this.final.uniforms;
    u.uExposure.value = look.exposure;
    u.uLook.value.set(look.contrast * 1.2, look.saturation);
    u.uShadowTint.value.copy(look.shadow);
    u.uLightTint.value.copy(look.light);
    this.bloomStrength = look.bloom;
  }

  resize(width: number, height: number): void {
    this.target?.dispose();
    for (const l of this.levels) l.dispose();
    this.target = new THREE.WebGLRenderTarget(width, height, { type: THREE.HalfFloatType, samples: this.quality.samples });
    this.levels = [];
    let w = width, h = height;
    for (let i = 0; i < 6; i++) {
      w = Math.max(2, w >> 1); h = Math.max(2, h >> 1);
      this.levels.push(new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false }));
    }
    this.final.uniforms.uTexel.value.set(1 / width, 1 / height);
    this.final.uniforms.uFxaa.value = this.quality.samples > 0 ? 0 : 1;
  }

  private pass(material: THREE.ShaderMaterial, target: THREE.WebGLRenderTarget | null, clear = true): void {
    this.quad.material = material;
    this.renderer.setRenderTarget(target);
    if (clear) this.renderer.clear();
    this.renderer.render(this.scene, this.camera);
  }

  /** Resplandor y revelado del lienzo ya compuesto, directo a pantalla. */
  develop(time: number, flash: number, tint: THREE.Color): void {
    let src = this.target.texture, w = this.target.width, h = this.target.height;
    this.levels.forEach((level, i) => {
      this.down.uniforms.tSrc.value = src;
      this.down.uniforms.uTexel.value.set(1 / w, 1 / h);
      this.down.uniforms.uFirst.value = i === 0 ? 1 : 0;
      this.pass(this.down, level);
      src = level.texture; w = level.width; h = level.height;
    });
    for (let i = this.levels.length - 1; i > 0; i--) {
      const from = this.levels[i];
      this.up.uniforms.tSrc.value = from.texture;
      this.up.uniforms.uTexel.value.set(0.5 / from.width, 0.5 / from.height);
      this.pass(this.up, this.levels[i - 1], false);
    }
    const u = this.final.uniforms;
    u.tSrc.value = this.target.texture;
    u.tBloom.value = this.levels[0].texture;
    u.uBloom.value = this.bloomStrength / 5;
    u.uTime.value = time;
    u.uFlash.value = flash;
    u.uFlashTint.value.copy(tint);
    this.pass(this.final, null);
  }
}
