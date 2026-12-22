// kit.ts — Taller de modelado: materiales con relieve propio y piezas que se funden por material.
//
// No hay archivos de textura: cada material calcula vetas, paneles, ladrillo o roca en el
// shader a partir de una sola textura de ruido. Las piezas con el mismo material acaban en
// una sola malla, así un vehículo entero cuesta cuatro o cinco llamadas de dibujo.

import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { noiseTexture, rng, vnoise } from "./noise";

/** Valores comunes a todos los materiales del mundo activo. */
export const shared = {
  uTime: { value: 0 },
  uSunDir: { value: new THREE.Vector3(0, 1, 0) },
  uFogSun: { value: new THREE.Color(0, 0, 0) },
  uFogColor: { value: new THREE.Color(0, 0, 0) },
  uFogDensity: { value: 0.01 },
  uRim: { value: new THREE.Color(0, 0, 0) },
  tNoise: { value: null as THREE.Texture | null },
  tSky: { value: null as THREE.CubeTexture | null },
};

export const FOG_GLSL = /* glsl */`
uniform vec3 uFogColor; uniform vec3 uFogSun; uniform vec3 uSunDir; uniform float uFogDensity;
vec3 airFog(vec3 c, vec3 wp) {
  vec3 v = wp - cameraPosition; float d = length(v);
  float f = 1.0 - exp(-pow(d * uFogDensity, 1.5));
  float s = pow(max(dot(v / d, uSunDir), 0.0), 6.0);
  return mix(c, uFogColor + uFogSun * s, f);
}`;

export type Pattern = "plain" | "panel" | "brick" | "wood" | "strata" | "marble" | "cracks" | "lava" | "scales";

export interface MatSpec {
  color: THREE.ColorRepresentation;
  rough?: number;
  metal?: number;
  emissive?: THREE.ColorRepresentation;
  glow?: number;
  pattern?: Pattern;
  /** Repeticiones del relieve por unidad. */
  scale?: number;
  /** Variación de color (0..1). */
  vary?: number;
  bump?: number;
  /** Segundo color, repartido por manchas. */
  color2?: THREE.ColorRepresentation;
  /** Lo que se posa encima: nieve, musgo, arena. */
  top?: THREE.ColorRepresentation;
  topAmount?: number;
  rim?: number;
  opacity?: number;
  side?: THREE.Side;
  flat?: boolean;
  coat?: number;
  vertexColors?: boolean;
  /** Altura del nivel de lava (patrón lava). */
  level?: number;
  /** Balanceo con el viento, proporcional a la altura del vértice. */
  wind?: number;
}

const VERT_PARS = /* glsl */`
varying vec3 vPat; varying vec3 vPn; varying vec3 vWp; varying vec3 vWn;
uniform float uTime; uniform float uWind;
#include <common>`;

const VERT_POS = /* glsl */`
#include <begin_vertex>
vPat = position; vPn = normal;
vec4 wp0 = vec4(transformed, 1.0); vec3 wn0 = normal;
#ifdef USE_INSTANCING
  wp0 = instanceMatrix * wp0; wn0 = mat3(instanceMatrix) * wn0;
  vPat += instanceMatrix[3].xyz * 0.37;
#endif
#ifdef HAS_WIND
  vec4 wq = modelMatrix * wp0;
  float sway = sin(uTime * 1.7 + wq.x * 0.35 + wq.z * 0.21) + 0.5 * sin(uTime * 3.9 + wq.x * 1.3);
  transformed.xz += sway * uWind * position.y * position.y * vec2(1.0, 0.35);
#endif
vWp = (modelMatrix * wp0).xyz; vWn = mat3(modelMatrix) * wn0;`;

