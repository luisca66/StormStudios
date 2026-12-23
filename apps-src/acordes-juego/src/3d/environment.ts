// Entorno abisal: el agua (art/water.ts), la pared de la fosa, el decorado por zona y lo que
// nada sin cantar (art/life.ts). La siembra del decorado (RNG 20260712) no cambia de orden: los
// hitos siguen exactamente donde estaban.

import * as THREE from "three";
import { WORLD, ZONES, FAMILY_GLOW, depthMeters } from "@/config";
import { buildBlenderShipwreck, type BlenderShipwreck } from "./blender-shipwreck";
import { buildBlenderArches, type ArchVariant, type BlenderArches } from "./blender-arches";
import { buildBlenderCoralGarden, type BlenderCoralGarden, type CoralPart, type CoralPlacement } from "./blender-corals";
import { buildBlenderOutcrops, type OutcropPart, type OutcropPlacement } from "./blender-outcrops";
import { buildBlenderVentField, type BlenderVentField, type VentPart, type VentPlacement } from "./blender-vents";
import { buildBlenderBeacon } from "./blender-beacon";
import { buildBlenderWhaleFall, type BlenderWhaleFall, type LanternPlacement, type LanternVariant } from "./blender-whalefall";
import { WATER, WATER_GLSL, SUN_DIR, additiveFade, lightShafts, mood, setWaterDepth, waterCeiling, waterDome } from "./art/water";
import { makeRng, noiseTextures } from "./art/noise";
import { rockify, rockifyAll, setSurfaceTime } from "./art/surfaces";
import { columns, drift, kelpForest, kelpStands, silverSchools, wanderers, type Column, type Drift } from "./art/life";
import { zoneColor } from "./cabin-instruments";

// Radio de la cara de la pared donde se apoyan los arcos (ficha del brief).
const WORLD_WALL_RADIUS = 96;

