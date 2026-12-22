// fx.ts — Partículas, explosiones, ondas de sonido y la voz hecha luz.
import * as THREE from "three";
import { glow, glowTexture, lit, rock, shared } from "./kit";
import { rng } from "./noise";

/** Partículas de ambiente (nieve, brasas, polvo, lluvia) que envuelven a la cámara. */
export interface AmbientSpec { count: number; color: string; size: number; fall: [number, number, number]; sway?: number; box?: [number, number, number]; twinkle?: number; streak?: number; power?: number; y?: number }

export function ambient(s: AmbientSpec, density: number): THREE.Points {
  const n = Math.round(s.count * density), r = rng(5), box = s.box ?? [60, 26, 60];
  const pos = new Float32Array(n * 3), seed = new Float32Array(n);
  for (let i = 0; i < n; i++) { pos[i * 3] = r() * box[0]; pos[i * 3 + 1] = r() * box[1]; pos[i * 3 + 2] = r() * box[2]; seed[i] = r(); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("seed", new THREE.BufferAttribute(seed, 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    uniforms: {
      uTime: shared.uTime, tGlow: { value: glowTexture() }, uColor: { value: new THREE.Color(s.color).multiplyScalar(s.power ?? 1) },
      uFall: { value: new THREE.Vector3(...s.fall) }, uBox: { value: new THREE.Vector3(...box) },
      uP: { value: new THREE.Vector4(s.size, s.sway ?? 0.5, s.twinkle ?? 0, s.streak ?? 0) }, uY: { value: s.y ?? 0 },
    },
    vertexShader: `uniform float uTime, uY; uniform vec3 uFall, uBox; uniform vec4 uP; attribute float seed; varying float vA;
      void main() {
        vec3 p = position + uFall * uTime * (0.6 + seed * 0.8);
        p.x += sin(uTime * (0.4 + seed) + seed * 40.0) * uP.y; p.z += cos(uTime * (0.3 + seed) + seed * 70.0) * uP.y;
        vec3 o = vec3(-uBox.x * 0.5, uY, -uBox.z + 8.0);
        p = mod(p, uBox) + o;
        vec4 mv = viewMatrix * vec4(p, 1.0); float d = -mv.z;
        vA = smoothstep(0.5, 3.0, d) * smoothstep(uBox.z, uBox.z * 0.55, d) * mix(1.0, 0.5 + 0.5 * sin(uTime * (2.0 + seed * 5.0) + seed * 90.0), uP.z);
        gl_PointSize = min(uP.x * (0.5 + seed) * 620.0 / max(d, 0.6), 60.0);
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform sampler2D tGlow; uniform vec3 uColor; uniform vec4 uP; varying float vA;
      void main() { vec2 q = gl_PointCoord; if (uP.w > 0.0) q.x = (q.x - 0.5) * uP.w + 0.5; if (q.x < 0.0 || q.x > 1.0) discard;
        gl_FragColor = vec4(uColor * texture2D(tGlow, q).r * vA, 1.0); }`,
  });
  const p = new THREE.Points(g, m);
  p.frustumCulled = false;
  return p;
}

const MAX = 1400;

/** Chispas y humo: la trayectoria se calcula en la gráfica a partir del instante de nacimiento. */
class Burst {
  readonly points: THREE.Points;
  private next = 0;
  private readonly a: Record<"position" | "vel" | "tint" | "info", THREE.BufferAttribute>;
  constructor(smoke: boolean) {
    const g = new THREE.BufferGeometry();
    const make = (n: number) => { const b = new THREE.BufferAttribute(new Float32Array(MAX * n), n); b.setUsage(THREE.DynamicDrawUsage); return b; };
    this.a = { position: make(3), vel: make(3), tint: make(3), info: make(4) };
    for (let i = 0; i < MAX; i++) this.a.info.setXYZW(i, -99, 1, 0, 0);
    for (const [k, v] of Object.entries(this.a)) g.setAttribute(k, v);
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, toneMapped: false,
      blending: smoke ? THREE.NormalBlending : THREE.AdditiveBlending,
      uniforms: { uTime: shared.uTime, tGlow: { value: glowTexture() }, tNoise: shared.tNoise },
      vertexShader: `uniform float uTime; attribute vec3 vel, tint; attribute vec4 info; varying vec3 vC; varying float vL; varying float vS;
        void main() { float age = uTime - info.x; float k = age / info.y; vL = k; vC = tint; vS = info.x;
          float drag = (1.0 - exp(-age * 2.2)) / 2.2;
          vec3 p = position + vel * drag + vec3(0.0, info.w * age * age, 0.0);
          vec4 mv = viewMatrix * vec4(p, 1.0);
          float s = info.z * ${smoke ? "(0.5 + k * 1.9)" : "(1.0 - k * 0.7)"};
          gl_PointSize = k < 0.0 || k > 1.0 ? 0.0 : min(s * 620.0 / max(-mv.z, 0.5), 260.0);
          gl_Position = k < 0.0 || k > 1.0 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * mv; }`,
      fragmentShader: `uniform sampler2D tGlow, tNoise; varying vec3 vC; varying float vL, vS;
        void main() { ${smoke
          ? "float n = texture2D(tNoise, gl_PointCoord * 0.35 + vS * 0.37).r; float r = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.2, r + (n - 0.5) * 0.9) * (1.0 - vL) * 0.5; gl_FragColor = vec4(vC * (0.6 + n * 0.6), a);"
          : "gl_FragColor = vec4(vC * texture2D(tGlow, gl_PointCoord).r * (1.0 - vL) * (1.0 - vL), 1.0);"} }`,
    }));
    this.points.frustumCulled = false;
    this.points.renderOrder = smoke ? 4 : 5;
  }
  emit(p: THREE.Vector3, v: THREE.Vector3, color: THREE.Color, size: number, life: number, lift = 0): void {
    const i = this.next; this.next = (i + 1) % MAX;
    this.a.position.setXYZ(i, p.x, p.y, p.z); this.a.vel.setXYZ(i, v.x, v.y, v.z);
    this.a.tint.setXYZ(i, color.r, color.g, color.b); this.a.info.setXYZW(i, shared.uTime.value, life, size, lift);
  }
  flush(): void { for (const b of Object.values(this.a)) b.needsUpdate = true; }
}

