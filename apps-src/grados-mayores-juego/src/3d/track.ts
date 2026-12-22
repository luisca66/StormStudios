// track.ts — La vía (PLAN §5.1): spline continua por puntos de control con RNG
// sembrado por tonalidad, frames muestreados con distancia acumulada, y streaming
// de chunks de geometría (rieles + durmientes + balasto) por delante del tren.
// F2: sin agujas funcionales (llegan en F6); la línea es continua.

import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ballastMaterial, railMaterial, sleeperGeometry, sleeperMaterial } from "./materials";
import {
  CTRL_POINT_SPACING, TRACK_SAMPLE_SPACING, HEADING_JITTER, LATERAL_WOBBLE,
  VERTICAL_WOBBLE, BANK_CURVATURE_GAIN, CURVE_BANK_DEG, RAIL_GAUGE,
  SLEEPER_SPACING, SEGMENTS_AHEAD, SEGMENT_LENGTH, DISPOSE_BEHIND,
} from "@/config";

// LCG sembrado (copiado de Batisfera environment.ts — patrón de la casa).
export function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export interface TrackFrame {
  pos: THREE.Vector3;   // centro de la vía a la altura del riel
  tan: THREE.Vector3;   // tangente unitaria (dirección de viaje)
  right: THREE.Vector3; // hacia la derecha del sentido de marcha
  up: THREE.Vector3;    // arriba SIN peralte (el peralte lo aplica el tren)
  bank: number;         // ángulo de peralte en radianes (+ = inclina a la derecha)
  dist: number;         // distancia acumulada desde el origen
}

interface Chunk {
  startDist: number;
  endDist: number;
  ballast: THREE.Mesh;
  ribbon: THREE.Mesh;
  sleepers: THREE.InstancedMesh;
}

