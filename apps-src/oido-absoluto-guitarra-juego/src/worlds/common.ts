// common.ts — Lo que comparten los seis paisajes: contrato, muros del laberinto, cuerdas del cielo,
// lámparas de la racha, rosetón y nodo sonoro.

import * as THREE from "three";
import { AWAKE } from "../art/stage";
import { fuse, painted, rod, scatter, tint, tube, type Placement } from "../art/kit";
import type { MazeWall } from "../maze";

/** El suelo del laberinto; el robot pisa en ~0.65. */
export const FLOOR_Y = 0.6;
/** Por dónde puede andar el robot cuando el laberinto se retira. */
export const BOUNDS = { x: 18, north: -70, south: 54 };
export const PORTAL_Z = -70;

const WALL_X = 5.34, WALL_Z = 6.04;
export interface WallPart { x: THREE.BufferGeometry; z: THREE.BufferGeometry; material: THREE.Material; shadow: boolean }
export interface WallKit { parts: WallPart[]; posts: { geometry: THREE.BufferGeometry; material: THREE.Material; /** Piezas redondas o irregulares: cada una con su giro. */ spin?: boolean }[] }

/** El mismo muro construido a las dos medidas del laberinto. `build` lo hace a lo largo de X. */
export function wallPart(build: (length: number) => THREE.BufferGeometry, material: THREE.Material, shadow = true): WallPart {
  return { x: build(WALL_X), z: build(WALL_Z).rotateY(Math.PI / 2), material, shadow };
}

export interface Scenery {
  /** Decorado con y = 0 en el suelo del laberinto. */
  root: THREE.Group;
  walls: WallKit;
  /** Color de las lámparas, del rosetón y de la onda de acierto. */
  accent: string;
  lamp: { geometry: THREE.BufferGeometry; material: THREE.Material; y: number; radius: number };
  /** Altura del centro del rosetón sobre el suelo. */
  portalY: number;
  update?(time: number, delta: number): void;
  /** Acierto: las cuerdas del mundo vibran. */
  pulse?(): void;
}

export function buildMazeMesh(kit: WallKit, walls: MazeWall[]): THREE.Group {
  const group = new THREE.Group();
  const alongX = walls.filter((w) => w.width >= w.depth), alongZ = walls.filter((w) => w.width < w.depth);
  const posts = new Map<string, Placement>();
  const post = (x: number, z: number) => { const key = `${x.toFixed(1)},${z.toFixed(1)}`; if (!posts.has(key)) posts.set(key, { x, z, ry: (x * 3.1 + z * 1.7) % 6.28 }); };
  // Los tramos se solapan 0.17 m en cada extremo: el poste va en el cruce exacto.
  for (const w of alongX) { post(w.x - w.width / 2 + 0.17, w.z); post(w.x + w.width / 2 - 0.17, w.z); }
  for (const w of alongZ) { post(w.x, w.z - w.depth / 2 + 0.17); post(w.x, w.z + w.depth / 2 - 0.17); }
  const flip = (w: MazeWall): Placement => ({ x: w.x, z: w.z, ry: Math.abs(Math.round(w.x * 7 + w.z * 3)) % 2 ? Math.PI : 0, shade: 0.88 + (Math.abs(Math.round(w.x * 13 + w.z * 5)) % 7) * 0.035 });
  for (const part of kit.parts) {
    if (alongX.length) group.add(scatter(part.x, part.material, alongX.map(flip), part.shadow));
    if (alongZ.length) group.add(scatter(part.z, part.material, alongZ.map(flip), part.shadow));
  }
  for (const p of kit.posts) group.add(scatter(p.geometry, p.material, [...posts.values()].map((at) => (p.spin ? at : { ...at, ry: 0 })), true));
  group.position.y = FLOOR_Y;
  return group;
}

/** Las geometrías y materiales son del paisaje: al rehacer el laberinto solo se sueltan las matrices. */
export function disposeMaze(group: THREE.Group): void {
  group.traverse((o) => { if (o instanceof THREE.InstancedMesh) o.dispose(); });
}

