// cockpit.ts — La cabina: una nave de las profundidades. Una sala con fondo (cabin-room.ts), casco de
// cerámica y grafito, y una línea de luz que toma el color de la zona. Se dibuja sobre el mundo, en su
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
import { CABIN, ROOM, CabinReflections, PartBin, cabinMaterials, glassMaterial, rod, sweep, type Frame } from "./cabin-kit";
import { BOW, buildRoom, displayMaterial, merged, shapeRoom, slab, type Led, type Room, type RoomExtras } from "./cabin-room";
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

export interface ShipMotion { yaw: number; look: number; pitch: number; turn: number; forward: number; vertical: number; /** Puntero, −1…1: el piloto se asoma. */ leanX: number; leanY: number }

interface Orb { time: number; from: THREE.Vector3; mid: THREE.Vector3; slot: number; color: THREE.Color; sprite: THREE.Sprite; core: THREE.Sprite }

export class Cockpit {
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(60, 1, 0.05, 6);
  private rig = new THREE.Group();
  private body: THREE.Group | null = null;
  /** Lo que va con el piloto y no con la nave. */
  private lap = new THREE.Group();
  private lapBody: THREE.Group | null = null;
  private room: Room = shapeRoom(1, H, false);
  private leds: Led[] = [];
  private ledMesh: THREE.InstancedMesh | null = null;
  private materials = cabinMaterials();
  private reflections: CabinReflections;
  private current: CockpitLayout = { narrow: false };
  private halfW = 1;
  private resizeTimer = 0;

  // Luces
  private hemi = new THREE.HemisphereLight(0xffffff, 0x000000, 1);
  private vialLight = new THREE.PointLight(0xffffff, 0, 1.3, 1.5);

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
  private displays = displayMaterial(this.accent);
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
  private tint = new THREE.Color();
  private gaze = new THREE.Euler();
  private motionSmooth = { turn: 0, forward: 0, vertical: 0, x: 0, y: 0 };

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
    this.scene.add(this.rig, this.lap, this.hemi);
    this.rig.add(this.vialLight, this.vialGroup, this.fork);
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
  private build(narrow: boolean): void {
    for (const old of [this.body, this.lapBody]) { old?.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); old?.removeFromParent(); }
    this.lit = []; this.columns = [];
    const bin = new PartBin(), extras = new THREE.Group(), room = this.room = shapeRoom(this.halfW, H, narrow), fittings: RoomExtras = { leds: [], displays: [], lamps: [] };
    ROOM.uPort.value.set(room.window[1].x, room.window[0].y, room.window[2].y, -BOW);
    ROOM.uHull.value.set(room.wall, room.shoulder, room.crown, room.top);
    ROOM.uDesk.value = room.desk;

    buildRoom(bin, fittings, room);
    if (!narrow) {
      this.buildDial(bin, extras, -1);
      this.buildDial(bin, extras, 1);
      this.buildColumn(bin, extras, -1);
      this.buildColumn(bin, extras, 1);
    }
    this.buildHeading(extras);
    this.buildFork(bin, narrow);
    const screens = merged(fittings.displays), lamps = merged(fittings.lamps);
    if (screens) extras.add(new THREE.Mesh(screens, this.displays));
    if (lamps) extras.add(new THREE.Mesh(lamps, this.lamps));
    this.leds = fittings.leds;
    this.ledMesh = null;
    if (this.leds.length) {
      const mesh = this.ledMesh = new THREE.InstancedMesh(slab(1, 1, 0.0065, 0.09), new THREE.MeshBasicMaterial(), this.leds.length);
      this.leds.forEach((l, n) => { mesh.setMatrixAt(n, l.matrix); mesh.setColorAt(n, l.color); });
      extras.add(mesh);
    }
    extras.traverse((o) => { o.frustumCulled = false; });

