// stage.ts — El escenario: construye el mundo activo, mueve la cámara y dibuja.
// No conoce las reglas: el motor del juego le dice dónde está cada cosa.

import * as THREE from "three";
import { dispose, initKit, shared } from "./kit";
import { Effects, VoiceBeam, type VoiceState } from "./fx";
import { PostChain } from "./post";
import { ResolutionGovernor, pickQuality, type Quality } from "./quality";
import { bakeSky, type BakedSky } from "./sky";
import { WORLDS } from "./worlds";
import type { World } from "./worlds/types";

export interface StageInput {
  aim: number;
  enemy: { x: number; z: number } | null;
  /** Distancia recorrida por el disparo, o null. */
  shot: { d: number; angle: number } | null;
  voice: VoiceState;
  near: number;
}

const FOV = 50;

export class Stage {
  readonly quality: Quality;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly post: PostChain;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(FOV, 1, 0.3, 900);
  private readonly key = new THREE.DirectionalLight("#fff", 3);
  private readonly hemi = new THREE.HemisphereLight("#fff", "#000", 1);
  private readonly fx = new Effects();
  private readonly voice = new VoiceBeam();
  private readonly aimGroup = new THREE.Group();
  private readonly foe = new THREE.Group();
  private readonly shotGroup = new THREE.Group();
  private readonly governor = new ResolutionGovernor();
  private world: World | null = null;
  private sky: BakedSky | null = null;
  private level = 0;
  private token = 0;
  private clock = 0;
  private frameNo = 0;
  private width = 1;
  private height = 1;
  private mode: "menu" | "game" = "menu";
  private blend = 0;
  private yaw = 0;
  private shake = 0;
  private recoil = 0;
  private foeIn = 0;
  private flash = 0;
  private ghost: { d: number; angle: number; from: number } | null = null;
  private readonly shotPos = new THREE.Vector3();
  private readonly muzzle = new THREE.Vector3();
  private readonly tmp = new THREE.Vector3();
  private readonly tmp2 = new THREE.Vector3();
  private readonly sunV = new THREE.Vector3(0, 1, 0);

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", stencil: false });
    this.quality = pickQuality(this.renderer.getContext());
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    initKit();
    this.post = new PostChain(this.renderer, this.quality);
    this.key.castShadow = true;
    this.key.shadow.mapSize.setScalar(this.quality.shadowSize);
    const s = this.key.shadow.camera; s.left = -30; s.right = 30; s.top = 30; s.bottom = -30; s.near = 1; s.far = 150;
    this.key.shadow.bias = -0.0006; this.key.shadow.normalBias = 0.05;
    this.aimGroup.add(this.voice.group);
    this.scene.add(this.key, this.key.target, this.hemi, this.fx.group, this.aimGroup, this.foe, this.shotGroup);
    this.foe.visible = this.shotGroup.visible = false;
    new ResizeObserver(() => this.resize()).observe(canvas);
    this.resize();
  }

  get ready(): boolean { return this.world !== null; }
  get accent(): string { return this.world?.accent ?? "#ffffff"; }
  get info(): { calls: number; triangles: number; scale: number; quality: string } {
    return { ...this.lastInfo, scale: this.governor.scale, quality: this.quality.id };
  }
  private lastInfo = { calls: 0, triangles: 0 };

  resize = (): void => {
    const r = this.canvas.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    this.width = r.width; this.height = r.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const fit = Math.min(dpr, Math.sqrt(this.quality.maxPixels / (r.width * r.height)));
    const k = fit * this.governor.scale;
    const w = Math.max(2, Math.round(r.width * k)), h = Math.max(2, Math.round(r.height * k));
    this.renderer.setSize(w, h, false);
    this.post.resize(w, h);
  };

  /** Construye el mundo de un nivel. Si llega otra petición antes, la anterior se descarta. */
  async load(level: number): Promise<boolean> {
    if (level === this.level && this.world) return true;
    const token = ++this.token;
    await new Promise((r) => setTimeout(r, 30)); // deja pintar el velo antes del trabajo pesado
    if (token !== this.token) return false;
    this.unload();
    const w = WORLDS[level](this.quality);
    this.sky = bakeSky(this.renderer, w.sky, this.quality.skySize);
    this.scene.background = this.sky.cube.texture;
    this.scene.environment = this.sky.env.texture;
    this.scene.environmentIntensity = w.env;
    shared.tSky.value = this.sky.cube.texture;
    this.sunV.set(...w.sky.sun.dir).normalize();
    shared.uSunDir.value.copy(this.sunV);
    shared.uFogColor.value.set(w.fog.color); shared.uFogSun.value.set(w.fog.sun); shared.uFogDensity.value = w.fog.density;
    shared.uRim.value.set(w.rim).multiplyScalar(0.55);
    const dir = this.tmp.set(...(w.key.dir ?? w.sky.sun.dir)).normalize();
    this.key.color.set(w.key.color); this.key.intensity = w.key.power;
    this.key.target.position.set(0, 0, -14); this.key.position.copy(dir).multiplyScalar(70).add(this.key.target.position);
    this.hemi.color.set(w.hemi.sky); this.hemi.groundColor.set(w.hemi.ground); this.hemi.intensity = w.hemi.power;
    this.post.setLook(w.look);
    this.scene.add(w.group, w.vehicle.body, w.vehicle.turret);
    this.foe.add(w.enemy.group); this.shotGroup.add(w.shot.group);
    this.voice.setAccent(w.accent);
    this.world = w; this.level = level;
    // Compila todo (también lo que aún no se ve) antes de quitar el velo.
    this.foe.visible = this.shotGroup.visible = true;
    await this.renderer.compileAsync(this.scene, this.camera).catch(() => undefined);
    if (token !== this.token) return false;
    this.governor.rest(2.5);
    return true;
  }

  private unload(): void {
    const w = this.world;
    if (!w) return;
    for (const o of [w.group, w.vehicle.body, w.vehicle.turret, w.enemy.group, w.shot.group]) { o.removeFromParent(); dispose(o); }
    this.scene.background = this.scene.environment = null;
    this.sky?.dispose(); this.sky = null; this.world = null; this.level = 0; this.ghost = null;
    this.fx.rings.clear();
  }

  setMode(mode: "menu" | "game"): void { this.mode = mode; if (mode === "menu") { this.ghost = null; this.shake = 0; } }

  /** La nota suena: anillos de sonido viajan del enemigo al jugador. */
  noteWave(x: number, z: number): void {
    if (!this.world) return;
    const from = new THREE.Vector3(x, this.world.enemy.y, -z), to = new THREE.Vector3(x * 0.12, 2, -z * 0.12 - 2);
    for (let i = 0; i < 5; i++) this.fx.rings.fire(from, to, 1.2, 4.6, 1.5, this.world.accent, 1.5, i * 0.26);
  }
  charged(): void {
    if (!this.world) return;
    this.world.vehicle.turret.localToWorld(this.tmp.copy(this.world.vehicle.muzzle));
    this.fx.rings.fire(this.tmp, this.tmp, 2.6, 0.1, 0.45, this.world.accent, 3);
    this.fx.rings.fire(this.tmp, this.tmp, 0.2, 3.4, 0.7, this.world.accent, 2, 0.25);
  }
  fire(): void {
    const w = this.world; if (!w) return;
    this.recoil = 1; this.shake = Math.max(this.shake, 0.25); w.vehicle.onFire?.();
    w.vehicle.turret.localToWorld(this.tmp.copy(w.vehicle.muzzle));
    this.fx.rings.fire(this.tmp, this.tmp, 0.2, 2.6, 0.4, w.shot.color, 2.6);
    for (let i = 0; i < 26; i++) this.fx.trail(this.tmp, w.shot.color, 0.3, 7, i % 4 === 0 && w.shot.smoky);
    this.fx.flush();
  }
  /** El disparo no dio: sigue de largo y se pierde a lo lejos. */
  miss(d: number, angle: number, from: number): void { this.ghost = { d, angle, from }; }
  hit(x: number, z: number): void {
    const w = this.world; if (!w) return;
    this.fx.explode(this.tmp2.set(x, w.enemy.y + 0.2, -z), w.burst.colors, w.burst.shard, 1.15, w.burst.gravity);
    this.shake = 0.75; this.flash = 0.35; this.foeIn = 0;
  }
  impact(x: number): void {
    const w = this.world; if (!w) return;
    this.fx.explode(this.tmp2.set(x * 0.3, 2, -3.4), ["#ff5a3a", "#ffb060", "#ffffff"], w.burst.shard, 1, w.burst.gravity);
    this.shake = 1.5; this.flash = 0.5; this.foeIn = 0;
  }

  /** Posición del enemigo en la pantalla, en píxeles CSS, y su radio aproximado. */
  enemyOnScreen(): { x: number; y: number; r: number } | null {
    if (!this.world || !this.foe.visible || this.mode !== "game") return null;
    this.tmp.copy(this.foe.position).project(this.camera);
    if (this.tmp.z > 1) return null;
    const dist = this.foe.position.distanceTo(this.camera.position);
    const r = (1.7 * this.foe.scale.x) / dist / Math.tan((this.camera.fov * Math.PI) / 360) * this.height * 0.5;
    return { x: (this.tmp.x * 0.5 + 0.5) * this.width, y: (-this.tmp.y * 0.5 + 0.5) * this.height, r };
  }

  frame(dt: number, s: StageInput): void {
    const w = this.world; if (!w) return;
    this.clock += dt; shared.uTime.value = this.clock;
    const t = this.clock, ease = (k: number) => 1 - Math.exp(-dt * k), game = this.mode === "game";
    if (this.governor.update(dt)) this.resize();

    // Mira y retroceso.
    const aim = game ? s.aim : Math.sin(t * 0.32) * 0.2;
    this.yaw += (aim - this.yaw) * ease(16);
    w.vehicle.turret.rotation.y = -this.yaw; this.aimGroup.rotation.y = -this.yaw;
    this.recoil = Math.max(0, this.recoil - dt * 3.4);
    if (w.vehicle.recoil) w.vehicle.recoil.position.z = this.recoil * this.recoil * 0.55;

    // Enemigo.
    const e = game ? s.enemy : { x: -7.5, z: 19 };
    this.foeIn = e ? Math.min(1, this.foeIn + dt * 1.7) : 0;
    this.foe.visible = e !== null;
    if (e) {
      this.foe.position.x = e.x; this.foe.position.z = -e.z;
      if (w.enemy.y > 1) this.foe.position.y = w.enemy.y + Math.sin(t * 1.5) * 0.16; else this.foe.position.y = 0;
      this.foe.rotation.y = Math.atan2(-e.x, e.z + 6);
      const k = this.foeIn, pop = 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
      // De lejos se agranda un poco para que se lea; de cerca vuelve a su tamaño real.
      this.foe.scale.setScalar(Math.max(0.01, pop) * (0.95 + Math.min(1, e.z / 40) * 0.85));
    }

    w.update({ t, dt, aim: this.yaw, charge: s.voice.charged ? 1 : s.voice.hold, enemy: this.foe.position, near: s.near });
    w.vehicle.turret.updateWorldMatrix(true, false);

    // Voz y carga.
    this.muzzle.copy(w.vehicle.muzzle); this.muzzle.y += w.vehicle.turret.position.y;
    this.voice.group.visible = game;
    this.voice.update(dt, s.voice, this.muzzle, Math.max(this.muzzle.y + 0.35, 2.05), w.laneY);

    // Proyectil.
    const shot = s.shot ? { ...s.shot, to: Math.max(4, s.enemy ? s.enemy.z : 40) } : this.ghost ? { d: (this.ghost.d += dt * 45), angle: this.ghost.angle, to: this.ghost.from } : null;
    if (this.ghost && this.ghost.d > 95) this.ghost = null;
    this.shotGroup.visible = shot !== null;
    if (shot) {
      const u = shot.d / shot.to, y0 = this.muzzle.y, y1 = Math.max(0.6, w.enemy.y);
      const yAt = (v: number) => y0 + (y1 - y0) * Math.min(v, 1.3) + w.shot.arc * 4 * v * (1 - v);
      const dd = shot.d + 1.2, sx = Math.sin(shot.angle), cz = -Math.cos(shot.angle);
      this.shotPos.set(sx * dd, yAt(u), cz * dd);
      this.shotGroup.position.copy(this.shotPos);
      this.shotGroup.lookAt(this.tmp.set(sx * (dd - 1), yAt(u - 1 / shot.to), cz * (dd - 1)));
      for (let i = 0; i < 4; i++) this.fx.trail(this.tmp.copy(this.shotPos).addScaledVector(this.tmp2.set(-sx, 0, -cz), i * dt * 11), w.shot.color, w.shot.size, 0.5, w.shot.smoky && i === 0);
      this.fx.flush();
    }
    this.fx.update(dt);

    this.moveCamera(dt, t, w);
    this.flash = Math.max(0, this.flash - dt * 1.6);
    this.renderer.shadowMap.needsUpdate = this.frameNo++ % 2 === 0;
    this.renderer.info.autoReset = false; this.renderer.info.reset();
    this.post.render(this.scene, this.camera, this.sunV, w.rays, t % 100, this.flash * 0.5);
    this.lastInfo = { calls: this.renderer.info.render.calls, triangles: this.renderer.info.render.triangles };
  }

  private moveCamera(dt: number, t: number, w: World): void {
    const target = this.mode === "game" ? 1 : 0;
    this.blend += Math.sign(target - this.blend) * Math.min(Math.abs(target - this.blend), dt / 1.5);
    const k = this.blend * this.blend * (3 - 2 * this.blend), narrow = this.width / this.height;
    // Juego: detrás del vehículo, girando con la mira.
    const H = w.camera?.height ?? 4.1, D = w.camera?.distance ?? 9.6, y = -this.yaw;
    const gp = this.tmp.set(0, H, D).applyAxisAngle(THREE.Object3D.DEFAULT_UP, y);
    const gt = this.tmp2.set(0, 1.9, -16).applyAxisAngle(THREE.Object3D.DEFAULT_UP, y);
    // Menú: retrato en tres cuartos, con un vaivén lento.
    const m = w.menu ?? { yaw: 0.62, height: 2.7, distance: 8.4 }, a = m.yaw + Math.sin(t * 0.16) * 0.2;
    const mp = new THREE.Vector3(Math.sin(a) * m.distance, m.height + Math.sin(t * 0.22) * 0.25, Math.cos(a) * m.distance), mt = new THREE.Vector3(-0.6, 1.75, -4.5);
    this.camera.position.lerpVectors(mp, gp, k);
    const look = mt.lerp(gt, k);
    this.shake = Math.max(0, this.shake - dt * 1.7);
    const q = this.shake * this.shake;
    this.camera.position.x += Math.sin(t * 47) * 0.32 * q; this.camera.position.y += Math.sin(t * 61 + 1) * 0.28 * q;
    this.camera.lookAt(look);
    this.camera.rotateZ(Math.sin(t * 39) * 0.018 * q + (this.mode === "game" ? (this.yaw - this.lastYaw) * 0.5 : 0));
    this.lastYaw = this.yaw;
    this.camera.aspect = narrow;
    this.camera.fov = narrow < 1.2 ? FOV + (1.2 - narrow) * 26 : FOV;
    const ox = narrow > 1.1 ? -0.07 * (1 - k) : 0, oy = 0.125 * k;
    this.camera.setViewOffset(this.width, this.height, ox * this.width, oy * this.height, this.width, this.height);
  }
  private lastYaw = 0;
}