/** Cuerdas finísimas tendidas sobre el camino. Vibran al acertar y se encienden con la racha. */
export class SkyStrings {
  readonly root = new THREE.Group();
  private readonly amp = { value: 0 };
  private readonly time = { value: 0 };
  private readonly glow: THREE.MeshBasicMaterial[] = [];

  constructor(paths: THREE.Vector3[][], private readonly color: string, radius = 0.045, axis: "x" | "y" = "y") {
    paths.forEach((path, i) => {
      const material = new THREE.MeshBasicMaterial({ color });
      material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, { uAmp: this.amp, uT: this.time, uI: { value: i } });
        shader.vertexShader = shader.vertexShader
          .replace("#include <common>", "#include <common>\nuniform float uAmp; uniform float uT; uniform float uI;")
          .replace("#include <begin_vertex>", `#include <begin_vertex>\nfloat along = uv.x; transformed.${axis} += uAmp * sin(along * 3.1416) * sin(along * (12.0 + uI * 3.0)) * sin(uT * (34.0 + uI * 5.0)) * 0.55;`);
      };
      material.customProgramCacheKey = () => `cuerda-${axis}`;
      this.glow.push(material);
      const mesh = new THREE.Mesh(tube(path, radius * Math.max(0.7, 1.35 - i * 0.12), 90, 5), material);
      mesh.frustumCulled = false;
      this.root.add(mesh);
    });
  }

  pulse(): void { this.amp.value = 1; }

  update(time: number, delta: number): void {
    this.time.value = time;
    this.amp.value = THREE.MathUtils.damp(this.amp.value, 0, 1.6, delta);
    this.glow.forEach((m, i) => m.color.set(this.color).multiplyScalar(0.55 + 0.9 * AWAKE.value + this.amp.value * 2.4 + 0.1 * Math.sin(time * 0.8 + i)));
  }
}

/** n cuerdas del rosetón hacia el espectador, abiertas en abanico. */
export function overhead(n: number, spread: number, far: number, near: number): THREE.Vector3[][] {
  return Array.from({ length: n }, (_, i) => {
    const u = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
    return [new THREE.Vector3(u * spread * 0.32, far, -75), new THREE.Vector3(u * spread * 0.62, (far + near) / 2 - 0.9, -8), new THREE.Vector3(u * spread, near, 66)];
  });
}

const GLOW_FRAG = `varying vec2 vUv; varying vec3 vC; void main() { float d = length(vUv - 0.5) * 2.0; gl_FragColor = vec4(vC, 1.0) * pow(max(1.0 - d, 0.0), 2.2); }`;
/** Manchas de luz en el suelo: sustituyen a veinte luces reales. */
function glowMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: "varying vec2 vUv; varying vec3 vC; void main() { vUv = uv; vC = instanceColor; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }",
    fragmentShader: GLOW_FRAG,
  });
}

/** Veinte lámparas junto al camino: una por acierto seguido. */
export class StreakLamps {
  readonly root = new THREE.Group();
  private readonly bulbs: THREE.InstancedMesh;
  private readonly pools: THREE.InstancedMesh;
  private readonly level = new Float32Array(20);
  private lit = 0;
  private readonly color: THREE.Color;

  constructor(scenery: Scenery) {
    this.color = new THREE.Color(scenery.accent);
    const { lamp } = scenery;
    // De sur a norte y alternando lados: la luz avanza hacia el rosetón.
    const spots: Placement[] = Array.from({ length: 20 }, (_, i) => ({ x: i % 2 ? 19.6 : -19.6, z: 50 - Math.floor(i / 2) * 12.6, ry: i % 2 ? -Math.PI / 2 : Math.PI / 2 }));
    this.bulbs = scatter(new THREE.SphereGeometry(lamp.radius, 14, 10), new THREE.MeshBasicMaterial({ color: "#ffffff" }), spots.map((s) => ({ ...s, y: lamp.y })));
    this.pools = scatter(new THREE.PlaneGeometry(13, 13).rotateX(-Math.PI / 2), glowMaterial(), spots.map((s) => ({ ...s, y: 0.06, x: s.x * 0.94 })));
    this.pools.renderOrder = 2;
    this.root.add(scatter(lamp.geometry, lamp.material, spots, true), this.bulbs, this.pools);
    this.root.position.y = FLOOR_Y;
    this.update(0, 0);
  }

