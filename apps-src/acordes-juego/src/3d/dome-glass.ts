// Cúpula de cristal de la Batisfera: el mundo se dibuja en un lienzo HDR y se mira a través de una
// esfera. Barril (más campo en los bordes), aberración cromática leve, reflejos de las lámparas,
// vaho y gotas que crecen con el frío de las profundidades, y grietas que de verdad refractan.

import * as THREE from "three";
import { noiseTextures } from "./art/noise";
import { mood } from "./art/water";

/** Curvatura del cristal: 0 = ventana plana. */
export const DOME_CURVATURE = 0.24;
const MAX_CRACKS = 3;

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const fragment = /* glsl */ `
  uniform sampler2D tWorld, uNoise, uNormals;
  uniform float uAspect, uCurvature, uNorm, uTime, uGlass, uCold, uWarm;
  uniform vec3 uSky, uSongTint; uniform float uSong;
  uniform vec4 uCracks[${MAX_CRACKS}];
  varying vec2 vUv;

  // Pantalla → punto del mundo renderizado (misma fórmula que Dome.worldNdc).
  vec2 warp(vec2 uv, float k) {
    vec2 p = (uv - 0.5) * vec2(uAspect, 1.0);
    p *= (1.0 + k * dot(p, p)) / uNorm;
    return p / vec2(uAspect, 1.0) + 0.5;
  }
  float hash(float n) { return fract(sin(n * 91.345) * 47453.5453); }

  float arc(vec2 p, vec2 c, float r, float w, float a0, float a1) {
    vec2 d = p - c;
    float band = 1.0 - smoothstep(0.0, w, abs(length(d) - r)), a = atan(d.y, d.x), mid = 0.5 * (a0 + a1), h = 0.5 * (a1 - a0);
    return band * (1.0 - smoothstep(h * 0.4, h, abs(a - mid)));
  }

  // Una grieta: radios quebrados y dos anillos; cada esquirla desvía la imagen a su manera.
  vec3 crack(vec2 p, vec4 k) {
    if (k.z <= 0.0) return vec3(0.0);
    vec2 d = p - k.xy; float r = length(d), reach = 0.3 * k.z;
    if (r > reach) return vec3(0.0);
    float wob = (texture2D(uNoise, d * 1.7 + k.w).r - 0.5) * 0.9, a = (atan(d.y, d.x) / 6.28318 + 0.5) * 11.0 + wob + k.w * 7.0;
    float id = mod(floor(a), 11.0), f = fract(a), span = 0.35 + 0.65 * hash(id + k.w * 31.0);
    float edge = min(f, 1.0 - f) * r * 0.57, line = smoothstep(0.0016, 0.0002, edge) * smoothstep(reach * span, reach * span * 0.5, r);
    float ringAt = 0.05 + 0.025 * hash(id + 5.0), ring = smoothstep(0.0016, 0.0002, abs(r - ringAt)) * step(0.35, hash(id + 9.0));
    float ring2 = smoothstep(0.0014, 0.0002, abs(r - ringAt * 2.4)) * step(0.62, hash(id + 19.0));
    vec2 bend = (vec2(hash(id + 2.0), hash(id + 3.0)) - 0.5) * 0.022 * smoothstep(reach, 0.0, r);
    return vec3(bend, line + (ring + ring2) * 0.8 + smoothstep(0.012, 0.0, r) * 0.7);
  }

  void main() {
    vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
    float r2 = dot(p, p), rim = smoothstep(0.2, 0.95, r2 / (0.25 + uAspect * uAspect * 0.12)) * uGlass;

    // Vaho y gotas: humedad que se junta en la orilla del cristal.
    vec4 mist = texture2D(uNoise, p * 0.9 + vec2(0.0, uTime * 0.0012));
    float wet = rim * uCold;
    vec2 cell = p * 34.0; vec2 ci = floor(cell); vec2 seed = vec2(hash(ci.x + ci.y * 57.0), hash(ci.x * 3.1 + ci.y * 17.0));
    vec2 q = fract(cell) - 0.25 - seed * 0.5; float size = 0.05 + 0.17 * seed.x * seed.y;
    float drop = smoothstep(size, size * 0.6, length(q)) * step(0.45, seed.y) * smoothstep(0.25, 0.8, wet);
    vec2 offset = q * drop * -0.06 + (texture2D(uNormals, p * 1.4).xy - 0.5) * 0.004 * wet;

    vec3 broken = vec3(0.0);
    for (int i = 0; i < ${MAX_CRACKS}; i++) broken += crack(p, uCracks[i]);
    offset += broken.xy;

    vec2 uv = vUv + offset / vec2(uAspect, 1.0);
    float spread = 0.018 * r2;
    vec3 color = vec3(texture2D(tWorld, warp(uv, uCurvature - spread)).r, texture2D(tWorld, warp(uv, uCurvature)).g, texture2D(tWorld, warp(uv, uCurvature + spread)).b);

    vec3 cool = uSky * (0.03 + 0.12 * uGlass);
    color = mix(color, color * vec3(0.8, 0.93, 1.0) + cool * 0.35, rim * 0.6);
    color = mix(color, color * 0.75 + cool * 0.5 + vec3(0.012, 0.007, 0.003) * uWarm, wet * smoothstep(0.35, 0.75, mist.r) * 0.55);
    color += (cool + vec3(0.1, 0.055, 0.02) * uWarm) * drop * smoothstep(-0.5, 1.0, dot(normalize(q + 1e-4), vec2(-0.5, 0.8))) * 0.9;

    // Reflejos largos de las lámparas sobre la esfera, finísimos.
    float glint = arc(p, vec2(0.35, -0.55), 1.22, 0.006, 1.95, 2.75) * 0.5 + arc(p, vec2(0.30, -0.50), 1.12, 0.02, 2.05, 2.55) * 0.12
                + arc(p, vec2(-0.35, -0.55), 1.22, 0.005, 0.45, 1.05) * 0.34 + arc(p, vec2(0.0, -0.9), 1.33, 0.012, 1.25, 1.9) * 0.1;
    color += (uSky * 0.35 + vec3(1.0, 0.6, 0.3) * uWarm * 0.16) * glint * (0.85 + 0.15 * sin(uTime * 0.6)) * uGlass;
    // El canto se refleja un instante en el cristal.
    color += uSongTint * uSong * rim * 0.05 + uSongTint * uSong * glint * 0.4 * uGlass;
    color += (uSky * 0.5 + 0.12) * broken.z * 0.75;

    gl_FragColor = vec4(color, 1.0);
  }
`;

