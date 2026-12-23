// fx.ts — Luz suelta: resplandores, motas al viento, chispas y las linternas que se quedan.

import * as THREE from "three";
import { AIR, AIR_GLSL } from "./art/air";
import { makeRng } from "./art/noise";

let glow: THREE.CanvasTexture | null = null;
/** Resplandor con caída suave, sin disco visible. */
export function glowTexture(): THREE.CanvasTexture {
  if (glow) return glow;
  const S = 128, canvas = document.createElement("canvas"); canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d")!, image = ctx.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const r = Math.hypot(x - S / 2 + 0.5, y - S / 2 + 0.5) / (S / 2), v = Math.max(0, Math.exp(-r * r * 9) * 0.55 + Math.exp(-r * 3.4) * 0.6 - 0.022) * Math.max(0, 1 - r) ** 0.6;
    image.data.set([255, 255, 255, Math.min(255, v * 255)], (y * S + x) * 4);
    const k = (y * S + x) * 4; image.data[k] = image.data[k + 1] = image.data[k + 2] = Math.min(255, v * 255); image.data[k + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  return glow = new THREE.CanvasTexture(canvas);
}

export const PIXELS = { value: 800 };

const POINT_FRAG = "varying vec4 vCol; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; float a = exp(-r * r * 7.0) + exp(-r * 3.6) * 0.3 - 0.03; gl_FragColor = vec4(vCol.rgb * max(a, 0.0) * vCol.a, 1.0); }";
const additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending } as const;

/** Motas en el aire que delatan el viento y la velocidad; de día polen, arriba cristales de hielo. */
export class Drift {
  readonly points: THREE.Points;
  private readonly wind = new THREE.Vector3();
  private readonly material: THREE.ShaderMaterial;
  constructor(count: number) {
    const rng = makeRng(17), p = Float32Array.from({ length: count * 3 }, () => rng() * 60), s = Float32Array.from({ length: count }, () => rng());
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("aSeed", new THREE.BufferAttribute(s, 1));
    this.material = new THREE.ShaderMaterial({
      ...additive, uniforms: { ...AIR, uPixels: PIXELS, uWind: { value: this.wind } }, fragmentShader: POINT_FRAG,
      vertexShader: /* glsl */`
        attribute float aSeed; uniform float uPixels; uniform vec3 uWind; varying vec4 vCol; ${AIR_GLSL}
        void main() {
          vec3 w = position + uWind + vec3(sin(uAirMisc.x * 0.6 + aSeed * 40.0), cos(uAirMisc.x * 0.5 + aSeed * 60.0), sin(uAirMisc.x * 0.4 + aSeed * 80.0)) * 0.7;
          w = mod(w - cameraPosition, 60.0) - 30.0; float d = length(w);
          gl_Position = projectionMatrix * viewMatrix * vec4(w + cameraPosition, 1.0);
          gl_PointSize = clamp((0.05 + aSeed * 0.07) * uPixels / max(gl_Position.w, 0.1), 1.0, 14.0);
          float back = pow(max(dot(w / d, uAirKey), 0.0), 4.0);
          vCol = vec4(uAirKeyColor * (0.05 + back * 0.4) + uAmbSky * 0.12, smoothstep(30.0, 18.0, d) * smoothstep(1.0, 4.0, d) * (0.35 + aSeed * 0.65) * (1.0 - uAirMisc.y * 0.7));
        }`,
    });
    this.points = new THREE.Points(g, this.material); this.points.frustumCulled = false; this.points.renderOrder = 6;
  }
  update(dt: number, wind: THREE.Vector3): void { this.wind.addScaledVector(wind, dt * 2.2); this.wind.y += dt * 0.12; }
}