    this.body = bin.build({ ...this.materials, light: this.strip });
    this.body.add(extras);
    this.rig.add(this.body);
    const near = new PartBin();
    if (!narrow) this.buildLap(near);
    this.lapBody = near.build({ ...this.materials, light: this.strip });
    this.lap.add(this.lapBody);
    this.buildVials();
  }

  /** Repisa superior de la consola de proa, donde descansan las celdas. */
  private deck(x: number): THREE.Vector3 { return V(x, this.room.desk + 0.007, -BOW + 0.15); }

  /** Tablero de respuestas: va con el piloto, siempre a la mano aunque voltee. */
  private buildLap(bin: PartBin): void {
    const c = [this.at(-0.53, -0.675, 0.8), this.at(0.53, -0.675, 0.8), this.at(0.557, -0.735, 0.795), this.at(0.557, -1.1, 0.72), this.at(-0.557, -1.1, 0.72), this.at(-0.557, -0.735, 0.795)];
    const plate = new THREE.BufferGeometry().setFromPoints([0, 4, 3, 0, 3, 1, 1, 3, 2, 0, 5, 4].map((i) => c[i]));
    plate.computeVertexNormals();
    bin.add("graphite", plate);
    const edge = [c[4], c[5], c[0], c[1], c[2], c[3]];
    for (let i = 0; i < 5; i++) {
      bin.add("ceramic", new THREE.TubeGeometry(new THREE.LineCurve3(edge[i], edge[i + 1]), 1, 0.0062, 8));
      const lift = V(0, 0.001, 0.0062);
      bin.add("light", new THREE.TubeGeometry(new THREE.LineCurve3(edge[i].clone().add(lift), edge[i + 1].clone().add(lift)), 1, 0.0009, 5));
    }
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
    // Brazo que sostiene la pantalla desde el pupitre.
    bin.add("graphite", rod([p.clone().add(V(0, -0.02, -0.03)), p.clone().add(V(side * 0.02, -0.05, -0.16)), V(p.x * 1.18, this.room.desk - 0.03, -1.02)], 0.017, 20, 10));
    const holder = new THREE.Group();
    holder.applyMatrix4(m);
    holder.add(this.screen(side < 0 ? this.sonarTexture : this.dial.texture, R * 0.915, side < 0 ? 1.25 : 1.1));
    extras.add(holder);
  }

  /** Barra de estado: segmentos de luz dentro de un tubo de cristal. */
  private buildColumn(bin: PartBin, extras: THREE.Group, side: -1 | 1): void {
    const x = side * (this.room.window[1].x + 0.155), bottom = V(x, -0.2, -BOW + 0.055), top = V(x, 0.24, -BOW + 0.055), length = top.y - bottom.y, mid = bottom.clone().lerp(top, 0.5);
    for (const [p, flip] of [[bottom, 1], [top, -1]] as const) {
      bin.add("ceramic", new THREE.LatheGeometry([[0, -0.014], [0.008, -0.014], [0.014, -0.007], [0.0145, 0.004], [0.0115, 0.008]].map(([r, y]) => new THREE.Vector2(r, y * flip)), 24), new THREE.Matrix4().makeTranslation(p.x, p.y, p.z));
      const joint = p.clone().setZ(-BOW);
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
  private buildHeading(extras: THREE.Group): void {
    const p = V(0, this.room.window[2].y - 0.055, -BOW + 0.12), r = 0.6, span = 0.92;
    const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.046, 48, 1, true, -span / 2, span), this.heading);
    ribbon.position.set(p.x, p.y, p.z - r);
    ribbon.renderOrder = 6;
    extras.add(ribbon);
  }

  /** Diapasón de acero colgado de un hilo: el corazón musical de la nave (a Luis le encanta). */
  private buildFork(bin: PartBin, narrow: boolean): void {
    this.fork.clear(); this.tines = [];
    this.fork.scale.setScalar(2.05);
    if (narrow) return;
    const hook = V(-0.4 * this.halfW, this.room.top - 0.02, -1.1);
    this.fork.position.copy(hook);
    bin.add("titanium", new THREE.TorusGeometry(0.006, 0.0016, 8, 20), new THREE.Matrix4().makeTranslation(hook.x, hook.y, hook.z));
    const steel = this.materials.steel, thread = new THREE.Mesh(new THREE.CylinderGeometry(0.0006, 0.0006, 0.112, 5), this.materials.titanium);
    thread.position.y = -0.058;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0028, 0.036, 12), steel);
    stem.position.y = -0.129;
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.0042, 16, 10), this.materials.titanium);
    bead.position.y = -0.112;
    this.fork.add(thread, stem, bead);
    for (const s of [-1, 1]) {
      // Origen en la horquilla: al vibrar, la punta se abre y la base queda quieta.
      const tine = new THREE.Mesh(rod([V(0, 0, 0), V(s * 0.0065, -0.0025, 0), V(s * 0.0098, -0.012, 0), V(s * 0.0098, -0.04, 0), V(s * 0.0098, -0.082, 0)], 0.0025, 28, 10), steel);
      tine.position.y = -0.146;
      this.fork.add(tine);
      this.tines.push(tine);
    }
    this.forkGlow.position.y = -0.196;
    this.fork.add(this.forkGlow);
  }

  // ---------- Vitrina de luz ----------
  private buildVials(): void {
    this.vialGroup.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); });
    this.vialGroup.clear();
    const total = this.quota.total, sill = this.room.window[0].x * 1.9;
    // Vistas desde el asiento, todas caben entre el sonar y el profundímetro (con aire para el vaivén de la cabeza).
    const gap = ((this.halfW * 0.775 * 0.62 - 0.13) * 1.35 / 0.62 - 0.045) * 2, reach = this.current.narrow ? sill : Math.min(sill, gap);
    const step = Math.min(0.12, reach / total), scale = THREE.MathUtils.clamp(step / 0.04, 0.55, 1.9);
    const previous = this.vials;
    this.vials = Array.from({ length: total }, (_, i) => {
      const x = (i - (total - 1) / 2) * step, p = this.deck(x);
      const old = previous.length === total ? previous[i] : undefined;
      return { position: p, scale, fill: old?.fill ?? 0, target: old?.target ?? 0, color: old?.color ?? new THREE.Color(0xffffff), pop: 0 };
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
    this.vialLight.position.copy(this.deck(0)).add(V(0, 0.12, 0.12));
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
    s.x += (motion.leanX - s.x) * ease(2.6); s.y += (motion.leanY - s.y) * ease(2.6);
    const open = (1 - this.arrive) ** 3, k = 1 + open * 1.1;
    this.rig.scale.set(k, k, 1); this.lap.scale.set(k, k, 1);
    const shake = this.jolt ** 2 * 0.012;
    // La nave está quieta y quien se mueve es el piloto: voltea dentro de ella y asoma la cabeza.
    this.rig.quaternion.setFromEuler(this.gaze.set(motion.pitch, motion.look + s.turn * 0.03, s.turn * 0.012 + Math.sin(T * 0.5) * 0.0015, "YXZ")).invert();
    this.rig.position.set(-s.x * 0.055 + s.turn * 0.02 + Math.sin(T * 71) * shake, -s.y * 0.03 - s.vertical * 0.014 + Math.sin(T * 0.8) * 0.003 + Math.cos(T * 83) * shake, s.forward * 0.03);

    // Luz: el día entra por arriba; abajo mandan los paneles y las celdas.
    const day = mood.daylight;
    this.hemi.color.copy(mood.sky); this.hemi.groundColor.copy(mood.ground);
    this.hemi.intensity = 0.1 + 0.05 * day + 0.05 * power;
    const sea = WATER.uWSide.value;
    ROOM.uPortLight.value.setRGB(sea.x, sea.y, sea.z).multiplyScalar(1.15 - 0.4 * day).add(this.tint.copy(mood.sky).multiplyScalar(0.12 + 0.2 * day)).add(this.tint.copy(this.songColor).multiplyScalar(this.song ** 1.5 * 0.9));

    for (const { material, gain } of this.lit) material.color.setScalar(Math.max(0.03, power) * gain * (0.75 + 0.35 * day));
    this.lamps.color.setRGB(0.42, 0.78, 1).multiplyScalar(0.02 + 0.7 * power);
    // La línea del casco: color de la zona, se aviva con el canto y se pone roja con el golpe.
    this.accent.lerp(new THREE.Color(zoneColor(zone)), ease(2));
    this.strip.color.copy(this.accent).lerp(new THREE.Color(1, 1, 1), 0.22).lerp(new THREE.Color(1, 0.12, 0.06), Math.min(1, this.jolt * 2))
      .multiplyScalar(power * (0.95 + 0.7 * this.song + 0.8 * this.jolt) * (0.95 + 0.05 * Math.sin(T * 1.7)) + 0.02);

    ROOM.uLine.value.copy(this.strip.color).multiplyScalar(0.8);
    this.displays.uniforms.uTime.value = T; this.displays.uniforms.uPower.value = power; this.displays.uniforms.uSong.value = this.song;
    if (this.ledMesh) {
      this.leds.forEach((l, i) => {
        const on = l.blink ? (Math.sin(T * l.blink * 4 + l.phase) > 0 ? 1 : 0.12) : 0.85 + 0.15 * Math.sin(T * 0.7 + l.phase);
        this.ledMesh!.setColorAt(i, this.tint.copy(l.color).multiplyScalar(on * power * 0.75 + 0.015));
      });
      this.ledMesh.instanceColor!.needsUpdate = true;
    }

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

  /** ¿Se ve mar en ese punto de la pantalla, o hay muro? (x, y) en −1…1. */
  seesOut(x: number, y: number): boolean {
    if (this.arrive < 0.5) return true;
    this.rig.updateMatrixWorld();
    const inverse = this.rig.matrixWorld.clone().invert(), eye = V(0, 0, 0).applyMatrix4(inverse), ray = V(x * this.halfW, y * H, -1).applyMatrix4(inverse).sub(eye);
    const front = eye.clone().addScaledVector(ray, (-BOW - eye.z) / ray.z);
    if (ray.z < 0 && Math.abs(front.x) < this.room.wall && front.y < this.room.top) {
      let inside = false;
      const w = this.room.window;
      for (let i = 0, j = w.length - 1; i < w.length; j = i++) if ((w[i].y > front.y) !== (w[j].y > front.y) && front.x < ((w[j].x - w[i].x) * (front.y - w[i].y)) / (w[j].y - w[i].y) + w[i].x) inside = !inside;
      return inside;
    }
    const side = eye.clone().addScaledVector(ray, (Math.sign(ray.x) * this.room.wall - eye.x) / ray.x);
    return this.room.sides.some(([a, b, y0, y1]) => side.z > a && side.z < b && side.y > y0 && side.y < y1);
  }

  /** Franja vertical de pantalla (−1…1) por donde puede verse mar; el resto lo tapan techo y consola. */
  seaBand(): [number, number] {
    if (this.arrive < 1) return [-1, 1];
    this.rig.updateMatrixWorld();
    let low = 1, high = -1;
    const take = (x: number, y: number, z: number) => {
      const p = V(x, y, z).applyMatrix4(this.rig.matrixWorld);
      // Lo que queda fuera de cuadro a los lados, o detrás, no cuenta.
      if (p.z > -0.05 || Math.abs(p.x) > -p.z * this.halfW * 1.12) return;
      const v = p.y / (-p.z * H);
      low = Math.min(low, v); high = Math.max(high, v);
    };
    const w = this.room.window;
    w.forEach((p, i) => { const q = w[(i + 1) % w.length]; for (let k = 0; k < 8; k++) take(p.x + ((q.x - p.x) * k) / 8, p.y + ((q.y - p.y) * k) / 8, -BOW); });
    for (const [a, b, y0, y1] of this.room.sides) for (const s of [-1, 1]) for (let i = 0; i <= 10; i++) for (const y of [y0, y1]) take(s * this.room.wall, y, a + ((b - a) * i) / 10);
    return low > high ? [-1, 1] : [Math.max(-1, low - 0.06), Math.min(1, high + 0.06)];
  }

  render(renderer: THREE.WebGLRenderer): void {
    if (this.arrive <= 0) return;
    renderer.clearDepth();
    renderer.render(this.scene, this.camera);
  }
}
