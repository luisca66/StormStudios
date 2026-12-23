// cockpit.ts — La cabina: una esfera de cristal con costillas finas de latón, pensada por y para
// la música. Se dibuja sobre el mundo, en su propia escena y con sus propias luces.
//
//   · Vitrina de luz: un frasco por captura de la cuota. La luz del acorde viaja desde el mar
//     hasta su frasco y se queda. Abajo, donde ya no hay sol, esa colección alumbra la cabina.
//   · Diapasón colgante: se mece con la nave y vibra cuando una criatura canta.
//   · Relojes reales: sonar, profundímetro de aguja y brújula de bola.
//   · Dos columnas de cristal: hondura recorrida, y racha / oxígeno / casco según el modo.
//
// Nada aquí delata la respuesta: los frascos y el diapasón responden al hecho de que suena un
// acorde, nunca a qué notas lleva.

import * as THREE from "three";
import type { GameMode } from "@/config";
import { Sonar, type SonarBlip } from "@/ui/sonar";
import { mood, WATER } from "./art/water";
import { CABIN, CabinReflections, PartBin, cabinMaterials, glassMaterial, rod, sweep, turned, type Frame } from "./cabin-kit";
import { DepthDial, canvasTexture, compassTexture, dialAngle, worldFraction, zoneColor } from "./cabin-instruments";
import { getGlowTexture } from "./creatures/halo";

const H = Math.tan(Math.PI / 6); // media altura de pantalla a distancia 1
const NARROW_ASPECT = 1.1;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Rectángulo en píxeles CSS del viewport. */
export interface ScreenRect { x: number; y: number; width: number; height: number }
export interface CockpitLayout {
  /** Pantalla estrecha: sin relojes, el HUD usa su disposición compacta. */
  narrow: boolean;
  answers?: ScreenRect;
}

export interface ShipMotion { yaw: number; look: number; turn: number; forward: number; vertical: number }

interface Orb { time: number; from: THREE.Vector3; mid: THREE.Vector3; slot: number; color: THREE.Color; sprite: THREE.Sprite; core: THREE.Sprite }

export class Cockpit {
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(60, 1, 0.05, 6);
  private rig = new THREE.Group();
  private body: THREE.Group | null = null;
  private materials = cabinMaterials();
  private reflections: CabinReflections;
  private current: CockpitLayout = { narrow: false };
  private halfW = 1;
  private resizeTimer = 0;

  // Luces
  private hemi = new THREE.HemisphereLight(0xffffff, 0x000000, 1);
  private key = new THREE.DirectionalLight(0xffffff, 1);
  private warm = [new THREE.PointLight(0xffc596, 0, 2.2, 1.6), new THREE.PointLight(0xffc596, 0, 2.2, 1.6)];
  private vialLight = new THREE.PointLight(0xffffff, 0, 1.3, 1.5);
  private songLight = new THREE.PointLight(0xffffff, 0, 3, 1.4);

  // Relojes
  readonly dial = new DepthDial();
  private sonar: Sonar;
  private sonarTexture: THREE.CanvasTexture;
  private sonarClock = 0;
  private needle = new THREE.Group();
  private needleAt = 0;
  private compass = new THREE.Group();
  private compassMaterial: THREE.MeshBasicMaterial;
  private lit: { material: THREE.MeshBasicMaterial; gain: number }[] = [];
  private filaments = new THREE.MeshBasicMaterial({ color: 0xffb066 });

  // Columnas
  private columns: { liquid: THREE.Mesh; material: THREE.ShaderMaterial; level: number; target: number }[] = [];

  // Diapasón
  private fork = new THREE.Group();
  private tines: THREE.Mesh[] = [];
  private forkSwing = new THREE.Vector2();
  private forkSpeed = new THREE.Vector2();
  private forkGlow: THREE.Sprite;

  // Vitrina
  private vials: { position: THREE.Vector3; scale: number; fill: number; target: number; color: THREE.Color; pop: number }[] = [];
  private vialGroup = new THREE.Group();
  private liquid: THREE.InstancedMesh | null = null;
  private orbs: Orb[] = [];
  private quota = { current: 0, total: 20 };
  private pending = new Set<number>();

  private song = 0;
  private songColor = new THREE.Color(0xffffff);
  private jolt = 0;
  private arrive = 0;
  private wanted = 0;
  private power = 0;
  private elapsed = 0;
  private mode: GameMode = "EXPEDITION";
  private motionSmooth = { turn: 0, forward: 0, vertical: 0 };

