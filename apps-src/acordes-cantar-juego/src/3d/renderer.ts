// Orquestador 3D (PLAN §11): escena, cámara, bucle, resize, raycast y composición por capas.
// El estado del juego vive en game/ — no aquí (regla de dependencias §11).
//
// Cada cuadro: reflejo del lago → paisaje y cielo → nubes marchadas → linternas y vida
// cercana → canasta con profundidad propia → revelado.

import * as THREE from "three";
import { LAYERS, PHYSICS, WORLD, altitudeMeters, layerAtY } from "@/config";
import { AIR, NEAR_LAYER, installAir, mood, onNearLayer, setAltitude } from "./art/air";
import { makeRng } from "./art/noise";
import { PostChain } from "./art/post";
import { ResolutionGovernor, pickQuality, type Quality } from "./art/quality";
import { Sky } from "./art/sky";
import { Volume } from "./art/volume";
import { Fleet, PlayerBalloon } from "./balloon";
import { FlybyManager } from "./flybys";
import { Drift, Memory, PIXELS, Sparks, glowTexture } from "./fx";
import { Gondola } from "./gondola";
import { LanternManager } from "./lanterns/manager";
import type { LanternString } from "./lanterns/string";
import { Birds, Whale } from "./life";
import { Locks } from "./locks";
import { PlayerController } from "./player";
import { Valley } from "./valley";

/** Altura de la portada en cada capa: el mejor mirador de su cielo. */
const COVER_Y = [21, 203, 322, 505, 690];
const COVER_RADIUS = 5, COVER_YAW = -0.42;
const BOARD_SECONDS = 1.5;

export class Game3D {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(60, 1, 0.25, 3200);
  private readonly clock = new THREE.Clock();
  private readonly quality: Quality;
  private readonly governor = new ResolutionGovernor();
  private readonly post: PostChain;
  private readonly volume: Volume;
  private readonly sky = new Sky();
  private readonly valley: Valley;
  private readonly fleet = new Fleet();
  private readonly balloon: PlayerBalloon;
  private readonly birds: Birds;
  private readonly drift: Drift;
  private readonly sparks = new Sparks();
  private readonly memory = new Memory();
  private readonly sun = new THREE.DirectionalLight(0xffffff, 1);
  private readonly winds: THREE.Vector3[] = [];
  private elapsed = 0;

  readonly player: PlayerController;
  readonly locks = new Locks();
  readonly gondola: Gondola;
  readonly lanterns: LanternManager;
  readonly flybys: FlybyManager;
  whale: Whale | null = null;

  private raycaster = new THREE.Raycaster();
  private ndc = new THREE.Vector2();
  private hoverTimer = 0;
  private cover = true;
  private coverLayer = 1;
  private coverY = COVER_Y[0];
  /** Segundos de abordaje; null = no se está abordando. */
  private boarding: number | null = null;
  private boardLayer = 1;
  private wantsControls = false;
  private veil = 1;
  private moored: LanternString | null = null;
  private readonly moorSide = new THREE.Vector3();

  /** main conecta aquí "amarrarse a una cuerda" (click o E). */
  onStringTapped: ((str: LanternString) => void) | null = null;
  /** Callback por frame con la altitud narrativa (HUD). */
  onAltitude: ((meters: number, y: number) => void) | null = null;
  /** Callback por frame (dt, elapsed). */
  onFrame: ((dt: number, elapsed: number) => void) | null = null;

  // Diagnóstico QA: fps móvil (media exponencial) y draw calls del último frame.
  fps = 60;
  drawCalls = 0;

