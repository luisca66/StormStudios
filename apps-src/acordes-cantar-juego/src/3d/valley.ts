// valley.ts — Capa 1: un lago alpino al amanecer. Montañas con sombra horneada, bosque
// instanciado, aldea con ventanas encendidas, faro y agua con reflejo real.
// La ruta de vuelo (radio 90) queda siempre sobre el agua: se puede bajar a ras sin chocar.

import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { AIR, AIR_GLSL, NEAR_LAYER, mood } from "./art/air";
import { makeRng, noiseTextures } from "./art/noise";
import { SKY_GLSL } from "./art/sky";
import { CLOUD_SHAPE_GLSL } from "./art/volume";
import type { Quality } from "./art/quality";

const WATER_Y = -1;
const HIDE_ABOVE = 520;
/** Rumbo del faro desde el centro del lago. */
const LIGHTHOUSE = -0.62;
const VILLAGE = new THREE.Vector2(128, -128);

const smooth = THREE.MathUtils.smoothstep;

function heightField(): (x: number, z: number) => number {
  const rng = makeRng(4021), P = new Uint8Array(512), G = Float32Array.from({ length: 256 }, () => rng());
  for (let i = 0; i < 256; i++) P[i] = P[i + 256] = Math.floor(rng() * 256);
  const value = (x: number, y: number) => {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const sx = fx * fx * fx * (fx * (fx * 6 - 15) + 10), sy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
    const g = (i: number, j: number) => G[P[(P[i & 255] + j) & 511 & 255]];
    const a = g(ix, iy) + (g(ix + 1, iy) - g(ix, iy)) * sx, b = g(ix, iy + 1) + (g(ix + 1, iy + 1) - g(ix, iy + 1)) * sx;
    return a + (b - a) * sy;
  };
  const fbm = (x: number, y: number, n: number) => {
    let s = 0, a = 0.5, t = 0;
    for (let i = 0; i < n; i++) { s += value(x, y) * a; t += a; a *= 0.5; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; }
    return s / t;
  };
  const ridged = (x: number, y: number) => {
    let s = 0, a = 0.5, w = 1, t = 0;
    for (let i = 0; i < 6; i++) {
      const v = (1 - Math.abs(value(x, y) * 2 - 1)) ** 2 * w;
      s += v * a; t += a; w = Math.min(1, v * 1.7); a *= 0.52; x = x * 2.07 + 5.3; y = y * 2.07 + 11.9;
    }
    return s / t;
  };
  return (x, z) => {
    const a = Math.atan2(x, -z);
    // Orilla irregular; el lago se abre en brazo hacia el sol (al frente y a la derecha).
    const arm = Math.exp(-(((a - 0.5) / 0.32) ** 2)) * 210;
    const shore = 118 + arm + (fbm(x * 0.011 + 40, z * 0.011, 4) - 0.5) * 62;
    const out = Math.hypot(x, z) - shore;
    let h = out < 0 ? Math.max(-7, out * 0.12) : out * 0.045 + (fbm(x * 0.016, z * 0.016 + 7, 5) - 0.42) * 13 * smooth(out, 4, 60);
    const m = smooth(out, 50, 520), sunSide = Math.exp(-(((a - 0.5) / 0.5) ** 2));
    const peaks = ridged(x * 0.0031 + 3.7, z * 0.0031 + 1.9);
    h += m * (28 + peaks * 330) * (1 - sunSide * 0.62) + m * fbm(x * 0.03, z * 0.03, 4) * 16;
    h -= smooth(out, 760, 1100) * 120;
    return h;
  };
}

export class Valley {
  readonly group = new THREE.Group();
  readonly height = heightField();
  private readonly water: THREE.ShaderMaterial;
  private readonly waterMesh: THREE.Mesh;
  private readonly mirrorTarget: THREE.WebGLRenderTarget | null;
  private readonly mirrorCamera = new THREE.PerspectiveCamera();
  private readonly lamps: THREE.MeshStandardMaterial[] = [];
  private mirrorTick = 0;