const rand = (s = 1) => (Math.random() * 2 - 1) * s;

/** Anillos que viajan: notas que suenan y ondas de choque. */
class Rings {
  readonly group = new THREE.Group();
  private readonly pool: { mesh: THREE.Mesh; t: number; life: number; from: THREE.Vector3; to: THREE.Vector3; r0: number; r1: number; power: number; color: THREE.Color }[] = [];
  constructor() {
    const g = new THREE.TorusGeometry(1, 0.018, 6, 72);
    for (let i = 0; i < 16; i++) {
      const mesh = new THREE.Mesh(g, lit("#ffffff", 1, 0.99)); mesh.visible = false; this.group.add(mesh);
      this.pool.push({ mesh, t: 1, life: 1, from: new THREE.Vector3(), to: new THREE.Vector3(), r0: 0, r1: 1, power: 1, color: new THREE.Color() });
    }
  }
  fire(from: THREE.Vector3, to: THREE.Vector3, r0: number, r1: number, life: number, color: THREE.ColorRepresentation, power: number, delay = 0, flat = false): void {
    const s = this.pool.find((q) => q.t >= q.life) ?? this.pool[0];
    s.t = -delay; s.life = life; s.from.copy(from); s.to.copy(to); s.r0 = r0; s.r1 = r1; s.power = power; s.color.set(color);
    s.mesh.rotation.set(flat ? Math.PI / 2 : 0, 0, 0);
    if (!flat && from.distanceToSquared(to) > 0.01) s.mesh.lookAt(s.mesh.position.copy(from).sub(to).add(s.mesh.position));
  }
  update(dt: number): void {
    for (const s of this.pool) {
      if (s.t >= s.life) { s.mesh.visible = false; continue; }
      s.t += dt; const k = s.t / s.life;
      s.mesh.visible = k > 0 && k < 1;
      if (!s.mesh.visible) continue;
      const e = 1 - (1 - k) * (1 - k);
      s.mesh.position.lerpVectors(s.from, s.to, k); s.mesh.scale.setScalar(s.r0 + (s.r1 - s.r0) * e);
      (s.mesh.material as THREE.MeshBasicMaterial).color.copy(s.color).multiplyScalar(s.power * (1 - k) * Math.min(1, k * 8));
    }
  }
  clear(): void { for (const s of this.pool) { s.t = s.life; s.mesh.visible = false; } }
}

