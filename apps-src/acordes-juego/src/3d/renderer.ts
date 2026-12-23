// Orquestador 3D: escena, cámara, foco del sumergible, raycast de criaturas y cadena de imagen
// (mundo HDR → cristal → cabina → resplandor → revelado). El estado del juego vive en game/.

import * as THREE from "three";
import { FAMILY_GLOW, INTERACTION, ZONES, depthMeters } from "@/config";
import type { ChordType } from "@/music/chords";
import type { SonarBlip } from "@/ui/sonar";
import { Environment } from "./environment";
import { PlayerController } from "./player";
import { Cockpit } from "./cockpit";
import { DomeGlass } from "./dome-glass";
import { CreatureManager } from "./creatures/manager";
import { creatureRim, type Creature } from "./creatures/base";
import { PostChain } from "./art/post";
import { ResolutionGovernor, pickQuality } from "./art/quality";
import { PIXELS } from "./art/life";
import { WATER, installWater, mood } from "./art/water";

/** Rumbo con mejor vista al empezar en cada zona. */
const ZONE_YAW = [0, 0.35, 0.9, -0.5, 0.2, 0];

export class Game3D {
  readonly renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(60, 1, 0.1, 420);
  private clock = new THREE.Clock();
  private elapsed = 0;

  readonly player: PlayerController;
  readonly environment: Environment;
  readonly creatures: CreatureManager;
  readonly cockpit: Cockpit;
  readonly quality;
  private dome: DomeGlass;
  private post: PostChain;
  private governor = new ResolutionGovernor();

  private raycaster = new THREE.Raycaster();
  private ndc = new THREE.Vector2();
  private hoverTimer = 0;
  private hovered: Creature | null = null;
  private flash = 0;
  private flashTint = new THREE.Color(1, 1, 1);
  private songTint = new THREE.Color(1, 1, 1);

  /** Zona que se contempla desde el menú; null durante la inmersión. */
  private menuZone: number | null = 1;
  private menuChord: ((zone: number) => ChordType) | null = null;
  private menuPulse = 3;
  private shownZone = 0;

  /** Contactos del sonar de este cuadro. */
  blips: SonarBlip[] = [];
  /** main.ts conecta aquí "tocar criatura" (suena su acorde). */
  onCreatureTapped: ((creature: Creature) => void) | null = null;
  /** Callback por frame con la profundidad narrativa (HUD/debug). */
  onDepth: ((meters: number, y: number) => void) | null = null;
  /** Callback por frame (dt, elapsed). */
  onFrame: ((dt: number, elapsed: number) => void) | null = null;

  // Faros: apagados en superficie, imprescindibles en el abismo.
  private spotlight = new THREE.SpotLight(0xdcefff, 0, 130, 0.5, 0.85, 1.0);

  constructor(canvas: HTMLCanvasElement) {
    installWater();
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(1);
    this.renderer.autoClear = false;
    this.quality = pickQuality(this.renderer.getContext());

    this.environment = new Environment(this.scene, this.quality.density);
    this.player = new PlayerController(this.camera, canvas);
    this.scene.add(this.player.yawObject);

    this.spotlight.position.set(0.4, -0.9, 0.2);
    this.spotlight.target.position.set(0, -0.6, -14);
    this.camera.add(this.spotlight, this.spotlight.target);

    this.cockpit = new Cockpit(this.renderer);
    this.dome = new DomeGlass(this.camera, 60, this.quality.samples);
    this.post = new PostChain(this.renderer, this.quality);
    this.creatures = new CreatureManager(this.scene, () => null);
    this.player.onTap = (x, y) => this.handleTap(x, y);
    this.player.setPose(0, ZONES[0].yTop - 6, 22);

    this.resize();
    window.addEventListener("resize", () => this.resize());
    document.addEventListener("visibilitychange", () => this.governor.rest(2));
    this.renderer.setAnimationLoop(() => this.frame());
  }

  get info(): { scale: number; quality: string; width: number; height: number } {
    return { scale: this.governor.scale, quality: this.quality.id, width: this.post.target.width, height: this.post.target.height };
  }