const FRAG_PARS = /* glsl */`
varying vec3 vPat; varying vec3 vPn; varying vec3 vWp; varying vec3 vWn;
uniform sampler2D tNoise; uniform float uTime; uniform float uScale; uniform float uVary; uniform float uBump;
uniform vec3 uColor2; uniform vec3 uTop; uniform float uTopAmount; uniform vec3 uRim; uniform float uRimK; uniform float uLevel;
${FOG_GLSL}
float gH; vec4 gN; float gCell; float gTop; float gGlow;
vec2 faceUv(vec3 p, vec3 n) { vec3 a = abs(n); return a.y > a.x && a.y > a.z ? p.xz : (a.x > a.z ? p.zy : p.xy); }
float h21(vec2 p) { return fract(sin(dot(p, vec2(12.71, 78.23))) * 4375.85); }
vec4 tri(vec3 p, vec3 n) {
  vec3 b = pow(abs(n), vec3(5.0)); b /= b.x + b.y + b.z;
  return texture2D(tNoise, p.zy) * b.x + texture2D(tNoise, p.xz) * b.y + texture2D(tNoise, p.xy) * b.z;
}
void surface(inout vec3 col) {
  vec3 p = vPat * uScale; vec3 n = normalize(vPn);
  gCell = 0.0; gGlow = 0.0;
  #if PATTERN == 2
    vec2 w = faceUv(vPat, n); vec3 an = abs(n);
    vec2 g = an.z > an.x && an.z > an.y ? vec2(vPat.y, vPat.x) : vec2(vPat.z, an.y > an.x ? vPat.x : vPat.y);
    gN = texture2D(tNoise, vec2(g.x * uScale * 0.12, g.y * uScale * 1.3));
    float board = floor(g.y * uScale * 1.6);
    float seam = smoothstep(0.0, 0.08, abs(fract(g.y * uScale * 1.6) - 0.5) * -1.0 + 0.5);
    gCell = h21(vec2(board, 3.0)) - 0.5;
    gH = gN.r * 0.5 + gN.b * 0.2 + seam * 0.5;
    col *= mix(0.45, 1.0, seam);
  #else
    gN = tri(p * 0.25, n);
    gH = gN.r * 0.7 + gN.b * 0.3;
  #endif
  #if PATTERN == 1
    vec2 q = faceUv(p, n); vec2 cell = floor(q); vec2 f = abs(fract(q) - 0.5);
    float fw = fwidth(q.x) + fwidth(q.y);
    float line = smoothstep(0.5 - 0.035 - fw, 0.5 - 0.012, max(f.x, f.y)) * clamp(1.0 - fw * 2.5, 0.0, 1.0);
    gCell = h21(cell) - 0.5; gH = gN.r * 0.18 - line * 0.6; col *= 1.0 - line * 0.62;
  #elif PATTERN == 3
    vec2 q = faceUv(p, n); q.y *= 2.0; q.x += 0.5 * mod(floor(q.y), 2.0);
    vec2 f = abs(fract(q) - 0.5) + (gN.b - 0.5) * 0.05;
    float fw = fwidth(q.x) + fwidth(q.y);
    float joint = max(smoothstep(0.44 - fw, 0.49, f.x), smoothstep(0.4 - fw, 0.48, f.y)) * clamp(1.0 - fw * 1.4, 0.0, 1.0);
    gCell = h21(floor(q)) - 0.5; gH = gN.r * 0.5 - joint * 0.8; col *= 1.0 - joint * 0.5;
  #elif PATTERN == 4
    float band = texture2D(tNoise, vec2(vPat.y * uScale * 0.35 + gN.r * 0.16, 0.37)).r;
    gCell = band - 0.5; gH = gH * 0.6 + band * 0.7;
  #elif PATTERN == 5
    float vein = 1.0 - smoothstep(0.0, 0.09, abs(gN.r - 0.5 + (gN.a - 0.5) * 0.5));
    col = mix(col, uColor2, vein * 0.55); gH = gN.b * 0.12;
  #elif PATTERN == 6
    float crack = 1.0 - smoothstep(0.02, 0.2, gN.g); gH = gN.r * 0.5 - crack * 0.6; col *= 1.0 - crack * 0.5;
  #elif PATTERN == 7
    vec4 flow = texture2D(tNoise, vWp.xz * 0.045 + vec2(uTime * 0.006, uTime * 0.01));
    float crack = 1.0 - smoothstep(0.02, 0.16, gN.g);
    float low = smoothstep(0.5, -0.35, vWp.y - uLevel + (gN.r - 0.5) * 1.1);
    float crust = smoothstep(0.42, 0.66, flow.r + (gN.r - 0.5) * 0.35);
    gGlow = low * mix(1.0, 0.1, crust) + crack * smoothstep(1.15, 0.1, vWp.y - uLevel + (gN.a - 0.5) * 1.6) * 0.55;
    gH = gN.r * 0.6 - crack * 0.5; col *= 1.0 - crack * 0.4;
  #elif PATTERN == 8
    vec2 q = faceUv(p, n) * vec2(1.0, 1.5); q.x += 0.5 * mod(floor(q.y), 2.0);
    vec2 f = fract(q) - vec2(0.5, 0.0); float s = length(f * vec2(1.0, 0.8));
    gCell = h21(floor(q)) - 0.5; gH = (1.0 - smoothstep(0.2, 0.55, s)) * 0.6; col *= 0.62 + 0.38 * smoothstep(0.62, 0.35, s);
  #endif
  #if PATTERN != 5
    col = mix(col, uColor2, smoothstep(0.38, 0.72, gN.a));
  #endif
  col *= 1.0 + uVary * ((gN.r - 0.5) * 1.3 + gCell * 0.8);
  gTop = 0.0;
  #ifdef HAS_TOP
    gTop = smoothstep(0.36, 0.62, normalize(vWn).y + (gN.r - 0.5) * 0.7 + uTopAmount - 0.5);
    col = mix(col, uTop * (0.9 + gN.b * 0.2), gTop);
  #endif
}
#include <common>`;