  constructor(private readonly quality: Quality, cover: { value: THREE.Vector3 }) {
    const shared = { ...AIR, uNoise: { value: noiseTextures().noise }, uNormals: { value: noiseTextures().normals }, uCover: cover };
    const { mesh, shadeAt } = this.buildLand(shared);
    this.group.add(mesh);
    this.buildForest(shared, shadeAt);
    this.buildVillage();
    this.loadLighthouse();

    this.mirrorTarget = quality.mirror
      ? new THREE.WebGLRenderTarget(quality.mirror, Math.round(quality.mirror * 0.56), { type: THREE.HalfFloatType })
      : null;
    this.water = new THREE.ShaderMaterial({
      uniforms: { ...shared, tMirror: { value: this.mirrorTarget?.texture ?? null }, uMirror: { value: new THREE.Matrix4() }, uHasMirror: { value: 0 } },
      vertexShader: "varying vec3 vW; varying vec4 vM; uniform mat4 uMirror; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vM = uMirror * w; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: /* glsl */`
        varying vec3 vW; varying vec4 vM; uniform sampler2D tMirror; uniform sampler2D uNoise; uniform sampler2D uNormals; uniform float uHasMirror;
        ${AIR_GLSL}
        ${SKY_GLSL}
        ${CLOUD_SHAPE_GLSL}
        void main() {
          vec3 rel = vW - cameraPosition; float dist = length(rel); vec3 d = rel / dist; float t = uAirMisc.x;
          vec2 a = texture2D(uNormals, vW.xz * 0.021 + t * vec2(0.006, 0.004)).xy - 0.5, b = texture2D(uNormals, vW.zx * 0.053 - t * vec2(0.009, 0.005)).xy - 0.5;
          vec2 c = texture2D(uNormals, vW.xz * 0.007 + t * 0.0016).xy - 0.5;
          // Zonas de calma y zonas rizadas: el espejo se rompe a manchas.
          float calm = smoothstep(0.38, 0.66, texture2D(uNoise, vW.xz * 0.0045 + t * 0.0006).r);
          float amp = mix(0.035, 0.16, calm);
          vec2 slope = (a + b * 0.7 + c * 0.6) * amp;
          vec3 n = normalize(vec3(slope.x, 1.0, slope.y));
          float fres = 0.02 + 0.98 * pow(1.0 - max(dot(-d, n), 0.0), 5.0);
          fres = mix(fres, 0.5, smoothstep(300.0, 900.0, dist) * 0.3);
          vec3 r = reflect(d, n); r.y = abs(r.y);
          vec3 refl = skyBase(r);
          if (uHasMirror > 0.5) {
            vec2 uv = vM.xy / vM.w; uv += slope * vec2(0.5, 1.3) * min(1.0, 26.0 / dist + 0.22);
            refl = texture2D(tMirror, clamp(uv, 0.002, 0.998)).rgb;
          }
          vec3 deep = vec3(0.012, 0.05, 0.062) + uAmbSky * vec3(0.05, 0.13, 0.13);
          vec3 col = mix(deep, refl * 0.93, clamp(fres * 1.25 + 0.05, 0.0, 1.0));
          vec3 h = normalize(uAirSun - d); vec2 gl = (a * 1.2 + b * 1.6) * (0.35 + calm);
          float glint = pow(max(dot(normalize(vec3(gl.x, 1.0, gl.y)), h), 0.0), 420.0);
          col += uAirKeyColor * glint * 3.2 * smoothstep(-0.02, 0.06, uAirSun.y);
          vec3 fr = uAirFire.xyz - vW; col += vec3(1.0, 0.45, 0.14) * uAirFire.w * 1.4 / (1.0 + dot(fr, fr) * 0.05) * (0.3 + abs(slope.x) * 9.0);
          gl_FragColor = vec4(airApply(col, rel), 1.0);
        }`,
    });
    this.waterMesh = new THREE.Mesh(new THREE.CircleGeometry(620, 72).rotateX(-Math.PI / 2), this.water);
    this.waterMesh.position.y = WATER_Y;
    this.group.add(this.waterMesh);
  }

  // ── Terreno ───────────────────────────────────────────────────────────────────────
  private buildLand(shared: Record<string, THREE.IUniform>): { mesh: THREE.Mesh; shadeAt: (x: number, z: number) => number } {
    const N = 300, HALF = 1180, at = (i: number) => { const u = (i / (N - 1)) * 2 - 1; return Math.sign(u) * Math.abs(u) ** 1.55 * HALF; };
    const H = new Float32Array(N * N), pos = new Float32Array(N * N * 3), shade = new Float32Array(N * N);
    for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k++) {
      H[k] = this.height(at(i), at(j));
      pos.set([at(i), H[k], at(j)], k * 3);
    }
    // Sombra del sol de amanecer: se marcha una sola vez, al cargar.
    const sun = new THREE.Vector3(Math.sin(2.62) * Math.cos(0.2), Math.sin(0.2), Math.cos(2.62) * Math.cos(0.2));
    const inverse = (x: number) => ((Math.sign(x) * (Math.abs(x) / HALF) ** (1 / 1.55) + 1) / 2) * (N - 1);
    const sample = (f: Float32Array, x: number, z: number) => {
      const fx = THREE.MathUtils.clamp(inverse(x), 0, N - 1.001), fz = THREE.MathUtils.clamp(inverse(z), 0, N - 1.001);
      const ix = Math.floor(fx), iz = Math.floor(fz), tx = fx - ix, tz = fz - iz, k = iz * N + ix;
      return (f[k] * (1 - tx) + f[k + 1] * tx) * (1 - tz) + (f[k + N] * (1 - tx) + f[k + N + 1] * tx) * tz;
    };
    for (let k = 0; k < N * N; k++) {
      const x = pos[k * 3], y = H[k], z = pos[k * 3 + 2];
      let lit = 1;
      for (let s = 1; s <= 34 && lit > 0; s++) {
        const t = 5 * s + s * s * 0.62, px = x + sun.x * t, pz = z + sun.z * t;
        if (Math.abs(px) > HALF || Math.abs(pz) > HALF) break;
        lit = Math.min(lit, 1 - THREE.MathUtils.clamp((sample(H, px, pz) - (y + sun.y * t)) / (2 + t * 0.06), 0, 1));
      }
      shade[k] = lit;
    }
    const index: number[] = [];
    for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) {
      const a = j * N + i;
      if (Math.max(H[a], H[a + 1], H[a + N], H[a + N + 1]) < WATER_Y - 3) continue; // bajo el agua no se ve
      index.push(a, a + N, a + 1, a + 1, a + N, a + N + 1);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geometry.setAttribute("aShade", new THREE.BufferAttribute(shade, 1));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    const material = new THREE.ShaderMaterial({
      uniforms: shared,
      vertexShader: "attribute float aShade; varying vec3 vW; varying vec3 vN; varying float vS; void main() { vW = (modelMatrix * vec4(position, 1.0)).xyz; vN = normal; vS = aShade; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }",
      fragmentShader: /* glsl */`
        varying vec3 vW; varying vec3 vN; varying float vS; uniform sampler2D uNoise; uniform sampler2D uNormals;
        ${AIR_GLSL}
        ${CLOUD_SHAPE_GLSL}
        void main() {
          vec3 rel = vW - cameraPosition, n = normalize(vN); float dist = length(rel);
          vec4 big = texture2D(uNoise, vW.xz * 0.004), mid = texture2D(uNoise, vW.xz * 0.027), fine = texture2D(uNoise, vW.xz * 0.16);
          float steep = 1.0 - n.y, near = 1.0 - smoothstep(120.0, 420.0, dist);
          // Relieve: triplanar solo donde hay roca.
          vec2 flatN = texture2D(uNormals, vW.xz * 0.05).xy - 0.5;
          vec2 cliff = abs(n.x) > abs(n.z) ? vW.zy : vW.xy;
          vec4 cn = texture2D(uNormals, cliff * 0.021), cn2 = texture2D(uNormals, cliff * 0.083);
          float rock = smoothstep(0.2, 0.4, steep + (mid.r - 0.5) * 0.22);
          vec3 bump = mix(vec3(flatN.x, 0.0, flatN.y) * 0.28, vec3(cn.x + cn2.x * 0.7 - 0.85, cn.y - 0.5, cn.w + cn2.y * 0.7 - 0.85) * 0.95, rock);
          n = normalize(n + bump);
          vec3 grass = mix(vec3(0.045, 0.09, 0.026), vec3(0.16, 0.17, 0.045), smoothstep(0.35, 0.7, big.r * 0.6 + mid.r * 0.4));
          grass = mix(grass, vec3(0.3, 0.2, 0.06), smoothstep(0.52, 0.72, big.g * 0.4 + mid.r * 0.6) * 0.55);
          grass *= 0.72 + 0.56 * fine.g;
          vec3 stone = mix(vec3(0.13, 0.115, 0.115), vec3(0.3, 0.255, 0.225), texture2D(uNoise, vec2(0.3, vW.y * 0.013 + mid.r * 0.16)).r);
          stone *= 0.6 + 0.8 * texture2D(uNoise, cliff * 0.05).a;
          vec3 c = mix(grass, stone, rock);
          // Arriba el bosque se aclara en pradera alpina y luego nieve en lo que no es pared.
          c = mix(c, mix(vec3(0.2, 0.17, 0.1), stone, 0.5), smoothstep(70.0, 125.0, vW.y + (mid.r - 0.5) * 40.0) * (1.0 - rock) * 0.8);
          float snow = smoothstep(118.0, 172.0, vW.y + (big.r - 0.5) * 90.0 + (mid.r - 0.5) * 50.0) * smoothstep(0.62, 0.34, steep + (fine.g - 0.5) * 0.16);
          c = mix(c, vec3(0.8, 0.85, 0.93), snow);
          float beach = smoothstep(1.6, -0.4, vW.y); c = mix(c, vec3(0.2, 0.16, 0.115) * (0.6 + 0.7 * fine.b), beach);
          float cloud = 1.0 - 0.6 * smoothstep(0.42, 0.62, cloudWeather(vW.xz + uAirKey.xz * 160.0, uNoise)) * clamp(uCover.x * 1.6, 0.0, 1.0);
          float sun = max(dot(n, uAirKey), 0.0) * vS * cloud;
          vec3 amb = mix(uAmbGround, uAmbSky, n.y * 0.5 + 0.5);
          vec3 col = c * (uAirKeyColor * sun * 0.95 + amb * (0.85 + 0.25 * vS));
          col += snow * uAirKeyColor * pow(max(dot(reflect(rel / dist, n), uAirKey), 0.0), 18.0) * 0.12 * vS;
          vec3 fr = uAirFire.xyz - vW; col += c * vec3(1.0, 0.45, 0.14) * uAirFire.w * 9.0 / (1.0 + dot(fr, fr) * 0.02);
          gl_FragColor = vec4(airApply(col, rel), 1.0);
        }`,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    return { mesh, shadeAt: (x, z) => sample(shade, x, z) };
  }

  private slope(x: number, z: number): number {
    return Math.hypot(this.height(x + 2, z) - this.height(x - 2, z), this.height(x, z + 2) - this.height(x, z - 2)) / 4;
  }

  // ── Bosque ────────────────────────────────────────────────────────────────────────
  private buildForest(shared: Record<string, THREE.IUniform>, shadeAt: (x: number, z: number) => number): THREE.ShaderMaterial {
    const rng = makeRng(911), tiers: THREE.BufferGeometry[] = [];
    // Abeto: cuatro faldas de ramas con borde irregular.
    for (let i = 0; i < 4; i++) {
      const r = 0.27 - i * 0.055, cone = new THREE.ConeGeometry(r, 0.42 - i * 0.03, 8, 1, true), p = cone.attributes.position;
      for (let k = 0; k < p.count; k++) if (p.getY(k) < 0) {
        const f = 0.8 + 0.42 * ((k * 7 + i * 3) % 5) / 4;
        p.setX(k, p.getX(k) * f); p.setZ(k, p.getZ(k) * f); p.setY(k, p.getY(k) - 0.05 * f);
      }
      cone.rotateY(i * 0.7); cone.translate(0, 0.3 + i * 0.2, 0); cone.computeVertexNormals(); cone.deleteAttribute("uv");
      tiers.push(cone.toNonIndexed());
    }
    const trunk = new THREE.CylinderGeometry(0.02, 0.035, 0.2, 5, 1, true); trunk.translate(0, 0.08, 0); trunk.deleteAttribute("uv");
    tiers.push(trunk.toNonIndexed());
    const geometry = mergeGeometries(tiers)!;

    const spots: { x: number; y: number; z: number; s: number; shade: number; hue: number }[] = [];
    const want = Math.round(6200 * this.quality.density), mask = makeRng(5);
    const fx = mask() * 9, fz = mask() * 9;
    for (let tries = 0; tries < want * 9 && spots.length < want; tries++) {
      const a = rng() * Math.PI * 2, r = 122 + rng() ** 1.7 * 520, x = Math.cos(a) * r, z = Math.sin(a) * r, y = this.height(x, z);
      if (y < 0.7 || y > 92 + rng() * 34) continue;
      const clump = Math.sin(x * 0.021 + fx) * Math.cos(z * 0.024 + fz) + Math.sin(x * 0.053 + z * 0.041) * 0.5;
      if (clump < -0.1 + rng() * 0.5 - (y > 20 ? 0.45 : 0) || this.slope(x, z) > 1.05) continue;
      if (Math.hypot(x - VILLAGE.x, z - VILLAGE.y) < 46) continue;
      spots.push({ x, y, z, s: (5.2 + rng() * 5.5) * (y > 70 ? 0.7 : 1), shade: shadeAt(x, z), hue: rng() });
    }
    const material = new THREE.ShaderMaterial({
      uniforms: shared, side: THREE.DoubleSide,
      vertexShader: /* glsl */`
        attribute vec2 aTree; varying vec3 vW; varying vec3 vN; varying vec3 vC; varying float vS; uniform vec4 uAirMisc;
        void main() {
          vec4 w = instanceMatrix * vec4(position, 1.0);
          w.xz += vec2(0.09, 0.06) * position.y * position.y * sin(uAirMisc.x * 1.1 + w.x * 0.09 + w.z * 0.07) * 2.0;
          w = modelMatrix * w; vW = w.xyz; vN = normalize(mat3(instanceMatrix) * normal);
          // Alerces dorados entre abetos azulados.
          vec3 fir = mix(vec3(0.018, 0.045, 0.032), vec3(0.04, 0.075, 0.03), fract(aTree.y * 7.0));
          vec3 larch = mix(vec3(0.115, 0.068, 0.014), vec3(0.15, 0.1, 0.02), fract(aTree.y * 13.0));
          vC = mix(fir, larch, step(0.88, aTree.y)) * (0.3 + 0.75 * position.y); vS = aTree.x;
          gl_Position = projectionMatrix * viewMatrix * w;
        }`,
      fragmentShader: /* glsl */`
        varying vec3 vW; varying vec3 vN; varying vec3 vC; varying float vS;
        ${AIR_GLSL}
        void main() {
          vec3 rel = vW - cameraPosition, d = normalize(rel), n = normalize(vN);
          float back = pow(max(dot(d, uAirKey), 0.0), 3.0);
          float sun = (0.35 + 0.65 * max(dot(n, uAirKey), 0.0)) + back * 1.1;
          vec3 col = vC * (uAirKeyColor * sun * vS + mix(uAmbGround, uAmbSky, n.y * 0.5 + 0.5) * 1.1);
          gl_FragColor = vec4(airApply(col, rel), 1.0);
        }`,
    });
    const mesh = new THREE.InstancedMesh(geometry, material, spots.length), o = new THREE.Object3D(), info = new Float32Array(spots.length * 2);
    spots.forEach((s, i) => {
      o.position.set(s.x, s.y - 0.3, s.z); o.rotation.set((rng() - 0.5) * 0.06, rng() * 6.28, (rng() - 0.5) * 0.06);
      o.scale.set(s.s * (0.9 + rng() * 0.3), s.s, s.s * (0.9 + rng() * 0.3)); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
      info.set([s.shade, s.hue], i * 2);
    });
    geometry.setAttribute("aTree", new THREE.InstancedBufferAttribute(info, 2));
    mesh.frustumCulled = false;
    this.group.add(mesh);
    return material;
  }

  // ── Aldea ─────────────────────────────────────────────────────────────────────────
  private buildVillage(): void {
    const rng = makeRng(33), walls: THREE.BufferGeometry[] = [], roofs: THREE.BufferGeometry[] = [], glass: THREE.BufferGeometry[] = [];
    const add = (list: THREE.BufferGeometry[], g: THREE.BufferGeometry, m: THREE.Matrix4) => { const f = g.index ? g.toNonIndexed() : g.clone(); f.deleteAttribute("uv"); f.applyMatrix4(m); list.push(f); };
    const gable = (w: number, h: number, d: number) => {
      const s = new THREE.Shape([new THREE.Vector2(-w / 2 - 0.35, 0), new THREE.Vector2(w / 2 + 0.35, 0), new THREE.Vector2(0, h)]);
      return new THREE.ExtrudeGeometry(s, { depth: d + 0.7, bevelEnabled: false }).translate(0, 0, -d / 2 - 0.35);
    };
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), placed: THREE.Vector2[] = [];
    for (let tries = 0; tries < 500 && placed.length < 26; tries++) {
      const x = VILLAGE.x + (rng() - 0.5) * 84, z = VILLAGE.y + (rng() - 0.5) * 78, y = this.height(x, z);
      if (y < 0.5 || this.slope(x, z) > 0.42 || placed.some((p) => p.distanceTo(new THREE.Vector2(x, z)) < 7.5)) continue;
      const church = placed.length === 6;
      placed.push(new THREE.Vector2(x, z));
      const w = 2.6 + rng() * 1.4, h = 2 + rng() * 1.3, d = 3.6 + rng() * 2;
      m.compose(new THREE.Vector3(x, y - 0.4, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.round(rng() * 4) * 0.7 + rng() * 0.3), new THREE.Vector3(1, 1, 1));
      add(walls, new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), m);
      add(roofs, gable(w, 1.7 + rng() * 0.5, d).translate(0, h, 0), m);
      for (const side of [-1, 1]) for (let k = 0; k < 2; k++) if (rng() > 0.25) {
        add(glass, new THREE.BoxGeometry(0.06, 0.6, 0.5).translate((side * w) / 2, h * 0.55, (k - 0.5) * d * 0.5), m);
        add(glass, new THREE.BoxGeometry(0.45, 0.55, 0.06).translate((k - 0.5) * w * 0.45, h * 0.55, (side * d) / 2), m);
      }
      if (church) {
        add(walls, new THREE.BoxGeometry(1.7, 8, 1.7).translate(0, 4, d / 2 + 0.6), m);
        add(roofs, new THREE.ConeGeometry(1.5, 5, 4).rotateY(Math.PI / 4).translate(0, 10.4, d / 2 + 0.6), m);
        add(glass, new THREE.BoxGeometry(0.5, 1, 1.8).translate(0, 6.6, d / 2 + 0.6), m);
      }
    }
    const lamp = new THREE.MeshStandardMaterial({ color: 0x201008, emissive: 0xffa84a, emissiveIntensity: 3 });
    this.lamps.push(lamp);
    const parts: [THREE.BufferGeometry[], THREE.Material][] = [
      [walls, new THREE.MeshStandardMaterial({ color: 0xbba890, roughness: 0.95 })],
      [roofs, new THREE.MeshStandardMaterial({ color: 0x5c2f26, roughness: 0.9 })], [glass, lamp],
    ];
    for (const [list, material] of parts) if (list.length) {
      const g = mergeGeometries(list)!; g.computeVertexNormals();
      this.group.add(new THREE.Mesh(g, material));
    }
  }

  private loadLighthouse(): void {
    // Del modelo de Blender solo se usa la torre: va sobre la orilla real del lago.
    new GLTFLoader().load(new URL("../../art/blender/faro-atmosferico.glb", import.meta.url).href, (gltf) => {
      const tower = gltf.scene.getObjectByName("Faro_Torre"), lamp = gltf.scene.getObjectByName("Faro_Linterna_Giratoria");
      if (!tower) return;
      gltf.scene.updateMatrixWorld(true);
      const root = new THREE.Group(), base = new THREE.Vector3().setFromMatrixPosition(tower.matrixWorld), hsl = { h: 0, s: 0, l: 0 };
      for (const o of [tower, lamp]) if (o) { root.attach(o); o.position.sub(base); }
      root.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        const m = (o.material as THREE.MeshStandardMaterial).clone();
        if (/haz/i.test(m.name)) o.visible = false;
        else if (m.emissive.getHex() === 0) {
          // La paleta del modelo era de juguete: se acerca a la luz real del valle.
          m.color.getHSL(hsl); m.color.setHSL(hsl.h, hsl.s * 0.6, hsl.l * 0.6); m.roughness = Math.max(m.roughness, 0.6);
        } else m.emissiveIntensity = 2.6;
        o.material = m;
      });
      let r = 90;
      const dx = Math.sin(LIGHTHOUSE), dz = -Math.cos(LIGHTHOUSE);
      while (r < 260 && this.height(dx * r, dz * r) < 1.4) r += 1;
      root.scale.setScalar(2.3); root.position.set(dx * r, this.height(dx * r, dz * r) + 0.4, dz * r);
      this.group.add(root);
    }, undefined, (error) => console.warn("Faro:", error));
  }

  update(eye: THREE.Vector3): void {
    this.group.visible = eye.y < HIDE_ABOVE;
  }

  /** Reflejo real del lago: la escena vista desde debajo del agua, a baja resolución. */
  renderMirror(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera): void {
    const eye = new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld), u = this.water.uniforms;
    if (!this.mirrorTarget || eye.y > 128 || !this.group.visible) { u.uHasMirror.value = 0; return; }
    // El agua ya ondula: basta un reflejo nuevo cada dos cuadros.
    if (this.mirrorTick++ % 2 && u.uHasMirror.value) return;
    const v = this.mirrorCamera, look = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.getWorldQuaternion(new THREE.Quaternion()));
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.getWorldQuaternion(new THREE.Quaternion()));
    v.position.set(eye.x, 2 * WATER_Y - eye.y, eye.z);
    v.up.set(-up.x, up.y, -up.z);
    v.lookAt(v.position.x + look.x, v.position.y - look.y, v.position.z + look.z);
    v.far = camera.far; v.updateMatrixWorld();
    v.projectionMatrix.copy(camera.projectionMatrix);
    v.layers.enable(NEAR_LAYER);
    u.uMirror.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
    // Plano cercano oblicuo: nada de lo que está bajo el agua entra al espejo.
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -WATER_Y - 0.05).applyMatrix4(v.matrixWorldInverse);
    const clip = new THREE.Vector4(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant), e = v.projectionMatrix.elements;
    const k = new THREE.Vector4((Math.sign(clip.x) + e[8]) / e[0], (Math.sign(clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    clip.multiplyScalar(2 / clip.dot(k));
    e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1; e[14] = clip.w;
    v.projectionMatrixInverse.copy(v.projectionMatrix).invert();
    this.waterMesh.visible = false;
    renderer.setRenderTarget(this.mirrorTarget);
    renderer.clear();
    renderer.render(scene, v);
    this.waterMesh.visible = true;
    u.uHasMirror.value = 1;
  }

  /** De día las ventanas se apagan. */
  setMorning(): void { for (const l of this.lamps) l.emissiveIntensity = 3.2 - 2.4 * smooth(mood.sunDir.y, 0.17, 0.3); }
}
