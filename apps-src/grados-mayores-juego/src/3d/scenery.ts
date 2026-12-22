// scenery.ts — El paisaje de las cinco tierras.
//
// El suelo lo pone terrain.ts y las plantas flora.ts; aquí se decide QUÉ crece y DÓNDE, se
// plantan los modelos de Blender y viven la fauna, la nieve y los guiños. Todo se siembra
// desde la semilla de la ruta: cada tonalidad es siempre el mismo lugar.

import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  AEROSTATO_BALLOON_ALTITUDE, BATISFERA_SHIP_DISTANCE, DISPOSE_BEHIND, FAUNA_AHEAD,
  FAUNA_COUNT, FAUNA_FLAP_HZ, MILESTONE_SPACING, SEGMENT_LENGTH, SEGMENTS_AHEAD,
  TELEGRAPH_SIDE_OFFSET, TELEGRAPH_SPACING, type BiomeId, type RouteSpec,
} from "@/config";
import { ATMO, ATMO_GLSL } from "./atmosphere";
import { buildFlora, Grass, type FloraSet } from "./flora";
import { landmark, landmarkParts, landmarkPivot, lighthouseBeam, landmarksReady, loadLandmarks, type LandmarkName } from "./landmarks";
import { surface } from "./materials";
import type { Quality } from "./quality";
import { GORGE, TUNNEL, TerrainField, TerrainTiles, TILE, type StationPad } from "./terrain";
import { makeRng, newTrackFrame, type TrackFrame, type TrackManager } from "./track";

const UP = new THREE.Vector3(0, 1, 0);
const TUNNEL_START = TUNNEL.start;
const TUNNEL_LENGTH = TUNNEL.length;

interface SceneryChunk {
  index: number;
  group: THREE.Group;
  near: THREE.Object3D[];
  far: THREE.Object3D[];
  ownedGeometries: THREE.BufferGeometry[];
  spinners: Spinner[];
}
interface Spinner { object: THREE.Object3D; axis: "x" | "y"; speed: number }

interface Planting { trees: number; near: number; far: number; bushes: number; blooms: number; rocks: number; agaves: number; forest: number; fence: boolean; grove: number }
const PLANTING: Record<BiomeId, Planting> = {
  VALLE: { trees: 26, near: 21, far: 92, bushes: 34, blooms: 420, rocks: 10, agaves: 0, forest: 420, fence: true, grove: 0.12 },
  SIERRA: { trees: 62, near: 19, far: 96, bushes: 40, blooms: 260, rocks: 26, agaves: 0, forest: 1500, fence: false, grove: -0.35 },
  DESIERTO: { trees: 20, near: 19, far: 95, bushes: 46, blooms: 110, rocks: 30, agaves: 60, forest: 150, fence: false, grove: -0.3 },
  COSTA: { trees: 28, near: 19, far: 90, bushes: 44, blooms: 170, rocks: 16, agaves: 0, forest: 380, fence: false, grove: 0 },
  PARAMO: { trees: 30, near: 20, far: 100, bushes: 22, blooms: 0, rocks: 34, agaves: 0, forest: 900, fence: false, grove: 0.02 },
};

const wireMaterial = new THREE.LineBasicMaterial({ color: "#16181a", transparent: true, opacity: 0.6 });
const tunnelMaterial = surface(new THREE.MeshStandardMaterial({ color: "#6b6660", roughness: 0.95, side: THREE.BackSide }), "stone", { scale: 0.2 });
const tunnelRock = surface(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), "rock", { scale: 0.13, world: true, top: "#3a4c22", topAmount: 0.9 });
const tunnelLamp = new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3.1, 1.3) });