// ---------- Relieve de la pared ----------
function hash3(x: number, y: number, z: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise3(x: number, y: number, z: number): number {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const s = (v: number) => v * v * (3 - 2 * v), u = s(x - ix), v = s(y - iy), w = s(z - iz);
  const l = (a: number, b: number, t: number) => a + (b - a) * t;
  const plane = (k: number) => l(
    l(hash3(ix, iy, iz + k), hash3(ix + 1, iy, iz + k), u), l(hash3(ix, iy + 1, iz + k), hash3(ix + 1, iy + 1, iz + k), u), v);
  return l(plane(0), plane(1), w);
}

/** Cara de la roca en (ángulo, altura). Nunca invade el cilindro del jugador (radio 90). */
export function wallRadius(a: number, y: number): number {
  const bump = Math.sin(a * 6 + y * 0.045) * 2.2 + Math.cos(a * 13 - y * 0.02) * 1.4 + Math.sin(y * 0.11 + a * 2) * 1.6;
  const x = Math.cos(a) * 96, z = Math.sin(a) * 96;
  // Repisas horizontales y crestas: la roca sobresale hacia el pozo.
  const ridge = 1 - Math.abs(noise3(x * 0.07, y * 0.11, z * 0.07) * 2 - 1), chunk = noise3(x * 0.19, y * 0.27, z * 0.19);
  return Math.max(91.2, WORLD.radius + 6 + Math.max(-2.5, bump) - ridge * ridge * 1.9 - chunk * 0.9 + 0.9);
}

interface Emitter { position: THREE.Vector3; color: THREE.Color; distance: number; decay: number; intensity: () => number }

export class Environment {
  private hemi = new THREE.HemisphereLight(0xffffff, 0x000000, 1);
  private sun = new THREE.DirectionalLight(0xffffff, 1);
  private dome = waterDome();
  private ceiling = waterCeiling();
  private shafts: THREE.InstancedMesh;
  private snow: Drift;
  private plankton: Drift;
  private wallBands: { mesh: THREE.Mesh; y: number }[] = [];
  private kelp: THREE.InstancedMesh;
  private schools: ReturnType<typeof silverSchools>;
  private fauna: ReturnType<typeof wanderers>;
  private floor!: THREE.Group;
  private abyssColumns: THREE.Object3D[] = [];
  private bubbleColumns!: THREE.Object3D;
  private bubbles: Column[] = [];
  private emitters: Emitter[] = [];
  private pool = Array.from({ length: 3 }, () => new THREE.PointLight(0xffffff, 0, 60, 1.6));
  /** La criatura que canta alumbra de verdad lo que tiene cerca. */
  readonly songLight = new THREE.PointLight(0xffffff, 0, 55, 1.5);
  private beacons: { lampMat: THREE.MeshStandardMaterial; haloMat: THREE.SpriteMaterial; phase: number }[] = [];
  private shipwreck: BlenderShipwreck | null = null;
  /** Posición del barco hundido en el mundo (inspección con ?debug=1). */
  get shipwreckPosition(): THREE.Vector3 | null {
    return this.shipwreck ? this.shipwreck.root.position.clone() : null;
  }
  private arches: BlenderArches | null = null;
  private corals: BlenderCoralGarden | null = null;
  private reef: BlenderCoralGarden | null = null;
  /** Pináculos (pared) y chimeneas (fondo) de la zona 5: dos campos del mismo kit de Blender. */
  private ventFields: BlenderVentField[] = [];
  private whaleFall: BlenderWhaleFall | null = null;
  /** Posición de la osamenta en el mundo (inspección con ?debug=1). */
  whaleFallPosition: THREE.Vector3 | null = null;
  /** Centro de cada manchón de corales, en el mundo (inspección con ?debug=1). */
  readonly coralPatches: THREE.Vector3[] = [];
  /** Posición de cada baliza en el mundo (inspección con ?debug=1). */
  readonly beaconPositions: THREE.Vector3[] = [];
  /** Centros del ojo de cada arco en el mundo (inspección con ?debug=1). */
  readonly archPassages: THREE.Vector3[] = [];
  private beaconHaloTex: THREE.CanvasTexture | null = null;
  // Termoclinas: cerrada = velo vivo; abierta = se deshace (la barrera la pone player.depthLimit).
  private thermoclines = new Map<number, { mesh: THREE.Mesh; amount: { value: number }; open: boolean }>();

  constructor(private scene: THREE.Scene, density: number) {
    // La niebla real la calcula el agua; esto solo activa el paso en los materiales.
    scene.fog = new THREE.FogExp2(0x000000, 0.01);
    this.sun.position.copy(SUN_DIR).multiplyScalar(60);
    this.shafts = lightShafts(Math.round(34 * density));
    this.snow = drift(Math.round(2600 * density), 90, 0.13, 0.45, false, 5);
    this.plankton = drift(Math.round(700 * density), 70, 0.2, -0.12, true, 9);
    this.kelp = kelpForest(kelpStands(Math.round(64 * density), wallRadius));
    this.schools = silverSchools(density);
    this.fauna = wanderers(scene);
    scene.add(this.hemi, this.sun, this.dome, this.ceiling, this.shafts, this.snow.points, this.plankton.points, this.kelp, this.schools.mesh, ...this.pool, this.songLight);
    this.buildFloor();
    this.buildThermoclines();

    const rng = makeRng(20260712);
    this.buildTrenchWall(rng);
    this.buildLandmarks(rng);
    this.buildBeacons(rng);
    this.buildSunReef();
    this.bubbleColumns = columns(this.bubbles, "bubble");
    scene.add(this.bubbleColumns);
    this.collectLights();
    scene.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | undefined;
      if (m && !Array.isArray(m) && m.blending === THREE.AdditiveBlending && !(m as THREE.ShaderMaterial).isShaderMaterial) additiveFade(m);
    });
  }

  /** Las luces del decorado se sustituyen por tres que siempre acuden a las más cercanas. */
  private collectLights(): void {
    const found: THREE.PointLight[] = [];
    this.scene.updateMatrixWorld(true);
    this.scene.traverse((o) => { if (o instanceof THREE.PointLight && !this.pool.includes(o) && o !== this.songLight) found.push(o); });
    for (const light of found) {
      this.emitters.push({ position: light.getWorldPosition(new THREE.Vector3()), color: light.color.clone(), distance: light.distance, decay: light.decay, intensity: () => light.intensity });
      light.removeFromParent();
    }
  }

  private buildThermoclines(): void {
    for (const zone of [1, 2, 3, 4]) {
      const amount = { value: 1 };
      const mesh = new THREE.Mesh(new THREE.CircleGeometry(100, 64).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, side: THREE.DoubleSide,
        uniforms: { ...WATER, uNoise: { value: noiseTextures().noise }, uTint: { value: new THREE.Color(zoneColor(zone + 1)) }, uAmount: amount },
        vertexShader: "varying vec3 vRel; varying vec2 vP; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xz; vRel = w.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * w; }",
        fragmentShader: `${WATER_GLSL} uniform sampler2D uNoise; uniform vec3 uTint; uniform float uAmount; varying vec3 vRel; varying vec2 vP;
          void main() {
            float t = uWMisc.x, d = length(vRel); vec3 dir = vRel / d;
            vec2 flow = texture2D(uNoise, vP * 0.006 + t * 0.004).rb - 0.5;
            vec4 n = texture2D(uNoise, vP * 0.011 + flow * 0.22 - vec2(t * 0.006, 0.0)); vec4 f = texture2D(uNoise, vP * 0.034 - flow * 0.3 + vec2(0.0, t * 0.012));
            float veil = smoothstep(0.62, 0.95, n.a) * 0.6 + smoothstep(0.7, 0.98, f.a) * 0.3, graze = pow(1.0 - abs(dir.y), 5.0);
            float gone = smoothstep(uAmount * 1.3 - 0.3, uAmount * 1.3, 1.0 - n.r * 0.999);
            float alpha = clamp(0.05 + veil * 0.42 + graze * 0.3, 0.0, 0.7) * (1.0 - gone) * smoothstep(0.5, 5.0, d) * (1.0 - smoothstep(80.0, 99.0, length(vP)));
            vec3 c = waterScatter(dir) * 1.2 + uTint * (0.05 + veil * 0.34) + uWUp * veil * 0.5;
            gl_FragColor = vec4(waterApply(c, vRel), alpha);
          }`,
      }));
      mesh.position.y = -150 * zone;
      mesh.renderOrder = 1;
      this.scene.add(mesh);
      this.thermoclines.set(zone, { mesh, amount, open: false });
    }
  }

  setThermoclineOpen(boundaryZone: number, open: boolean): void {
    const tc = this.thermoclines.get(boundaryZone);
    if (tc) tc.open = open;
  }

  // ---------- La pared: diez anillos de roca con relieve real ----------
  private buildTrenchWall(rng: () => number): void {
    const material = new THREE.MeshStandardMaterial({ color: 0x20262c, roughness: 0.92, metalness: 0, side: THREE.BackSide });
    rockify(material, { strata: 1, bump: 0.95, scale: 0.1, veins: 1 });
    const SEG = 210, ROWS = 44, BAND = 76;
    for (let b = 0; b < 10; b++) {
      const top = 6 - b * BAND, position = new Float32Array((SEG + 1) * (ROWS + 1) * 3), normal = new Float32Array(position.length), index: number[] = [];
      const radius = (i: number, j: number) => wallRadius(((i + SEG) % SEG) / SEG * Math.PI * 2, top - j / ROWS * BAND);
      const grid = Array.from({ length: ROWS + 3 }, (_, j) => Array.from({ length: SEG + 1 }, (_, i) => radius(i, j - 1)));
      const da = Math.PI * 2 / SEG, dy = BAND / ROWS, n = new THREE.Vector3();
      for (let j = 0; j <= ROWS; j++) for (let i = 0; i <= SEG; i++) {
        const k = (j * (SEG + 1) + i) * 3, a = i * da, r = grid[j + 1][i], c = Math.cos(a), s = Math.sin(a);
        position.set([c * r, top - j * dy, s * r], k);
        // Normal hacia fuera (el material mira la cara interior y la voltea).
        const ra = (grid[j + 1][(i + 1) % SEG] - grid[j + 1][(i - 1 + SEG) % SEG]) / (2 * da * r), ry = (grid[j][i] - grid[j + 2][i]) / (2 * dy);
        n.set(c + s * ra, -ry, s - c * ra).normalize().toArray(normal, k);
      }
      for (let j = 0; j < ROWS; j++) for (let i = 0; i < SEG; i++) {
        const p = j * (SEG + 1) + i, q = p + SEG + 1;
        index.push(p, p + 1, q, p + 1, q + 1, q);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(position, 3));
      g.setAttribute("normal", new THREE.BufferAttribute(normal, 3));
      g.setIndex(index);
      const mesh = new THREE.Mesh(g, material);
      mesh.name = `Pared ${b + 1}`;
      this.scene.add(mesh);
      this.wallBands.push({ mesh, y: top - BAND / 2 });
    }
    // Las vetas viven ahora en el material; se gastan los mismos números del RNG para no mover nada.
    const yStart = (300 / 750) * 512;
    for (let line = 0; line < 30; line++) {
      rng(); let y = yStart + rng() * 120; rng();
      while (y < 512) { y += 10 + rng() * 18; rng(); }
    }
    this.buildPinnacles(rng);
    this.buildOutcrops();
  }

  // Salientes de roca instanciados (pieza 6): repisas, espolones y bloques por toda la pared,
  // para que deje de leerse como un cilindro liso. RNG propio: no toca la siembra del decorado.
  private buildOutcrops(): void {
    const rng = makeRng(20260917);
    const PARTS: OutcropPart[] = ["shelf", "spur", "boulder", "boulder", "shelf"];
    const placements: OutcropPlacement[] = [];
    for (let i = 0; i < 110; i++) {
      const a = rng() * Math.PI * 2;
      // Repartidos por todo el pozo, con más piezas abajo, donde la pared se ve más cerca.
      const y = -18 - Math.pow(rng(), 0.8) * 710;
      const r = wallRadius(a, y) - 1.2; // metidos en la roca: sin costura visible
      placements.push({
        part: PARTS[i % PARTS.length],
        position: new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r),
        rotationY: Math.PI / 2 - a,
        tilt: (rng() - 0.5) * 0.5,
        scale: 0.7 + rng() * 1.5,
      });
    }
    const group = buildBlenderOutcrops(placements);
    rockifyAll(group, { strata: 1, bump: 0.8, scale: 0.16 });
    this.scene.add(group);
  }

  // Zona 5: anillo de pináculos altos cerca de la pared (estrechan visualmente).
  // Pináculos de Blender (pieza `spire`, Astra): 47.5 u a escala 1; la base se hunde 1.5 u.
  // Consume el rng igual que los conos de antes, para no mover el resto del decorado.
  private buildPinnacles(rng: () => number): void {
    const placements: VentPlacement[] = [];
    for (let i = 0; i < 12; i++) {
      const a = rng() * Math.PI * 2;
      const r = 58 + rng() * 24;
      const h = 40 + rng() * 45;
      rng(); rng(); // antes: ancho y fondo del cono
      placements.push({
        part: "spire",
        position: new THREE.Vector3(Math.cos(a) * r, WORLD.bottomY - 1.5, Math.sin(a) * r),
        rotationY: rng() * Math.PI * 2,
        scale: h / 47.5,
        phase: i * 0.9,
      });
    }
    const spires = buildBlenderVentField(placements);
    rockifyAll(spires.group, { strata: 0.8, bump: 0.8, scale: 0.16, veins: 0.5 });
    this.abyssColumns.push(spires.group);
    this.ventFields.push(spires);
    this.scene.add(spires.group);
  }

  // ---------- H3b. Decoración por zona (estática, construida una vez) ----------
  private buildLandmarks(rng: () => number): void {
    for (let i = 0; i < 3; i++) { // z1: burbujas
      const a = rng() * Math.PI * 2, r = 30 + rng() * 40;
      for (let k = 0; k < 120; k++) rng();
      this.bubbles.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, y0: -142, y1: 1, count: 110, size: 0.42, speed: 3, radius: 2 });
    }
    this.buildShipwreck(rng); // z1
    this.buildArches(rng); // z2
    this.buildCoralGarden(rng); // z3
    this.buildWhaleFall(rng); // z4 (incluye las anémonas-farol)
    for (let k = 0; k < 300; k++) rng(); // z5: humo y brasas se siembran aparte
  }

  // Barco hundido de Blender sobre su repisa, encajado en la pared (z1).
  private buildShipwreck(rng: () => number): void {
    const ship = buildBlenderShipwreck();
    // Dos llamadas al RNG, igual que el prototipo: el resto del decorado no se mueve.
    const a = rng() * Math.PI * 2;
    rng();
    ship.root.position.set(Math.cos(a) * 84, -136, Math.sin(a) * 84);
    // El +Z local (la repisa se funde con la roca) mira hacia fuera del pozo.
    ship.root.rotation.y = Math.PI / 2 - a;
    ship.root.updateMatrixWorld(true);
    rockifyAll(ship.root, { strata: 0.25, bump: 0.55, scale: 0.3 });
    this.scene.add(ship.root);
    this.shipwreck = ship;

    // Aire atrapado que escapa por escotilla, chimenea y cubierta.
    for (const vent of ship.bubbleVents) {
      const p = vent.clone().applyMatrix4(ship.root.matrixWorld);
      this.bubbles.push({ x: p.x, z: p.z, y0: p.y, y1: 1, count: 40, size: 0.34, speed: 2.4, radius: 0.6 });
    }
  }

  // Arcos de roca de Blender (z2): puentes naturales que nacen de la pared y vuelven a ella.
  private buildArches(rng: () => number): void {
    // El prototipo (4 toros deformados) consumía 463 números por arco; se consumen igual
    // para que corales, osamenta, chimeneas y balizas no cambien de lugar.
    for (let i = 0; i < 4 * 463; i++) rng();

    const arches = buildBlenderArches();
    this.arches = arches;
    // Cuatro arcos repartidos alrededor del pozo, a distintas alturas de la zona 2;
    // las copias espejadas en X evitan que se lean como el mismo arco.
    const layout: { variant: ArchVariant; angle: number; y: number; mirror: boolean }[] = [
      { variant: "A", angle: 0.35, y: -188, mirror: false },
      { variant: "B", angle: 2.05, y: -262, mirror: false },
      { variant: "A", angle: 3.6, y: -236, mirror: true },
      { variant: "B", angle: 5.05, y: -205, mirror: true },
    ];
    for (const spot of layout) {
      const arch = arches.create(spot.variant);
      arch.position.set(Math.cos(spot.angle) * WORLD_WALL_RADIUS, spot.y, Math.sin(spot.angle) * WORLD_WALL_RADIUS);
      // El +Z local (pared) mira hacia fuera del pozo, igual que el barco.
      arch.rotation.y = Math.PI / 2 - spot.angle;
      if (spot.mirror) arch.scale.x = -1;
      rockifyAll(arch, { strata: 0.9, bump: 0.8, scale: 0.16 });
      arch.updateMatrixWorld(true);
      this.scene.add(arch);
      this.archPassages.push(arches.passage(spot.variant).applyMatrix4(arch.matrixWorld));
    }
  }

  // Jardín de corales de Blender (z3): kit de 4 piezas instanciadas sobre la pared.
  // En esta zona ya no llega luz del sol: lo único que se ve es lo que brilla solo.
  private buildCoralGarden(rng: () => number): void {
    const COUNT = 45;
    // Mezcla fija por índice: el azar se gasta en sitio, inclinación y tamaño, no en el tipo.
    const ORDER: CoralPart[] = ["fan", "tube", "whip", "crust", "tube", "crust"];
    const patches = Array.from({ length: 6 }, () => ({ a: rng() * Math.PI * 2, y: -320 - rng() * 110 }));
    const placements: CoralPlacement[] = [];
    // Cada coral sorteado trae dos vecinos, con RNG propio para no alterar la siembra del mundo.
    const extraRng = makeRng(20260917);
    const place = (part: CoralPart, a: number, y: number, tilt: number, scale: number, phase: number): void => {
      const r = wallRadius(a, y) - 0.4; // 0.4 u dentro de la roca: sin costura
      placements.push({
        part,
        position: new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r),
        rotationY: Math.PI / 2 - a,
        tilt,
        scale,
        phase,
      });
    };
    for (let i = 0; i < COUNT; i++) {
      const patch = patches[i % patches.length];
      // Las mismas cuatro llamadas al RNG por coral que el prototipo, para no mover el resto.
      const a = patch.a + (rng() - 0.5) * 0.11;
      const y = patch.y + (rng() - 0.5) * 12;
      const tilt = -(0.05 + rng() * 0.38); // se asoman hacia el centro del pozo
      const scale = 0.7 + rng() * 0.7;
      place(ORDER[i % ORDER.length], a, y, tilt, scale, (i % 6) * 1.04 + (i % 4) * 0.37);
      for (let k = 0; k < 2; k++) {
        place(
          ORDER[(i + k + 1) % ORDER.length],
          a + (extraRng() - 0.5) * 0.045,
          y + (extraRng() - 0.5) * 7,
          -(0.05 + extraRng() * 0.4),
          0.55 + extraRng() * 0.6,
          extraRng() * Math.PI * 2,
        );
      }
    }
    for (let i = 0; i < patches.length; i++) this.coralPatches.push(placements[i * 3].position.clone());
    const garden = buildBlenderCoralGarden(placements);
    this.corals = garden;
    this.scene.add(garden.group);
  }

  // Osamenta de ballena de Blender (z4): hito sobre una repisa encajada en la pared, como el
  // barco. El hueso no brilla; brillan la colonia que se lo come y las anémonas-farol.
  private buildWhaleFall(rng: () => number): void {
    // El prototipo gastaba dos llamadas al RNG (ángulo y giro); se conservan.
    const a = rng() * Math.PI * 2;
    rng();
    const whale = buildBlenderWhaleFall(this.looseLanterns(rng));
    this.whaleFall = whale;
    whale.root.position.set(Math.cos(a) * 84, -540, Math.sin(a) * 84);
    // El +Z local (la repisa se funde con la roca) mira hacia fuera del pozo.
    whale.root.rotation.y = Math.PI / 2 - a;
    rockifyAll(whale.root, { strata: 0.12, bump: 0.45, scale: 0.35 }, (m) => !(m instanceof THREE.InstancedMesh));
    whale.root.updateMatrixWorld(true);
    this.scene.add(whale.root, whale.loose);
    this.whaleFallPosition = whale.root.position.clone();
  }

  // Anémonas-farol sueltas por la zona abisal (antes, 15 esferas naranjas). Se consumen las mismas
  // 45 llamadas al RNG que el prototipo para no mover el resto del decorado.
  private looseLanterns(rng: () => number): LanternPlacement[] {
    const VARIANTS: LanternVariant[] = ["lantern-a", "lantern-b", "lantern-c"];
    const placements: LanternPlacement[] = [];
    for (let i = 0; i < 15; i++) {
      const a = rng() * Math.PI * 2;
      const r = 42 + rng() * 44;
      const y = -458 - rng() * 138;
      // Se apoyan en la pared cuando caen cerca de ella; el prototipo las dejaba flotando.
      const radius = Math.min(r, wallRadius(a, y) - 1);
      placements.push({
        variant: VARIANTS[i % VARIANTS.length],
        position: new THREE.Vector3(Math.cos(a) * radius, y, Math.sin(a) * radius),
        rotationY: Math.PI / 2 - a,
        scale: 1.1 + (i % 5) * 0.32,
        phase: i * 0.71,
      });
    }
    return placements;
  }

  /** Arrecife de la zona soleada: el kit de corales, sin brillo propio y a todo color. */
  private buildSunReef(): void {
    const rng = makeRng(20261222), placements: CoralPlacement[] = [], kinds: CoralPart[] = ["fan", "crust", "tube", "crust", "whip", "tube", "fan"];
    const place = (part: CoralPart, a: number, y: number, tilt: number, scale: number) => {
      const r = wallRadius(a, y) - 0.4;
      placements.push({ part, position: new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), rotationY: Math.PI / 2 - a, tilt, scale, phase: rng() * 6.28 });
    };
    for (let p = 0; p < 12; p++) {
      const a = p * 0.5236 + rng() * 0.2, y = -10 - rng() * 95;
      for (let i = 0; i < 9; i++) place(kinds[Math.floor(rng() * kinds.length)], a + (rng() - 0.5) * 0.16, y + (rng() - 0.5) * 11, -(0.1 + rng() * 0.6), 1.0 + rng() * 1.5);
    }
    this.reef = buildBlenderCoralGarden(placements, { palette: [0xe8487a, 0xf08a2c, 0xf2c14a, 0x9a5fd0, 0xd8dcc8, 0x3fb59a], emission: 0.05 });
    this.scene.add(this.reef.group);
  }

  // ---------- H3c. Balizas de expedición (migajas de pan verticales) ----------
  private buildBeacons(rng: () => number): void {
    // 1 junto a cada termoclina (4) + 2 por zona a media altura (10) = 14.
    const spots: { y: number; zone: number }[] = [];
    for (const z of [1, 2, 3, 4]) spots.push({ y: -150 * z + 2, zone: z });
    for (const z of ZONES) {
      const mid = (z.yTop + z.yBottom) / 2;
      spots.push({ y: mid + (rng() - 0.5) * 50, zone: z.index });
      spots.push({ y: mid + (rng() - 0.5) * 50, zone: z.index });
    }
    for (const spot of spots) {
      const glow = FAMILY_GLOW[ZONES[spot.zone - 1].families[0]];
      const a = rng() * Math.PI * 2;
      const r = 30 + rng() * 30;
      const beacon = new THREE.Group();
      beacon.position.set(Math.cos(a) * r, spot.y, Math.sin(a) * r);
      // Baliza de Blender: farol fondeado con lastre, aletas, jaula y antena.
      const built = buildBlenderBeacon(glow);
      beacon.add(built.group);
      const lampMat = built.lampMaterial;
      const haloMat = new THREE.SpriteMaterial({
        map: this.getBeaconHalo(), color: glow, transparent: true, opacity: 0.4,
        blending: THREE.AdditiveBlending, depthWrite: false,
      });
      const halo = new THREE.Sprite(haloMat);
      halo.scale.set(4, 4, 1);
      halo.position.copy(built.lampCenter);
      beacon.add(halo);
      beacon.add(this.buildDepthLabel(depthMeters(spot.y)));
      this.scene.add(beacon);
      this.beacons.push({ lampMat, haloMat, phase: rng() * Math.PI * 2 });
      this.beaconPositions.push(beacon.position.clone());
    }
  }

  private getBeaconHalo(): THREE.CanvasTexture {
    if (this.beaconHaloTex) return this.beaconHaloTex;
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d")!;
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.4, "rgba(255,255,255,0.35)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    this.beaconHaloTex = new THREE.CanvasTexture(canvas);
    return this.beaconHaloTex;
  }

  // Letrero de profundidad ("−4 000 m"): CanvasTexture 128×48, Orbitron si ya cargó.
  private buildDepthLabel(meters: number): THREE.Sprite {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 48;
    const ctx = canvas.getContext("2d")!;
    const font = document.fonts?.check("600 24px Barlow Condensed") ? "Barlow Condensed" : "sans-serif";
    ctx.font = `600 26px ${font}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(246,230,196,0.9)";
    const label = `−${meters.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} m`;
    ctx.fillText(label, 64, 24);
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false }),
    );
    sprite.scale.set(5.2, 1.95, 1);
    sprite.position.y = 3.1;
    return sprite;
  }

  // Fondo de la fosa: relieve suave con grietas encendidas y chimeneas hidrotermales.
  private buildFloor(): void {
    const group = this.floor = new THREE.Group();
    const geometry = new THREE.PlaneGeometry(210, 210, 150, 150);
    const pos = geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      const h = Math.sin(x * 0.08) * 2 + Math.cos(y * 0.11) * 1.7 + Math.sin(x * 0.023 + y * 0.031) * 4;
      pos.setZ(i, h + (noise3(x * 0.3, y * 0.3, 7) - 0.5) * 0.8);
    }
    geometry.computeVertexNormals();
    const material = new THREE.MeshStandardMaterial({ color: 0x1a1d20, roughness: 0.95, metalness: 0 });
    rockify(material, { strata: 1, bump: 0.9, scale: 0.13, veins: 1.1 });
    const floor = new THREE.Mesh(geometry, material);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = WORLD.bottomY;
    group.add(floor);

    // Chimeneas de Blender (Astra). Las dos altas activas (`stack`) llevan las columnas de humo.
    const chimneys: [number, number, VentPart][] = [
      [14, 8, "stack"], [-22, 15, "stack"], [30, -18, "cluster"],
      [-12, -26, "flange"], [4, 34, "cluster"], [-35, -6, "flange"],
    ];
    const vents = buildBlenderVentField(chimneys.map(([x, z, part], i) => ({
      part,
      position: new THREE.Vector3(x, WORLD.bottomY - 1.5, z),
      rotationY: (i * 2.4) % (Math.PI * 2),
      scale: part === "stack" ? 1 : 0.9 + (i % 3) * 0.2,
      phase: i * 1.3,
    })));
    rockifyAll(vents.group, { strata: 0.75, bump: 0.8, scale: 0.22, veins: 0.6 });
    this.ventFields.push(vents);
    group.add(vents.group);
    const lit = new Set<string>(), smoke: Column[] = [], embers: Column[] = [];
    for (const mouth of vents.mouths) {
      const key = `${Math.round(mouth.x / 6)}:${Math.round(mouth.z / 6)}`;
      if (lit.has(key)) continue;
      lit.add(key);
      const light = new THREE.PointLight(0xff7a30, 26, 46, 1.5);
      light.position.copy(mouth).y += 1.5;
      group.add(light);
      smoke.push({ x: mouth.x, z: mouth.z, y0: mouth.y - 0.4, y1: mouth.y + 38, count: 34, size: 2.6, speed: 3.2, radius: 1.3 });
      embers.push({ x: mouth.x, z: mouth.z, y0: mouth.y, y1: mouth.y + 26, count: 26, size: 0.2, speed: 4, radius: 1.6 });
    }
    const plume = columns(smoke, "smoke"), sparks = columns(embers, "ember");
    group.add(plume, sparks);
    this.scene.add(group);
  }

  applyDepth(y: number): void {
    setWaterDepth(y);
    this.hemi.color.copy(mood.sky); this.hemi.groundColor.copy(mood.ground); this.hemi.intensity = mood.hemi;
    this.sun.color.setRGB(1, 0.96, 0.86); this.sun.intensity = mood.sun;
  }

  /** Bioluminiscencia suelta: del color de la zona, solo donde ya no hay día. */
  update(dt: number, playerPos: THREE.Vector3, elapsed: number): void {
    const y = playerPos.y, ease = 1 - Math.exp(-dt * 1.8);
    WATER.uWMisc.value.x = elapsed;
    setSurfaceTime(elapsed);
    this.ceiling.visible = this.shafts.visible = y > -230;
    this.kelp.visible = y > -170;
    this.floor.visible = y < -560;
    for (const o of this.abyssColumns) o.visible = y < -540;
    this.bubbleColumns.visible = y > -240;
    if (this.reef) this.reef.group.visible = y > -220;
    if (this.corals) this.corals.group.visible = y < -210 && y > -550;
    for (const band of this.wallBands) band.mesh.visible = Math.abs(band.y - y) < 165;

    const zone = Math.max(1, Math.min(5, Math.floor(-y / 150) + 1));
    this.plankton.color.lerp(new THREE.Color(zoneColor(zone)), ease);
    this.plankton.strength.value = 1.1 * THREE.MathUtils.smoothstep(-y, 60, 260);
    this.snow.strength.value = 0.55 + 0.35 * mood.lamp;

    for (const tc of this.thermoclines.values()) {
      tc.amount.value += ((tc.open ? 0 : 1) - tc.amount.value) * (1 - Math.exp(-dt * 0.9));
      tc.mesh.visible = tc.amount.value > 0.01 && Math.abs(tc.mesh.position.y - y) < 120;
    }

    // Las tres luces del decorado van a los focos que más alumbran aquí.
    const near = this.emitters.map((e) => ({ e, d: e.position.distanceTo(playerPos) })).filter((n) => n.d < n.e.distance + 75).sort((p, q) => p.d - q.d);
    this.pool.forEach((light, i) => {
      const e = near[i]?.e;
      if (!e) { light.intensity = 0; return; }
      light.position.copy(e.position); light.color.copy(e.color); light.distance = e.distance; light.decay = e.decay;
      light.intensity = e.intensity() * 1.6;
    });

    for (const b of this.beacons) {
      const k = Math.max(0.18, 0.62 + 0.38 * Math.sin(elapsed * 3 + b.phase));
      b.lampMat.emissiveIntensity = 2.2 * k;
      b.haloMat.opacity = 0.42 * k;
    }
    this.schools.update(elapsed, y);
    this.fauna.update(elapsed, y);
    this.shipwreck?.update(elapsed);
    this.arches?.update(elapsed);
    this.corals?.update(elapsed);
    this.reef?.update(elapsed);
    for (const field of this.ventFields) field.update(elapsed);
    this.whaleFall?.update(elapsed);
  }
}