// Catmull-Rom uniforme del tramo P1→P2 (basis clásica; curvas suaves → suficiente).
function catmullRom(
  p0: THREE.Vector3, p1: THREE.Vector3, p2: THREE.Vector3, p3: THREE.Vector3,
  t: number, out: THREE.Vector3,
): THREE.Vector3 {
  const t2 = t * t, t3 = t2 * t;
  out.set(
    0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
    0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
    0.5 * (2 * p1.z + (-p0.z + p2.z) * t + (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * t2 + (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * t3),
  );
  return out;
}

// Derivada analítica del Catmull-Rom. Usar t+epsilon fallaba exactamente en t=1:
// el punto de adelante quedaba clavado al extremo, la tangente se hacía cero y el
// tren saltaba durante un frame al rumbo global −Z al cerrar cada intervalo.
function catmullRomTangent(
  p0: THREE.Vector3, p1: THREE.Vector3, p2: THREE.Vector3, p3: THREE.Vector3,
  t: number, out: THREE.Vector3,
): THREE.Vector3 {
  const t2 = t * t;
  out.set(
    0.5 * ((-p0.x + p2.x) + 2 * (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t + 3 * (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t2),
    0.5 * ((-p0.y + p2.y) + 2 * (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t + 3 * (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t2),
    0.5 * ((-p0.z + p2.z) + 2 * (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * t + 3 * (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * t2),
  );
  return out;
}

const SLEEPER_Y = -0.16;

/** Perfiles [lateral, altura] recorridos de izquierda a derecha por arriba. */
const RAIL_PROFILE: Array<[number, number]> = [
  [-0.12, -0.15], [-0.12, -0.125], [-0.022, -0.105], [-0.022, -0.05], [-0.06, -0.04], [-0.06, -0.006],
  [-0.045, 0.004], [0.045, 0.004], [0.06, -0.006], [0.06, -0.04], [0.022, -0.05], [0.022, -0.105],
  [0.12, -0.125], [0.12, -0.15],
];
const BALLAST_PROFILE: Array<[number, number]> = [
  [-3.5, -0.8], [-2.7, -0.6], [-1.95, -0.3], [-1.5, -0.215], [-0.75, -0.235], [0, -0.2],
  [0.75, -0.235], [1.5, -0.215], [1.95, -0.3], [2.7, -0.6], [3.5, -0.8],
];

/**
 * Barre un perfil por la vía. `lateral` puede variar con el índice (ramal del desvío).
 * Las caras van con normal propia por tramo del perfil: el riel necesita aristas vivas.
 */
export function sweep(
  frames: TrackFrame[], profile: Array<[number, number]>, lateral: number | ((i: number) => number),
  lift = 0,
): THREE.BufferGeometry {
  const segments = profile.length - 1;
  const positions = new Float32Array(frames.length * segments * 2 * 3);
  const normals = new Float32Array(positions.length);
  const indices: number[] = [];
  let p = 0;
  for (let i = 0; i < frames.length; i++) {
    const f = frames[i];
    const off = typeof lateral === "number" ? lateral : lateral(i);
    for (let s = 0; s < segments; s++) {
      const [x0, y0] = profile[s], [x1, y1] = profile[s + 1];
      const len = Math.hypot(x1 - x0, y1 - y0) || 1;
      const nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
      for (const [x, y] of [profile[s], profile[s + 1]]) {
        positions[p] = f.pos.x + f.right.x * (off + x) + f.up.x * (y + lift);
        positions[p + 1] = f.pos.y + f.right.y * (off + x) + f.up.y * (y + lift);
        positions[p + 2] = f.pos.z + f.right.z * (off + x) + f.up.z * (y + lift);
        normals[p] = f.right.x * nx + f.up.x * ny;
        normals[p + 1] = f.right.y * nx + f.up.y * ny;
        normals[p + 2] = f.right.z * nx + f.up.z * ny;
        p += 3;
      }
      if (i < frames.length - 1) {
        const a = (i * segments + s) * 2, b = a + segments * 2;
        indices.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  geometry.setIndex(indices);
  return geometry;
}

export { RAIL_PROFILE, BALLAST_PROFILE };

export class TrackManager {
  private rng: () => number = makeRng(1);
  private ctrl: THREE.Vector3[] = [];
  private heading = 0;        // 0 = hacia −Z
  private headingVel = 0;
  private yVel = 0;
  private frames: TrackFrame[] = [];
  private builtIntervals = 0; // intervalos de control convertidos en frames
  private chunks: Chunk[] = [];
  /** Intervalos con frames ya calculados pero SIN geometría todavía. */
  private pendingChunks: Array<[number, number]> = [];

  constructor(private scene: THREE.Scene) {}

  /** Desde aquí la vía va recta (la nave de la Terminal lo es). */
  private straight: { dist: number; pos: THREE.Vector3; dir: THREE.Vector3; slope: number; bank: number } | null = null;
  /** Final de la spline SIN enderezar: la siguiente muestra mide su distancia desde ahí. */
  private readonly rawEnd = new THREE.Vector3();

  /**
   * Endereza la vía a partir de `from`, siguiendo su tangente. La nave de la Terminal es
   * recta, y con la vía en curva el tren atravesaba los andenes. Solo cuenta la primera
   * llamada: si un desvío aleja la Terminal, sigue sobre la misma recta.
   */
  straighten(from: number): void {
    if (this.straight) return;
    this.ensureReach(from + 1);
    const f = newTrackFrame();
    this.frameAt(from, f);
    const run = Math.hypot(f.tan.x, f.tan.z);
    this.straight = { dist: from, pos: f.pos.clone(), dir: new THREE.Vector3(f.tan.x / run, 0, f.tan.z / run), slope: f.tan.y / run, bank: f.bank };
    for (const frame of this.frames) this.align(frame);
  }

  private align(frame: TrackFrame): void {
    const s = this.straight;
    if (!s || frame.dist <= s.dist) return;
    // La pendiente y el peralte se apagan en ~20 u para no quebrar la rasante.
    const run = frame.dist - s.dist, fade = Math.exp(-run / 20);
    frame.pos.copy(s.pos).addScaledVector(s.dir, run);
    frame.pos.y += s.slope * 20 * (1 - fade);
    frame.tan.copy(s.dir).setY(s.slope * fade).normalize();
    frame.right.crossVectors(frame.tan, new THREE.Vector3(0, 1, 0)).normalize();
    frame.up.crossVectors(frame.right, frame.tan).normalize();
    frame.bank = s.bank * fade;
  }

  reset(seed: number): void {
    for (const c of this.chunks) this.disposeChunk(c);
    this.chunks = [];
    this.pendingChunks = [];
    this.frames = [];
    this.ctrl = [];
    this.builtIntervals = 0;
    this.rng = makeRng(seed);
    this.heading = 0;
    this.headingVel = 0;
    this.yVel = 0;
    this.straight = null;
    // Arranque: 4 puntos rectos para un inicio estable (la deriva empieza después).
    for (let i = 0; i < 4; i++) {
      this.ctrl.push(new THREE.Vector3(0, 1.2, -i * CTRL_POINT_SPACING));
    }
    this.ensureBuilt(0);
  }

/**
   * Extiende la SPLINE hasta `distance` sin construir geometría ni podar nada.
   *
   * Sirve para plantar cosas lejanas (la Terminal) que necesitan `frameAt` a distancias
   * muy por delante del tren. OJO: no usar `ensureBuilt` para eso — su argumento es la
   * distancia DEL TREN y con ella poda todo lo que queda atrás, así que pasarle un punto
   * lejano borra la vía entera alrededor del jugador.
   */
  ensureReach(distance: number): void {
    while (this.endDistance() < distance) this.extendOneInterval();
  }

  /** Garantiza frames y geometría hasta trainDist + colchón; poda lo ya lejano. */
  ensureBuilt(trainDist: number): void {
    const targetDist = trainDist + SEGMENTS_AHEAD * SEGMENT_LENGTH;
    this.ensureReach(targetDist);
    // La geometría se materializa solo cerca del tren, aunque la spline llegue mucho
    // más lejos: así plantar la Terminal no llena la escena de tramos invisibles.
    this.flushChunks(targetDist);
    // Poda de chunks atrás del tren.
    while (this.chunks.length && this.chunks[0].endDist < trainDist - DISPOSE_BEHIND) {
      this.disposeChunk(this.chunks.shift()!);
    }
  }

  endDistance(): number {
    return this.frames.length ? this.frames[this.frames.length - 1].dist : 0;
  }

  chunkCount(): number {
    return this.chunks.length;
  }

  /** Frame interpolado a una distancia dada (búsqueda binaria + lerp). */
  frameAt(dist: number, out: TrackFrame): void {
    const fs = this.frames;
    const d = Math.max(fs[0].dist, Math.min(dist, fs[fs.length - 1].dist));
    let lo = 0, hi = fs.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (fs[mid].dist <= d) lo = mid;
      else hi = mid;
    }
    const a = fs[lo], b = fs[hi];
    const t = b.dist > a.dist ? (d - a.dist) / (b.dist - a.dist) : 0;
    out.pos.lerpVectors(a.pos, b.pos, t);
    out.tan.lerpVectors(a.tan, b.tan, t).normalize();
    out.right.lerpVectors(a.right, b.right, t).normalize();
    out.up.lerpVectors(a.up, b.up, t).normalize();
    out.bank = a.bank + (b.bank - a.bank) * t;
    out.dist = d;
  }

  /**
   * Frame de la vía a una `z` del mundo. El rumbo nunca pasa de ±43°, así que `z` decrece
   * siempre y la vía es una función x(z): eso permite un terreno en rejilla de mundo que
   * no se pliega en las curvas. Fuera de lo generado se prolonga recta.
   */
  frameAtZ(z: number, out: TrackFrame): void {
    const fs = this.frames;
    let guard = 0;
    while (fs[fs.length - 1].pos.z > z && guard++ < 200) this.extendOneInterval();
    if (z >= fs[0].pos.z) {
      this.frameAt(0, out);
      out.pos.z = z;
      return;
    }
    let lo = 0, hi = fs.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (fs[mid].pos.z >= z) lo = mid; else hi = mid;
    }
    const a = fs[lo], b = fs[hi];
    const span = a.pos.z - b.pos.z;
    const t = span > 1e-6 ? THREE.MathUtils.clamp((a.pos.z - z) / span, 0, 1) : 0;
    out.pos.lerpVectors(a.pos, b.pos, t);
    out.tan.lerpVectors(a.tan, b.tan, t).normalize();
    out.right.lerpVectors(a.right, b.right, t).normalize();
    out.up.lerpVectors(a.up, b.up, t).normalize();
    out.bank = a.bank + (b.bank - a.bank) * t;
    out.dist = a.dist + (b.dist - a.dist) * t;
  }

  // --- generación -----------------------------------------------------------

  private addControlPoint(): void {
    // Deriva suave del rumbo (curvas en S, nunca recta aburrida) y ondulación Y.
    this.headingVel += (this.rng() - 0.5) * HEADING_JITTER;
    this.headingVel *= 0.72; // amortiguación: sin espirales
    this.headingVel = THREE.MathUtils.clamp(this.headingVel, -0.28, 0.28);
    this.heading += this.headingVel;
    // Empuje al corredor: el rumbo global tiende a −Z (evita que la ruta se enrosque).
    this.heading *= 0.94;
    this.heading = THREE.MathUtils.clamp(
      this.heading, -LATERAL_WOBBLE / 40, LATERAL_WOBBLE / 40,
    );

    this.yVel += (this.rng() - 0.5) * 0.5;
    this.yVel *= 0.7;
    const last = this.ctrl[this.ctrl.length - 1];
    const y = THREE.MathUtils.clamp(last.y + this.yVel, 0.8, 0.8 + VERTICAL_WOBBLE);

    const dir = new THREE.Vector3(Math.sin(this.heading), 0, -Math.cos(this.heading));
    const next = last.clone().addScaledVector(dir, CTRL_POINT_SPACING);
    next.y = y;
    this.ctrl.push(next);
  }

  private extendOneInterval(): void {
    // El intervalo i usa P[i-1..i+2]; necesitamos un punto extra por delante.
    while (this.ctrl.length < this.builtIntervals + 4) this.addControlPoint();

    const i = this.builtIntervals + 1; // primer intervalo construible: P1→P2
    const [p0, p1, p2, p3] = [
      this.ctrl[i - 1], this.ctrl[i], this.ctrl[i + 1], this.ctrl[i + 2],
    ];

    const startIndex = this.frames.length;
    const approxLen = p1.distanceTo(p2);
    const steps = Math.max(4, Math.ceil(approxLen / TRACK_SAMPLE_SPACING));
    const tangent = new THREE.Vector3();

    let prevDist = startIndex ? this.frames[startIndex - 1].dist : 0;
    let prevPos = startIndex ? this.rawEnd.clone() : null;
    let prevHeading: number | null = null;

    // El primer intervalo incluye t=0; los siguientes empiezan tras el último frame.
    for (let s = startIndex === 0 ? 0 : 1; s <= steps; s++) {
      const t = s / steps;
      const pos = catmullRom(p0, p1, p2, p3, t, new THREE.Vector3());
      catmullRomTangent(p0, p1, p2, p3, t, tangent);
      if (tangent.lengthSq() < 1e-9) tangent.set(0, 0, -1);
      const tanU = tangent.clone().normalize();

      const right = new THREE.Vector3().crossVectors(tanU, new THREE.Vector3(0, 1, 0)).normalize();
      const up = new THREE.Vector3().crossVectors(right, tanU).normalize();

      const dist = prevPos ? prevDist + pos.distanceTo(prevPos) : 0;

      // Peralte por curvatura (Δrumbo / Δdist).
      const headingNow = Math.atan2(tanU.x, -tanU.z);
      let bank = 0;
      if (prevHeading !== null && dist > prevDist) {
        let dh = headingNow - prevHeading;
        if (dh > Math.PI) dh -= 2 * Math.PI;
        if (dh < -Math.PI) dh += 2 * Math.PI;
        const curvature = dh / (dist - prevDist);
        bank = THREE.MathUtils.clamp(
          curvature * BANK_CURVATURE_GAIN * (Math.PI / 180) * 10,
          -THREE.MathUtils.degToRad(CURVE_BANK_DEG),
          THREE.MathUtils.degToRad(CURVE_BANK_DEG),
        );
      }

      this.frames.push({ pos: pos.clone(), tan: tanU, right, up, bank, dist });
      prevDist = dist;
      prevPos = pos;
      this.rawEnd.copy(pos);
      prevHeading = headingNow;
    }

    // Suaviza el peralte (media móvil corta) para que no "salte" entre frames.
    for (let k = Math.max(1, startIndex); k < this.frames.length - 1; k++) {
      this.frames[k].bank =
        (this.frames[k - 1].bank + this.frames[k].bank + this.frames[k + 1].bank) / 3;
    }

    if (this.straight) for (let k = startIndex; k < this.frames.length; k++) this.align(this.frames[k]);

    this.pendingChunks.push([startIndex === 0 ? 0 : startIndex - 1, this.frames.length - 1]);
    this.builtIntervals += 1;
  }

  /** Construye la geometría de los intervalos que ya entran en el alcance pedido. */
  private flushChunks(targetDist: number): void {
    while (this.pendingChunks.length
      && this.frames[this.pendingChunks[0][0]].dist <= targetDist) {
      const [from, to] = this.pendingChunks.shift()!;
      this.buildChunk(from, to);
    }
  }

  // --- geometría ------------------------------------------------------------

  private buildChunk(fromIdx: number, toIdx: number): void {
    const frames = this.frames.slice(fromIdx, toIdx + 1);
    if (frames.length < 2) return;

    const ballast = new THREE.Mesh(sweep(frames, BALLAST_PROFILE, 0), ballastMaterial());
    ballast.receiveShadow = true;
    const rails = mergeGeometries([
      sweep(frames, RAIL_PROFILE, -RAIL_GAUGE / 2), sweep(frames, RAIL_PROFILE, RAIL_GAUGE / 2),
    ], false)!;
    const ribbon = new THREE.Mesh(rails, railMaterial());
    ribbon.receiveShadow = true;

    // Durmientes instanciados.
    const startD = frames[0].dist;
    const endD = frames[frames.length - 1].dist;
    const count = Math.max(1, Math.floor((endD - startD) / SLEEPER_SPACING));
    const inst = new THREE.InstancedMesh(sleeperGeometry(), sleeperMaterial(), count);
    inst.receiveShadow = true;
    const m = new THREE.Matrix4();
    const frame: TrackFrame = {
      pos: new THREE.Vector3(), tan: new THREE.Vector3(), right: new THREE.Vector3(),
      up: new THREE.Vector3(), bank: 0, dist: 0,
    };
    const basis = new THREE.Matrix4();
    const jitter = new THREE.Matrix4();
    for (let k = 0; k < count; k++) {
      const d = startD + (k + 0.5) * SLEEPER_SPACING;
      this.frameAt(d, frame);
      basis.makeBasis(frame.right, frame.up, frame.tan.clone().negate());
      // Ningún durmiente está puesto a escuadra perfecta.
      const j = Math.sin(d * 127.1) * 43758.5453, r = j - Math.floor(j);
      m.copy(basis).multiply(jitter.makeRotationY((r - 0.5) * 0.045)).setPosition(
        frame.pos.x + frame.up.x * SLEEPER_Y,
        frame.pos.y + frame.up.y * SLEEPER_Y,
        frame.pos.z + frame.up.z * SLEEPER_Y,
      );
      inst.setMatrixAt(k, m);
    }
    inst.instanceMatrix.needsUpdate = true;

    this.scene.add(ballast, ribbon, inst);
    this.chunks.push({ startDist: startD, endDist: endD, ballast, ribbon, sleepers: inst });
  }

  private disposeChunk(c: Chunk): void {
    this.scene.remove(c.ballast, c.ribbon, c.sleepers);
    c.ballast.geometry.dispose();
    c.ribbon.geometry.dispose();
    c.sleepers.dispose();
  }
}

/** Tiende una vía suelta (ramal del desvío, vía del tren de carga) paralela a la principal. */
export function laidTrack(
  track: TrackManager, start: number, end: number, lateralAt: (d: number) => number, lift: number, sleeperStep = SLEEPER_SPACING,
): { meshes: THREE.Mesh[]; sleepers: THREE.InstancedMesh } {
  track.ensureReach(end + 4);
  const frames: TrackFrame[] = [], offsets: number[] = [];
  const steps = Math.max(2, Math.ceil((end - start) / 2.5));
  for (let i = 0; i <= steps; i++) {
    const f = newTrackFrame(), d = start + ((end - start) * i) / steps;
    track.frameAt(d, f); frames.push(f); offsets.push(lateralAt(d));
  }
  const at = (gauge: number) => (i: number) => offsets[i] + gauge;
  const ballast = new THREE.Mesh(sweep(frames, BALLAST_PROFILE, at(0), lift), ballastMaterial());
  const rails = new THREE.Mesh(mergeGeometries([
    sweep(frames, RAIL_PROFILE, at(-RAIL_GAUGE / 2), lift), sweep(frames, RAIL_PROFILE, at(RAIL_GAUGE / 2), lift),
  ], false)!, railMaterial());
  ballast.receiveShadow = rails.receiveShadow = true;
  const count = Math.floor((end - start) / sleeperStep);
  const sleepers = new THREE.InstancedMesh(sleeperGeometry(), sleeperMaterial(), count);
  sleepers.receiveShadow = true;
  const f = newTrackFrame(), basis = new THREE.Matrix4();
  for (let i = 0; i < count; i++) {
    const d = start + (i + 0.5) * sleeperStep;
    track.frameAt(d, f);
    const lat = lateralAt(d);
    basis.makeBasis(f.right, f.up, f.tan.clone().negate()).setPosition(
      f.pos.x + f.right.x * lat, f.pos.y + f.right.y * lat + SLEEPER_Y + lift, f.pos.z + f.right.z * lat);
    sleepers.setMatrixAt(i, basis);
  }
  sleepers.computeBoundingSphere();
  return { meshes: [ballast, rails], sleepers };
}

export function newTrackFrame(): TrackFrame {
  return {
    pos: new THREE.Vector3(), tan: new THREE.Vector3(0, 0, -1),
    right: new THREE.Vector3(1, 0, 0), up: new THREE.Vector3(0, 1, 0),
    bank: 0, dist: 0,
  };
}