  constructor(private readonly canvas: HTMLCanvasElement) {
    installAir();
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, stencil: false, depth: false, powerPreference: "high-performance" });
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.info.autoReset = false;
    this.quality = pickQuality(this.renderer.getContext());
    const shadows = this.quality.id !== "LOW";
    this.renderer.shadowMap.enabled = shadows;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    setAltitude(COVER_Y[0], 0);

    this.scene.fog = new THREE.FogExp2(0xffffff, 0.001);
    this.post = new PostChain(this.renderer, this.quality);
    this.volume = new Volume(this.quality);
    this.valley = new Valley(this.quality, this.volume.cover);
    this.balloon = new PlayerBalloon(COVER_RADIUS, glowTexture());
    onNearLayer(this.balloon.group);
    this.birds = new Birds(this.quality.density);
    this.drift = new Drift(Math.round(420 * this.quality.density));
    for (const p of [this.drift.points, this.sparks.points, this.memory.points]) p.layers.set(NEAR_LAYER);
    this.sun.layers.enableAll();
    this.scene.add(this.sky.group, this.valley.group, this.fleet.group, this.balloon.group, this.birds.group, this.locks.group, this.drift.points, this.sparks.points, this.memory.points, this.sun, this.sun.target);

    // Viento por capa: dirección fija, la misma de siempre.
    const rng = makeRng(WORLD.seed);
    for (let i = 0; i < 5; i++) { const a = rng() * Math.PI * 2; this.winds.push(new THREE.Vector3(Math.cos(a), 0, Math.sin(a)).multiplyScalar(PHYSICS.windSpeed)); }

    this.player = new PlayerController(this.camera, canvas);
    this.scene.add(this.player.yawObject);
    this.gondola = new Gondola(shadows);
    this.lanterns = new LanternManager(this.scene);
    this.lanterns.onSpark = (at, color, count, keep) => { this.sparks.emit(at, color, count); if (keep) this.memory.add(at, color); };
    this.flybys = new FlybyManager(this.scene);
    this.player.onTap = (x, y) => { const str = this.stringAt(x, y); if (str) this.onStringTapped?.(str); };

    this.resize();
    window.addEventListener("resize", () => this.resize());
    this.renderer.setAnimationLoop(() => this.frame());
  }

  private resize(): void {
    const w = Math.max(2, window.innerWidth), h = Math.max(2, window.innerHeight), dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cap = Math.min(1, Math.sqrt(this.quality.maxPixels / (w * h * dpr * dpr)));
    this.renderer.setPixelRatio(dpr * cap);
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    // En ventanas angostas se abre el campo para no perder la cuerda.
    this.camera.fov = THREE.MathUtils.clamp(60 + (1.35 - w / h) * 16, 60, 74);
    this.camera.updateProjectionMatrix();
    this.resizeTargets();
    this.governor.rest(2);
  }

  private resizeTargets(): void {
    const k = this.governor.scale, w = Math.round(this.canvas.width * k), h = Math.round(this.canvas.height * k);
    this.post.resize(w, h);
    this.volume.resize(w, h);
    PIXELS.value = h / (2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)));
  }

  // ── Portada y abordaje ─────────────────────────────────────────────────────────────
  showCover(layer = this.coverLayer): void {
    this.cover = true; this.boarding = null; this.wantsControls = false;
    this.player.setEnabled(false); this.moor(null);
    this.gondola.presence = 0; this.memory.clear();
    this.coverLayer = layer; this.coverY = COVER_Y[layer - 1];
    this.veil = Math.max(this.veil, 0.8); this.governor.rest(3);
  }

  /** El globo sube o baja en la portada hasta la capa elegida. */
  setCoverLayer(layer: number): void { this.coverLayer = layer; }

  /** Aborda la canasta y arranca en la capa dada; los controles se activan al llegar. */
  startAscent(layer: number): void {
    this.boardLayer = layer; this.boarding = 0; this.wantsControls = true;
    this.player.setEnabled(false); this.moor(null);
  }

  private aboard(): void {
    const layer = LAYERS.find((l) => l.num === this.boardLayer) ?? LAYERS[0];
    this.boarding = null; this.cover = false; this.gondola.presence = 1; this.veil = 1;
    this.memory.clear();
    this.player.setPose(0, layer.yBottom + 8, 25, 0, 0.05);
    this.player.setEnabled(this.wantsControls);
    this.governor.rest(3);
  }

  /** Desactiva controles (pausa/resumen); el mundo sigue vivo de fondo. */
  stopAscent(): void { this.wantsControls = false; this.player.setEnabled(false); }
  resumeAscent(): void { this.wantsControls = true; if (this.boarding === null) this.player.setEnabled(true); }

  // ── Amarre ─────────────────────────────────────────────────────────────────────────
  /** Desliza el globo hasta encuadrar toda la cuerda, de la nota grave a la aguda. */
  moor(str: LanternString | null): void {
    this.moored = str;
    if (!str) { this.player.moor(null); return; }
    this.moorSide.subVectors(this.player.position, str.group.position).setY(0);
    if (this.moorSide.lengthSq() < 1) this.moorSide.set(0, 0, 1);
    this.moorSide.normalize();
    this.aim();
  }

  private aim(): void {
    const str = this.moored;
    if (!str) return;
    // La cuerda ocupa el hueco entre el quemador y el afinador: 0.42 arriba, 0.28 abajo.
    const low = str.group.position.y, away = Math.max(9, (str.span + 1.9) / (0.7 * Math.min(1, this.camera.aspect / 1.2)));
    const eye = str.group.position.clone().addScaledVector(this.moorSide, away), ideal = low - 1.1 + away * 0.28;
    eye.y = ideal;
    const ceiling = this.player.altitudeLimit ?? WORLD.topY - 2;
    eye.y = THREE.MathUtils.clamp(eye.y, WORLD.bottomY + 2, ceiling);
    this.player.moor(eye, Math.atan2(this.moorSide.x, this.moorSide.z), THREE.MathUtils.clamp(Math.atan2(ideal - eye.y, away), -0.4, 0.4));
  }

  private stringAt(clientX: number, clientY: number): LanternString | null {
    this.ndc.set((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1);
    this.raycaster.setFromCamera(this.ndc, this.camera);
    this.raycaster.layers.enableAll();
    this.raycaster.far = 140;
    const hits = this.raycaster.intersectObjects(this.lanterns.clickTargets(), false);
    return hits.length > 0 ? (hits[0].object.userData.lanternString as LanternString) : null;
  }

  /** Ballena Celeste (§7.5). */
  activateWhale(): void {
    if (this.whale) return;
    this.whale = new Whale();
    this.scene.add(this.whale.group);
  }

  /** QA: fuerza un frame síncrono (entornos donde rAF está congelado). */
  stepFrame(): void { this.frame(); }

  private updateCover(dt: number): void {
    const t = this.elapsed;
    this.coverY += (COVER_Y[this.coverLayer - 1] - this.coverY) * (1 - Math.exp(-dt * 1.25));
    const yaw = COVER_YAW + Math.sin(t * 0.06) * 0.09, back = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
    const at = new THREE.Vector3(0, this.coverY + Math.sin(t * 0.33) * 0.35, 0);
    this.balloon.group.position.copy(at);
    const narrow = THREE.MathUtils.clamp(1.5 / this.camera.aspect, 1, 1.8);
    const eye = at.clone().addScaledVector(back, 21 * narrow); eye.y += 1.6 + Math.sin(t * 0.21) * 0.4;
    let pitch = 0.13;
    if (this.boarding !== null) {
      const k = Math.min(1, this.boarding / BOARD_SECONDS), e = k * k * k;
      eye.lerp(at.clone().add(new THREE.Vector3(0, -1.1, 0)), e * 0.93); pitch *= 1 - e;
    }
    eye.y = Math.max(eye.y, 3);
    this.player.setView(eye, yaw, pitch);
  }

  private frame(): void {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.elapsed += dt;

    if (this.boarding !== null) {
      this.boarding += dt;
      const length = this.cover ? BOARD_SECONDS : 0.7;
      this.veil = Math.max(this.veil - dt, THREE.MathUtils.smoothstep(this.boarding, length * 0.45, length * 0.95));
      if (this.boarding >= length) this.aboard();
    } else this.veil = Math.max(0, this.veil - dt * 0.8);

    if (this.cover) this.updateCover(dt);
    const wind = this.winds[layerAtY(this.player.position.y).num - 1];
    this.player.wind.copy(wind);
    if (this.moored) this.aim();
    this.player.update(dt);
    const pos = this.player.position;

    setAltitude(pos.y, this.elapsed);
    this.sun.color.copy(mood.key); this.sun.position.copy(pos).addScaledVector(mood.keyDir, 50); this.sun.target.position.copy(pos);
    this.sky.update(pos, PIXELS.value);
    this.valley.update(pos); this.valley.setMorning();
    this.fleet.update(this.elapsed, pos.y);
    this.birds.update(this.elapsed, pos.y);
    this.locks.update(dt, pos.y);
    this.drift.update(dt, wind);
    this.whale?.update(dt, this.elapsed, pos.y);
    this.flybys.update(dt, pos, this.elapsed);
    this.balloon.group.visible = this.cover;
    if (this.cover) this.balloon.update(this.elapsed);

    // Cuerdas de linternas: aparición, deriva, animaciones y hover con throttle (§16).
    if (this.lanterns.onNeedQuestion && this.player.isEnabled()) this.lanterns.maintain(pos);
    this.lanterns.update(dt, pos, this.elapsed, wind);
    this.sparks.update(dt); this.memory.update(dt, this.elapsed, pos.y);
    this.hoverTimer -= dt;
    if (this.hoverTimer <= 0 && this.player.isEnabled()) {
      this.hoverTimer = 0.1;
      this.canvas.style.cursor = this.stringAt(this.player.pointer.x, this.player.pointer.y) ? "pointer" : "";
    }

    if (this.boarding === null) {
      if (!this.cover) this.onAltitude?.(altitudeMeters(pos.y), pos.y);
      this.onFrame?.(dt, this.elapsed);
    }
    this.gondola.update(dt, this.elapsed, this.camera, this.player.yaw, THREE.MathUtils.clamp(this.player.verticalVelocity / PHYSICS.maxSpeedV, 0, 1));
    const fire = AIR.uAirFire.value;
    fire.x = pos.x; fire.y = pos.y + 1; fire.z = pos.z; fire.w = this.cover ? 0.1 : this.gondola.heat * (0.08 + mood.night * 0.22);
    const lamp = this.volume.lamp;
    if (this.moored) { const c = this.moored.center(new THREE.Vector3()); lamp.x = c.x; lamp.y = c.y; lamp.z = c.z; this.volume.lampColor.copy(this.moored.familyColor).multiplyScalar(0.5); }
    lamp.w = THREE.MathUtils.clamp(lamp.w + (this.moored ? dt : -dt) * 0.8, 0, 1);

    this.draw();
    if (this.governor.update(dt)) this.resizeTargets();
    if (dt > 0) this.fps += (1 / dt - this.fps) * 0.05;
  }

  private draw(): void {
    const r = this.renderer, cam = this.camera;
    r.info.reset();
    this.scene.updateMatrixWorld();
    cam.updateMatrixWorld();
    cam.layers.set(0);
    r.autoClear = false;
    r.shadowMap.autoUpdate = false;
    this.valley.renderMirror(r, this.scene, cam);
    r.setRenderTarget(this.post.target);
    r.clear();
    r.render(this.scene, cam);
    this.volume.render(r, cam, this.post.target);
    cam.layers.set(NEAR_LAYER);
    r.setRenderTarget(this.post.target);
    r.render(this.scene, cam);
    cam.layers.set(0);
    r.shadowMap.autoUpdate = true;
    this.gondola.render(r, cam.aspect, cam.fov);
    this.post.setLook({ exposure: mood.exposure, contrast: 1, saturation: mood.saturation, shadow: mood.shadow, light: mood.light, bloom: mood.bloom });
    this.post.setVeil(THREE.MathUtils.smoothstep(this.veil, 0, 1));
    this.post.develop(cam, mood.sunDir, mood.rays, this.elapsed);
    this.drawCalls = r.info.render.calls;
  }
}