const SHARDS = 46;

export class Effects {
  readonly group = new THREE.Group();
  readonly sparks = new Burst(false);
  readonly smoke = new Burst(true);
  readonly rings = new Rings();
  readonly light = new THREE.PointLight("#ffffff", 0, 60, 1.6);
  private readonly flash = glow("#ffffff", 1, 1);
  private flashPower = 0;
  private readonly shards: THREE.InstancedMesh;
  private readonly bits = Array.from({ length: SHARDS }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler(), w: new THREE.Vector3(), s: 0, life: 0 }));
  private readonly o = new THREE.Object3D();
  private readonly v = new THREE.Vector3();
  private readonly color = new THREE.Color();

  constructor() {
    this.shards = new THREE.InstancedMesh(rock(4, 0, 0.7), new THREE.MeshStandardMaterial({ color: "#777", roughness: 0.4, metalness: 0.6, flatShading: true }), SHARDS);
    this.shards.frustumCulled = false; this.shards.visible = false;
    this.flash.visible = false;
    this.group.add(this.smoke.points, this.sparks.points, this.rings.group, this.light, this.flash, this.shards);
  }

  explode(p: THREE.Vector3, colors: string[], shard: string, force = 1, gravity = -2.4): void {
    const v = this.v;
    for (let i = 0; i < 190 * force; i++) {
      v.set(rand(), rand(), rand()).normalize().multiplyScalar(3 + Math.random() ** 2 * 26 * force);
      this.color.set(colors[i % colors.length]).multiplyScalar(1.6 + Math.random() * 3.4);
      this.sparks.emit(p, v, this.color, 0.12 + Math.random() * 0.34, 0.5 + Math.random() * 1.3, gravity);
    }
    for (let i = 0; i < 9; i++) {
      v.set(rand(3), rand(3), rand(3));
      this.color.set(colors[i % 2]).multiplyScalar(1.1);
      this.sparks.emit(p, v, this.color, 3.4, 0.35 + Math.random() * 0.4);
    }
    for (let i = 0; i < 24 * force; i++) {
      v.set(rand(7), rand(5) + 1, rand(7));
      this.color.set(shard).lerp(new THREE.Color(colors[0]), 0.18).multiplyScalar(0.45);
      this.smoke.emit(p, v, this.color, 1.5 + Math.random() * 1.8, 1.2 + Math.random() * 1.5, 0.35);
    }
    this.sparks.flush(); this.smoke.flush();
    this.rings.fire(p, p, 0.4, 11 * force, 0.75, colors[0], 2.4, 0, true);
    this.rings.fire(p, p, 0.4, 7 * force, 0.55, colors[2] ?? "#fff", 2, 0.05);
    this.flash.position.copy(p); this.light.position.copy(p); this.light.color.set(colors[0]);
    (this.flash.material as THREE.SpriteMaterial).color.set(colors[0]).lerp(new THREE.Color("#fff"), 0.4);
    this.flashPower = 1; this.flash.scale.setScalar(15 * force);
    (this.shards.material as THREE.MeshStandardMaterial).color.set(shard);
    this.shards.visible = true;
    for (const b of this.bits) {
      b.p.copy(p).add(v.set(rand(), rand(), rand())); b.v.set(rand(), rand() + 0.35, rand()).normalize().multiplyScalar(5 + Math.random() * 13 * force);
      b.r.set(rand(3), rand(3), rand(3)); b.w.set(rand(9), rand(9), rand(9)); b.s = 0.1 + Math.random() ** 2 * 0.42; b.life = 1.2 + Math.random() * 1.1;
    }
    this.shardGravity = gravity * 4;
  }
  private shardGravity = -9;

  trail(p: THREE.Vector3, color: THREE.ColorRepresentation, size: number, spread: number, smoky: boolean): void {
    this.v.set(rand(spread), rand(spread), rand(spread));
    this.color.set(color).multiplyScalar(1.5);
    this.sparks.emit(p, this.v, this.color, size, 0.35 + Math.random() * 0.35);
    if (smoky) { this.color.set("#4a4642"); this.smoke.emit(p, this.v, this.color, size * 1.6, 0.9, 0.4); }
  }
  flush(): void { this.sparks.flush(); this.smoke.flush(); }

  update(dt: number): void {
    this.rings.update(dt);
    this.flashPower = Math.max(0, this.flashPower - dt * 3.2);
    this.flash.visible = this.flashPower > 0.01;
    (this.flash.material as THREE.SpriteMaterial).opacity = this.flashPower ** 2;
    this.light.intensity = this.flashPower * 420;
    if (!this.shards.visible) return;
    let alive = false;
    this.bits.forEach((b, i) => {
      b.life -= dt; b.v.y += this.shardGravity * dt; b.v.multiplyScalar(1 - dt * 0.6); b.p.addScaledVector(b.v, dt);
      b.r.x += b.w.x * dt; b.r.y += b.w.y * dt; b.r.z += b.w.z * dt;
      alive ||= b.life > 0;
      this.o.position.copy(b.p); this.o.rotation.copy(b.r); this.o.scale.setScalar(b.s * Math.max(0, Math.min(1, b.life * 2)));
      this.o.updateMatrix(); this.shards.setMatrixAt(i, this.o.matrix);
    });
    this.shards.instanceMatrix.needsUpdate = true;
    this.shards.visible = alive;
  }
}