  set(count: number): void { this.lit = count; }

  update(time: number, delta: number): void {
    const c = new THREE.Color();
    for (let i = 0; i < 20; i++) {
      this.level[i] = THREE.MathUtils.damp(this.level[i], i < this.lit ? 1 : 0, i < this.lit ? 3 : 1.6 + (i % 5) * 0.5, delta);
      const flick = 1 + 0.06 * Math.sin(time * 7 + i * 2.4) * Math.sin(time * 3.1 + i), k = this.level[i] * flick;
      this.bulbs.setColorAt(i, c.copy(this.color).multiplyScalar(0.1 + 2.6 * k));
      this.pools.setColorAt(i, c.copy(this.color).multiplyScalar(0.26 * k));
    }
    this.bulbs.instanceColor!.needsUpdate = this.pools.instanceColor!.needsUpdate = true;
  }

  dispose(): void { this.root.traverse((o) => { if (o instanceof THREE.InstancedMesh) o.dispose(); }); }
}

/** Rosetón: aros finos que giran, y un vitral de luz que se abre al completar la racha. */
export class Rosette {
  readonly root = new THREE.Group();
  readonly light = new THREE.PointLight("#ffd9a0", 0, 40, 1.8);
  private readonly rings: THREE.Mesh[] = [];
  private readonly ringMaterial: THREE.MeshStandardMaterial;
  private readonly glass: THREE.ShaderMaterial;
  private open = 0;
  private target = 0;