export class DomeGlass {
  private target: THREE.WebGLRenderTarget;
  private scene = new THREE.Scene();
  private camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private material: THREE.ShaderMaterial;
  private aspect = 1;
  private norm = 1;
  private cracks = Array.from({ length: MAX_CRACKS }, () => new THREE.Vector4(0, 0, 0, 0));

  constructor(private worldCamera: THREE.PerspectiveCamera, private baseFov: number, samples: number) {
    this.target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples });
    const { noise, normals } = noiseTextures();
    this.material = new THREE.ShaderMaterial({
      vertexShader: vertex, fragmentShader: fragment, depthTest: false, depthWrite: false,
      uniforms: {
        tWorld: { value: this.target.texture }, uNoise: { value: noise }, uNormals: { value: normals },
        uAspect: { value: 1 }, uCurvature: { value: DOME_CURVATURE }, uNorm: { value: 1 }, uTime: { value: 0 },
        uGlass: { value: 0 }, uCold: { value: 0 }, uWarm: { value: 0 }, uSky: { value: mood.sky },
        uSongTint: { value: new THREE.Color(1, 1, 1) }, uSong: { value: 0 }, uCracks: { value: this.cracks },
      },
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material);
    quad.frustumCulled = false;
    this.scene.add(quad);
  }

  /** Tamaño en píxeles de dibujo; ajusta el FOV del mundo para que el centro no cambie de escala. */
  resize(width: number, height: number, aspect: number): void {
    this.target.setSize(width, height);
    this.aspect = aspect;
    // Esquina más lejana = r² máximo; normalizar ahí mantiene el borde dentro del render.
    this.norm = 1 + DOME_CURVATURE * ((aspect / 2) ** 2 + 0.25);
    this.material.uniforms.uAspect.value = aspect;
    this.material.uniforms.uNorm.value = this.norm;
    const halfTan = Math.tan(THREE.MathUtils.degToRad(this.baseFov / 2)) * this.norm;
    this.worldCamera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(halfTan));
    this.worldCamera.aspect = aspect;
    this.worldCamera.updateProjectionMatrix();
  }

  /** NDC de pantalla → NDC del mundo renderizado (para raycast de criaturas). */
  worldNdc(ndc: THREE.Vector2): THREE.Vector2 {
    const px = ndc.x * 0.5 * this.aspect, py = ndc.y * 0.5;
    const s = (1 + DOME_CURVATURE * (px * px + py * py)) / this.norm;
    return ndc.set(ndc.x * s, ndc.y * s);
  }

  /** NDC del mundo → NDC de pantalla (inversa por aproximación). */
  screenNdc(world: THREE.Vector2): THREE.Vector2 {
    const goal = world.clone(), at = new THREE.Vector2();
    world.multiplyScalar(this.norm);
    for (let i = 0; i < 6; i++) {
      const k = (1 + DOME_CURVATURE * ((world.x * 0.5 * this.aspect) ** 2 + (world.y * 0.5) ** 2)) / this.norm;
      at.set(goal.x / k, goal.y / k);
      world.lerp(at, 0.7);
    }
    return world;
  }

  crack(): void {
    const free = this.cracks.findIndex((c) => c.z <= 0), i = free < 0 ? 0 : free;
    const spots = [[0.32, 0.12], [-0.3, 0.02], [0.08, 0.2]];
    this.cracks[i].set(spots[i][0] * (this.aspect / 1.78) + (Math.random() - 0.5) * 0.1, spots[i][1] + (Math.random() - 0.5) * 0.08, 0.01, Math.random());
  }
  heal(): void { for (const c of this.cracks) c.set(0, 0, 0, 0); }

  render(renderer: THREE.WebGLRenderer, world: THREE.Scene, out: THREE.WebGLRenderTarget, state: { dt: number; time: number; presence: number; song: number; tint: THREE.Color; band: [number, number] }): void {
    // Solo se dibuja la franja de mar que las ventanas dejan ver.
    const { width, height } = this.target, row = (v: number, out: number) => {
      const at = [0, 1].map((x) => this.worldNdc(new THREE.Vector2(x, v)).y), y = out < 0 ? Math.min(...at) : Math.max(...at);
      return THREE.MathUtils.clamp(Math.round((y * 0.5 + 0.5 + out * 0.012) * height), 0, height);
    };
    const y0 = row(state.band[0], -1), y1 = row(state.band[1], 1);
    this.target.scissor.set(0, y0, width, Math.max(1, y1 - y0));
    this.target.scissorTest = true;
    renderer.setRenderTarget(this.target);
    renderer.clear();
    renderer.render(world, this.worldCamera);
    // Cada grieta se abre de golpe en un cuarto de segundo.
    for (const c of this.cracks) if (c.z > 0) c.z = Math.min(1, c.z + state.dt * 4);
    const u = this.material.uniforms;
    u.uTime.value = state.time;
    u.uGlass.value = state.presence;
    u.uCold.value = state.presence * (0.35 + 0.65 * (1 - mood.daylight));
    u.uWarm.value = state.presence * (1 - mood.daylight);
    u.uSong.value = state.song;
    u.uSongTint.value.copy(state.tint);
    renderer.setRenderTarget(out);
    renderer.clear();
    renderer.render(this.scene, this.camera);
  }
}