export interface VoiceState { listening: boolean; voiced: boolean; cents: number; onPitch: boolean; hold: number; charged: boolean; flying: boolean; locked: boolean }

const SEG = 72, STRANDS = 3;

/**
 * La voz del alumno, visible. Un listón sale del vehículo hacia el anillo de mira:
 * sube si va alto, baja si va bajo y cruza el centro cuando está afinada. El arco del
 * anillo es la carga. Muestra lo mismo que el afinador (±50 cents), nunca más.
 */
export class VoiceBeam {
  readonly group = new THREE.Group();
  private readonly ring: THREE.Mesh;
  private readonly arc: THREE.Mesh;
  private readonly halo = glow("#ffffff", 3.4, 0.5);
  private readonly orb = glow("#ffffff", 1, 1.4);
  private readonly ribbon: THREE.Mesh;
  private readonly lane: THREE.Mesh;
  private readonly history = new Float32Array(SEG).fill(0);
  private readonly energy = new Float32Array(SEG).fill(0);
  private offset = 0;
  private level = 0;
  private clock = 0;
  private readonly accent = new THREE.Color("#fff");
  private readonly warm = new THREE.Color("#ffe9cf");
  private readonly tint = new THREE.Color();
  readonly distance = 9;

  constructor() {
    this.ring = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.022, 8, 96), lit("#ffffff", 1, 0.99));
    this.arc = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.062, 10, 120), lit("#ffffff", 1, 0.99));
    this.arc.rotation.z = Math.PI / 2; this.arc.scale.x = -1;
    const g = new THREE.BufferGeometry();
    const n = SEG * 2 * STRANDS;
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("edge", new THREE.BufferAttribute(new Float32Array(n * 2), 2).setUsage(THREE.DynamicDrawUsage));
    const idx: number[] = [];
    for (let s = 0; s < STRANDS; s++) for (let i = 0; i < SEG - 1; i++) { const a = (s * SEG + i) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.setIndex(idx);
    this.ribbon = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
      uniforms: { uColor: { value: new THREE.Color() } },
      vertexShader: "attribute vec2 edge; varying vec2 vE; void main() { vE = edge; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform vec3 uColor; varying vec2 vE; void main() { float c = 1.0 - abs(vE.x); gl_FragColor = vec4((uColor * pow(c, 1.6) + vec3(1.0) * pow(c, 7.0) * 0.9) * vE.y, 1.0); }",
    }));
    this.ribbon.frustumCulled = false;
    this.lane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, -0.5), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
      uniforms: { uColor: { value: new THREE.Color() }, uTime: shared.uTime },
      vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 uColor; uniform float uTime; varying vec2 vUv;
        void main() { float x = abs(vUv.x - 0.5) * 2.0; float d = vUv.y; float dash = smoothstep(0.35, 0.6, fract(d * 22.0 - uTime * 1.4));
          float a = (pow(1.0 - x, 3.0) * 0.35 + smoothstep(0.16, 0.0, x) * dash) * smoothstep(0.0, 0.1, d) * (1.0 - d);
          gl_FragColor = vec4(uColor * a, 1.0); }`,
    }));
    this.lane.scale.set(0.8, 1, 40);
    // Marcas de la línea de afinación, a los lados del anillo.
    for (const x of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.035, 0.02), this.ring.material as THREE.Material); m.position.x = x * 1.42; this.ring.add(m); }
    this.group.add(this.lane, this.ribbon, this.ring, this.arc, this.halo, this.orb);
  }

  setAccent(color: string): void { this.accent.set(color); }

  /** `muzzle` llega en el espacio del grupo (que ya gira con la mira). */
  update(dt: number, s: VoiceState, muzzle: THREE.Vector3, y: number, laneY: number): void {
    this.clock += dt;
    const active = s.listening && !s.charged && !s.flying;
    const target = s.voiced && active ? THREE.MathUtils.clamp(s.cents / 50, -1, 1) * 0.95 : 0;
    this.offset += (target - this.offset) * (1 - Math.exp(-dt * 13));
    this.level += ((s.voiced && active ? 1 : 0) - this.level) * (1 - Math.exp(-dt * 9));
    // La voz avanza por el listón: lo que se cantó hace un instante ya va más adelante.
    this.clockSteps += dt * 110;
    while (this.clockSteps >= 1) {
      this.clockSteps -= 1;
      this.history.copyWithin(1, 0); this.energy.copyWithin(1, 0);
      this.history[0] = this.offset; this.energy[0] = this.level;
    }
    this.history[0] = this.offset; this.energy[0] = this.level;

    this.tint.copy(this.warm).lerp(this.accent, s.onPitch ? 1 : 0.15);
    const uniforms = (this.ribbon.material as THREE.ShaderMaterial).uniforms;
    uniforms.uColor.value.lerp(this.tint.clone().multiplyScalar(s.onPitch ? 2.2 : 1), 1 - Math.exp(-dt * 10));
    const pos = this.ribbon.geometry.attributes.position as THREE.BufferAttribute;
    const edge = this.ribbon.geometry.attributes.edge as THREE.BufferAttribute;
    const D = this.distance;
    // Onda que cruza el anillo de lado a lado: su altura es la afinación.
    const R = 1.2, half = Math.sqrt(Math.max(0.05, R * R - this.offset * this.offset));
    for (let i = 0; i < SEG; i++) {
      const u = (i / (SEG - 1)) * 2 - 1, env = 1 - u * u, amp = (s.onPitch ? 0.1 : 0.19) * env * this.level;
      const yy = y + this.offset + Math.sin(u * 13 - this.clock * 16) * amp + Math.sin(u * 27 + this.clock * 23) * amp * 0.35;
      const j = (SEG + i) * 2, w = 0.075 * (0.35 + env * 0.65);
      pos.setXYZ(j, u * half, yy - w, -D); pos.setXYZ(j + 1, u * half, yy + w, -D);
      edge.setXY(j, -1, this.level * 1.25); edge.setXY(j + 1, 1, this.level * 1.25);
    }
    for (const k of [0, 2]) for (let i = 0; i < SEG; i++) {
      const u = i / (SEG - 1), e = this.energy[i], ease = u * u * (3 - 2 * u);
      const wob = Math.sin(u * 15 - this.clock * 11 + k * 2.1) * 0.11 * (1 - u * 0.6) * (0.3 + e) * (k ? 1 : 0.35);
      const x = muzzle.x * (1 - ease) + Math.cos(u * 11 - this.clock * 7 + k * 2.6) * 0.09 * (k ? 1 : 0.2) * Math.sin(u * Math.PI);
      const yy = muzzle.y + (y - muzzle.y) * ease + this.history[i] * ease + wob * Math.sin(u * Math.PI);
      const z = muzzle.z + (-D - muzzle.z) * u;
      const w = (k ? 0.045 : 0.15) * (0.4 + 0.6 * Math.sin(Math.min(1, u * 1.2) * Math.PI * 0.5));
      const j = (k * SEG + i) * 2, a = e * (k ? 0.75 : 1) * Math.min(1, u * 9);
      // Cinta inclinada para verse desde la cámara, que mira de atrás y arriba.
      pos.setXYZ(j, x - w, yy + w * 0.5, z); pos.setXYZ(j + 1, x + w, yy + w * 0.5, z);
      edge.setXY(j, -1, a); edge.setXY(j + 1, 1, a);
    }
    pos.needsUpdate = true; edge.needsUpdate = true;

    const breathe = 0.5 + 0.5 * Math.sin(this.clock * 2.2);
    const ringOn = active ? 1 : 0;
    this.ringK += (ringOn - this.ringK) * (1 - Math.exp(-dt * 7));
    for (const m of [this.ring, this.arc, this.halo]) { m.position.set(0, y, -D); m.visible = this.ringK > 0.01; }
    const size = 0.5 + 0.5 * this.ringK;
    this.ring.scale.setScalar(size);
    this.arc.scale.set(-size, size, 1);
    (this.ring.material as THREE.MeshBasicMaterial).color.copy(this.tint).multiplyScalar(this.ringK * (s.onPitch ? 1.8 : 0.45 + breathe * 0.2));
    (this.arc.material as THREE.MeshBasicMaterial).color.copy(this.accent).multiplyScalar(this.ringK * 3);
    this.arc.geometry.setDrawRange(0, Math.floor(s.hold * 120) * 6 * 10 > 0 ? this.arcRange(s.hold) : 0);
    (this.halo.material as THREE.SpriteMaterial).color.copy(this.accent).multiplyScalar(this.ringK * (0.1 + s.hold * 0.5));

    // Carga reunida en la boca del arma.
    const load = s.flying ? 0 : s.charged ? 1 : s.hold * 0.6;
    this.orbK += (load - this.orbK) * (1 - Math.exp(-dt * 12));
    this.orb.visible = this.orbK > 0.02; this.orb.position.copy(muzzle);
    this.orb.scale.setScalar((s.charged ? 1.9 + breathe * 0.35 : 1.5) * this.orbK + 0.01);
    (this.orb.material as THREE.SpriteMaterial).color.copy(this.accent).multiplyScalar(1.6 * this.orbK);

    this.lane.position.set(0, laneY, -1.8);
    this.laneK += ((s.listening && !s.flying ? (s.locked ? 1 : 0.38) : 0) - this.laneK) * (1 - Math.exp(-dt * 8));
    (this.lane.material as THREE.ShaderMaterial).uniforms.uColor.value.copy(this.accent).multiplyScalar(this.laneK);
    this.lane.visible = this.laneK > 0.01;
  }
  private clockSteps = 0;
  private ringK = 0;
  private orbK = 0;
  private laneK = 0;
  private arcRange(hold: number): number {
    // El toro se indexa por anillo radial: lo reordenamos una vez para que el arco crezca en orden.
    if (!this.arcSorted) {
      const g = this.arc.geometry, idx = g.index!, src = Array.from(idx.array), tub = 120, rad = 10, out: number[] = [];
      for (let i = 0; i < tub; i++) for (let j = 0; j < rad; j++) { const k = (j * tub + i) * 6; out.push(...src.slice(k, k + 6)); }
      g.setIndex(out); this.arcSorted = true;
    }
    return Math.floor(hold * 120) * 60;
  }
  private arcSorted = false;
}