  /** main.ts coloca aquí los botones de respuesta. */
  onLayout: ((layout: CockpitLayout) => void) | null = null;
  /** La luz llegó a su frasco (para el sonido). */
  onLightStored: (() => void) | null = null;

  constructor(renderer: THREE.WebGLRenderer) {
    this.reflections = new CabinReflections(renderer);
    const sonarCanvas = document.createElement("canvas");
    sonarCanvas.width = sonarCanvas.height = 320;
    this.sonar = new Sonar(sonarCanvas);
    this.sonarTexture = canvasTexture(sonarCanvas);
    this.compassMaterial = new THREE.MeshBasicMaterial({ map: compassTexture() });
    this.forkGlow = this.glow(0xffffff, 0.2);
    this.scene.add(this.rig, this.hemi, this.key, this.key.target);
    this.key.position.set(0.3, 1, -0.55);
    this.rig.add(...this.warm, this.vialLight, this.songLight, this.vialGroup, this.fork, this.compass);
    this.songLight.position.set(0, 0.05, -1.35);
  }

  get layout(): CockpitLayout { return this.current; }
  /** 0 = fuera de cuadro (menú), 1 = a bordo. */
  get presence(): number { return this.arrive; }

  /** Punto de pantalla (−1…1) a distancia d. */
  private at(u: number, v: number, d: number): THREE.Vector3 { return V(u * this.halfW * d, v * H * d, -d); }

  resize(width: number, height: number): void {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    const narrow = this.camera.aspect < NARROW_ASPECT;
    const px = (u0: number, u1: number, v0: number, v1: number): ScreenRect => ({
      x: (u0 + 1) / 2 * width, y: (1 - v1) / 2 * height, width: (u1 - u0) / 2 * width, height: (v1 - v0) / 2 * height,
    });
    this.current = narrow ? { narrow } : { narrow, answers: px(-0.53, 0.53, -0.985, -0.69) };
    this.onLayout?.(this.current);
    // Rehacer la geometría cuesta: durante el arrastre de la ventana se espera a que pare.
    window.clearTimeout(this.resizeTimer);
    const build = () => { this.halfW = H * width / height; this.build(narrow); };
    if (!this.body) build(); else this.resizeTimer = window.setTimeout(build, 140);
  }

  // ---------- Construcción ----------
  private ring(scale: number, z: number, dy = 0): (t: number) => Frame {
    const rx = this.halfW * (this.current.narrow ? 0.9 : 0.815), ry = H * 0.9, e = 2 / 2.5;
    const point = (a: number) => {
      const c = Math.cos(a), s = Math.sin(a);
      return V(Math.sign(c) * Math.abs(c) ** e * rx * scale, Math.sign(s) * Math.abs(s) ** e * ry * scale + H * 0.06 + dy, z);
    };
    return (t) => {
      const a = t * Math.PI * 2, p = point(a), tangent = point(a + 0.01).sub(point(a - 0.01)).normalize();
      return { p, out: V(tangent.y, -tangent.x, 0), up: V(0, 0, 1) };
    };
  }