const PATTERNS: Record<Pattern, number> = { plain: 0, panel: 1, wood: 2, brick: 3, strata: 4, marble: 5, cracks: 6, lava: 7, scales: 8 };

export function mat(s: MatSpec): THREE.MeshStandardMaterial {
  const glow = s.glow ?? 0;
  const params: THREE.MeshPhysicalMaterialParameters = {
    color: s.color, roughness: s.rough ?? 0.7, metalness: s.metal ?? 0,
    emissive: s.emissive ?? 0x000000, emissiveIntensity: glow,
    side: s.side ?? THREE.FrontSide, flatShading: s.flat ?? false, vertexColors: s.vertexColors ?? false,
  };
  if (s.opacity !== undefined && s.opacity < 1) { params.transparent = true; params.opacity = s.opacity; params.depthWrite = false; }
  const m = s.coat
    ? new THREE.MeshPhysicalMaterial({ ...params, clearcoat: s.coat, clearcoatRoughness: 0.18 })
    : new THREE.MeshStandardMaterial(params);
  const base = new THREE.Color(s.color);
  const own = {
    uScale: { value: s.scale ?? 1 }, uVary: { value: s.vary ?? 0.25 }, uBump: { value: s.bump ?? 0.03 },
    uColor2: { value: s.color2 !== undefined ? new THREE.Color(s.color2) : base },
    uTop: { value: new THREE.Color(s.top ?? 0xffffff) }, uTopAmount: { value: s.topAmount ?? 0.5 },
    uRimK: { value: s.rim ?? 0.5 }, uLevel: { value: s.level ?? 0 }, uWind: { value: s.wind ?? 0 },
  };
  const pattern = PATTERNS[s.pattern ?? "plain"];
  const defs = `#define PATTERN ${pattern}\n${s.top !== undefined ? "#define HAS_TOP\n" : ""}`;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, own, {
      uTime: shared.uTime, tNoise: shared.tNoise, uSunDir: shared.uSunDir, uFogSun: shared.uFogSun,
      uFogColor: shared.uFogColor, uFogDensity: shared.uFogDensity, uRim: shared.uRim,
    });
    sh.vertexShader = (s.wind ? "#define HAS_WIND\n" : "") + sh.vertexShader
      .replace("#include <common>", VERT_PARS).replace("#include <begin_vertex>", VERT_POS);
    sh.fragmentShader = defs + sh.fragmentShader
      .replace("#include <common>", FRAG_PARS)
      .replace("#include <color_fragment>", "#include <color_fragment>\nsurface(diffuseColor.rgb);")
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + (gN.b - 0.5) * 0.22 + (gN.r - 0.5) * 0.18 + gTop * 0.2, 0.04, 1.0);")
      .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor *= 1.0 - gTop;")
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        { vec3 sp = -vViewPosition; vec3 dx = dFdx(sp), dy = dFdy(sp); float fade = clamp(1.0 - vViewPosition.z / 70.0, 0.0, 1.0);
          vec3 r1 = cross(dy, normal), r2 = cross(normal, dx); float det = dot(dx, r1);
          vec3 gr = sign(det) * (dFdx(gH) * r1 + dFdy(gH) * r2) * uBump * fade;
          normal = normalize(abs(det) * normal - gr + normal * 1e-9); }`)
      .replace("#include <emissivemap_fragment>", pattern === 7
        ? "#include <emissivemap_fragment>\ntotalEmissiveRadiance *= gGlow * (0.75 + 0.25 * sin(uTime * 1.3 + vWp.x * 0.4));"
        : "#include <emissivemap_fragment>")
      .replace("#include <opaque_fragment>", `float rimF = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 3.5);
        outgoingLight += uRim * rimF * uRimK * (0.35 + 0.65 * clamp(normalize(vWn).y * 0.6 + 0.5, 0.0, 1.0));
        #include <opaque_fragment>`)
      .replace("#include <fog_fragment>", "gl_FragColor.rgb = airFog(gl_FragColor.rgb, vWp);");
  };
  m.customProgramCacheKey = () => `kit${pattern}${s.top !== undefined ? "t" : ""}${s.wind ? "w" : ""}`;
  return m;
}

