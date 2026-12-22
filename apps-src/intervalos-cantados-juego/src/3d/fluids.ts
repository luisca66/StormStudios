// fluids.ts — Agua con oleaje real y mares de nubes.
import * as THREE from "three";
import { FOG_GLSL, shared } from "./kit";

export interface WaterSpec {
  size?: number; seg?: number;
  amp: number; length: number; speed: number;
  deep: string; shallow: string; foam?: number;
  /** Corriente: el agua corre hacia el jugador. */
  flow?: number;
  reflect?: number;
  ripple?: number;
}

const WAVES: [number, number, number, number][] = [
  // dirX, dirZ, largo relativo, alto relativo
  [0.35, 1, 1, 0.5], [-0.75, 0.6, 0.57, 0.28], [0.9, -0.25, 0.33, 0.15], [-0.2, -1, 0.21, 0.08],
];

export class Water {
  readonly mesh: THREE.Mesh;
  constructor(s: WaterSpec) {
    const size = s.size ?? 420, seg = s.seg ?? 130;
    const g = new THREE.PlaneGeometry(2, 2, seg, seg).rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i), v = p.getZ(i);
      p.setXYZ(i, Math.sign(u) * Math.abs(u) ** 1.9 * size * 0.8, 0, (v < 0 ? -(Math.abs(v) ** 1.7) * size : v ** 1.7 * size * 0.13));
    }
    const waves = WAVES.map(([x, z, l, a]) => {
      const n = Math.hypot(x, z), k = (Math.PI * 2) / (s.length * l);
      return { x: x / n, z: z / n, k, a: s.amp * a, w: Math.sqrt(9.8 * k) * s.speed };
    });
    const sum = waves.map((w) => `{ float f = ${(w.x * w.k).toFixed(5)} * p.x + ${(w.z * w.k).toFixed(5)} * p.z - uTime * ${w.w.toFixed(5)};
      o.y += ${w.a.toFixed(5)} * sin(f); float c = ${w.a.toFixed(5)} * cos(f); o.x += ${w.x.toFixed(4)} * c * 0.8; o.z += ${w.z.toFixed(4)} * c * 0.8;
      n.x -= ${(w.x * w.k).toFixed(5)} * c; n.z -= ${(w.z * w.k).toFixed(5)} * c; }`).join("\n");
    this.waves = waves;
    const m = new THREE.ShaderMaterial({
      toneMapped: false,
      uniforms: {
        uTime: shared.uTime, tNoise: shared.tNoise, tSky: shared.tSky, uSunDir: shared.uSunDir, uFogSun: shared.uFogSun,
        uFogColor: shared.uFogColor, uFogDensity: shared.uFogDensity,
        uDeep: { value: new THREE.Color(s.deep) }, uShallow: { value: new THREE.Color(s.shallow) },
        uK: { value: new THREE.Vector4(s.foam ?? 0.4, s.flow ?? 0, s.reflect ?? 1, s.ripple ?? 1) }, uAmp: { value: s.amp },
      },
      vertexShader: `uniform float uTime; uniform vec4 uK; varying vec3 vWp; varying vec3 vN; varying float vH;
        void main() { vec3 p = (modelMatrix * vec4(position, 1.0)).xyz; vec3 o = vec3(0.0), n = vec3(0.0, 1.0, 0.0);
        ${sum}
        float fade = exp(-length(p.xz) * 0.006); o *= fade; n.xz *= fade; vH = o.y; vN = n; p += o; vWp = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
      fragmentShader: `${FOG_GLSL}
        uniform sampler2D tNoise; uniform samplerCube tSky; uniform float uTime, uAmp; uniform vec3 uDeep, uShallow; uniform vec4 uK;
        varying vec3 vWp; varying vec3 vN; varying float vH;
        void main() {
          vec3 v = cameraPosition - vWp; float dist = length(v); v /= dist;
          vec2 p = vWp.xz - vec2(0.0, uTime * uK.y);
          vec4 a = texture2D(tNoise, p * 0.061 + uTime * vec2(0.011, 0.017));
          vec4 b = texture2D(tNoise, p.yx * 0.143 - uTime * vec2(0.019, 0.012));
          vec4 c = texture2D(tNoise, p * 0.019 + uTime * vec2(-0.004, 0.006));
          vec2 r = (vec2(a.r, b.r) + vec2(b.b, a.b) * 0.5 + vec2(c.r, c.a) * 0.7 - 1.1) * 0.55 * uK.w * exp(-dist * 0.012);
          vec3 n = normalize(vN + vec3(r.x, 0.0, r.y));
          float fr = 0.025 + 0.975 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
          vec3 R = reflect(-v, n); R.y = abs(R.y) + 0.02;
          vec3 sky = min(textureLod(tSky, R, 1.5 + min(dist * 0.02, 2.5)).rgb, vec3(3.0));
          float crest = smoothstep(-uAmp * 0.4, uAmp * 0.95, vH);
          vec3 body = mix(uDeep, uShallow, crest * 0.65 + 0.35 * max(dot(n, uSunDir), 0.0) * a.r);
          vec3 col = mix(body, sky * uK.z, clamp(fr, 0.0, 0.85));
          float glint = pow(max(dot(R, uSunDir), 0.0), 380.0);
          col += uFogSun * glint * 9.0;
          float foam = smoothstep(0.62, 0.95, crest * 0.55 + a.g * 0.12 + b.r * 0.5) * uK.x;
          col = mix(col, vec3(0.75, 0.82, 0.85) * (0.35 + uFogColor), foam);
          gl_FragColor = vec4(airFog(col, vWp), 1.0);
        }`,
    });
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.frustumCulled = false;
  }
  private readonly waves: { x: number; z: number; k: number; a: number; w: number }[];

  /** Altura e inclinación del agua, para que los cascos floten de verdad. */
  float(o: THREE.Object3D, x: number, z: number, t: number, base = 0, tilt = 1): void {
    let y = 0, sx = 0, sz = 0;
    for (const w of this.waves) {
      const f = w.x * w.k * x + w.z * w.k * z - t * w.w;
      y += w.a * Math.sin(f); sx += w.x * w.k * w.a * Math.cos(f); sz += w.z * w.k * w.a * Math.cos(f);
    }
    o.position.y = base + y;
    o.rotation.x = -sz * tilt * 0.8; o.rotation.z = sx * tilt * 0.8;
  }
}

export interface CloudSeaSpec { y: number; amp: number; scale: number; lit: string; shade: string; glow: string; drift: [number, number]; size?: number }

/** Mar de nubes visto desde arriba: volumen en la malla, detalle y luz en el shader. */
export function cloudSea(s: CloudSeaSpec): THREE.Mesh {
  const size = s.size ?? 460;
  const g = new THREE.PlaneGeometry(2, 2, 120, 120).rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i), v = p.getZ(i);
    p.setXYZ(i, Math.sign(u) * Math.abs(u) ** 1.6 * size * 0.8, 0, v < 0 ? -(Math.abs(v) ** 1.5) * size : v ** 1.5 * size * 0.16);
  }
  const common = `uniform float uTime; uniform sampler2D tNoise; uniform vec4 uS; uniform vec2 uDrift;
    float hgt(vec2 p) { vec2 q = p * uS.y + uTime * uDrift * uS.y;
      float a = texture2D(tNoise, q).r, b = texture2D(tNoise, q * 2.7 + 0.31 - uTime * 0.0012).r, c = texture2D(tNoise, q * 0.31).a;
      return (c * 0.55 + (1.0 - abs(a * 2.0 - 1.0)) * 0.3 + (1.0 - abs(b * 2.0 - 1.0)) * 0.15) * uS.x; }`;
  const m = new THREE.ShaderMaterial({
    toneMapped: false,
    uniforms: {
      uTime: shared.uTime, tNoise: shared.tNoise, uSunDir: shared.uSunDir, uFogSun: shared.uFogSun, uFogColor: shared.uFogColor, uFogDensity: shared.uFogDensity,
      uS: { value: new THREE.Vector4(s.amp, s.scale, 0, 0) }, uDrift: { value: new THREE.Vector2(...s.drift) },
      uLit: { value: new THREE.Color(s.lit) }, uShade: { value: new THREE.Color(s.shade) }, uGlow: { value: new THREE.Color(s.glow) },
    },
    vertexShader: `${common} varying vec3 vWp;
      void main() { vec3 p = (modelMatrix * vec4(position, 1.0)).xyz; p.y += hgt(p.xz); vWp = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `${common} ${FOG_GLSL} uniform vec3 uLit, uShade, uGlow; varying vec3 vWp;
      void main() {
        float d = length(cameraPosition - vWp); float e = 0.6 + d * 0.012;
        float h = hgt(vWp.xz), hx = hgt(vWp.xz + vec2(e, 0.0)), hz = hgt(vWp.xz + vec2(0.0, e));
        vec3 n = normalize(vec3(h - hx, e * 1.1, h - hz));
        float fine = texture2D(tNoise, vWp.xz * 0.05 + uTime * 0.004).r;
        float l = clamp(dot(n, uSunDir) * 0.6 + 0.4 + (fine - 0.5) * 0.25, 0.0, 1.0);
        float deep = smoothstep(uS.x * 0.25, uS.x * 0.75, h);
        vec3 c = mix(uShade, uLit, l * (0.35 + 0.65 * deep));
        vec3 v = normalize(vWp - cameraPosition);
        c += uGlow * pow(max(dot(v, uSunDir), 0.0), 5.0) * deep * 0.6;
        gl_FragColor = vec4(airFog(c, vWp), 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(g, m);
  mesh.position.y = s.y; mesh.frustumCulled = false;
  return mesh;
}