  private build(narrow: boolean): void {
    this.body?.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); });
    this.body?.removeFromParent();
    this.lit = []; this.columns = [];
    const bin = new PartBin(), extras = new THREE.Group();

    this.buildFrame(bin, narrow);
    this.buildConsole(bin, narrow);
    if (!narrow) {
      this.buildDial(bin, extras, -1);
      this.buildDial(bin, extras, 1);
      this.buildColumn(bin, extras, -1);
      this.buildColumn(bin, extras, 1);
    }
    this.buildCompass(bin, narrow);
    this.buildFork(bin, narrow);
    if (!narrow) for (const side of [-1, 1]) {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.011, 20, 12), this.filaments);
      bulb.position.copy(this.at(side * 0.7, 0.93, 0.9)).add(V(0, -0.013, 0));
      extras.add(bulb);
    }

    this.body = bin.build(this.materials);
    this.body.add(extras);
    this.rig.add(this.body);
    this.warm[0].position.copy(this.at(-0.62, 0.62, 0.62));
    this.warm[1].position.copy(this.at(0.62, 0.62, 0.62));
    this.buildVials();
  }

  /** Aro del gran ventanal, meridianos y remaches. */
  private buildFrame(bin: PartBin, narrow: boolean): void {
    const ring = this.ring(1, -1);
    bin.add("brass", sweep([[0.0035, -0.012], [0.0035, 0.008], [0.0065, 0.014], [0.012, 0.016], [0.0195, 0.013], [0.0235, 0.005], [0.0235, -0.03]], ring, 160));
    bin.add("rubber", sweep([[0.0015, -0.012], [0.0015, 0.003], [0.0035, 0.006]], ring, 160));
    const rivets = 52;
    for (let i = 0; i < rivets; i++) {
      const f = ring((i + 0.5) / rivets), p = f.p.addScaledVector(f.out, 0.0125);
      bin.add("brass", new THREE.SphereGeometry(0.003, 8, 5), new THREE.Matrix4().makeTranslation(p.x, p.y, p.z + 0.0155));
    }
    // Meridianos: nacen del aro y se pierden detrás del piloto siguiendo la esfera.
    for (const deg of narrow ? [48, 90, 132] : [14, 38, 62, 90, 118, 142, 166, -16, 196]) {
      const t = ((deg + 360) % 360) / 360, a = this.ring(1.015, -1)(t).p, b = this.ring(1.22, -0.93)(t).p, c = this.ring(1.4, -0.8)(t).p, d = this.ring(1.58, -0.6)(t).p;
      bin.add("brass", rod([a, b, c, d], 0.0046, 20, 8));
      const collar = new THREE.CylinderGeometry(0.0075, 0.0095, 0.02, 14);
      const m = new THREE.Matrix4().compose(a.clone().lerp(b, 0.08), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()), V(1, 1, 1));
      bin.add("bronze", collar, m);
    }
    // Lámparas de filamento bajo el dosel.
    if (!narrow) for (const side of [-1, 1]) {
      const p = this.at(side * 0.7, 0.93, 0.9);
      bin.add("brass", turned([[0, 0.012], [0.02, 0.012], [0.026, 0.004], [0.026, -0.012], [0.016, -0.02]], 28).rotateX(Math.PI / 2), new THREE.Matrix4().makeTranslation(p.x, p.y, p.z));
    }
  }

  /** Borde superior de la consola: sube suavemente hacia los lados y abraza al piloto. */
  private deck(u: number): THREE.Vector3 {
    return V(u * this.halfW * 0.92, -0.352 + 0.026 * u * u, -0.92 + 0.12 * u * u);
  }

  private buildConsole(bin: PartBin, narrow: boolean): void {
    const path = (t: number): Frame => ({ p: this.deck((t * 2 - 1) * 1.3), out: V(0, 0, 1), up: V(0, 1, 0) });
    bin.add("leather", sweep([[0, -0.08], [0, 0], [0.005, 0.01], [0.016, 0.0165], [0.032, 0.018], [0.047, 0.013], [0.056, 0.002], [0.058, -0.008]], path, 72));
    bin.add("brass", sweep([[0.058, -0.008], [0.0625, -0.005], [0.066, -0.01], [0.064, -0.017]], path, 72));
    bin.add("enamel", sweep([[0.064, -0.017], [0.1, -0.05], [0.2, -0.17], [0.26, -0.34]], path, 72));
    // Costura del cuero.
    for (let i = -46; i <= 46; i++) {
      const p = this.deck(i / 46 * 1.05);
      bin.add("brass", new THREE.CapsuleGeometry(0.0011, 0.007, 2, 5).rotateZ(Math.PI / 2 + 0.25), new THREE.Matrix4().makeTranslation(p.x, p.y + 0.0085, p.z + 0.0515));
    }
    if (narrow) return;
    // Hueco de las respuestas: placa oscura con filete de latón.
    const c = [this.at(-0.545, -0.675, 0.8), this.at(0.545, -0.675, 0.8), this.at(0.545, -1.1, 0.72), this.at(-0.545, -1.1, 0.72)];
    const plate = new THREE.BufferGeometry().setFromPoints([c[0], c[3], c[1], c[1], c[3], c[2]]);
    plate.computeVertexNormals();
    bin.add("enamel", plate);
    bin.add("brass", rod([c[3], c[0].clone().lerp(c[3], 0.12), c[0].clone().lerp(c[1], 0.02), c[0].clone().lerp(c[1], 0.98), c[1].clone().lerp(c[2], 0.12), c[2]], 0.0028, 90, 6));
  }

  private lookAtPilot(p: THREE.Vector3, amount = 0.75): THREE.Matrix4 {
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), p.clone().negate().normalize());
    return new THREE.Matrix4().compose(p, new THREE.Quaternion().slerp(q, amount), V(1, 1, 1));
  }

  private screen(map: THREE.Texture, radius: number, gain: number): THREE.Mesh {
    const material = new THREE.MeshBasicMaterial({ map });
    this.lit.push({ material, gain });
    return new THREE.Mesh(new THREE.CircleGeometry(radius, 64), material);
  }

  /** Relojes grandes: sonar a babor, profundímetro a estribor. */
  private buildDial(bin: PartBin, extras: THREE.Group, side: -1 | 1): void {
    const R = 0.146, p = this.at(side * 0.775, -0.6, 0.62), m = this.lookAtPilot(p, 0.12).scale(V(0.775, 0.775, 0.775));
    bin.add("brass", turned([[R * 0.93, 0.004], [R * 0.95, 0.017], [R * 0.99, 0.022], [R * 1.045, 0.019], [R * 1.075, 0.008], [R * 1.075, -0.006]], 72), m);
    bin.add("bronze", turned([[R * 1.075, -0.006], [R * 1.13, -0.012], [R * 1.15, -0.03], [R * 1.05, -0.09], [R * 0.7, -0.14]], 72), m);
    bin.add("void", turned([[R * 0.86, 0.0005], [R * 0.93, 0.0045]], 64), m);
    // Moleteado del bisel.
    for (let i = 0; i < 48; i++) {
      const a = i / 48 * Math.PI * 2;
      bin.add("brass", new THREE.CapsuleGeometry(0.0021, 0.011, 2, 5).rotateX(Math.PI / 2), new THREE.Matrix4().multiplyMatrices(m, new THREE.Matrix4().makeTranslation(Math.cos(a) * R * 1.078, Math.sin(a) * R * 1.078, 0)));
    }
    const holder = new THREE.Group();
    holder.applyMatrix4(m);
    holder.add(this.screen(side < 0 ? this.sonarTexture : this.dial.texture, R * 0.92, side < 0 ? 1.25 : 1.05));
    if (side > 0) {
      const shape = new THREE.Shape();
      shape.moveTo(-0.0016, 0.066); shape.lineTo(0, R * 0.84); shape.lineTo(0.0016, 0.066); shape.closePath();
      this.needle.clear();
      this.needle.add(new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({ color: 0xff7a4a })));
      this.needle.position.z = 0.006;
      holder.add(this.needle);
    }
    const glass = new THREE.Mesh(new THREE.SphereGeometry(R * 1.9, 40, 10, 0, Math.PI * 2, 0, 0.51).rotateX(Math.PI / 2), glassMaterial(0.45, 900));
    glass.position.z = 0.02 - R * 1.9 * Math.cos(0.5);
    glass.renderOrder = 5;
    holder.add(glass);
    extras.add(holder);
  }

  /** Columna de cristal con líquido luminoso y graduación de latón. */
  private buildColumn(bin: PartBin, extras: THREE.Group, side: -1 | 1): void {
    const bottom = this.at(side * 0.93, -0.08, 0.93), top = this.at(side * 0.93, 0.5, 0.93), length = top.y - bottom.y, mid = bottom.clone().lerp(top, 0.5);
    for (const [p, flip] of [[bottom, 1], [top, -1]] as const) {
      bin.add("brass", new THREE.LatheGeometry([[0, -0.014], [0.008, -0.014], [0.014, -0.007], [0.0145, 0.004], [0.0115, 0.008]].map(([r, y]) => new THREE.Vector2(r, y * flip)), 24), new THREE.Matrix4().makeTranslation(p.x, p.y, p.z));
      const joint = this.at(side * 0.855, p.y / H / 0.98, 0.985);
      bin.add("brass", rod([p, p.clone().lerp(joint, 0.5).add(V(0, 0.006 * flip, 0)), joint], 0.0032, 10, 6));
    }
    for (let i = 0; i <= 10; i++) bin.add("brass", new THREE.BoxGeometry(i % 5 ? 0.006 : 0.011, 0.0011, 0.001), new THREE.Matrix4().makeTranslation(mid.x - side * 0.0165, bottom.y + length * (0.05 + 0.09 * i), mid.z + 0.004));
    const material = new THREE.ShaderMaterial({
      uniforms: { uColor: { value: new THREE.Color(zoneColor(1)) }, uLevel: { value: 0 }, uTime: { value: 0 }, uGain: { value: 1 } },
      vertexShader: "varying vec2 vUv; varying vec3 vN; void main() { vUv = uv; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `varying vec2 vUv; varying vec3 vN; uniform vec3 uColor; uniform float uLevel, uTime, uGain;
        void main() { float top = uLevel + sin(vUv.x * 12.6 + uTime * 2.0) * 0.004; if (vUv.y > top) discard;
          float core = pow(abs(normalize(vN).z), 1.5), rise = smoothstep(0.93, 1.0, sin(vUv.y * 60.0 - uTime * 2.4 + sin(vUv.x * 25.0) * 1.5));
          gl_FragColor = vec4(uColor * (0.22 + core * 0.95 + rise * 0.5 + smoothstep(0.03, 0.0, top - vUv.y) * 1.2) * uGain, 1.0); }`,
    });
    const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.0072, 0.0072, length, 16, 1, true), material);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.0105, 0.0105, length, 20, 1, true), glassMaterial(1.1));
    liquid.position.copy(mid); glass.position.copy(mid); glass.renderOrder = 5;
    extras.add(liquid, glass);
    this.columns.push({ liquid, material, level: 0, target: 0 });
  }

  private buildCompass(bin: PartBin, narrow: boolean): void {
    const p = this.at(0, narrow ? 0.9 : 0.835, 0.93), r = 0.033;
    this.compass.clear();
    this.compass.position.copy(p);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(r * 0.84, 40, 24), this.compassMaterial);
    this.compass.add(ball);
    const glass = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), glassMaterial(0.9));
    glass.position.copy(p); glass.renderOrder = 6;
    const lubber = new THREE.Mesh(new THREE.PlaneGeometry(0.0013, r * 0.9), new THREE.MeshBasicMaterial({ color: 0xff7a4a }));
    lubber.position.set(p.x, p.y, p.z + r * 0.93);
    const fixed = new THREE.Group(); fixed.add(glass, lubber);
    this.compass.userData.fixed?.removeFromParent();
    this.compass.userData.fixed = fixed;
    this.rig.add(fixed);
    const at = new THREE.Matrix4().makeTranslation(p.x, p.y, p.z);
    bin.add("brass", new THREE.TorusGeometry(r * 1.06, 0.0024, 10, 48).rotateX(Math.PI / 2 + 0.2), at);
    bin.add("brass", new THREE.TorusGeometry(r * 1.12, 0.0018, 8, 40, Math.PI), at);
    bin.add("bronze", new THREE.CylinderGeometry(0.004, 0.007, 0.06, 12), new THREE.Matrix4().makeTranslation(p.x, p.y + r * 1.1 + 0.03, p.z));
  }

  /** Diapasón de acero colgado de un hilo: el corazón musical de la nave. */
  private buildFork(bin: PartBin, narrow: boolean): void {
    this.fork.clear(); this.tines = [];
    this.fork.scale.setScalar(1.75);
    if (narrow) return;
    const hook = this.at(-0.36, 0.97, 0.93);
    this.fork.position.copy(hook);
    bin.add("brass", new THREE.TorusGeometry(0.006, 0.0016, 8, 20), new THREE.Matrix4().makeTranslation(hook.x, hook.y, hook.z));
    const steel = this.materials.steel, thread = new THREE.Mesh(new THREE.CylinderGeometry(0.0006, 0.0006, 0.05, 5), this.materials.brass);
    thread.position.y = -0.03;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0028, 0.036, 12), steel);
    stem.position.y = -0.073;
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.0042, 16, 10), this.materials.brass);
    bead.position.y = -0.056;
    this.fork.add(thread, stem, bead);
    for (const s of [-1, 1]) {
      // Origen en la horquilla: al vibrar, la punta se abre y la base queda quieta.
      const tine = new THREE.Mesh(rod([V(0, 0, 0), V(s * 0.0065, -0.0025, 0), V(s * 0.0098, -0.012, 0), V(s * 0.0098, -0.04, 0), V(s * 0.0098, -0.082, 0)], 0.0025, 28, 10), steel);
      tine.position.y = -0.09;
      this.fork.add(tine);
      this.tines.push(tine);
    }
    this.forkGlow.position.y = -0.14;
    this.fork.add(this.forkGlow);
  }

  // ---------- Vitrina de luz ----------
  private buildVials(): void {
    this.vialGroup.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); });
    this.vialGroup.clear();
    const total = this.quota.total, narrow = this.current.narrow, span = narrow ? 0.86 : 0.53;
    const reach = this.halfW * 0.88 * span * 2, step = Math.min(0.078, reach / total), scale = THREE.MathUtils.clamp(step / 0.04, 0.55, 1.35);
    const previous = this.vials;
    this.vials = Array.from({ length: total }, (_, i) => {
      const x = (i - (total - 1) / 2) * step, p = this.deck(x / (this.halfW * 0.92));
      const old = previous.length === total ? previous[i] : undefined;
      return { position: V(x, p.y + 0.0175, p.z + 0.027), scale, fill: old?.fill ?? 0, target: old?.target ?? 0, color: old?.color ?? new THREE.Color(0xffffff), pop: 0 };
    });
    const m = new THREE.Matrix4(), place = (geometry: THREE.BufferGeometry, material: THREE.Material) => {
      const mesh = new THREE.InstancedMesh(geometry, material, total);
      this.vials.forEach((v, i) => mesh.setMatrixAt(i, m.compose(v.position, new THREE.Quaternion(), V(v.scale, v.scale, v.scale))));
      mesh.frustumCulled = false;
      this.vialGroup.add(mesh);
      return mesh;
    };
    const lathe = (points: [number, number][]) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), 18);
    place(lathe([[0, 0], [0.0125, 0], [0.0135, 0.003], [0.0135, 0.007], [0.0115, 0.009]]), this.materials.brass);
    place(lathe([[0.0068, 0.05], [0.0082, 0.051], [0.0082, 0.057], [0.004, 0.0605], [0.0022, 0.064], [0, 0.0645]]), this.materials.brass);
    this.liquid = place(lathe([[0, 0.0095], [0.0082, 0.0095], [0.0088, 0.014], [0.0088, 0.036], [0.0064, 0.042], [0, 0.043]]), new THREE.MeshBasicMaterial());
    this.vials.forEach((_, i) => this.liquid!.setColorAt(i, new THREE.Color(0, 0, 0)));
    const glass = place(lathe([[0.0112, 0.008], [0.0112, 0.037], [0.0095, 0.043], [0.0068, 0.047], [0.0068, 0.051]]), glassMaterial(1));
    glass.renderOrder = 6;
    // Dos barandas finas que los unen.
    const first = this.vials[0].position, last = this.vials[total - 1].position;
    for (const y of [0.0052, 0.044]) {
      const pts = Array.from({ length: 13 }, (_, i) => {
        const x = THREE.MathUtils.lerp(first.x - 0.02, last.x + 0.02, i / 12), p = this.deck(x / (this.halfW * 0.92));
        return V(x, p.y + 0.0175 + y * scale, p.z + 0.027 - 0.0115 * scale);
      });
      this.vialGroup.add(new THREE.Mesh(rod(pts, 0.0012, 60, 6), this.materials.brass));
    }
    this.vialLight.position.copy(this.deck(0)).add(V(0, 0.075, 0.13));
  }

  setQuota(current: number, total: number): void {
    const rebuilt = total !== this.quota.total;
    this.quota = { current, total };
    if (rebuilt && this.body) { this.vials = []; this.buildVials(); }
    this.vials.forEach((v, i) => { v.target = i < current && !this.pending.has(i) ? 1 : 0; });
  }

  /** Nueva inmersión: vitrina vacía. */
  reset(mode: GameMode): void {
    this.mode = mode;
    for (const orb of this.orbs) { orb.sprite.removeFromParent(); orb.core.removeFromParent(); }
    this.orbs = []; this.pending.clear();
    for (const v of this.vials) { v.fill = 0; v.target = 0; }
  }

  private glow(color: number, scale: number): THREE.Sprite {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: getGlowTexture(), color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false }));
    s.scale.setScalar(scale);
    return s;
  }

  /** La luz de la criatura cruza el cristal y vuela a su frasco. (x, y) en −1…1 de pantalla. */
  catchLight(x: number, y: number, color: number): void {
    const slot = Math.min(this.quota.current, this.quota.total - 1), from = this.at(THREE.MathUtils.clamp(x, -0.8, 0.8), THREE.MathUtils.clamp(y, -0.3, 0.8), 1.5);
    this.pending.add(slot);
    const orb: Orb = {
      time: -0.75, slot, from, color: new THREE.Color(color), sprite: this.glow(color, 0.16), core: this.glow(0xffffff, 0.05),
      mid: from.clone().lerp(this.vials[slot].position, 0.5).add(V(x > 0 ? -0.18 : 0.18, 0.2, 0.12)),
    };
    this.rig.add(orb.sprite, orb.core);
    this.orbs.push(orb);
  }

  /** Suena un acorde: destella el cristal y vibra el diapasón. */
  sing(color: number): void { this.song = 1; this.songColor.set(color); }
  /** Golpe (fallo o grieta). */
  shake(strength: number): void { this.jolt = Math.max(this.jolt, strength); }
  /** Entra en cuadro y enciende, o se retira. */
  setPresence(on: boolean): void { this.wanted = on ? 1 : 0; }

  setGauges(gauges: { streak: number; o2: number; hull: number }): void {
    const right = this.columns[1];
    if (!right) return;
    right.target = this.mode === "TIME_ATTACK" ? gauges.o2 : this.mode === "SURVIVAL" ? gauges.hull : Math.min(1, gauges.streak / 10);
    const c = right.material.uniforms.uColor.value as THREE.Color;
    if (this.mode === "EXPEDITION") c.set(0xffb347);
    else if (right.target < 0.34) c.set(0xff4a30);
    else c.set(this.mode === "TIME_ATTACK" ? 0x5fdcff : 0x7fffc8);
  }

  // ---------- Vida ----------
  update(dt: number, worldY: number, zone: number, motion: ShipMotion, blips: SonarBlip[]): void {
    this.elapsed += dt;
    const T = this.elapsed, ease = (k: number) => 1 - Math.exp(-dt * k);
    this.arrive = THREE.MathUtils.clamp(this.arrive + (this.wanted ? dt / 1.5 : -dt / 0.5), 0, 1);
    if (this.arrive <= 0) { this.power = 0; return; }
    // Las lámparas prenden cuando la esfera ya cerró, con un titubeo de filamento.
    const ready = this.arrive > 0.72 ? 1 : 0;
    this.power += (ready - this.power) * ease(3.2);
    const flicker = this.power < 0.9 && Math.sin(T * 61) * Math.sin(T * 37) > 0.35 ? 0.35 : 1;
    this.song = Math.max(0, this.song - dt / 1.8);
    this.jolt = Math.max(0, this.jolt - dt * 1.6);
    const power = this.power * flicker * (1 - 0.55 * this.jolt * (Math.sin(T * 47) > 0 ? 1 : 0));

    const env = this.reflections.update(dt, worldY, WATER.uWSide.value);
    if (env) for (const m of Object.values(this.materials)) m.envMap = env;
    CABIN.value.set(mood.caustics * mood.daylight, T, 1, power);

    // Entrada: la esfera se cierra alrededor del piloto; después flota con la inercia de la nave.
    const s = this.motionSmooth;
    s.turn += (motion.turn - s.turn) * ease(3); s.forward += (motion.forward - s.forward) * ease(2.5); s.vertical += (motion.vertical - s.vertical) * ease(2.5);
    const open = (1 - this.arrive) ** 3, k = 1 + open * 1.1;
    this.rig.scale.set(k, k, 1);
    const shake = this.jolt ** 2 * 0.012;
    this.rig.position.set(s.turn * 0.006 + motion.look * 0.03 + Math.sin(T * 71) * shake, -s.vertical * 0.005 + Math.sin(T * 0.8) * 0.0012 + Math.cos(T * 83) * shake, 0);
    this.rig.rotation.z = -s.turn * 0.006 + Math.sin(T * 0.5) * 0.0015;

    // Luz: el día entra por arriba; abajo mandan filamentos y frascos.
    const day = mood.daylight, night = 1 - day;
    this.hemi.color.copy(mood.sky); this.hemi.groundColor.copy(mood.ground);
    this.hemi.intensity = 0.16 + 0.85 * day;
    this.key.color.copy(mood.sky).lerp(new THREE.Color(1, 1, 1), 0.35);
    this.key.intensity = 0.12 + 3.0 * day;
    for (const [i, lamp] of this.warm.entries()) lamp.intensity = power * (0.1 + 0.3 * night) * (1 + 0.03 * Math.sin(T * 9 + i * 2));
    this.songLight.color.copy(this.songColor);
    this.songLight.intensity = this.song ** 1.5 * 1.6;

    for (const { material, gain } of this.lit) material.color.setScalar(Math.max(0.03, power) * gain * (0.75 + 0.35 * day));
    this.compassMaterial.color.setScalar(0.18 + 0.5 * day + 0.42 * power * night);
    this.filaments.color.setRGB(3 * power, 1.7 * power, 0.7 * power);

    // Relojes.
    const depth = worldFraction(worldY), sweepIn = this.power < 0.98 ? Math.sin(Math.min(1, this.power) * Math.PI) * 0.8 : 0;
    this.needleAt += (depth + sweepIn - this.needleAt) * ease(5);
    this.needle.rotation.z = -dialAngle(Math.min(1, this.needleAt)) + Math.sin(T * 23) * 0.004;
    this.compass.rotation.set(0.1 + s.forward * 0.12, -motion.yaw - Math.PI / 2 + s.turn * 0.2, -s.turn * 0.16);
    this.sonarClock += dt;
    if (this.sonarClock > 1 / 30) { this.sonar.update(this.sonarClock, blips); this.sonarTexture.needsUpdate = true; this.sonarClock = 0; }

    if (this.columns[0]) {
      this.columns[0].target = depth;
      (this.columns[0].material.uniforms.uColor.value as THREE.Color).lerp(new THREE.Color(zoneColor(zone)), ease(2));
    }
    for (const c of this.columns) {
      c.level += (c.target - c.level) * ease(3);
      c.material.uniforms.uLevel.value = 0.12 + 0.84 * c.level;
      c.material.uniforms.uTime.value = T;
      c.material.uniforms.uGain.value = power * (0.9 + 0.5 * this.song);
    }

    // Diapasón: péndulo amortiguado que nota giros, avances y sacudidas.
    this.forkSpeed.x += (-this.forkSwing.x * 26 - this.forkSpeed.x * 1.1 - motion.turn * 2.6 + this.jolt * Math.sin(T * 30) * 8) * dt;
    this.forkSpeed.y += (-this.forkSwing.y * 26 - this.forkSpeed.y * 1.1 + motion.forward * 2.2) * dt;
    this.forkSwing.addScaledVector(this.forkSpeed, dt);
    this.fork.rotation.set(this.forkSwing.y, Math.sin(T * 0.4) * 0.35, this.forkSwing.x + Math.sin(T * 0.7) * 0.02);
    const buzz = this.song * 0.055 * Math.sin(T * 95);
    if (this.tines.length) { this.tines[0].rotation.z = -buzz; this.tines[1].rotation.z = buzz; }
    this.forkGlow.material.color.copy(this.songColor);
    this.forkGlow.material.opacity = this.song * 0.55;

    this.updateLights(dt, power);
  }

  private updateLights(dt: number, power: number): void {
    for (let i = this.orbs.length - 1; i >= 0; i--) {
      const orb = this.orbs[i], vial = this.vials[orb.slot];
      orb.time += dt;
      const t = THREE.MathUtils.clamp(orb.time / 1.15, 0, 1), e = t * t * (3 - 2 * t), end = vial.position.clone().add(V(0, 0.026 * vial.scale, 0));
      const p = orb.from.clone().multiplyScalar((1 - e) ** 2).addScaledVector(orb.mid, 2 * e * (1 - e)).addScaledVector(end, e * e);
      const born = THREE.MathUtils.smoothstep(orb.time, -0.45, 0);
      orb.sprite.position.copy(p); orb.core.position.copy(p);
      orb.sprite.scale.setScalar((0.13 - 0.05 * e) * born * (1 + 0.12 * Math.sin(orb.time * 20))); orb.core.scale.setScalar((0.038 - 0.014 * e) * born);
      orb.sprite.material.opacity = born * 0.7; orb.core.material.opacity = born;
      if (t >= 1) {
        orb.sprite.removeFromParent(); orb.core.removeFromParent();
        orb.sprite.material.dispose(); orb.core.material.dispose();
        this.orbs.splice(i, 1);
        this.pending.delete(orb.slot);
        vial.color.copy(orb.color); vial.pop = 1;
        if (orb.slot < this.quota.current) vial.target = 1;
        this.onLightStored?.();
      }
    }
    // Frascos: suben, brillan al recibir la luz y respiran con el canto.
    const total = new THREE.Color(0, 0, 0), c = new THREE.Color(), m = new THREE.Matrix4(), q = new THREE.Quaternion();
    let amount = 0;
    this.vials.forEach((v, i) => {
      v.fill += (v.target - v.fill) * (1 - Math.exp(-dt * (v.target > v.fill ? 5 : 1.6)));
      v.pop = Math.max(0, v.pop - dt * 1.3);
      const breathe = 0.85 + 0.15 * Math.sin(this.elapsed * 1.3 + i * 0.9) + this.song * 0.6 * (0.5 + 0.5 * Math.sin(this.elapsed * 14 - i * 0.7));
      c.copy(v.color).multiplyScalar(v.fill * breathe * 1.25 + v.pop * 3);
      c.r += 0.006; c.g += 0.011; c.b += 0.013;
      this.liquid?.setColorAt(i, c);
      const h = 0.12 + 0.88 * v.fill;
      this.liquid?.setMatrixAt(i, m.compose(V(v.position.x, v.position.y + 0.0095 * v.scale * (1 - h), v.position.z), q, V(v.scale, v.scale * h, v.scale)));
      total.add(c.copy(v.color).multiplyScalar(v.fill + v.pop * 2)); amount += v.fill + v.pop * 2;
    });
    if (this.liquid) { this.liquid.instanceMatrix.needsUpdate = true; if (this.liquid.instanceColor) this.liquid.instanceColor.needsUpdate = true; }
    if (amount > 0.01) this.vialLight.color.copy(total).multiplyScalar(1 / amount);
    this.vialLight.intensity = Math.min(0.5, amount * 0.034) * (0.5 + 0.5 * power);
  }

  render(renderer: THREE.WebGLRenderer): void {
    if (this.arrive <= 0) return;
    renderer.clearDepth();
    renderer.render(this.scene, this.camera);
  }
}