/** Material que solo brilla: luces, visores, energía. */
export function lit(color: THREE.ColorRepresentation, power = 2.5, opacity = 1): THREE.MeshBasicMaterial {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), toneMapped: false, fog: false });
  if (opacity < 1) { m.transparent = true; m.opacity = opacity; m.blending = THREE.AdditiveBlending; m.depthWrite = false; m.side = THREE.DoubleSide; }
  return m;
}

let glowTex: THREE.CanvasTexture | null = null;
export function glowTexture(): THREE.Texture {
  if (glowTex) return glowTex;
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.12, "rgba(255,255,255,.62)");
  r.addColorStop(0.35, "rgba(255,255,255,.16)"); r.addColorStop(0.7, "rgba(255,255,255,.03)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(c);
  glowTex.userData.shared = true;
  return glowTex;
}

export function glow(color: THREE.ColorRepresentation, size: number, power = 1): THREE.Sprite {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture(), color: new THREE.Color(color).multiplyScalar(power), blending: THREE.AdditiveBlending,
    depthWrite: false, transparent: true, fog: false, toneMapped: false,
  }));
  s.scale.setScalar(size);
  return s;
}

type V3 = [number, number, number];
export interface Place { p?: V3; r?: V3; s?: V3 | number }

/** Acumula piezas y las funde por material. */
export class Kit {
  private readonly parts = new Map<THREE.Material, THREE.BufferGeometry[]>();
  private readonly tmp = new THREE.Object3D();

  add(m: THREE.Material, geo: THREE.BufferGeometry, at: Place = {}, mirror = false): this {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const name of Object.keys(g.attributes)) if (name !== "position" && name !== "normal") g.deleteAttribute(name);
    const o = this.tmp;
    o.position.set(...(at.p ?? [0, 0, 0])); o.rotation.set(...(at.r ?? [0, 0, 0]));
    if (typeof at.s === "number") o.scale.setScalar(at.s); else o.scale.set(...(at.s ?? [1, 1, 1]));
    o.updateMatrix();
    if (mirror) o.matrix.premultiply(new THREE.Matrix4().makeScale(-1, 1, 1));
    g.applyMatrix4(o.matrix);
    if (o.matrix.determinant() < 0) {
      for (const a of [g.attributes.position, g.attributes.normal]) for (let i = 0; i < a.count; i += 3) {
        const x = a.getX(i + 1), y = a.getY(i + 1), z = a.getZ(i + 1);
        a.setXYZ(i + 1, a.getX(i + 2), a.getY(i + 2), a.getZ(i + 2)); a.setXYZ(i + 2, x, y, z);
      }
    }
    const list = this.parts.get(m);
    if (list) list.push(g); else this.parts.set(m, [g]);
    geo.dispose();
    return this;
  }
  /** La misma pieza a los dos lados de X. */
  pair(m: THREE.Material, make: () => THREE.BufferGeometry, at: Place = {}): this {
    return this.add(m, make(), at).add(m, make(), at, true);
  }
  box(m: THREE.Material, w: number, h: number, d: number, at: Place = {}, bevel = 0.06): this {
    return this.add(m, rbox(w, h, d, bevel), at);
  }
  cyl(m: THREE.Material, rt: number, rb: number, h: number, at: Place = {}, seg = 20): this {
    return this.add(m, new THREE.CylinderGeometry(rt, rb, h, seg), at);
  }
  /** Cilindro acostado sobre Z (cañones, cascos). */
  rod(m: THREE.Material, rFront: number, rBack: number, len: number, at: Place = {}, seg = 20): this {
    return this.add(m, new THREE.CylinderGeometry(rFront, rBack, len, seg).rotateX(-Math.PI / 2), at);
  }
  sph(m: THREE.Material, r: number, at: Place = {}, seg = 28): this {
    return this.add(m, new THREE.SphereGeometry(r, seg, Math.ceil(seg * 0.65)), at);
  }
  tor(m: THREE.Material, r: number, t: number, at: Place = {}, seg = 40): this {
    return this.add(m, new THREE.TorusGeometry(r, t, 10, seg), at);
  }
  lathe(m: THREE.Material, pts: [number, number][], at: Place = {}, seg = 28): this {
    return this.add(m, new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg), at);
  }
  tube(m: THREE.Material, pts: V3[], r: number, at: Place = {}, seg = 24): this {
    return this.add(m, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, 7), at);
  }
  /** Contorno plano con grosor y canto biselado. */
  ext(m: THREE.Material, pts: [number, number][], depth: number, at: Place = {}, bevel = 0.04): this {
    return this.add(m, plate(pts, depth, bevel), at);
  }
  build(shadow = true): THREE.Group {
    const group = new THREE.Group();
    for (const [m, list] of this.parts) {
      const mesh = new THREE.Mesh(mergeGeometries(list), m);
      list.forEach((g) => g.dispose());
      const solid = shadow && !(m instanceof THREE.MeshBasicMaterial) && !m.transparent;
      mesh.castShadow = solid; mesh.receiveShadow = solid;
      group.add(mesh);
    }
    this.parts.clear();
    return group;
  }
}

