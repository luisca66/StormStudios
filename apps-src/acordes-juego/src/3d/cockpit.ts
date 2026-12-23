// cockpit.ts — La cabina: una nave de las profundidades. Esfera de cristal, casco de cerámica y
// grafito, y una sola línea de luz que toma el color de la zona. Se dibuja sobre el mundo, en su
// propia escena y con sus propias luces.
//
//   · Celdas de luz: una por captura de la cuota. La luz del acorde viaja desde el mar hasta su
//     celda y se queda. Abajo, donde ya no hay sol, esa colección alumbra la cabina.
//   · Diapasón colgante: se mece con la nave y vibra cuando una criatura canta.
//   · Pantallas proyectadas: sonar, profundímetro y cinta de rumbo.
//   · Dos barras de estado: hondura recorrida, y racha / oxígeno / casco según el modo.
//
// Nada aquí delata la respuesta: las celdas y el diapasón responden al hecho de que suena un
// acorde, nunca a qué notas lleva.

import * as THREE from "three";
import type { GameMode } from "@/config";
import { Sonar, type SonarBlip } from "@/ui/sonar";
import { mood, WATER } from "./art/water";
import { CABIN, CabinReflections, PartBin, cabinMaterials, glassMaterial, rod, sweep, type Frame } from "./cabin-kit";
import { DepthDial, canvasTexture, headingTexture, worldFraction, zoneColor } from "./cabin-instruments";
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
  private warm = [new THREE.PointLight(0xcfe9ff, 0, 2.2, 1.6), new THREE.PointLight(0xcfe9ff, 0, 2.2, 1.6)];
  private vialLight = new THREE.PointLight(0xffffff, 0, 1.3, 1.5);
  private songLight = new THREE.PointLight(0xffffff, 0, 3, 1.4);

  // Relojes
  readonly dial = new DepthDial();
  private sonar: Sonar;
  private sonarTexture: THREE.CanvasTexture;
  private sonarClock = 0;
  private heading: THREE.ShaderMaterial;
  private lit: { material: THREE.MeshBasicMaterial; gain: number }[] = [];
  private lamps = new THREE.MeshBasicMaterial({ color: 0xffffff });
  /** Línea de luz del casco. */
  private strip = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  private accent = new THREE.Color(zoneColor(1));
  /** Hondura recorrida, 0…1. */
  depth = 0;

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
    this.heading = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uMap: { value: headingTexture() }, uAt: { value: 0 }, uSpan: { value: 0.3 }, uGain: { value: 0 }, uTint: { value: this.accent } },
      vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `varying vec2 vUv; uniform sampler2D uMap; uniform vec3 uTint; uniform float uAt, uSpan, uGain;
        void main() { float x = vUv.x - 0.5, edge = 1.0 - smoothstep(0.3, 0.5, abs(x)), ink = texture2D(uMap, vec2(uAt + x * uSpan, vUv.y)).r;
          float mark = (1.0 - smoothstep(0.002, 0.005, abs(x))) * step(vUv.y, 0.36);
          vec3 c = mix(vec3(0.004, 0.016, 0.024), mix(uTint, vec3(1.0), 0.6) * 1.15, max(ink, mark));
          gl_FragColor = vec4(c, max(0.62, max(ink, mark)) * edge * uGain); }`,
    });
    this.forkGlow = this.glow(0xffffff, 0.2);
    this.scene.add(this.rig, this.hemi, this.key, this.key.target);
    this.key.position.set(0.3, 1, -0.55);
    this.rig.add(...this.warm, this.vialLight, this.songLight, this.vialGroup, this.fork);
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
  /** Vértices del ventanal en fracciones de pantalla, en sentido antihorario. */
  private corners(): [number, number][] {
    return this.current.narrow
      ? [[0.92, -0.75], [0.92, 0.6], [0.6, 0.95], [-0.6, 0.95], [-0.92, 0.6], [-0.92, -0.75], [-0.6, -1.08], [0.6, -1.08]]
      : [[0.76, -0.7], [0.87, 0.34], [0.55, 0.945], [-0.55, 0.945], [-0.87, 0.34], [-0.76, -0.7], [-0.5, -1.08], [0.5, -1.08]];
  }

  private corner(i: number, scale: number, z: number): THREE.Vector3 {
    const [u, v] = this.corners()[i];
    return V(u * this.halfW * scale, v * H * scale, z);
  }

  /** Contorno del ventanal: polígono de esquinas suavizadas, recorrido a paso constante. */
  private ring(scale: number, z: number): (t: number) => Frame {
    const pts = this.corners().map(([u, v]) => new THREE.Vector2(u * this.halfW * scale, v * H * scale)), n = pts.length, round = 0.1, shape = new THREE.Path();
    pts.forEach((p, i) => {
      const toward = (q: THREE.Vector2) => p.clone().add(q.clone().sub(p).setLength(Math.min(round, p.distanceTo(q) * 0.45)));
      const a = toward(pts[(i + n - 1) % n]), b = toward(pts[(i + 1) % n]);
      if (i) shape.lineTo(a.x, a.y); else shape.moveTo(a.x, a.y);
      shape.quadraticCurveTo(p.x, p.y, b.x, b.y);
    });
    shape.closePath();
    shape.arcLengthDivisions = 40;
    return (t) => {
      const k = ((t % 1) + 1) % 1, p = shape.getPointAt(k), d = shape.getTangentAt(k);
      return { p: V(p.x, p.y, z), out: V(d.y, -d.x, 0), up: V(0, 0, 1) };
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
    this.buildHeading(extras, narrow);
    this.buildFork(bin, narrow);
    if (!narrow) for (const side of [-1, 1]) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.0035, 0.012), this.lamps);
      panel.position.copy(this.at(side * 0.845, 0.72, 0.93)).add(V(side * -0.0062, -0.0058, 0.006));
      panel.rotation.z = side * -0.82;
      extras.add(panel);
    }

    this.body = bin.build({ ...this.materials, light: this.strip });
    this.body.add(extras);
    this.rig.add(this.body);
    this.warm[0].position.copy(this.at(-0.62, 0.62, 0.62));
    this.warm[1].position.copy(this.at(0.62, 0.62, 0.62));
    this.buildVials();
  }

  /** Marco del ventanal: junta oscura, línea de luz, placas de cerámica y cuadernas hacia atrás. */
  private buildFrame(bin: PartBin, narrow: boolean): void {
    const ring = this.ring(1, -1), plates = 22, gap = 0.0011;
    bin.add("gasket", sweep([[-0.001, -0.012], [-0.001, 0.003], [0.0035, 0.006], [0.0075, 0.006]], ring, 260));
    bin.add("light", sweep([[0.0038, 0.0064], [0.0062, 0.0068]], ring, 260));
    bin.add("graphite", sweep([[0.007, 0.004], [0.0085, 0.0095], [0.026, 0.0095], [0.031, 0.002], [0.031, -0.03]], ring, 260));
    for (let i = 0; i < plates; i++) {
      const a = i / plates + gap, b = (i + 1) / plates - gap;
      bin.add("ceramic", sweep([[0.0088, 0.0095], [0.0098, 0.0128], [0.0135, 0.0145], [0.0225, 0.0135], [0.0275, 0.0065], [0.0282, 0]], (t) => ring(a + (b - a) * t), 14));
    }
    // Cuadernas: nacen en las esquinas y se pierden detrás del piloto siguiendo la esfera.
    for (const i of narrow ? [1, 2, 3, 4] : [0, 1, 2, 3, 4, 5]) {
      const curve = new THREE.CatmullRomCurve3([this.corner(i, 1.0, -1.0), this.corner(i, 1.2, -0.93), this.corner(i, 1.4, -0.8), this.corner(i, 1.6, -0.58)]);
      const path = (t: number): Frame => {
        const p = curve.getPoint(t), d = curve.getTangent(t), up = p.clone().negate().normalize();
        return { p, out: d.clone().cross(up).normalize(), up };
      };
      bin.add("graphite", sweep([[-0.0095, -0.012], [-0.0095, 0], [0.0095, 0], [0.0095, -0.012]], path, 24));
      bin.add("ceramic", sweep([[-0.0082, 0], [-0.0066, 0.0032], [-0.0016, 0.0042]], path, 24));
      bin.add("ceramic", sweep([[0.0016, 0.0042], [0.0066, 0.0032], [0.0082, 0]], path, 24));
      bin.add("light", sweep([[-0.0007, 0.0018], [0.0007, 0.0018]], path, 24));
    }
    if (!narrow) for (const side of [-1, 1]) {
      const p = this.at(side * 0.845, 0.72, 0.93);
      bin.add("ceramic", new THREE.CylinderGeometry(0.0085, 0.013, 0.135, 6).rotateZ(Math.PI / 2 - side * 0.82), new THREE.Matrix4().makeTranslation(p.x, p.y + 0.0025, p.z - 0.004));
    }
  }

  /** Borde superior de la consola: sube suavemente hacia los lados y abraza al piloto. */
  private deck(u: number): THREE.Vector3 {
    return V(u * this.halfW * 0.92, -0.352 + 0.026 * u * u, -0.92 + 0.12 * u * u);
  }

  private buildConsole(bin: PartBin, narrow: boolean): void {
    const path = (t: number): Frame => ({ p: this.deck((t * 2 - 1) * 1.3), out: V(0, 0, 1), up: V(0, 1, 0) });
    bin.add("graphite", sweep([[0, -0.08], [0, 0.0085], [0.06, 0.0085], [0.0615, -0.004], [0.068, -0.011], [0.1, -0.05], [0.2, -0.17], [0.26, -0.34]], path, 72));
    for (let i = 0; i < 11; i++) {
      const a = i / 11 + 0.0012, b = (i + 1) / 11 - 0.0012;
      bin.add("ceramic", sweep([[-0.0005, 0], [0.0005, 0.0085], [0.004, 0.0115], [0.05, 0.0115], [0.0585, 0.0085], [0.0615, 0.001]], (t) => path(a + (b - a) * t), 10));
    }
    bin.add("light", sweep([[0.0622, -0.0032], [0.0634, -0.0052]], path, 72));
    if (narrow) return;
    // Hueco de las respuestas: placa de grafito achaflanada con filo de luz.
    const c = [this.at(-0.53, -0.675, 0.8), this.at(0.53, -0.675, 0.8), this.at(0.557, -0.735, 0.795), this.at(0.557, -1.1, 0.72), this.at(-0.557, -1.1, 0.72), this.at(-0.557, -0.735, 0.795)];
    const plate = new THREE.BufferGeometry().setFromPoints([0, 4, 3, 0, 3, 1, 1, 3, 2, 0, 5, 4].map((i) => c[i]));
    plate.computeVertexNormals();
    bin.add("graphite", plate);
    const edge = [c[4], c[5], c[0], c[1], c[2], c[3]];
    for (let i = 0; i < 5; i++) bin.add("light", new THREE.TubeGeometry(new THREE.LineCurve3(edge[i], edge[i + 1]), 1, 0.0011, 5));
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

  /** Pantallas proyectadas: sonar a babor, profundímetro a estribor. */
  private buildDial(bin: PartBin, extras: THREE.Group, side: -1 | 1): void {
    const R = 0.146, p = this.at(side * 0.775, -0.6, 0.62), m = this.lookAtPilot(p, 0.12).scale(V(0.775, 0.775, 0.775));
    const arc = (from: number, to: number, z = 0) => (t: number): Frame => {
      const a = from + (to - from) * t, out = V(Math.cos(a), Math.sin(a), 0);
      return { p: out.clone().multiplyScalar(R).setZ(z), out, up: V(0, 0, 1) };
    };
    const add = (finish: "ceramic" | "graphite" | "titanium" | "light", profile: [number, number][], from: number, to: number, steps: number) => bin.add(finish, sweep(profile, arc(from, to), steps), m);
    const TAU = Math.PI * 2;
    add("titanium", [[-0.013, 0.001], [-0.011, 0.004], [-0.0075, 0.004], [-0.0065, 0.001]], 0, TAU, 96);
    add("light", [[-0.0052, 0.002], [-0.0032, 0.002]], 0, TAU, 96);
    add("graphite", [[-0.0025, 0], [-0.0005, 0.007], [0.011, 0.005], [0.014, -0.004], [0.004, -0.045], [-0.05, -0.06]], 0, TAU, 96);
    // Tres mandíbulas de cerámica sujetan la pantalla.
    for (let i = 0; i < 3; i++) {
      const at = Math.PI / 2 + i * TAU / 3;
      add("ceramic", [[-0.0012, 0.005], [0.001, 0.0105], [0.012, 0.0085], [0.0165, 0], [0.013, -0.016]], at - 0.78, at + 0.78, 40);
    }
    const holder = new THREE.Group();
    holder.applyMatrix4(m);
    holder.add(this.screen(side < 0 ? this.sonarTexture : this.dial.texture, R * 0.915, side < 0 ? 1.25 : 1.1));
    const glass = new THREE.Mesh(new THREE.SphereGeometry(R * 3, 40, 10, 0, TAU, 0, 0.31).rotateX(Math.PI / 2), glassMaterial(0.3, 900));
    glass.position.z = 0.008 - R * 3 * Math.cos(0.31);
    glass.renderOrder = 5;
    holder.add(glass);
    extras.add(holder);
  }

  /** Barra de estado: segmentos de luz dentro de un tubo de cristal. */
  private buildColumn(bin: PartBin, extras: THREE.Group, side: -1 | 1): void {
    const bottom = this.at(side * 0.93, -0.08, 0.93), top = this.at(side * 0.93, 0.5, 0.93), length = top.y - bottom.y, mid = bottom.clone().lerp(top, 0.5);
    for (const [p, flip] of [[bottom, 1], [top, -1]] as const) {
      bin.add("ceramic", new THREE.LatheGeometry([[0, -0.014], [0.008, -0.014], [0.014, -0.007], [0.0145, 0.004], [0.0115, 0.008]].map(([r, y]) => new THREE.Vector2(r, y * flip)), 24), new THREE.Matrix4().makeTranslation(p.x, p.y, p.z));
      const joint = this.at(side * 0.855, p.y / H / 0.98, 0.985);
      bin.add("graphite", rod([p, p.clone().lerp(joint, 0.5).add(V(0, 0.006 * flip, 0)), joint], 0.0032, 10, 6));
    }
    const material = new THREE.ShaderMaterial({
      uniforms: { uColor: { value: new THREE.Color(zoneColor(1)) }, uLevel: { value: 0 }, uTime: { value: 0 }, uGain: { value: 1 } },
      vertexShader: "varying vec2 vUv; varying vec3 vN; void main() { vUv = uv; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `varying vec2 vUv; varying vec3 vN; uniform vec3 uColor; uniform float uLevel, uTime, uGain;
        void main() { float n = 26.0, cell = floor(vUv.y * n) / n, seg = fract(vUv.y * n), bar = smoothstep(0.1, 0.2, seg) * smoothstep(0.98, 0.88, seg);
          float on = step(cell, uLevel), core = 0.45 + 0.55 * abs(normalize(vN).z), pulse = smoothstep(0.85, 1.0, sin(vUv.y * 9.0 - uTime * 2.2)), tip = on * step(uLevel, cell + 1.0 / n);
          gl_FragColor = vec4(uColor * bar * core * (0.07 + on * (0.85 + 0.35 * pulse) + tip * 0.7) * uGain, 1.0); }`,
    });
    const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.0072, 0.0072, length, 16, 1, true), material);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.0105, 0.0105, length, 20, 1, true), glassMaterial(1.1));
    liquid.position.copy(mid); glass.position.copy(mid); glass.renderOrder = 5;
    extras.add(liquid, glass);
    this.columns.push({ liquid, material, level: 0, target: 0 });
  }

  /** Cinta de rumbo proyectada bajo el borde superior del ventanal. */
  private buildHeading(extras: THREE.Group, narrow: boolean): void {
    const p = this.at(0, narrow ? 0.86 : 0.862, 0.95), r = 0.42, span = narrow ? 0.62 : 0.92;
    const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.034, 48, 1, true, -span / 2, span), this.heading);
    ribbon.position.set(p.x, p.y, p.z - r);
    ribbon.renderOrder = 6;
    extras.add(ribbon);
  }

  /** Diapasón de acero colgado de un hilo: el corazón musical de la nave (a Luis le encanta). */
  private buildFork(bin: PartBin, narrow: boolean): void {
    this.fork.clear(); this.tines = [];
    this.fork.scale.setScalar(1.75);
    if (narrow) return;
    const hook = this.at(-0.36, 0.97, 0.93);
    this.fork.position.copy(hook);
    bin.add("titanium", new THREE.TorusGeometry(0.006, 0.0016, 8, 20), new THREE.Matrix4().makeTranslation(hook.x, hook.y, hook.z));
    const steel = this.materials.steel, thread = new THREE.Mesh(new THREE.CylinderGeometry(0.0006, 0.0006, 0.05, 5), this.materials.titanium);
    thread.position.y = -0.03;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0028, 0.036, 12), steel);
    stem.position.y = -0.073;
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.0042, 16, 10), this.materials.titanium);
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
    // Las celdas caben siempre entre las dos pantallas, también en ventanas poco anchas.
    const between = narrow ? Infinity : (this.halfW * 0.775 - 0.225) * 1.78;
    const reach = Math.min(this.halfW * 0.88 * span * 2, between), step = Math.min(0.078, reach / total), scale = THREE.MathUtils.clamp(step / 0.04, 0.55, 1.35);
    const previous = this.vials;
    this.vials = Array.from({ length: total }, (_, i) => {
      const x = (i - (total - 1) / 2) * step, p = this.deck(x / (this.halfW * 0.92));
      const old = previous.length === total ? previous[i] : undefined;
      return { position: V(x, p.y + 0.0112, p.z + 0.027), scale, fill: old?.fill ?? 0, target: old?.target ?? 0, color: old?.color ?? new THREE.Color(0xffffff), pop: 0 };
    });
    const m = new THREE.Matrix4(), place = (geometry: THREE.BufferGeometry, material: THREE.Material) => {
      const mesh = new THREE.InstancedMesh(geometry, material, total);
      this.vials.forEach((v, i) => mesh.setMatrixAt(i, m.compose(v.position, new THREE.Quaternion(), V(v.scale, v.scale, v.scale))));
      mesh.frustumCulled = false;
      this.vialGroup.add(mesh);
      return mesh;
    };
    const lathe = (points: [number, number][]) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), 6);
    place(lathe([[0, 0], [0.0135, 0], [0.0135, 0.0045], [0.0118, 0.0085], [0, 0.0085]]), this.materials.titanium);
    place(lathe([[0, 0.0455], [0.0118, 0.0455], [0.013, 0.0485], [0.013, 0.0525], [0.0098, 0.0555], [0, 0.0555]]), this.materials.titanium);
    this.liquid = place(lathe([[0, 0.0095], [0.0076, 0.0095], [0.0076, 0.0445], [0, 0.0445]]), new THREE.MeshBasicMaterial());
    this.vials.forEach((_, i) => this.liquid!.setColorAt(i, new THREE.Color(0, 0, 0)));
    const glass = place(lathe([[0.0108, 0.0085], [0.0108, 0.0455]]), glassMaterial(1));
    glass.renderOrder = 6;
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
    // Los sistemas arrancan cuando la esfera ya cerró, con un titubeo.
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

    // Luz: el día entra por arriba; abajo mandan los paneles y las celdas.
    const day = mood.daylight, night = 1 - day;
    this.hemi.color.copy(mood.sky); this.hemi.groundColor.copy(mood.ground);
    this.hemi.intensity = 0.16 + 0.85 * day;
    this.key.color.copy(mood.sky).lerp(new THREE.Color(1, 1, 1), 0.35);
    this.key.intensity = 0.12 + 3.0 * day;
    for (const [i, lamp] of this.warm.entries()) lamp.intensity = power * (0.1 + 0.3 * night) * (1 + 0.03 * Math.sin(T * 9 + i * 2));
    this.songLight.color.copy(this.songColor);
    this.songLight.intensity = this.song ** 1.5 * 1.6;

    for (const { material, gain } of this.lit) material.color.setScalar(Math.max(0.03, power) * gain * (0.75 + 0.35 * day));
    this.lamps.color.setRGB(0.72, 0.9, 1).multiplyScalar(0.05 + 1.5 * power);
    // La línea del casco: color de la zona, se aviva con el canto y se pone roja con el golpe.
    this.accent.lerp(new THREE.Color(zoneColor(zone)), ease(2));
    this.strip.color.copy(this.accent).lerp(new THREE.Color(1, 1, 1), 0.22).lerp(new THREE.Color(1, 0.12, 0.06), Math.min(1, this.jolt * 2))
      .multiplyScalar(power * (0.95 + 0.7 * this.song + 0.8 * this.jolt) * (0.95 + 0.05 * Math.sin(T * 1.7)) + 0.02);

    // Pantallas.
    const depth = this.depth = worldFraction(worldY);
    this.heading.uniforms.uAt.value = -motion.yaw / (Math.PI * 2);
    this.heading.uniforms.uGain.value = power;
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