  constructor(accent: string) {
    this.ringMaterial = painted(0.28, 0.85, { emissive: new THREE.Color(accent), emissiveIntensity: 0.12 });
    [[5.1, 0.085, 48], [4.45, 0.05, 36], [3.75, 0.065, 24]].forEach(([radius, thin, beads]) => {
      const parts = [tint(new THREE.TorusGeometry(radius, thin, 8, 96), "#c9a25c")];
      for (let i = 0; i < beads; i++) {
        const a = (i / beads) * Math.PI * 2;
        parts.push(tint(new THREE.OctahedronGeometry(thin * (i % 4 ? 1.7 : 3), 0).translate(Math.cos(a) * radius, Math.sin(a) * radius, 0), "#e6c988"));
      }
      const ring = new THREE.Mesh(fuse(parts), this.ringMaterial);
      this.rings.push(ring); this.root.add(ring);
    });
    this.glass = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { uOpen: { value: 0 }, uT: { value: 0 }, uC: { value: new THREE.Color(accent) } },
      vertexShader: "varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform float uOpen; uniform float uT; uniform vec3 uC; varying vec2 vP;
        float ln(float d, float w) { float f = fwidth(d) + 1e-4; return 1.0 - smoothstep(w, w + f, abs(d)); }
        void main() {
          float r = length(vP) / 5.0, a = atan(vP.y, vP.x) + uT * 0.05;
          if (r > 1.0) discard;
          // Tracería de roseta: pétalos cruzados y aros concéntricos.
          float p1 = r - 0.52 - 0.2 * cos(a * 12.0), p2 = r - 0.52 + 0.2 * cos(a * 12.0), p3 = r - 0.24 - 0.09 * cos(a * 6.0 - uT * 0.1);
          float lead = max(max(ln(p1, 0.006), ln(p2, 0.006)), max(ln(p3, 0.006), max(ln(r - 0.78, 0.005), ln(r - 0.95, 0.006))));
          float cell = step(p1, 0.0) + step(p2, 0.0) * 2.0 + step(p3, 0.0);
          vec3 tone = mix(uC, mix(vec3(0.12, 0.42, 1.0), vec3(1.0, 0.24, 0.36), fract(cell * 0.37)), 0.68);
          float reveal = smoothstep(r - 0.12, r + 0.05, uOpen * 1.2);
          float breathe = 0.85 + 0.15 * sin(uT * 1.4 - r * 6.0);
          vec3 c = tone * tone * (0.16 + 0.3 * (1.0 - r)) * breathe * reveal + uC * lead * (0.06 + 0.42 * reveal);
          gl_FragColor = vec4(c, clamp(lead * (0.35 + 0.6 * reveal) + reveal * 0.86, 0.0, 1.0));
        }`,
    });
    this.root.add(new THREE.Mesh(new THREE.CircleGeometry(5, 72), this.glass), this.light);
    this.light.position.z = 3;
  }

  setAccent(accent: string): void {
    this.ringMaterial.emissive.set(accent); this.light.color.set(accent); (this.glass.uniforms.uC.value as THREE.Color).set(accent);
  }

  setOpen(open: boolean): void { this.target = open ? 1 : 0; if (!open) this.open = 0; }

  update(time: number, delta: number): void {
    this.open = this.target > this.open ? Math.min(1, this.open + delta * 0.75) : this.target;
    this.glass.uniforms.uOpen.value = this.open; this.glass.uniforms.uT.value = time;
    this.rings.forEach((ring, i) => { ring.rotation.z += delta * (i % 2 ? -1 : 1) * (0.03 + this.open * (0.25 + i * 0.12)); });
    this.ringMaterial.emissiveIntensity = 0.12 + 0.25 * AWAKE.value + this.open * 0.35;
    this.light.intensity = 8 + 46 * this.open;
  }
}

/** Nodo sonoro: una gota de luz en un giroscopio de aros finos, con un haz que se ve desde lejos. */
export class SoundNode {
  readonly root = new THREE.Group();
  private readonly core: THREE.Mesh;
  private readonly rings: THREE.Mesh[] = [];
  private readonly beam: THREE.ShaderMaterial;
  private flash = 0;

  constructor(color: THREE.ColorRepresentation) {
    const c = new THREE.Color(color), bright = new THREE.MeshBasicMaterial({ color: c.clone().multiplyScalar(2.2) });
    this.core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 3), bright);
    this.root.add(this.core);
    const metal = new THREE.MeshStandardMaterial({ color: "#e2c07a", metalness: 0.9, roughness: 0.25, emissive: c, emissiveIntensity: 0.35 });
    [0.82, 1.06, 1.3].forEach((r) => { const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.022, 6, 72), metal); this.rings.push(ring); this.root.add(ring); });
    this.beam = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uC: { value: c }, uT: { value: 0 }, uK: { value: 1 } },
      vertexShader: "varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main() { vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }",
      fragmentShader: "uniform vec3 uC; uniform float uT; uniform float uK; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main() { float soft = pow(abs(dot(vN, vV)), 2.5); float rise = 0.8 + 0.2 * sin(vUv.y * 26.0 - uT * 2.6); gl_FragColor = vec4(uC * soft * rise * pow(1.0 - vUv.y, 1.6) * 0.42 * uK, 1.0); }",
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.62, 26, 20, 1, true).translate(0, 11.6, 0), this.beam);
    beam.renderOrder = 3;
    this.root.add(beam, new THREE.PointLight(c, 16, 12, 1.8));
  }

  burst(): void { this.flash = 1; }

  update(time: number, delta: number): void {
    this.flash = Math.max(0, this.flash - delta * 1.4);
    this.rings.forEach((ring, i) => ring.rotation.set(time * (0.5 + i * 0.23) + i, time * (0.37 - i * 0.31), i * 0.7));
    this.core.scale.setScalar(1 + Math.sin(time * 3) * 0.07 + (this.flash > 0 ? (1 - this.flash) * 1.4 : 0));
    this.beam.uniforms.uT.value = time;
    this.beam.uniforms.uK.value = 1 + this.flash * 3;
  }

  dispose(): void {
    this.root.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } });
  }
}

/** Farola esbelta: fuste, collarín y jaula de alambre. */
export function lampPost(color: string, height: number, radius: number): THREE.BufferGeometry {
  const parts = [tint(rod(0.2, 0.12, 0.3), color), tint(rod(0.06, 0.045, height - radius - 0.1), color), tint(rod(0.05, 0.16, 0.12, 0, height - radius - 0.12), color), tint(new THREE.ConeGeometry(radius * 1.15, radius, 8).translate(0, height + radius * 1.6, 0), color)];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    parts.push(tint(rod(0.018, 0.018, radius * 2.5, Math.cos(a) * radius * 1.1, height - radius * 1.2, Math.sin(a) * radius * 1.1, 4), color));
  }
  return fuse(parts);
}