export function rbox(w: number, h: number, d: number, bevel = 0.06): THREE.BufferGeometry {
  return bevel > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(bevel, Math.min(w, h, d) * 0.49)) : new THREE.BoxGeometry(w, h, d);
}

export function plate(pts: [number, number][], depth: number, bevel = 0.04): THREE.BufferGeometry {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), {
    depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, steps: 1,
  });
  return g.translate(0, 0, -depth / 2);
}

/** Roca irregular; `flat` da aristas talladas. */
export function rock(seed: number, detail = 3, rough = 0.45): THREE.BufferGeometry {
  let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute("uv"); g.deleteAttribute("normal");
  g = mergeVertices(g);
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = vnoise(v.x * 1.6 + 9, v.y * 1.6 + v.z * 1.3 + 5, seed) - 0.5;
    const n2 = vnoise(v.x * 4 + v.z * 3, v.y * 4 - v.z * 2, seed + 5) - 0.5;
    v.multiplyScalar(1 + n * rough * 1.6 + n2 * rough * 0.5);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

/** Repite una geometría muchas veces con una sola llamada de dibujo. */
export function scatter(geo: THREE.BufferGeometry, m: THREE.Material, places: Place[], shadow = true): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(geo, m, places.length);
  const o = new THREE.Object3D();
  places.forEach((at, i) => {
    o.position.set(...(at.p ?? [0, 0, 0])); o.rotation.set(...(at.r ?? [0, 0, 0]));
    if (typeof at.s === "number") o.scale.setScalar(at.s); else o.scale.set(...(at.s ?? [1, 1, 1]));
    o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
  });
  mesh.castShadow = shadow; mesh.receiveShadow = shadow;
  mesh.computeBoundingSphere();
  return mesh;
}

/** Terreno: malla de alturas, más densa cerca del jugador. */
export function terrain(size: number, seg: number, height: (x: number, z: number) => number): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(2, 2, seg, seg).rotateX(-Math.PI / 2);
  g.deleteAttribute("uv");
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i), v = p.getZ(i);
    const x = Math.sign(u) * Math.pow(Math.abs(u), 1.8) * size * 0.75;
    const z = v < 0 ? -Math.pow(-v, 1.6) * size : Math.pow(v, 1.6) * size * 0.14;
    p.setXYZ(i, x, height(x, z), z);
  }
  g.computeVertexNormals();
  return g;
}

/** Reparte puntos lejos del pasillo de juego. */
export function around(count: number, seed: number, near: number, far: number, arc = 1.25): { x: number; z: number; r: () => number }[] {
  const r = rng(seed), out: { x: number; z: number; r: () => number }[] = [];
  for (let i = 0; i < count; i++) {
    const a = (r() * 2 - 1) * arc, d = near + (far - near) * Math.pow(r(), 0.7);
    out.push({ x: Math.sin(a) * d, z: -Math.cos(a) * d, r });
  }
  return out;
}

export function dispose(root: THREE.Object3D): void {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!(o as THREE.Sprite).isSprite) mesh.geometry?.dispose();
    const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
    mats.forEach((m) => m.dispose());
    if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
  });
}

export function initKit(): void { shared.tNoise.value = noiseTexture(); }