/** Ave: cuerpo de huso y alas en flecha. El aleteo es escala en Y. */
function birdGeometry(): THREE.BufferGeometry {
  const p: number[] = [];
  const tri = (...v: number[]) => p.push(...v);
  for (const s of [-1, 1]) {
    tri(0, 0.02, -0.16, s * 0.5, 0.2, -0.13, 0, 0.02, 0.16);
    tri(s * 0.5, 0.2, -0.13, s * 0.46, 0.2, 0.12, 0, 0.02, 0.16);
    tri(s * 0.5, 0.2, -0.13, s * 1.12, 0.1, 0.2, s * 0.46, 0.2, 0.12);
    tri(0, 0.05, -0.42, s * 0.07, 0, -0.1, 0, -0.06, 0.1); tri(0, 0.05, -0.42, 0, 0.08, 0, s * 0.07, 0, -0.1);
    tri(s * 0.07, 0, -0.1, 0, 0.07, 0.05, 0, 0.02, 0.52); tri(0, 0.02, 0.3, s * 0.15, 0.02, 0.58, 0, 0.02, 0.5);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  return g.rotateY(Math.PI);
}

/** Liebre del páramo: cuerpo, cabeza y orejas. El salto es desplazamiento en Y. */
function hareGeometry(): THREE.BufferGeometry {
  const parts = [
    new THREE.SphereGeometry(0.3, 8, 6).scale(1.5, 0.85, 1) as THREE.BufferGeometry,
    new THREE.SphereGeometry(0.17, 8, 6).translate(0, 0.2, -0.36),
  ];
  for (const side of [-1, 1]) {
    const ear = new THREE.BoxGeometry(0.07, 0.34, 0.04);
    ear.translate(side * 0.08, 0.45, -0.36);
    parts.push(ear);
  }
  return mergeGeometries(parts, false) ?? parts[0];
}

const birdGeo = birdGeometry();
const hareGeo = hareGeometry();

/** Fauna por bioma (PLAN §5.4/§5.6): aves en casi todos, liebres en el Páramo. */
interface FaunaSpec {
  kind: "BIRD" | "GROUND";
  material: THREE.Material;
  size: number;
  altitude: number;
}
const FAUNA_BY_BIOME: Record<BiomeId, FaunaSpec> = {
  VALLE: { kind: "BIRD", material: new THREE.MeshStandardMaterial({ color: "#eee9dc", roughness: 0.9 }), size: 1.1, altitude: 17 },
  DESIERTO: { kind: "BIRD", material: new THREE.MeshStandardMaterial({ color: "#7c5c39", roughness: 0.9 }), size: 1.3, altitude: 27 },
  SIERRA: { kind: "BIRD", material: new THREE.MeshStandardMaterial({ color: "#3b4145", roughness: 0.9 }), size: 0.95, altitude: 22 },
  COSTA: { kind: "BIRD", material: new THREE.MeshStandardMaterial({ color: "#f4f4ef", roughness: 0.9 }), size: 1.0, altitude: 13 },
  PARAMO: { kind: "GROUND", material: new THREE.MeshStandardMaterial({ color: "#ddd6c4", roughness: 0.95 }), size: 1.0, altitude: 0 },
};

/**
 * Un individuo de fauna. Vuela por el MUNDO con rumbo propio, no montado sobre la vía:
 * antes cada bicho avanzaba sobre la spline y se orientaba con su tangente, así que la
 * bandada entera iba en paralelo al tren como un escuadrón. Ahora cada uno lleva su
 * rumbo y su deriva, y se cruzan en todas direcciones.
 */
interface FaunaUnit {
  pos: THREE.Vector3;
  heading: number;  // rad; 0 = hacia +Z. Independiente del rumbo de la vía.
  turn: number;     // rad/s: deriva suave y distinta en cada individuo
  altitude: number;
  speed: number;
  phase: number;
}

export class Scenery {
  readonly field: TerrainField;
  private readonly tiles: TerrainTiles;
  private readonly grass: Grass;
  private readonly forests = new Map<number, THREE.InstancedMesh[]>();
  private flora: FloraSet | null = null;
  private floraBiome: BiomeId | null = null;
  private route: RouteSpec | null = null;
  private seed = 1;
  private chunks = new Map<number, SceneryChunk>();
  private keepOut: ((worldPosition: THREE.Vector3) => boolean) | null = null;
  private pendingSpinners: Spinner[] = [];
  private pendingNear: THREE.Object3D[] = [];
  private pendingFar: THREE.Object3D[] = [];
  private pads: Array<{ x: number; z: number; r: number }> = [];
  private tunnel: THREE.Group | null = null;
  private readonly frame: TrackFrame = newTrackFrame();
  private readonly basis = new THREE.Matrix4();
  private seaSide = 1;
  private motes: THREE.Points | null = null;
  private fauna: THREE.InstancedMesh | null = null;
  private faunaUnits: FaunaUnit[] = [];
  private faunaSpec: FaunaSpec | null = null;
  private faunaRng: () => number = Math.random;
  private faunaSpawned = false;
  private readonly trainFrame: TrackFrame = newTrackFrame();
  private readonly tmpVec = new THREE.Vector3();
  private landmarks: THREE.Group | null = null;
  private balloon: THREE.Object3D | null = null;
  private elapsed = 0;

  private readonly matrix = new THREE.Matrix4();
  private readonly quat = new THREE.Quaternion();
  private readonly scaleVec = new THREE.Vector3();
  private readonly posVec = new THREE.Vector3();

  constructor(
    private readonly scene: THREE.Scene, private readonly track: TrackManager,
    private readonly renderer: THREE.WebGLRenderer, private quality: Quality,
  ) {
    this.field = new TerrainField(track);
    this.tiles = new TerrainTiles(scene, this.field);
    this.grass = new Grass(scene);
    this.tiles.onTile = (index) => this.plantForest(index);
    this.tiles.onDrop = (index) => this.dropForest(index);
    void loadLandmarks().then(() => this.refresh());
  }

  setQuality(quality: Quality): void { this.quality = quality; }

  private refresh(): void {
    if (!this.route) return;
    for (const index of [...this.chunks.keys()]) this.rebuild(index);
    this.clearTunnel();
    if (this.route.biome === "SIERRA") this.buildTunnel();
    this.clearGuinos();
    this.buildGuinos(this.route.biome, makeRng(this.seed + 4111));
  }

  chunkCount(): number { return this.chunks.size; }

  reset(route: RouteSpec, seed: number): void {
    this.clear();
    this.keepOut = null;
    this.route = route;
    this.seed = seed;
    this.elapsed = 0;
    const rng = makeRng(seed + 31337);
    this.seaSide = rng() < 0.5 ? -1 : 1;
    if (this.floraBiome !== route.biome) {
      this.flora?.dispose();
      this.flora = buildFlora(route.biome, this.renderer);
      this.floraBiome = route.biome;
    }
    this.field.reset(route.biome, seed, this.seaSide);
    this.reservePads(route.biome);
    this.tiles.reset();
    this.tiles.update(0, this.quality.tilesAhead, 99);
    this.grass.reset(route.biome, this.quality.grass);
    for (let i = 0; i < SEGMENTS_AHEAD; i++) this.buildChunk(i);
    this.sowGrass(0);
    if (route.biome === "SIERRA") this.buildTunnel();
    this.buildMotes(route);
    this.buildFauna(route.biome, rng);
    this.buildGuinos(route.biome, makeRng(seed + 4111));
  }

  /** Claros llanos para los edificios que esperan junto a la vía. */
  private reservePads(biome: BiomeId): void {
    this.pads = [];
    this.field.clearPads();
    const pad = (distance: number, lateral: number, inner: number, outer: number) => {
      this.track.ensureReach(distance + 40);
      this.track.frameAt(distance, this.frame);
      const p = this.frame.pos.clone().addScaledVector(this.frame.right, lateral);
      this.field.addPad({ x: p.x, z: p.z, inner, outer });
      this.pads.push({ x: p.x, z: p.z, r: inner * 0.9 });
    };
    const at = (chunk: number, t: number) => (chunk + t) * SEGMENT_LENGTH;
    if (biome === "VALLE") {
      pad(at(1, 0.66), -26, 7, 26);
      for (let c = 2; c < 60; c += 4) pad(at(c, 0.55), 60, 11, 34);
    }
    if (biome === "SIERRA") { pad(at(4, 0.5), 38, 14, 40); }
    if (biome === "DESIERTO") pad(at(2, 0.4), 20, 5, 16);
    if (biome === "PARAMO") pad(at(3, 0.45), -42, 24, 52);
  }

  update(trainDistance: number, dt = 0): number {
    if (!this.route) return 0;
    this.elapsed += dt;
    this.track.frameAt(trainDistance, this.trainFrame);
    this.tiles.update(this.trainFrame.pos.z, this.quality.tilesAhead);
    this.sowGrass(trainDistance);
    const current = Math.floor(trainDistance / SEGMENT_LENGTH);
    for (let i = Math.max(0, current - 1); i < current + SEGMENTS_AHEAD; i++) {
      if (!this.chunks.has(i)) { this.buildChunk(i); break; }
    }
    for (const [index, chunk] of this.chunks) {
      if ((index + 1) * SEGMENT_LENGTH < trainDistance - DISPOSE_BEHIND) { this.dropChunk(chunk); continue; }
      const close = index * SEGMENT_LENGTH < trainDistance + 135;
      for (const o of chunk.near) o.visible = close;
      for (const o of chunk.far) o.visible = !close;
      for (const spinner of chunk.spinners) spinner.object.rotation[spinner.axis] += spinner.speed * dt;
    }
    this.updateFauna(trainDistance, dt);
    if (this.balloon) {
      this.balloon.position.y += Math.sin(this.elapsed * 0.3) * dt * 0.5;
      this.balloon.rotation.y += dt * 0.03;
    }
    if (this.motes) {
      this.motes.position.copy(this.trainFrame.pos);
      (this.motes.material as THREE.ShaderMaterial).uniforms.uCenter.value.copy(this.trainFrame.pos);
    }
    return this.route.biome === "SIERRA" ? this.tunnelFactor(trainDistance) : 0;
  }

  // --- Hierba y bosque ----------------------------------------------------------------

  private sowGrass(distance: number): void {
    const field = this.field, biome = this.route!.biome;
    let key = Number.NaN, rng: () => number = Math.random;
    this.grass.update(distance, (k, start, length, _i, out, o) => {
      if (k !== key) { key = k; rng = makeRng(this.seed + k * 7907 + 5); }
      const r1 = rng(), r2 = rng(), r3 = rng(), r4 = rng();
      this.track.frameAt(start + r1 * length, this.frame);
      const side = r2 < 0.5 ? -1 : 1, u = r2 < 0.5 ? r2 * 2 : (r2 - 0.5) * 2;
      const lat = side * (3.5 + Math.pow(u, 1.75) * 66);
      const x = this.frame.pos.x + this.frame.right.x * lat, z = this.frame.pos.z + this.frame.right.z * lat;
      // El manto se aclara poco a poco: la mata encoge antes de desaparecer.
      const patch = field.noise(x / 13, z / 13) + field.noise(x / 3.1, z / 3.1) * 0.35 + (biome === "PARAMO" || biome === "DESIERTO" ? -0.25 : 0.35);
      const lush = THREE.MathUtils.smoothstep(patch, -0.45, 0.35);
      if (lush < r3 * 0.55) return false;
      const y = field.height(x, z);
      const level = field.waterLevel(this.frame.pos.y);
      if (level !== null && y < level + 0.25) return false;
      if (Math.abs(lat) < 5 && r3 < 0.5) return false;
      if (this.keepOut && this.keepOut(this.posVec.set(x, y, z))) return false;
      const slope = Math.abs(field.height(x + 1, z) - y);
      if (slope > 0.75) return false;
      // Trigal: del lado izquierdo del Valle, alto y dorado.
      const wheat = biome === "VALLE" ? THREE.MathUtils.smoothstep(-lat + field.noise(x / 40, z / 40) * 8, 24, 30) * (field.noise(z / 210, 3.3) > -0.15 ? 1 : 0) : 0;
      const look = biome === "VALLE" ? 0.62 : biome === "COSTA" ? 0.68 : biome === "SIERRA" ? 0.58 : biome === "DESIERTO" ? 0.48 : 0.4;
      const edge = THREE.MathUtils.smoothstep(Math.abs(lat), 3.4, 8);
      out[o] = x; out[o + 1] = y - 0.03; out[o + 2] = z;
      out[o + 3] = look * (0.5 + r3 * 0.6) * (0.5 + 0.6 * lush) * (0.5 + 0.5 * edge) * (1 + wheat * 0.95);
      out[o + 4] = r4; out[o + 5] = wheat * 1.1 + (r4 > 0.86 ? 0.5 : 0) - 0.05;
      return true;
    });
  }

  /** Copias de lejos: por loseta de relieve, donde el ruido dice que hay bosque. */
  private plantForest(index: number): void {
    const flora = this.flora, biome = this.route?.biome;
    if (!flora || !biome) return;
    const plan = PLANTING[biome], rng = makeRng(this.seed + index * 6151 + 77);
    const want = Math.round(plan.forest * this.quality.forest);
    const lists: Array<Array<[number, number, number, number, number]>> = flora.trees.map(() => []);
    for (let i = 0; i < want; i++) {
      const z = -index * TILE - rng() * TILE, f = this.field.row(z);
      const side = rng() < 0.5 ? -1 : 1, u = rng();
      const lat = side * (plan.far + Math.pow(u, 1.7) * 820);
      const x = f.pos.x + lat, r = rng(), size = 0.75 + rng() * 0.6, tone = rng();
      if (biome === "COSTA" && side === this.seaSide) continue;
      if (this.field.noise(x / 120, z / 120) < plan.grove) continue;
      const y = this.field.heightFrom(f, x, z);
      const slope = Math.abs(this.field.heightFrom(f, x + 4, z) - y) / 4;
      if (slope > 0.95) continue;
      if (biome === "SIERRA" && y > 185 + this.field.noise(x / 60, z / 60) * 40) continue;
      if (biome === "PARAMO" && y > 120) continue;
      lists[Math.floor(r * flora.trees.length)].push([x, y, z, size, tone]);
    }
    const meshes: THREE.InstancedMesh[] = [];
    lists.forEach((list, k) => { if (list.length) meshes.push(this.impostors(flora, k, list)); });
    for (const m of meshes) this.scene.add(m);
    this.forests.set(index, meshes);
  }

  private impostors(flora: FloraSet, k: number, list: Array<[number, number, number, number, number]>): THREE.InstancedMesh {
    const mesh = new THREE.InstancedMesh(flora.impostorGeometry[k], flora.impostor, list.length);
    const colors = new Float32Array(list.length * 3);
    list.forEach(([x, y, z, size, tone], i) => {
      this.matrix.makeScale(size, size, size).setPosition(x, y, z);
      // El retrato ignora la escala de la matriz al girar: se guarda en ella igualmente.
      mesh.setMatrixAt(i, this.matrix);
      colors.set([flora.trees[k].cell / 8, 0.72 + tone * 0.5, 0], i * 3);
    });
    mesh.instanceColor = new THREE.InstancedBufferAttribute(colors, 3);
    mesh.computeBoundingSphere();
    return mesh;
  }

  private dropForest(index: number): void {
    for (const m of this.forests.get(index) ?? []) { this.scene.remove(m); m.dispose(); }
    this.forests.delete(index);
  }

  // --- Tramos --------------------------------------------------------------------------

  private buildChunk(index: number): void {
    if (!this.route || !this.flora) return;
    const biome = this.route.biome, group = new THREE.Group();
    const start = index * SEGMENT_LENGTH, end = start + SEGMENT_LENGTH;
    this.track.ensureReach(end + 20);
    const rng = makeRng(this.seed + index * 104729);
    this.pendingNear = []; this.pendingFar = [];
    this.plantChunk(group, biome, start, end, rng, index);

    if (biome === "VALLE") {
      if (index % 4 === 2) this.addMill(group, start + SEGMENT_LENGTH * 0.55);
      if (index === 1) this.plant(group, "waterTower", start + SEGMENT_LENGTH * 0.66, -26, -0.75);
    }
    if (biome === "SIERRA") {
      if (index === GORGE.chunk) this.addViaduct(group, start);
      if (index === 4) this.plant(group, "cascade", start + SEGMENT_LENGTH * 0.5, 34, -0.8);
    }
    if (biome === "DESIERTO" && index === 2) this.plant(group, "wagonWreck", start + SEGMENT_LENGTH * 0.4, 20, -0.75).rotateY(rng() * Math.PI);
    if (biome === "COSTA" && index === 2) this.addLighthouse(group, start + SEGMENT_LENGTH * 0.5);
    if (biome === "PARAMO" && index === 3) this.plant(group, "frozenPond", start + SEGMENT_LENGTH * 0.45, -42, -0.7);

    this.addTelegraphLine(group, start, end, index);
    this.addMilestones(group, start, end);

    if (this.keepOut) this.cullInside(group, this.keepOut);
    this.scene.add(group);
    const ownedGeometries: THREE.BufferGeometry[] = [];
    group.traverse((object) => {
      if (object.userData.ownedGeometry) ownedGeometries.push((object as THREE.Mesh).geometry);
    });
    this.chunks.set(index, { index, group, near: this.pendingNear, far: this.pendingFar, ownedGeometries, spinners: this.pendingSpinners });
    this.pendingSpinners = [];
  }

  private dropChunk(chunk: SceneryChunk): void {
    this.scene.remove(chunk.group);
    chunk.group.traverse((o) => { if (o instanceof THREE.InstancedMesh) o.dispose(); });
    for (const geometry of chunk.ownedGeometries) geometry.dispose();
    this.chunks.delete(chunk.index);
  }

  private rebuild(index: number): void {
    const chunk = this.chunks.get(index);
    if (chunk) this.dropChunk(chunk);
    this.buildChunk(index);
  }

  /** Aplana y despeja la huella de la Terminal. */
  setStation(pad: StationPad, test: (worldPosition: THREE.Vector3) => boolean): void {
    this.keepOut = test;
    if (this.route) this.reservePads(this.route.biome); // la vía se enderezó: los claros van con ella
    this.field.setStation(pad);
    this.tiles.invalidate();
    this.grass.invalidate();
    // Solo se rehacen los tramos que la Terminal toca.
    for (const index of [...this.chunks.keys()]) {
      let touched = false;
      for (let d = 0; d <= SEGMENT_LENGTH && !touched; d += 10) {
        this.track.frameAt(index * SEGMENT_LENGTH + d, this.frame);
        touched = test(this.frame.pos);
      }
      if (touched) this.rebuild(index);
    }
  }

  /** Un sitio donde algo puede crecer, o null. */
  private spot(start: number, end: number, rng: () => number, near: number, far: number, bias = 1, steep = 0.7): THREE.Vector3 | null {
    for (let attempt = 0; attempt < 4; attempt++) {
      const d = THREE.MathUtils.lerp(start, end, rng());
      this.track.frameAt(d, this.frame);
      const lat = (rng() < 0.5 ? -1 : 1) * THREE.MathUtils.lerp(near, far, Math.pow(rng(), bias));
      const x = this.frame.pos.x + this.frame.right.x * lat, z = this.frame.pos.z + this.frame.right.z * lat;
      const f = this.field.row(z), y = this.field.heightFrom(f, x, z), level = this.field.waterLevel(f.pos.y);
      if (level !== null && y < level + 0.5) continue;
      if (this.route!.biome === "SIERRA") {
        // Ni en la barranca ni dentro de la montaña del túnel.
        const g0 = GORGE.chunk * SEGMENT_LENGTH;
        if (f.dist > g0 + GORGE.from - 3 && f.dist < g0 + GORGE.to + 3 && Math.abs(lat) < 60) continue;
        if (f.dist > TUNNEL_START - 8 && f.dist < TUNNEL_START + TUNNEL_LENGTH + 8 && Math.abs(lat) < 46) continue;
      }
      if (this.pads.some((p) => Math.hypot(x - p.x, z - p.z) < p.r)) continue;
      if (Math.abs(this.field.heightFrom(f, x + 1.5, z) - y) / 1.5 > steep) continue;
      return new THREE.Vector3(x, y, z);
    }
    return null;
  }

  private scatter(
    group: THREE.Group, parts: Array<{ geometry: THREE.BufferGeometry; material: THREE.Material }>, spots: Array<{ p: THREE.Vector3; size: THREE.Vector3; yaw: number; tone: number; tilt?: number }>,
    shadow: boolean, near = false,
  ): void {
    if (!spots.length) return;
    const euler = new THREE.Euler();
    for (const { geometry, material } of parts) {
      const mesh = new THREE.InstancedMesh(geometry, material, spots.length), colors = new Float32Array(spots.length * 3);
      spots.forEach((s, i) => {
        this.quat.setFromEuler(euler.set(s.tilt ?? 0, s.yaw, (s.tilt ?? 0) * 0.7));
        mesh.setMatrixAt(i, this.matrix.compose(s.p, this.quat, s.size));
        colors.set([s.tone, s.tone, s.tone], i * 3);
      });
      mesh.instanceColor = new THREE.InstancedBufferAttribute(colors, 3);
      mesh.castShadow = shadow; mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      group.add(mesh);
      if (near) this.pendingNear.push(mesh);
    }
  }

  private plantChunk(group: THREE.Group, biome: BiomeId, start: number, end: number, rng: () => number, index: number): void {
    const flora = this.flora!, plan = PLANTING[biome], uniform = (s: number) => new THREE.Vector3(s, s, s);
    const bySpecies: Array<Array<{ p: THREE.Vector3; size: THREE.Vector3; yaw: number; tone: number }>> = flora.trees.map(() => []);
    const trees = Math.round(plan.trees * this.quality.trees);
    for (let i = 0; i < trees; i++) {
      const p = this.spot(start, end, rng, plan.near, plan.far, 1.15);
      const pick = rng(), s = 0.78 + rng() * 0.5, yaw = rng() * 6.283, tone = 0.8 + rng() * 0.4;
      if (!p) continue;
      p.y -= 0.12;
      bySpecies[Math.floor(pick * flora.trees.length)].push({ p, size: new THREE.Vector3(s, s * (0.92 + tone * 0.1), s), yaw, tone });
    }
    // Alameda del Valle: hilera de álamos que marca el ritmo del río.
    if (biome === "VALLE" && index % 2 === 0) for (let i = 0; i < 9; i++) {
      this.track.frameAt(start + 12 + i * 13, this.frame);
      const x = this.frame.pos.x - this.frame.right.x * 22.5, z = this.frame.pos.z - this.frame.right.z * 22.5;
      const p = new THREE.Vector3(x, this.field.height(x, z) - 0.15, z), s = 0.86 + rng() * 0.26;
      if (!this.pads.some((q) => Math.hypot(x - q.x, z - q.z) < q.r + 4)) bySpecies[2].push({ p, size: uniform(s), yaw: rng() * 6.283, tone: 0.9 + rng() * 0.25 });
    }
    flora.trees.forEach((species, k) => {
      const list = bySpecies[k];
      if (!list.length) return;
      const parts: Array<{ geometry: THREE.BufferGeometry; material: THREE.Material }> = [];
      if (species.model.wood) parts.push({ geometry: species.model.wood, material: species.wood });
      if (species.model.leaf && species.leaf) parts.push({ geometry: species.model.leaf, material: species.leaf });
      this.scatter(group, parts, list, true, true);
      const far = this.impostors(flora, k, list.map((t) => [t.p.x, t.p.y, t.p.z, t.size.y, (t.tone - 0.72) * 1.4]));
      far.visible = false;
      group.add(far);
      this.pendingFar.push(far);
    });

    const many = (count: number, near: number, far: number, bias: number, make: (p: THREE.Vector3) => { p: THREE.Vector3; size: THREE.Vector3; yaw: number; tone: number; tilt?: number }) => {
      const list = [];
      for (let i = 0; i < count; i++) { const p = this.spot(start, end, rng, near, far, bias, 1.1); const m = make(p ?? new THREE.Vector3()); if (p) list.push(m); }
      return list;
    };
    this.scatter(group, [flora.bush], many(plan.bushes, 16.5, 80, 1.5, (p) => { const s = 0.7 + rng() * 1.1; return { p, size: new THREE.Vector3(s, s * (0.75 + rng() * 0.4), s), yaw: rng() * 6.283, tone: 0.75 + rng() * 0.4 }; }), true, true);
    if (flora.bloom) {
      // Flores en manchones: un ruido decide dónde florece.
      const list = many(Math.round(plan.blooms * this.quality.grass), 4.6, 46, 1.4, (p) => ({ p, size: uniform(0.7 + rng() * 0.6), yaw: rng() * 6.283, tone: 0.85 + rng() * 0.3 }))
        .filter(({ p }) => {
          // Sin flores en la franja de los ramales.
          const lateral = Math.abs(p.x - this.field.row(p.z).pos.x);
          return (lateral < 9.8 || lateral > 16.5) && this.field.noise(p.x / 19 + 40, p.z / 19) > -0.02;
        });
      this.scatter(group, [flora.bloom], list, false, true);
    }
    if (flora.agave) this.scatter(group, [flora.agave], many(plan.agaves, 5.5, 70, 1.4, (p) => ({ p, size: uniform(0.7 + rng() * 0.75), yaw: rng() * 6.283, tone: 0.85 + rng() * 0.3 })), true, true);
    flora.rocks.forEach((geometry) => {
      this.scatter(group, [{ geometry, material: flora.rockMaterial }], many(Math.ceil(plan.rocks / 3), 16.5, 85, 1.5, (p) => {
        const big = rng() > 0.86 ? 2.6 : 1, s = (0.35 + rng() * rng() * 1.5) * big;
        p.y -= s * 0.12;
        return { p, size: new THREE.Vector3(s, s * (0.7 + rng() * 0.5), s), yaw: rng() * 6.283, tone: 0.82 + rng() * 0.3, tilt: (rng() - 0.5) * 0.4 };
      }), true);
    });
    if (plan.fence && index % 3 !== 1) this.addFence(group, start, end);
  }

  private addFence(group: THREE.Group, start: number, end: number): void {
    const spots = [];
    for (let d = start; d < end - 3; d += 3.96) {
      if (Math.sin(d * 12.7) > 0.93) continue; // tramos caídos
      this.track.frameAt(d + 1.98, this.frame);
      const p = this.frame.pos.clone().addScaledVector(this.frame.right, -17.6);
      p.y = this.field.height(p.x, p.z) - 0.05;
      if (this.pads.some((q) => Math.hypot(p.x - q.x, p.z - q.z) < q.r + 1)) continue;
      spots.push({ p, size: new THREE.Vector3(1, 1, 1), yaw: Math.atan2(this.frame.tan.x, this.frame.tan.z), tone: 0.9 + 0.2 * Math.abs(Math.sin(d)) });
    }
    this.scatter(group, landmarkParts("fence"), spots, true, true);
  }

  private addLighthouse(group: THREE.Group, distance: number): void {
    this.track.frameAt(distance, this.frame);
    const lateral = this.seaSide * 62;
    const faro = this.plant(group, "lighthouse", distance, lateral, -this.frame.pos.y - 1.9);
    if (this.seaSide < 0) faro.rotateY(Math.PI);
    if (this.route!.time === "MEDIODIA") return; // a pleno sol el haz no se ve
    const beam = lighthouseBeam();
    beam.position.copy(landmarkPivot("lighthouseBeam"));
    faro.add(beam);
    this.pendingSpinners.push({ object: beam, axis: "y", speed: 0.9 });
  }

  private addMill(group: THREE.Group, distance: number): void {
    const mill = this.plant(group, "mill", distance, 58, -0.75);
    const wheel = landmark("millWheel");
    wheel.position.copy(landmarkPivot("millWheel"));
    mill.add(wheel);
    this.pendingSpinners.push({ object: wheel, axis: "x", speed: -0.6 });
  }

  private addViaduct(group: THREE.Group, start: number): void {
    for (let d = start + GORGE.from + GORGE.span / 2; d < start + GORGE.to; d += GORGE.span) this.plant(group, "viaductSpan", d, 0, -0.45);
    this.plant(group, "gorgeRiver", start + (GORGE.from + GORGE.to) / 2, 0, -0.74 - GORGE.depth + 0.5);
  }

  /** Postes de telégrafo y catenaria: el pulso visual del viaje (PLAN §5.6). */
  private addTelegraphLine(group: THREE.Group, start: number, end: number, index: number): void {
    const side = index % 2 === 0 ? 1 : -1, count = Math.floor((end - start) / TELEGRAPH_SPACING);
    const spots = [], tops: THREE.Vector3[] = [], rights: THREE.Vector3[] = [];
    for (let i = 0; i < count; i++) {
      this.track.frameAt(start + i * TELEGRAPH_SPACING, this.frame);
      const p = this.frame.pos.clone().addScaledVector(this.frame.right, side * TELEGRAPH_SIDE_OFFSET);
      p.y -= 0.8;
      spots.push({ p, size: new THREE.Vector3(1, 1, 1), yaw: Math.atan2(this.frame.tan.x, this.frame.tan.z), tone: 1, tilt: Math.sin(start + i * 7.1) * 0.012 });
      tops.push(p.clone().setY(p.y + 6.12)); rights.push(this.frame.right.clone());
    }
    this.scatter(group, landmarkParts("telegraphPole"), spots, true);
    const points: THREE.Vector3[] = [];
    for (const lane of [-0.72, -0.4, 0.4, 0.72]) for (let i = 0; i < count - 1; i++) {
      const a = tops[i].clone().addScaledVector(rights[i], lane), b = tops[i + 1].clone().addScaledVector(rights[i + 1], lane);
      for (let s = 0; s < 6; s++) for (const k of [s, s + 1]) {
        const t = k / 6, q = a.clone().lerp(b, t);
        q.y -= Math.sin(t * Math.PI) * 0.85;
        points.push(q);
      }
    }
    const wire = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(points), wireMaterial);
    wire.userData.ownedGeometry = true;
    group.add(wire);
  }

  private addMilestones(group: THREE.Group, start: number, end: number): void {
    const spots = [];
    for (let d = start; d < end; d += MILESTONE_SPACING) {
      this.track.frameAt(d, this.frame);
      const p = this.frame.pos.clone().addScaledVector(this.frame.right, 4.6);
      p.y -= 0.76;
      spots.push({ p, size: new THREE.Vector3(1, 1, 1), yaw: Math.atan2(this.frame.tan.x, this.frame.tan.z) + Math.PI, tone: 1 });
    }
    this.scatter(group, landmarkParts("milestone"), spots, true);
  }

  /** Esconde instancias y piezas cuyo centro cae en la zona vedada (el terreno se queda). */
  private cullInside(group: THREE.Group, test: (worldPosition: THREE.Vector3) => boolean): void {
    const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
    const point = new THREE.Vector3();
    group.traverse((object) => {
      if (object.userData.terrain) return;
      if (object instanceof THREE.InstancedMesh) {
        let changed = false;
        for (let i = 0; i < object.count; i++) {
          object.getMatrixAt(i, this.matrix);
          point.setFromMatrixPosition(this.matrix);
          if (test(point)) { object.setMatrixAt(i, hidden); changed = true; }
        }
        if (changed) {
          object.instanceMatrix.needsUpdate = true;
          object.boundingSphere = null;
        }
      } else if (object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.Line) {
        const geometry = object.geometry as THREE.BufferGeometry;
        if (!geometry.boundingSphere) geometry.computeBoundingSphere();
        object.updateWorldMatrix(true, false);
        point.copy(geometry.boundingSphere!.center).applyMatrix4(object.matrixWorld);
        // Las catenarias cruzan el chunk entero: se esconden si alguno de sus vértices entra.
        let inside = test(point);
        if (!inside && object instanceof THREE.Line) {
          const positions = geometry.getAttribute("position");
          for (let i = 0; i < positions.count && !inside; i++) {
            inside = test(point.fromBufferAttribute(positions, i).applyMatrix4(object.matrixWorld));
          }
        }
        if (inside && !object.userData.keep) object.visible = false;
      }
    });
  }

  // --- Fauna, aire y guiños --------------------------------------------------------------

  private buildFauna(biome: BiomeId, rng: () => number): void {
    const spec = FAUNA_BY_BIOME[biome];
    this.faunaSpec = spec;
    this.faunaRng = rng;
    const geometry = spec.kind === "BIRD" ? birdGeo : hareGeo;
    const mesh = new THREE.InstancedMesh(geometry, spec.material, FAUNA_COUNT);
    mesh.frustumCulled = false;
    // Nacen sin sitio: el primer `updateFauna` los reparte, que es cuando ya se sabe
    // dónde está el tren.
    this.faunaUnits = Array.from({ length: FAUNA_COUNT }, () => ({
      pos: new THREE.Vector3(),
      heading: 0,
      turn: 0,
      altitude: 0,
      speed: 0,
      phase: rng() * Math.PI * 2,
    }));
    this.faunaSpawned = false;
    this.scene.add(mesh);
    this.fauna = mesh;
  }

  /**
   * Suelta un individuo alrededor del tren con rumbo COMPLETAMENTE aleatorio. Al nacer
   * (`initial`) se reparten en toda la burbuja para que el cielo no esté vacío; al
   * reciclarse aparecen por delante, que es donde el maquinista mira.
   */
  private spawnFaunaUnit(unit: FaunaUnit, spec: FaunaSpec, initial: boolean): void {
    const rng = this.faunaRng;
    const forward = initial
      ? (rng() * 1.5 - 0.35) * FAUNA_AHEAD
      : FAUNA_AHEAD * (0.55 + rng() * 0.8);
    const lateral = (rng() * 2 - 1) * 78;

    unit.pos.copy(this.trainFrame.pos)
      .addScaledVector(this.trainFrame.tan, forward)
      .addScaledVector(this.trainFrame.right, lateral);
    unit.heading = rng() * Math.PI * 2;          // ← el arreglo: rumbo libre
    unit.turn = (rng() - 0.5) * 0.42;            // cada uno curva a su manera
    unit.altitude = spec.altitude * (0.55 + rng() * 0.85);
    // Las aves tienen que volar MÁS RÁPIDO que el tren (11–20 u/s) o su rumbo propio no
    // se nota: desde la cabina lo único que se vería es a todas quedándose atrás, que es
    // justo el efecto de escuadrón que había que quitar.
    unit.speed = spec.kind === "BIRD" ? 15 + rng() * 14 : 1.5 + rng() * 2.5;
  }

  private updateFauna(trainDistance: number, dt: number): void {
    if (!this.fauna || !this.faunaSpec) return;
    const spec = this.faunaSpec;
    const scale = spec.size;
    // El frame del TREN se calcula una vez y aparte: `this.frame` lo pisan otros usos.
    this.track.frameAt(trainDistance, this.trainFrame);

    if (!this.faunaSpawned) {
      for (const unit of this.faunaUnits) this.spawnFaunaUnit(unit, spec, true);
      this.faunaSpawned = true;
    }

    const groundY = this.trainFrame.pos.y;
    for (let i = 0; i < this.faunaUnits.length; i++) {
      const unit = this.faunaUnits[i];
      unit.phase += dt * FAUNA_FLAP_HZ * Math.PI * 2;
      // Deriva del rumbo: la constante propia más un vaivén lento, para que ninguno
      // describa un círculo perfecto ni dos hagan lo mismo.
      unit.heading += (unit.turn + Math.sin(unit.phase * 0.11) * 0.16) * dt;
      unit.pos.x += Math.sin(unit.heading) * unit.speed * dt;
      unit.pos.z += Math.cos(unit.heading) * unit.speed * dt;

      // Reciclado por burbuja RADIAL, sin mirar si va delante o detrás: descartar por
      // "ha quedado atrás" premiaba a las que volaban con el tren y sesgaba la bandada
      // hacia un rumbo común.
      this.tmpVec.copy(unit.pos).sub(this.trainFrame.pos);
      this.tmpVec.y = 0;
      if (this.tmpVec.lengthSq() > 250 * 250) this.spawnFaunaUnit(unit, spec, false);

      this.posVec.copy(unit.pos);
      this.quat.setFromAxisAngle(UP, unit.heading);

      if (spec.kind === "BIRD") {
        this.posVec.y = groundY + unit.altitude + Math.sin(unit.phase * 0.22) * 1.6;
        // El aleteo es escala en Y: a esta distancia lee como batir de alas.
        const flap = 0.45 + Math.abs(Math.sin(unit.phase)) * 0.75;
        this.scaleVec.set(scale, scale * flap, scale);
      } else {
        // Liebre: salto en Y, y se queda pegada al suelo.
        const hop = Math.abs(Math.sin(unit.phase * 0.5));
        this.posVec.y = groundY - 0.45 + hop * 0.85;
        this.scaleVec.set(scale, scale * (1 + hop * 0.12), scale);
      }
      this.matrix.compose(this.posVec, this.quat, this.scaleVec);
      this.fauna.setMatrixAt(i, this.matrix);
    }
    this.fauna.instanceMatrix.needsUpdate = true;
  }

  /** Lo que flota en el aire: nieve, polen a contraluz o arena. Todo se mueve en la GPU. */
  private buildMotes(route: RouteSpec): void {
    const snow = route.biome === "PARAMO";
    const count = snow ? 2400 : route.biome === "DESIERTO" ? 500 : 420;
    const rng = makeRng(this.seed + 8), data = new Float32Array(count * 3);
    for (let i = 0; i < data.length; i++) data[i] = rng();
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(data, 3));
    const material = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { ...ATMO, uCenter: { value: new THREE.Vector3() }, uBox: { value: snow ? new THREE.Vector3(70, 34, 70) : new THREE.Vector3(46, 13, 46) }, uFall: { value: snow ? 3.1 : 0.12 }, uSnow: { value: snow ? 1 : 0 } },
      vertexShader: /* glsl */`
        uniform vec3 uCenter; uniform vec3 uBox; uniform float uFall; uniform float uSnow; uniform vec4 uAtmoMisc;
        varying float vA; varying vec3 vRel;
        void main() {
          float t = uAtmoMisc.z; vec3 seed = position * uBox;
          vec3 p = seed + vec3(t * (1.2 + position.y) + sin(t * 0.7 + position.x * 40.0) * 0.8, -t * uFall * (0.7 + position.x * 0.6), sin(t * 0.5 + position.z * 30.0));
          vec3 rel = mod(p - uCenter + uBox * 0.5, uBox) - uBox * 0.5;
          vec3 w = uCenter + rel; w.y += uBox.y * 0.32;
          vRel = w - cameraPosition; float d = length(vRel);
          vec3 e = abs(rel) / uBox * 2.0;
          vA = (1.0 - smoothstep(0.75, 1.0, max(e.x, e.z))) * smoothstep(2.6, 5.0, d) * (0.4 + 0.6 * position.y);
          gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
          gl_PointSize = clamp((uSnow > 0.5 ? 62.0 : 26.0) * (0.6 + position.x) / d, 1.0, 16.0);
        }`,
      fragmentShader: `${ATMO_GLSL}
        uniform float uSnow; varying float vA; varying vec3 vRel;
        void main() {
          float a = smoothstep(0.5, 0.08, length(gl_PointCoord - 0.5)) * vA;
          float s = pow(max(dot(normalize(vRel), uAtmoSun), 0.0), 7.0);
          vec3 c = uSnow > 0.5 ? uAmbSky * 1.5 + uAtmoSunColor * (0.4 + s) : uAtmoSunColor * (0.35 + s * 2.6);
          gl_FragColor = vec4(c, a * (uSnow > 0.5 ? 0.85 : 0.1 + s * 0.75));
        }`,
    });
    this.motes = new THREE.Points(geometry, material);
    this.motes.frustumCulled = false;
    this.motes.renderOrder = 3;
    this.scene.add(this.motes);
  }

  /** Guiños a las otras obras de la casa: el globo de Aerostato y el barco de Batisfera. */
  private buildGuinos(biome: BiomeId, rng: () => number): void {
    if (!landmarksReady()) return;
    const group = new THREE.Group();
    if (biome === "VALLE" || biome === "SIERRA" || biome === "DESIERTO") {
      this.track.ensureReach(SEGMENT_LENGTH * 9);
      this.track.frameAt(SEGMENT_LENGTH * (2.4 + rng() * 3), this.frame);
      const balloon = landmark("balloon");
      balloon.position.copy(this.frame.pos).addScaledVector(this.frame.right, (rng() < 0.5 ? -1 : 1) * (70 + rng() * 70));
      balloon.position.y += AEROSTATO_BALLOON_ALTITUDE * 0.52;
      balloon.traverse((o) => { o.castShadow = false; });
      group.add(balloon);
      this.balloon = balloon;
    }
    if (biome === "COSTA") {
      this.track.ensureReach(SEGMENT_LENGTH * 10);
      this.track.frameAt(SEGMENT_LENGTH * (4 + rng() * 4), this.frame);
      const ship = landmark("ship");
      ship.position.copy(this.frame.pos).addScaledVector(this.frame.right, this.seaSide * BATISFERA_SHIP_DISTANCE);
      ship.position.y = -1.5;
      ship.rotation.y = Math.atan2(this.frame.tan.x, this.frame.tan.z) + 0.5;
      group.add(ship);
    }
    if (!group.children.length) return;
    this.scene.add(group);
    this.landmarks = group;
  }

  private clearGuinos(): void {
    if (this.landmarks) this.scene.remove(this.landmarks);
    this.landmarks = null;
    this.balloon = null;
  }

  /**
   * Planta una pieza de Blender en un punto de vía: origen en la vía desplazado
   * `lateral` a la derecha, `yOffset` bajo la vía, orientada con (right · up · −tangente).
   */
  private plant(group: THREE.Group, name: LandmarkName, distance: number, lateral: number, yOffset: number): THREE.Group {
    this.track.frameAt(distance, this.frame);
    const piece = landmark(name);
    piece.position.copy(this.frame.pos).addScaledVector(this.frame.right, lateral);
    piece.position.y += yOffset;
    this.basis.makeBasis(this.frame.right, this.frame.up, this.frame.tan.clone().negate());
    piece.quaternion.setFromRotationMatrix(this.basis);
    group.add(piece);
    return piece;
  }

  private buildTunnel(): void {
    const center = TUNNEL_START + TUNNEL_LENGTH / 2;
    this.track.ensureReach(center + 40);
    this.track.frameAt(center, this.frame);
    const group = new THREE.Group();
    group.position.copy(this.frame.pos);
    this.basis.makeBasis(this.frame.right, this.frame.up, this.frame.tan.clone().negate());
    group.quaternion.setFromRotationMatrix(this.basis);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, TUNNEL_LENGTH, 28, 12, true), tunnelMaterial);
    tube.rotation.x = Math.PI / 2;
    tube.userData.ownedGeometry = true;
    group.add(tube);
    const lampGeo = new THREE.SphereGeometry(0.13, 10, 8);
    const lamps = new THREE.InstancedMesh(lampGeo, tunnelLamp, 10);
    lamps.userData.ownedGeometry = true;
    for (let i = 0; i < 10; i++) lamps.setMatrixAt(i, this.matrix.makeTranslation(i % 2 ? 3.4 : -3.4, 2.5, (i - 4.5) * 3.7));
    group.add(lamps);
    if (landmarksReady()) {
      const hill = landmark("tunnelHill");
      hill.position.y = -0.75;
      // El cerro es roca del lugar: estratos, musgo arriba y la misma luz que el relieve.
      hill.traverse((o) => { if (o instanceof THREE.Mesh && (o.material as THREE.MeshStandardMaterial).metalness === 0) o.material = tunnelRock; });
      group.add(hill);
    }
    this.scene.add(group);
    this.tunnel = group;
  }

  private clearTunnel(): void {
    if (!this.tunnel) return;
    this.scene.remove(this.tunnel);
    this.tunnel.traverse((o) => { if (o.userData.ownedGeometry) (o as THREE.Mesh).geometry.dispose(); });
    this.tunnel = null;
  }

  private tunnelFactor(distance: number): number {
    const enter = THREE.MathUtils.smoothstep(distance, TUNNEL_START - 5, TUNNEL_START + 7);
    const exit = 1 - THREE.MathUtils.smoothstep(distance, TUNNEL_START + TUNNEL_LENGTH - 7, TUNNEL_START + TUNNEL_LENGTH + 5);
    return Math.min(enter, exit);
  }

  private clear(): void {
    for (const chunk of [...this.chunks.values()]) this.dropChunk(chunk);
    this.tiles.clear();
    this.grass.clear();
    if (this.motes) { this.scene.remove(this.motes); this.motes.geometry.dispose(); (this.motes.material as THREE.Material).dispose(); }
    this.motes = null;
    if (this.fauna) { this.scene.remove(this.fauna); this.fauna.dispose(); }
    this.fauna = null;
    this.faunaUnits = [];
    this.faunaSpec = null;
    this.clearGuinos();
    this.clearTunnel();
  }
}