/** Chispas: nacen en una linterna, suben y se apagan. Un solo búfer circular. */
export class Sparks {
  readonly points: THREE.Points;
  private readonly N = 700;
  private readonly pos = new Float32Array(this.N * 3);
  private readonly vel = new Float32Array(this.N * 3);
  private readonly col = new Float32Array(this.N * 4);
  private readonly age = new Float32Array(this.N).fill(9);
  private readonly life = new Float32Array(this.N).fill(1);
  private head = 0;
  constructor() {
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3)); g.setAttribute("aCol", new THREE.BufferAttribute(this.col, 4));
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({
      ...additive, uniforms: { uPixels: PIXELS }, fragmentShader: POINT_FRAG,
      vertexShader: "attribute vec4 aCol; uniform float uPixels; varying vec4 vCol; void main() { vCol = aCol; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = aCol.a <= 0.0 ? 0.0 : clamp(0.16 * uPixels / gl_Position.w, 1.5, 22.0); }",
    }));
    this.points.frustumCulled = false; this.points.renderOrder = 7;
  }
  emit(at: THREE.Vector3, color: THREE.Color, count: number, speed = 1.6): void {
    for (let n = 0; n < count; n++) {
      const i = this.head; this.head = (this.head + 1) % this.N;
      const a = Math.random() * 6.283, u = Math.random() * 2 - 1, r = Math.sqrt(1 - u * u), s = speed * (0.3 + Math.random());
      this.pos.set([at.x + Math.cos(a) * r * 0.3, at.y + u * 0.3, at.z + Math.sin(a) * r * 0.3], i * 3);
      this.vel.set([Math.cos(a) * r * s, u * s * 0.7 + speed * 0.5, Math.sin(a) * r * s], i * 3);
      const w = Math.random() * 0.7; this.col.set([color.r * (1 - w) + w, color.g * (1 - w) + w * 0.85, color.b * (1 - w) + w * 0.6, 1], i * 4);
      this.age[i] = 0; this.life[i] = 1 + Math.random() * 1.7;
    }
  }
  update(dt: number): void {
    for (let i = 0; i < this.N; i++) {
      const k = i * 4; if (this.age[i] > this.life[i]) { this.col[k + 3] = 0; continue; }
      this.age[i] += dt; const f = this.age[i] / this.life[i], drag = Math.exp(-dt * 1.4);
      for (let c = 0; c < 3; c++) { this.vel[i * 3 + c] *= drag; this.pos[i * 3 + c] += this.vel[i * 3 + c] * dt; }
      this.vel[i * 3 + 1] += dt * 0.7; this.col[k + 3] = Math.max(0, 1 - f) ** 1.5 * 2.4 * (0.7 + 0.3 * Math.sin(this.age[i] * 30 + i));
    }
    const g = this.points.geometry; g.attributes.position.needsUpdate = true; g.attributes.aCol.needsUpdate = true;
  }
}

/** Cada linterna que el alumno enciende se queda flotando en el cielo y lo acompaña al subir. */
export class Memory {
  readonly points: THREE.Points;
  private readonly N = 120;
  private readonly items: { p: THREE.Vector3; home: THREE.Vector3; t: number; phase: number }[] = [];
  private readonly pos = new Float32Array(this.N * 3);
  private readonly col = new Float32Array(this.N * 4);
  private next = 0;
  constructor() {
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3)); g.setAttribute("aCol", new THREE.BufferAttribute(this.col, 4)); g.setDrawRange(0, 0);
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({
      ...additive, uniforms: { uPixels: PIXELS },
      vertexShader: "attribute vec4 aCol; uniform float uPixels; varying vec4 vCol; void main() { vCol = aCol; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = clamp(3.4 * uPixels / gl_Position.w, 9.0, 90.0); }",
      // Silueta de farolillo: cuerpo alargado dentro del resplandor.
      fragmentShader: "varying vec4 vCol; void main() { vec2 q = (gl_PointCoord - 0.5) * 2.0; float r = length(q); vec2 b = q * vec2(5.6, 4.2); float body = smoothstep(1.0, 0.75, length(b)); float halo = max(exp(-r * 4.2) * 0.42 - 0.007, 0.0); gl_FragColor = vec4((vCol.rgb * halo + mix(vCol.rgb, vec3(1.0, 0.9, 0.7), 0.45) * body * (1.25 + q.y * 1.6)) * vCol.a, 1.0); }",
    }));
    this.points.frustumCulled = false; this.points.renderOrder = 5;
  }
  add(at: THREE.Vector3, color: THREE.Color): void {
    const a = Math.random() * 6.283, r = 34 + Math.random() ** 0.7 * 95, i = this.next++ % this.N;
    this.items[i] = { p: at.clone(), home: new THREE.Vector3(Math.cos(a) * r, 4 + Math.random() * 40, Math.sin(a) * r), t: 0, phase: Math.random() * 6.28 };
    this.col.set([color.r, color.g, color.b, 1], i * 4);
    this.points.geometry.setDrawRange(0, this.items.length);
    this.points.geometry.attributes.aCol.needsUpdate = true;
  }
  clear(): void { this.items.length = 0; this.next = 0; this.points.geometry.setDrawRange(0, 0); }
  update(dt: number, elapsed: number, eyeY: number): void {
    this.items.forEach((m, i) => {
      m.t += dt; const ease = Math.min(0.32, m.t * 0.02);
      m.p.x += (m.home.x - m.p.x) * ease * dt; m.p.z += (m.home.z - m.p.z) * ease * dt; m.p.y += (eyeY + m.home.y - m.p.y) * ease * dt + dt * 1.4 * Math.exp(-m.t * 0.4);
      this.pos.set([m.p.x + Math.sin(elapsed * 0.21 + m.phase) * 1.6, m.p.y + Math.sin(elapsed * 0.33 + m.phase * 2) * 1.1, m.p.z + Math.cos(elapsed * 0.18 + m.phase) * 1.6], i * 3);
      this.col[i * 4 + 3] = 1.15 + 0.25 * Math.sin(elapsed * 2.3 + m.phase * 5);
    });
    if (this.items.length) { this.points.geometry.attributes.position.needsUpdate = true; this.points.geometry.attributes.aCol.needsUpdate = true; }
  }
}
