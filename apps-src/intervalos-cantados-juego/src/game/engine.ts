// engine.ts — Reglas en movimiento: el enemigo se acerca, la torreta gira y el disparo vuela.
// Mismos tiempos y tolerancias de siempre; ahora los 13 niveles comparten la vista en 3D
// que antes solo tenían los niveles 4, 7, 9 y 13.

import type { GameController } from "@/game/controller";
import type { Stage } from "@/3d/stage";

const LISTEN_SECONDS = 3;
const ROTATE_SPEED = 0.8; // rad/s
const MAX_ROTATION = 0.87; // 50°
const SHOT_SPEED = 45;
const HIT_HALF_WIDTH = 2.5;
const IMPACT_Z = 3;

/** Segundos que tarda el enemigo en llegar. */
const APPROACH: Record<string, [number, number]> = { Lento: [20, 25], Normal: [15, 20], Rapido: [10, 15], Maestro: [5, 10] };
/** Ancho del arco por donde aparece. Los pasillos estrechos conservan el suyo. */
const SPREAD: Record<number, number> = { 7: 26, 13: 36 };

export class GameEngine {
  private raf = 0;
  private last = 0;
  private elapsed = 0;
  private approach = 15;
  private enemy = { x: 0, z: 40 };
  private spawn = { x: 0, z: 40 };
  private angle = 0;
  private shot: { d: number; angle: number } | null = null;
  private challenge: unknown = null;
  private noteSerial = 0;
  private wasCharged = false;
  private turning = false;
  private keys: Record<string, boolean> = {};
  onFrame: (() => void) | null = null;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly controller: GameController, private readonly stage: Stage) {
    window.addEventListener("keydown", (e) => { if (this.controller.getState().screen === "game") { this.keys[e.key.toLowerCase()] = true; if (e.key.startsWith("Arrow")) e.preventDefault(); } });
    window.addEventListener("keyup", (e) => { this.keys[e.key.toLowerCase()] = false; });
    window.addEventListener("blur", () => { this.keys = {}; });
    canvas.addEventListener("pointerdown", (e) => { if (this.onEnemy(e)) this.controller.replayNote(); });
    canvas.addEventListener("pointermove", (e) => { canvas.style.cursor = this.onEnemy(e) ? "pointer" : "default"; });
    this.raf = requestAnimationFrame(this.loop);
  }

  /** Empieza una partida limpia. */
  reset(): void {
    this.elapsed = 0; this.angle = 0; this.shot = null; this.keys = {}; this.challenge = null; this.wasCharged = false;
    this.stopTurning();
  }

  /** Botones de giro en pantalla: equivalen a mantener A o D. */
  hold(key: "a" | "d", down: boolean): void { this.keys[key] = down; }

  private onEnemy(e: PointerEvent): boolean {
    const s = this.controller.getState();
    if (s.screen !== "game" || !s.currentChallenge || s.isGameOver || s.isLevelComplete) return false;
    const p = this.stage.enemyOnScreen(); if (!p) return false;
    const r = this.canvas.getBoundingClientRect();
    return Math.hypot(e.clientX - r.left - p.x, e.clientY - r.top - p.y) <= Math.max(p.r + 26, 44);
  }

  private loop = (now: number): void => {
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(0.1, (now - this.last) / 1000 || 0); this.last = now;
    if (!this.stage.ready) return;
    const before = this.controller.getState();
    if (before.screen === "game" && !before.isGameOver && !before.isLevelComplete) this.step(dt); else this.stopTurning();

    const s = this.controller.getState(), mic = this.controller.mic.getCurrentState();
    if (s.noteSerial !== this.noteSerial) { this.noteSerial = s.noteSerial; if (s.currentChallenge) this.stage.noteWave(this.enemy.x, this.enemy.z); }
    if (s.missileCharged && !this.wasCharged) this.stage.charged();
    this.wasCharged = s.missileCharged;
    const live = s.screen === "game" && s.currentChallenge !== null;
    const moving = live && this.elapsed > LISTEN_SECONDS;
    this.stage.frame(dt, {
      aim: this.angle, enemy: live ? this.enemy : null, shot: this.shot, near: live ? 1 - this.enemy.z / this.spawn.z : 0,
      voice: {
        listening: moving && !s.isGameOver && !s.isLevelComplete, voiced: mic.frequency > 0, cents: mic.centsOff, onPitch: mic.isOnPitch,
        hold: s.pitchHoldTime, charged: s.missileCharged, flying: s.missileInFlight, locked: live && this.aligned(this.angle),
      },
    });
    this.onFrame?.();
  };

  dispose(): void { cancelAnimationFrame(this.raf); this.stopTurning(); }

  /** Avance del enemigo (0 lejos, 1 encima), para avisar del peligro en pantalla. */
  get danger(): number { return this.controller.getState().currentChallenge ? 1 - this.enemy.z / this.spawn.z : 0; }
  get aiming(): boolean { return this.aligned(this.angle); }

  private aligned(angle: number): boolean {
    return Math.abs(this.enemy.x * Math.cos(angle) - this.enemy.z * Math.sin(angle)) <= HIT_HALF_WIDTH;
  }

  private place(): void {
    const s = this.controller.getState(), [min, max] = APPROACH[s.difficulty] ?? APPROACH.Normal;
    this.elapsed = 0; this.approach = min + Math.random() * (max - min);
    this.spawn = { x: (Math.random() - 0.5) * (SPREAD[s.selectedLevel] ?? 44), z: 32 + Math.random() * 10 };
    this.enemy = { ...this.spawn };
  }

  private stopTurning(): void {
    if (!this.turning) return;
    this.turning = false; this.controller.audio.stopSFX("gira-torreta", this.controller.getState().selectedLevel);
  }

  private step(dt: number): void {
    const s = this.controller.getState();
    if (s.currentChallenge !== this.challenge) { this.challenge = s.currentChallenge; if (s.currentChallenge) { this.place(); } }
    this.elapsed += dt;

    const dir = (this.keys.d || this.keys.arrowright ? 1 : 0) - (this.keys.a || this.keys.arrowleft ? 1 : 0);
    if (dir) {
      this.angle = Math.max(-MAX_ROTATION, Math.min(MAX_ROTATION, this.angle + dir * ROTATE_SPEED * dt));
      if (!this.turning) { this.turning = true; this.controller.audio.playSFX("gira-torreta", true, 0.35, s.selectedLevel); }
    } else this.stopTurning();

    if (s.currentChallenge && this.elapsed > LISTEN_SECONDS) {
      const k = Math.min(1, (this.elapsed - LISTEN_SECONDS) / this.approach);
      this.enemy = { x: this.spawn.x * (1 - k), z: this.spawn.z * (1 - k) };
      if (this.enemy.z <= IMPACT_Z) { this.stage.impact(this.enemy.x); this.shot = null; this.controller.onEnemyReached(); return; }
    }

    if (!s.missileInFlight) { this.shot = null; return; }
    if (!this.shot) { this.shot = { d: 2, angle: this.angle }; this.controller.triggerMissileFire(); this.stage.fire(); }
    this.shot.d += dt * SHOT_SPEED;
    if (this.shot.d >= this.enemy.z) {
      if (this.aligned(this.shot.angle)) { this.stage.hit(this.enemy.x, this.enemy.z); this.shot = null; this.controller.onEnemyDestroyed(); }
      else { this.stage.miss(this.shot.d, this.shot.angle, this.enemy.z); this.shot = null; this.controller.onMissileMissed(); }
    }
  }
}
