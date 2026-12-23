// balloon.ts — La tela: el globo del jugador visto desde fuera, los globos lejanos y los
// pequeños globos piloto comparten forma, patrón y luz (sol a través de la seda y fuego dentro).

import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { AIR, AIR_GLSL } from "./art/air";
import { makeRng, noiseTextures } from "./art/noise";

export interface Palette { a: string; b: string; c: string }
export const PLAYER_CLOTH: Palette = { a: "#1c2f86", b: "#f2e3c6", c: "#f08a24" };

/** Envolvente de radio 1: boca en y = 0, corona en y ≈ 2.15. Atributo `aCloth` = (gajo, altura). */
export function envelopeGeometry(gores: number, perGore: number, rows: number): THREE.BufferGeometry {
  const cols = gores * perGore, pos: number[] = [], cloth: number[] = [], index: number[] = [];
  for (let j = 0; j <= rows; j++) {
    const t = j / rows, a = t * Math.PI * 0.5;
    // Abajo cono suave, arriba cúpula achatada.
    const k = t < 0.55 ? t / 0.55 : (t - 0.55) / 0.45;
    const r = t < 0.55 ? 0.19 + 0.81 * Math.sin(k * Math.PI * 0.5) ** 1.12 : Math.cos(k * Math.PI * 0.5) ** 0.86;
    const y = t < 0.55 ? 1.22 * k ** 0.94 : 1.22 + 0.93 * Math.sin(k * Math.PI * 0.5);
    void a;
    for (let i = 0; i <= cols; i++) {
      const g = i / perGore, u = (g % 1) * 2 - 1, puff = 1 - 0.034 * u * u * u * u - 0.012 * u * u, th = (i / cols) * Math.PI * 2;
      pos.push(Math.cos(th) * r * puff, y, Math.sin(th) * r * puff);
      cloth.push(g, y / 2.15);
    }
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const a = j * (cols + 1) + i, b = a + cols + 1;
    index.push(a, b, a + 1, a + 1, b, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aCloth", new THREE.Float32BufferAttribute(cloth, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

export function clothMaterial(p: Palette, options: { haze?: boolean; instanced?: boolean } = {}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide, defines: { ...(options.haze === false ? {} : { HAZE: 1 }), ...(options.instanced ? { TINTED: 1 } : {}) },
    uniforms: {
      ...AIR, uNoise: { value: noiseTextures().noise }, uFire: { value: 0.3 },
      uA: { value: new THREE.Color(p.a) }, uB: { value: new THREE.Color(p.b) }, uC: { value: new THREE.Color(p.c) },
    },
    vertexShader: /* glsl */`
      attribute vec2 aCloth; varying vec2 vC; varying vec3 vW; varying vec3 vN; uniform vec4 uAirMisc;
      #ifdef TINTED
      attribute vec3 aA; attribute vec3 aB; attribute vec3 aC; attribute float aPhase; varying vec3 vA; varying vec3 vB; varying vec3 vD; varying float vF;
      #endif
      void main() {
        vC = aCloth; vec3 p = position;
        // La tela respira: ondas lentas que mueren en la corona.
        p.xz *= 1.0 + 0.012 * sin(uAirMisc.x * 1.3 + aCloth.y * 9.0 + aCloth.x * 0.7) * (1.0 - aCloth.y);
        mat4 m = modelMatrix;
        #ifdef TINTED
        m = modelMatrix * instanceMatrix; vA = aA; vB = aB; vD = aC;
        vF = pow(max(0.0, sin(uAirMisc.x * 0.45 + aPhase)), 6.0);
        #endif
        vec4 w = m * vec4(p, 1.0); vW = w.xyz; vN = normalize(mat3(m) * normal);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */`
      varying vec2 vC; varying vec3 vW; varying vec3 vN; uniform sampler2D uNoise; uniform float uFire; uniform vec3 uA; uniform vec3 uB; uniform vec3 uC;
      #ifdef TINTED
      varying vec3 vA; varying vec3 vB; varying vec3 vD; varying float vF;
      #endif
      ${AIR_GLSL}
      void main() {
        vec3 A = uA, B = uB, C = uC; float fire = uFire;
        #ifdef TINTED
        A = vA; B = vB; C = vD; fire = 0.25 + vF * 1.6;
        #endif
        float g = fract(vC.x), id = mod(floor(vC.x), 2.0), h = vC.y, zig = abs(g - 0.5) * 2.0;
        // Patrón de cometa: gajos alternos, cinturón en zigzag con filete, corona clara.
        vec3 col = mix(A, B, id);
        float z = h + (zig - 0.5) * 0.07;
        float belt = step(0.42, z) * step(z, 0.62);
        col = mix(col, C, belt);
        float line = smoothstep(0.012, 0.006, abs(z - 0.42)) + smoothstep(0.012, 0.006, abs(z - 0.62));
        col = mix(col, B, clamp(line, 0.0, 1.0));
        float inner = step(0.49, z) * step(z, 0.55); col = mix(col, A, inner);
        col = mix(col, C, step(0.93, h)); col = mix(col, A, step(h, 0.07));
        float weave = 0.93 + 0.14 * texture2D(uNoise, vec2(vC.x * 0.31, h * 2.7)).a;
        col *= weave;
        float seam = smoothstep(0.07, 0.0, min(g, 1.0 - g)); float tape = smoothstep(0.004, 0.0015, abs(fract(h * 11.0) - 0.5) / 11.0);
        col *= 1.0 - seam * 0.45 - tape * 0.22;
        vec3 n = normalize(vN), rel = vW - cameraPosition, d = normalize(rel);
        if (dot(n, d) > 0.0) n = -n;
        float ndl = dot(n, uAirKey), front = max(ndl * 0.85 + 0.15, 0.0), through = max(-ndl, 0.0);
        vec3 amb = mix(uAmbGround, uAmbSky, n.y * 0.5 + 0.5);
        vec3 lit = col * (uAirKeyColor * front * 0.62 + amb * 0.95);
        lit += col * sqrt(col) * uAirKeyColor * through * 0.5;               // sol que cruza la seda
        float glow = fire * (1.9 * exp(-h * 3.1) + 0.22);
        lit += (col * 0.85 + 0.03) * vec3(1.0, 0.5, 0.17) * glow * (1.0 - seam * 0.4);
        lit += amb * pow(1.0 - abs(dot(n, d)), 4.0) * 0.25;
        #ifdef HAZE
        lit = airApply(lit, rel);
        #endif
        gl_FragColor = vec4(lit, 1.0);
      }`,
  });
}

/** Barquilla sencilla para verse de fuera (radio de globo 1). */
function carGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const flat = (g: THREE.BufferGeometry) => (g.index ? g.toNonIndexed() : g);
  const box = new THREE.BoxGeometry(0.2, 0.13, 0.2, 1, 1, 1).translate(0, -0.33, 0);
  const rim = new THREE.TorusGeometry(0.135, 0.012, 6, 4).rotateX(Math.PI / 2).rotateY(Math.PI / 4).translate(0, -0.262, 0);
  parts.push(flat(box), flat(rim));
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2, from = new THREE.Vector3(Math.sign(Math.cos(a)) * 0.095, -0.26, Math.sign(Math.sin(a)) * 0.095), to = new THREE.Vector3(Math.cos(a) * 0.19, 0.02, Math.sin(a) * 0.19);
    parts.push(flat(new THREE.TubeGeometry(new THREE.LineCurve3(from, to), 1, 0.0032, 4)));
  }
  return mergeGeometries(parts)!;
}

/** El globo del jugador, para la portada. Radio en metros de mundo. */
export class PlayerBalloon {
  readonly group = new THREE.Group();
  private readonly cloth = clothMaterial(PLAYER_CLOTH);
  private readonly flame: THREE.Sprite;
  constructor(radius: number, glow: THREE.Texture) {
    const envelope = new THREE.Mesh(envelopeGeometry(24, 7, 48), this.cloth);
    const car = new THREE.Mesh(carGeometry(), new THREE.MeshStandardMaterial({ color: 0x8a5a30, roughness: 0.85 }));
    this.flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: new THREE.Color(5, 2.2, 0.7), blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    this.flame.position.y = -0.03;
    this.group.add(envelope, car, this.flame);
    this.group.scale.setScalar(radius);
  }
  update(elapsed: number): void {
    const roar = Math.max(0, Math.sin(elapsed * 0.7)) ** 3, flick = 0.9 + Math.sin(elapsed * 33) * 0.06 + Math.sin(elapsed * 51) * 0.05;
    this.cloth.uniforms.uFire.value = (0.32 + roar * 1.5) * flick;
    this.flame.scale.set(0.12 + roar * 0.1, 0.2 + roar * 0.2, 1).multiplyScalar(flick);
    this.group.rotation.y = elapsed * 0.05;
    this.group.rotation.z = Math.sin(elapsed * 0.4) * 0.02;
  }
}

const FLEET: Palette[] = [
  { a: "#a3202c", b: "#f1dfbf", c: "#e8a02e" }, { a: "#0f6a6a", b: "#f3e6cf", c: "#e0562f" }, { a: "#5c2a6e", b: "#f0c98a", c: "#d8456a" },
  { a: "#d9661f", b: "#f5e8cd", c: "#23407f" }, { a: "#27507f", b: "#e9d9bb", c: "#c43a3a" }, { a: "#6d7a24", b: "#f4e7c8", c: "#c95a24" },
];

/** Festival de globos al amanecer: una docena a distintas distancias, en dos llamadas de dibujo. */
export class Fleet {
  readonly group = new THREE.Group();
  private readonly balloons: { x: number; y: number; z: number; s: number; phase: number }[] = [];
  private readonly cloth: THREE.InstancedMesh;
  private readonly cars: THREE.InstancedMesh;
  private readonly dummy = new THREE.Object3D();
  constructor() {
    const rng = makeRng(808), N = 17, geo = envelopeGeometry(16, 3, 20), a = new Float32Array(N * 3), b = new Float32Array(N * 3), c = new Float32Array(N * 3), ph = new Float32Array(N);
    const color = new THREE.Color();
    for (let i = 0; i < N; i++) {
      const p = FLEET[i % FLEET.length], angle = -1.2 + rng() * 3.6 + (i > 12 ? 2.4 : 0), r = 135 + rng() * 230;
      const y = i < 12 ? 16 + rng() * 92 : 205 + rng() * 170;
      this.balloons.push({ x: Math.sin(angle) * r, y, z: -Math.cos(angle) * r, s: 6 + rng() * 2.5, phase: rng() * 6.28 });
      color.set(p.a).toArray(a, i * 3); color.set(p.b).toArray(b, i * 3); color.set(p.c).toArray(c, i * 3); ph[i] = rng() * 6.28;
    }
    geo.setAttribute("aA", new THREE.InstancedBufferAttribute(a, 3)); geo.setAttribute("aB", new THREE.InstancedBufferAttribute(b, 3));
    geo.setAttribute("aC", new THREE.InstancedBufferAttribute(c, 3)); geo.setAttribute("aPhase", new THREE.InstancedBufferAttribute(ph, 1));
    this.cloth = new THREE.InstancedMesh(geo, clothMaterial(PLAYER_CLOTH, { instanced: true }), N);
    this.cars = new THREE.InstancedMesh(carGeometry(), new THREE.MeshStandardMaterial({ color: 0x7a4e2a, roughness: 0.9 }), N);
    this.cloth.frustumCulled = this.cars.frustumCulled = false;
    this.group.add(this.cloth, this.cars);
  }
  update(elapsed: number, eyeY: number): void {
    this.group.visible = eyeY < 480;
    if (!this.group.visible) return;
    const o = this.dummy;
    this.balloons.forEach((b, i) => {
      o.position.set(b.x + Math.sin(elapsed * 0.013 + b.phase) * 24, b.y + Math.sin(elapsed * 0.09 + b.phase * 2) * 3.2, b.z + Math.cos(elapsed * 0.011 + b.phase) * 20);
      o.rotation.set(0, b.phase + elapsed * 0.02, Math.sin(elapsed * 0.3 + b.phase) * 0.02);
      o.scale.setScalar(b.s); o.updateMatrix();
      this.cloth.setMatrixAt(i, o.matrix); this.cars.setMatrixAt(i, o.matrix);
    });
    this.cloth.instanceMatrix.needsUpdate = this.cars.instanceMatrix.needsUpdate = true;
  }
}