  private resize(): void {
    const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight);
    const fit = Math.min(Math.min(window.devicePixelRatio, 2), Math.sqrt(this.quality.maxPixels / (w * h))) * this.governor.scale;
    const dw = Math.max(2, Math.round(w * fit)), dh = Math.max(2, Math.round(h * fit));
    this.renderer.setSize(dw, dh, false);
    this.post.resize(dw, dh);
    this.dome.resize(dw, dh, w / h);
    PIXELS.value = dh;
    this.cockpit.resize(w, h);
  }

  // ---------- Menú: el océano entero es la portada ----------
  setMenuChords(pick: (zone: number) => ChordType): void { this.menuChord = pick; }

  /** La cámara baja (o sube) hasta la zona elegida. */
  previewZone(zone: number): void { this.menuZone = zone; }

  private updateMenu(dt: number): void {
    if (this.menuZone === null) return;
    const pos = this.player.position, goal = ZONES[this.menuZone - 1].yTop - 6, gap = goal - pos.y;
    // Viaje con freno: rápido en el tramo largo, suave al llegar.
    const step = Math.sign(gap) * Math.min(Math.abs(gap), Math.max(1.2, Math.min(260, Math.abs(gap) * 2.6)) * dt);
    pos.set(0, pos.y + step, 22);
    this.player.yawObject.rotation.y = ZONE_YAW[this.menuZone] + Math.sin(this.elapsed * 0.09) * 0.16;
    if (this.shownZone !== this.menuZone && Math.abs(gap) < 40 && this.menuChord) {
      this.shownZone = this.menuZone;
      this.creatures.showcase(this.menuZone, new THREE.Vector3(0, goal, 22), ZONE_YAW[this.menuZone], this.menuChord(this.menuZone));
    }
    this.menuPulse -= dt;
    if (this.menuPulse <= 0 && this.creatures.all.length) {
      this.menuPulse = 2.6 + Math.random() * 2;
      this.creatures.all[Math.floor(Math.random() * this.creatures.all.length)].pulse(4);
    }
  }

  /** Coloca al jugador al inicio de una zona, cierra la cabina y habilita los controles. */
  startDive(zoneIndex: number): void {
    const zone = ZONES.find((z) => z.index === zoneIndex) ?? ZONES[0];
    // Se arranca mirando exactamente lo que mostraba el menú: no hay corte de cámara.
    this.player.setPose(0, zone.yTop - 6, 22, this.player.yaw, 0);
    this.player.setEnabled(true);
    this.menuZone = null;
    this.shownZone = 0;
    this.dome.heal();
    this.cockpit.setPresence(true);
  }

  /** Desactiva controles (pausa); el mundo sigue renderizándose. */
  stopDive(): void { this.player.setEnabled(false); }

  /** Vuelve a la portada. */
  leaveDive(zone: number): void {
    this.stopDive();
    this.creatures.clear();
    this.cockpit.setPresence(false);
    this.dome.heal();
    this.shownZone = 0;
    this.menuZone = zone;
  }

  // ---------- Reacciones ----------
  /** Suena el acorde de una criatura. */
  sing(creature: Creature): void {
    const color = FAMILY_GLOW[creature.chord.family];
    this.songTint.set(color);
    this.cockpit.sing(color);
  }

  /** Acierto: su luz cruza el cristal hacia la vitrina. */
  catchLight(creature: Creature): void {
    const p = creature.position.clone().project(this.camera), at = new THREE.Vector2(p.x, p.y);
    if (p.z > 1) at.set(0, 0.2); else this.dome.screenNdc(at);
    this.cockpit.catchLight(at.x, at.y, FAMILY_GLOW[creature.chord.family]);
    this.flash = 1;
    this.flashTint.set(FAMILY_GLOW[creature.chord.family]);
  }

  /** Error: la nave se estremece; con grieta, además se parte el cristal. */
  hurt(crack: boolean): void {
    this.cockpit.shake(crack ? 1 : 0.45);
    if (crack) this.dome.crack();
  }

  private creatureAt(clientX: number, clientY: number): Creature | null {
    this.ndc.set((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1);
    if (!this.cockpit.seesOut(this.ndc.x, this.ndc.y)) return null;
    // El clic cae sobre el cristal curvo: se lleva al punto del mundo que se ve ahí.
    this.dome.worldNdc(this.ndc);
    this.raycaster.setFromCamera(this.ndc, this.camera);
    this.raycaster.far = Math.hypot(INTERACTION.spawnRadiusMax, INTERACTION.spawnVerticalLead) + 10;
    const hits = this.raycaster.intersectObjects(this.creatures.clickTargets(), false);
    return hits.length > 0 ? (hits[0].object.userData.creature as Creature) : null;
  }

  private handleTap(clientX: number, clientY: number): void {
    const creature = this.creatureAt(clientX, clientY);
    if (creature) this.onCreatureTapped?.(creature);
  }

  private frame(): void {
    const raw = this.clock.getDelta(), dt = Math.min(raw, 0.05);
    this.elapsed += dt;
    if (!document.hidden && this.governor.update(raw)) this.resize();

    this.player.update(dt);
    this.updateMenu(dt);
    const pos = this.player.position;
    this.environment.applyDepth(pos.y);
    this.environment.update(dt, pos, this.elapsed);
    this.creatures.update(dt, this.elapsed, pos);
    const side = WATER.uWSide.value, up = WATER.uWUp.value;
    creatureRim.value.setRGB(up.x * 0.7 + side.x + 0.012, up.y * 0.7 + side.y + 0.016, up.z * 0.7 + side.z + 0.02);

    // Hover: cursor y aro de enfoque sobre la criatura (raycast ~8/s).
    this.hoverTimer -= dt;
    if (this.hoverTimer <= 0) {
      this.hoverTimer = 0.12;
      const next = this.player.isEnabled() ? this.creatureAt(this.player.pointer.x, this.player.pointer.y) : null;
      if (this.hovered && this.hovered !== next) this.hovered.aura.focus = false;
      if (next) next.aura.focus = true;
      this.hovered = next;
      this.renderer.domElement.style.cursor = next ? "pointer" : "";
    }

    // Faros y luz de canto.
    this.spotlight.intensity = mood.lamp * 62;
    const forward = this.camera.getWorldDirection(new THREE.Vector3());
    WATER.uWLampDir.value.x = forward.x; WATER.uWLampDir.value.y = forward.y - 0.06; WATER.uWLampDir.value.z = forward.z;
    let singer: Creature | null = null;
    for (const c of this.creatures.all) if (c.glow > (singer?.glow ?? 0.01)) singer = c;
    const song = singer?.glow ?? 0, light = this.environment.songLight;
    if (singer) { light.position.copy(singer.position); light.color.set(FAMILY_GLOW[singer.chord.family]); }
    light.intensity = song ** 1.4 * 60;

    this.blips = this.creatures.blips(pos, this.player.yaw);
    this.onDepth?.(depthMeters(pos.y), pos.y);
    this.onFrame?.(dt, this.elapsed);
    const zone = Math.max(1, Math.min(5, Math.floor(-pos.y / 150) + 1));
    this.cockpit.update(dt, pos.y, zone, { yaw: this.player.yaw, look: this.player.lookYaw, pitch: this.player.lookPitch, ...this.player.motion, ...this.player.lean }, this.blips);

    this.flash = Math.max(0, this.flash - dt * 1.6);
    this.post.setLook({ exposure: mood.exposure, contrast: 1.12, saturation: mood.saturation, shadow: mood.shadow, light: mood.light, bloom: 0.42 });
    this.dome.render(this.renderer, this.scene, this.post.target, { dt, time: this.elapsed, presence: this.cockpit.presence, song: this.cockpit.presence * song, tint: this.songTint, band: this.cockpit.seaBand() });
    this.cockpit.render(this.renderer);
    this.post.develop(this.elapsed, this.flash * this.flash, this.flashTint);
  }
}
