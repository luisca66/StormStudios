import { drawKong, drawSynth, KONG_H, KONG_W, SYNTH_H, SYNTH_W, WHITE_KEYS, type KongPose } from '../art/kong';
import { bayer, makeCanvas } from '../art/palette';
import { drawBackdrop, drawGate, drawLogo, drawNote, drawProps, drawSun, ZONES, type PropKind, type PropSprite } from '../art/scenery';
import { drawFoe, drawPlanet, drawShip, FOE_H, FOE_W, SHIP_H, SHIP_W } from '../art/ships';

export type SceneMode = 'title' | 'play' | 'win';

interface Particle {
  x: number; y: number; vx: number; vy: number;
  life: number; max: number; size: number; color: string; gravity: number;
}
interface Ring { x: number; y: number; r: number; max: number; t: number; dur: number; color: string }
interface Prop { x: number; y: number; z: number; sprite: PropSprite }
interface Shot { t: number; dur: number; offset: number; color: string; sprite: HTMLCanvasElement }
interface Rect { x: number; y: number; w: number; h: number }

const FAR = 11;
const CAM_HEIGHT = 58;
export const SECTORS = 20;
export const SHOT_MS = 340;
export const DIVE_MS = 460;
export const IRIS_MS = 420;

const FIRE = ['#ffffff', '#fff3b8', '#ffd35c', '#f0a030', '#e8413f', '#ec3f9e'];
const PARTY = ['#ffd35c', '#ff7dc0', '#6cecf8', '#4fd9bd', '#a374e8', '#ffffff'];

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - (1 - t) ** 3;

/** Dibuja todo a baja resolución y lo amplía en múltiplos enteros: pixel art de verdad. */
export class World {
  private readonly canvas: HTMLCanvasElement;
  private readonly screen: CanvasRenderingContext2D;
  private buffer!: HTMLCanvasElement;
  private g!: CanvasRenderingContext2D;
  private w = 0;
  private h = 0;
  private unit = 3; // píxeles CSS por píxel del juego
  private mode: SceneMode = 'title';
  /** Pulso de la música de la portada; null si no suena. */
  musicBeat: () => number | null = () => null;
  /** La nave cruza el aro: el sonido sale del dibujo, no de un reloj aparte. */
  onGate: () => void = () => undefined;
  private insetCss = 0;
  private stageCss: Rect | null = null;
  private readonly calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  private last = 0;
  private time = 0;
  private travel = 0;
  private speed = 1.4;
  private boost = 0;
  private reverse = 0;
  private progress = 0;
  private progressTarget = 0;
  private streak = 0;

  private readonly backdrops = new Map<number, HTMLCanvasElement>();
  private readonly sprites = new Map<string, HTMLCanvasElement>();
  private readonly propArt = drawProps();
  private readonly gateArt = drawGate();
  private props: Prop[] = [];
  private gate = 0;
  private particles: Particle[] = [];
  private rings: Ring[] = [];
  private shots: Shot[] = [];

  private foe: { kind: number; x: number; y: number; age: number; dive: number } | null = null;
  private foeSerial = 0;
  private hurt = 0;
  private shake = 0;
  private flash = 0;
  private flashColor = '#ffffff';
  private iris = 1;
  private irisDir = 0;
  /** Dibujos por adelantar, uno por fotograma, para no trabarse en plena acción. */
  private pending: (() => void)[] = [];
  private pressed: number[] = [];
  private keyStep = -1;
  private nextParty = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.screen = canvas.getContext('2d', { alpha: false })!;
    this.resize();
    new ResizeObserver(() => this.resize()).observe(canvas.parentElement ?? document.body);
    // El logotipo se dibuja con la tipografía: hay que rehacerlo cuando termine de cargar.
    void document.fonts.load('8px "Press Start 2P"', 'SYNTH-KONG').then(() => {
      for (const key of [...this.sprites.keys()]) if (key.startsWith('logo')) this.sprites.delete(key);
    });
    requestAnimationFrame((now) => this.frame(now));
  }

  // ─── Órdenes de la partida ─────────────────────────────────────────────

  setMode(mode: SceneMode) {
    this.mode = mode;
    this.particles = [];
    this.rings = [];
    this.shots = [];
    this.foe = null;
    this.hurt = this.boost = this.reverse = this.gate = this.shake = this.flash = 0;
    if (mode === 'play') {
      this.progress = this.progressTarget = 0;
      this.streak = 0;
      this.fillProps();
      this.pending = [];
      for (const bank of [-2, -1, 0, 1, 2]) for (const fist of [false, true]) this.pending.push(() => this.shipSprite(bank, fist));
      this.prepareZone(0);
    }
  }

  /** Deja listos el enemigo de la zona y el fondo de la siguiente. */
  private prepareZone(zone: number) {
    if (zone > 4) return;
    for (let frame = 0; frame < 12; frame++) this.pending.push(() => this.foeSprite(zone, frame));
    this.pending.push(() => this.backdrop(zone));
    if (zone < 4) this.pending.push(() => this.backdrop(zone + 1));
  }

  private foeSprite(kind: number, frame: number) {
    return this.cached(`foe${kind}:${frame}`, () => drawFoe(kind, frame));
  }

  private shipSprite(bank: number, fist: boolean) {
    return this.cached(`ship${bank}:${fist}`, () => drawShip(bank, fist));
  }

  /** Espacio inferior ocupado por la consola y hueco del personaje, en píxeles CSS. */
  setLayout(inset: number, stage: Rect | null) {
    const changed = inset !== this.insetCss;
    this.insetCss = inset;
    this.stageCss = stage;
    if (changed) this.backdrops.clear();
  }

  closeIris() { this.irisDir = -1; }
  openIris() { this.irisDir = 1; }

  spawnFoe(sector: number) {
    const side = this.foeSerial % 2 ? 1 : -1;
    this.foe = {
      kind: Math.min(4, Math.floor(sector / 4)),
      x: side * (0.1 + Math.random() * 0.14),
      y: Math.random(),
      age: 0,
      dive: -1,
    };
    this.foeSerial++;
    // Al entrar a la mitad de una zona se prepara la que sigue, mientras el alumno escucha.
    if (sector % 4 >= 1) this.prepareZone(this.foe.kind + 1);
  }

  fire(color: string, streak: number) {
    const count = streak >= 6 ? 3 : streak >= 3 ? 2 : 1;
    for (let i = 0; i < count; i++) {
      this.shots.push({ t: -i * 0.05, dur: SHOT_MS / 1000, offset: (i - (count - 1) / 2) * 26, color, sprite: this.cached(`note${color}`, () => drawNote(color)) });
    }
  }

  foeHit(color: string, streak: number) {
    const p = this.foePosition();
    this.shots = [];
    this.foe = null;
    this.explode(p.x, p.y, 46 + Math.min(6, streak) * 6, [color, color, ...FIRE]);
    this.rings.push({ x: p.x, y: p.y, r: 4, max: 46, t: 0, dur: 0.42, color }, { x: p.x, y: p.y, r: 1, max: 30, t: -0.07, dur: 0.42, color: '#ffffff' });
    this.jolt(3);
    this.flashWith(color, 0.13);
  }

  advance(sector: number, streak: number) {
    this.progressTarget = sector / SECTORS;
    this.streak = streak;
    this.boost = 1;
    this.gate = FAR;
  }

  dive() {
    if (this.foe) this.foe.dive = 0;
  }

  shipHit(sector: number) {
    const p = this.shipPosition();
    this.foe = null;
    this.progressTarget = sector / SECTORS;
    this.streak = 0;
    this.hurt = 1;
    this.reverse = 1;
    this.explode(p.x, p.y - 6, 40, ['#ffffff', '#ff8060', '#e8413f', '#a81f36', '#6f7ba8']);
    this.rings.push({ x: p.x, y: p.y, r: 4, max: 50, t: 0, dur: 0.45, color: '#ff8060' });
    this.jolt(6);
    this.flashWith('#e8413f', 0.2);
  }

  // ─── Medidas ───────────────────────────────────────────────────────────

  private resize() {
    const box = (this.canvas.parentElement ?? document.body).getBoundingClientRect();
    if (box.width < 2 || box.height < 2) return;
    const dpr = window.devicePixelRatio || 1;
    const scale = Math.max(1, Math.round(Math.min((box.height * dpr) / 250, (box.width * dpr) / 190)));
    this.w = Math.ceil((box.width * dpr) / scale);
    this.h = Math.ceil((box.height * dpr) / scale);
    this.unit = scale / dpr;
    this.canvas.width = this.w * scale;
    this.canvas.height = this.h * scale;
    this.canvas.style.width = `${this.w * this.unit}px`;
    this.canvas.style.height = `${this.h * this.unit}px`;
    [this.buffer, this.g] = makeCanvas(this.w, this.h);
    this.backdrops.clear();
    this.sprites.clear();
  }

  private get playH() { return Math.max(80, this.h - Math.round(this.insetCss / this.unit)); }
  private get horizon() { return Math.round(this.mode === 'play' ? this.playH * 0.53 : this.h * 0.66); }

  private shipPosition() {
    const drift = this.calm.matches ? 0 : 1;
    const sway = Math.sin(this.time * 0.9) * 9 * drift + Math.sin(this.hurt * 26) * this.hurt * 10;
    return {
      x: this.w / 2 + sway,
      y: this.playH - 30 + Math.sin(this.time * 2.1) * 2 * drift - easeOut(clamp(this.boost)) * 9 + this.hurt * 6,
      bank: Math.cos(this.time * 0.9) * 1.1 * drift,
    };
  }

  private foePosition() {
    const f = this.foe;
    if (!f) return { x: this.w / 2, y: this.horizon - 30, scale: 1 };
    const enter = easeOut(clamp(f.age / 0.75));
    const reach = Math.min(this.w, 460);
    let x = this.w / 2 + f.x * reach * enter + Math.sin(f.age * 1.7) * 5 * enter;
    let y = mix(this.horizon - 4, Math.max(this.w < 260 ? 70 : 42, this.playH * (0.27 + f.y * 0.1)), enter) + Math.sin(f.age * 2.6) * 3;
    let scale = 0.12 + enter * 0.88;
    if (f.dive >= 0) {
      const t = clamp(f.dive / (DIVE_MS / 1000));
      const ship = this.shipPosition();
      const k = t * t * (2.2 * t - 1.2); // toma vuelo hacia atrás antes de lanzarse
      x = mix(x, ship.x, k);
      y = mix(y, ship.y - 8, k);
      scale = mix(1, 1.7, clamp(k));
    }
    return { x, y, scale };
  }

  private cached(key: string, make: () => HTMLCanvasElement): HTMLCanvasElement {
    let sprite = this.sprites.get(key);
    if (!sprite) {
      sprite = make();
      this.sprites.set(key, sprite);
    }
    return sprite;
  }

  // ─── Efectos ───────────────────────────────────────────────────────────

  private jolt(amount: number) { if (!this.calm.matches) this.shake = amount; }
  private flashWith(color: string, amount: number) {
    if (this.calm.matches) return;
    this.flashColor = color;
    this.flash = amount;
  }

  private explode(x: number, y: number, count: number, colors: readonly string[]) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 18 + Math.random() ** 2 * 130;
      const life = 0.35 + Math.random() * 0.6;
      this.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 14, life, max: life, size: 1 + Math.floor(Math.random() * 3.4), color: colors[i % colors.length], gravity: 90 });
    }
  }

  // ─── Bucle ─────────────────────────────────────────────────────────────

  private frame(now: number) {
    requestAnimationFrame((t) => this.frame(t));
    const dt = Math.min(0.05, (now - this.last) / 1000 || 0);
    this.last = now;
    if (!this.w) return;
    this.step(dt);
    if (this.mode === 'play' && this.boost === 0 && this.hurt === 0) this.pending.shift()?.();
    this.g.globalAlpha = 1;
    if (this.mode === 'play') this.drawPlay();
    else if (this.mode === 'title') this.drawTitle();
    else this.drawWin();
    this.drawOverlay();
    this.present();
  }

  private step(dt: number) {
    this.time += dt;
    this.boost = Math.max(0, this.boost - dt / 1.15);
    this.hurt = Math.max(0, this.hurt - dt / 0.9);
    this.reverse = Math.max(0, this.reverse - dt / 0.7);
    this.shake = Math.max(0, this.shake - dt * 11);
    this.flash = Math.max(0, this.flash - dt * 0.7);
    this.iris = clamp(this.iris + (this.irisDir * dt * 1000) / IRIS_MS);
    const calm = this.calm.matches ? 0.5 : 1;
    this.speed = (1.5 + Math.sin(clamp(this.boost) * Math.PI) * 11 - this.reverse * 5) * calm;
    this.travel += this.speed * dt;
    this.progress += (this.progressTarget - this.progress) * Math.min(1, dt * 2.6);
    if (this.gate > 0) {
      const before = this.gate;
      this.gate -= Math.max(7, this.speed) * dt * 1.15;
      if (before > 1 && this.gate <= 1) this.onGate();
      if (this.gate < 0.35) this.gate = 0;
    }
    if (this.foe) {
      this.foe.age += dt;
      if (this.foe.dive >= 0) this.foe.dive += dt;
    }
    for (const s of this.shots) s.t += dt;
    this.shots = this.shots.filter((s) => s.t < s.dur + 0.1);
    for (const r of this.rings) r.t += dt;
    this.rings = this.rings.filter((r) => r.t < r.dur);
    for (const p of this.particles) {
      p.life -= dt;
      p.vy += p.gravity * dt;
      p.vx *= 1 - dt * 1.4;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0).slice(-420);
    if (this.mode === 'play') this.stepProps(dt);
  }

  private zoneAt() {
    // Las zonas cambian cada cuatro sectores, con un fundido corto alrededor del límite.
    const f = this.progress * 5;
    const base = Math.min(4, Math.floor(f + 0.08));
    const blend = base < 4 ? clamp((f + 0.08 - base - 0.84) / 0.16) : 0;
    return { base, blend };
  }

  private newProp(z: number): Prop {
    const { base, blend } = this.zoneAt();
    const zone = ZONES[blend > 0.5 ? base + 1 : base];
    const kind: PropKind = zone.props[Math.floor(Math.random() * zone.props.length)];
    const art = this.propArt[kind];
    const sprite = art[Math.floor(Math.random() * art.length)];
    const side = Math.random() < 0.5 ? -1 : 1;
    const x = side * (zone.clearance + Math.random() ** 1.3 * 420);
    const y = sprite.floats ? (zone.floor ? -20 - Math.random() * 90 : (Math.random() - 0.5) * 210) : CAM_HEIGHT;
    return { x, y, z, sprite };
  }

  private fillProps() {
    this.props = Array.from({ length: 22 }, (_, i) => this.newProp(0.8 + (i / 22) * (FAR - 0.8)));
  }

  private stepProps(dt: number) {
    this.props = this.props.map((p) => {
      p.z -= this.speed * dt * 0.8;
      if (p.z < 0.42) return this.newProp(FAR + Math.random() * 0.6);
      if (p.z > FAR + 1.2) return this.newProp(0.8);
      return p;
    });
    this.props.sort((a, b) => b.z - a.z);
  }

  // ─── Dibujo ────────────────────────────────────────────────────────────

  private backdrop(index: number): HTMLCanvasElement {
    let image = this.backdrops.get(index);
    if (!image) {
      image = drawBackdrop(index, this.w, this.mode === 'play' ? this.playH : this.h, this.horizon);
      this.backdrops.set(index, image);
    }
    return image;
  }

  private blit(image: HTMLCanvasElement, cx: number, cy: number, scale = 1) {
    const w = Math.max(1, Math.round(image.width * scale));
    const h = Math.max(1, Math.round(image.height * scale));
    this.g.drawImage(image, Math.round(cx - w / 2), Math.round(cy - h / 2), w, h);
  }

  private drawFloor(index: number, bottom: number, centerX: number) {
    const floor = ZONES[index].floor;
    if (!floor) return;
    const { g, w } = this;
    const top = this.horizon;
    for (let y = top; y < bottom; y++) {
      const s = (y - top + 0.6) / CAM_HEIGHT;
      const z = 1 / s;
      const v = z + this.travel * 0.8;
      const stripe = Math.floor(v * 1.4) & 1;
      g.fillStyle = stripe ? floor.light : floor.dark;
      g.fillRect(0, y, w, 1);
      const tone = floor.lines[s > 0.62 ? 2 : s > 0.24 ? 1 : 0];
      g.fillStyle = tone;
      if (floor.water) {
        const row = Math.floor(v * 24);
        // Destellos finos: solo se pinta el filo de cada ola.
        const count = (v * 24) % 1 < 0.36 ? Math.round(6 + s * 5) : 0;
        for (let i = 0; i < count; i++) {
          const seed = Math.abs(Math.sin(row * 12.9 + i * 78.2) * 43758.5) % 1;
          if (seed < 0.42) continue;
          const x = ((seed * 9301 + i * 211) % 1) * w + Math.sin(this.time * 1.4 + row + i) * 4 * s;
          g.fillRect(Math.round(x), y, Math.round(2 + s * 15 * seed), 1);
        }
        // Reflejo del planeta
        g.fillStyle = floor.lines[1];
        const half = (10 + this.progress * 30) * (0.6 + 0.5 * Math.sin(v * 26 + this.time * 2));
        if (half > 4) g.fillRect(Math.round(centerX - half), y, Math.round(half * 2), 1);
      } else {
        const gap = 46 * s;
        if (gap > 2.4) for (let x = centerX % gap - gap; x < w; x += gap) g.fillRect(Math.round(x), y, s > 0.7 ? 2 : 1, 1);
        const previous = Math.floor((1 / ((y - top - 0.4) / CAM_HEIGHT || 0.001) + this.travel * 0.8) * 1.4);
        if (y > top + 1 && previous !== Math.floor(v * 1.4)) g.fillRect(0, y, w, s > 0.8 ? 2 : 1);
      }
    }
  }

  private drawPlay() {
    const { g, w, playH } = this;
    const cx = w / 2;
    const { base, blend } = this.zoneAt();
    g.drawImage(this.backdrop(base), 0, 0);
    if (blend > 0) {
      g.globalAlpha = blend;
      g.drawImage(this.backdrop(base + 1), 0, 0);
      g.globalAlpha = 1;
    }
    this.drawTwinkles();
    this.drawPlanetOn(cx, blend > 0.5 ? base + 1 : base);
    this.drawFloor(base, playH, cx);
    if (blend > 0) {
      if (ZONES[base + 1].floor) {
        g.globalAlpha = blend;
        this.drawFloor(base + 1, playH, cx);
      } else if (ZONES[base].floor) {
        g.globalAlpha = blend;
        const image = this.backdrop(base + 1);
        g.drawImage(image, 0, this.horizon, w, playH - this.horizon, 0, this.horizon, w, playH - this.horizon);
      }
      g.globalAlpha = 1;
    }

    const nearProps: Prop[] = [];
    for (const p of this.props) {
      if (p.z < 1) nearProps.push(p);
      else this.drawProp(p);
    }
    if (this.gate > 1) this.drawGateRing();
    if (this.boost > 0.12 && !this.calm.matches) this.drawSpeedLines();
    if (this.foe && this.foe.dive < 0) this.drawFoeSprite();
    this.drawShipSprite();
    if (this.foe && this.foe.dive >= 0) this.drawFoeSprite();
    this.drawShots();
    if (this.gate > 0 && this.gate <= 1) this.drawGateRing();
    for (const p of nearProps) this.drawProp(p);
    this.drawParticles();
  }

  private drawTwinkles() {
    const { g, w } = this;
    for (let i = 0; i < 18; i++) {
      const phase = Math.sin(this.time * (1 + (i % 5) * 0.4) + i * 2.4);
      if (phase < 0.55) continue;
      const x = Math.floor((i * 97.31 * 13) % w);
      const y = Math.floor((i * 53.7) % (this.horizon * 0.62));
      g.fillStyle = '#ffffff';
      g.fillRect(x, y, 1, 1);
      if (phase > 0.9) {
        g.fillStyle = '#dcc4ff';
        g.fillRect(x - 1, y, 3, 1);
        g.fillRect(x, y - 1, 1, 3);
      }
    }
  }

  private drawPlanetOn(cx: number, zone: number) {
    const { g } = this;
    const biggest = Math.min(this.playH * 0.44, this.w * 0.36);
    // De dos en dos píxeles: al acercarse no se redibuja en cada fotograma.
    const r = Math.round(mix(9, biggest, this.progress ** 1.25) / 2) * 2;
    const step = Math.floor(this.time * 3);
    // Solo se conserva un fotograma del planeta: gira despacio.
    const key = `planet:${r}:${step}`;
    if (!this.sprites.has(key)) {
      for (const k of [...this.sprites.keys()]) if (k.startsWith('planet:')) this.sprites.delete(k);
    }
    const image = this.cached(key, () => drawPlanet(r, step * 0.005));
    const cy = Math.round(this.horizon - r * (ZONES[zone].floor ? 0.42 : 0.12));
    this.drawPlanetRing(cx, cy, r, false);
    g.drawImage(image, Math.round(cx - image.width / 2), Math.round(cy - image.height / 2));
    this.drawPlanetRing(cx, cy, r, true);
  }

  private drawPlanetRing(cx: number, cy: number, r: number, front: boolean) {
    const { g } = this;
    const bands = [[1.38, '#c9682a'], [1.5, '#ffd35c'], [1.62, '#fff3b8'], [1.8, '#ec3f9e']] as const;
    const n = Math.ceil(r * 7) + 24;
    for (const [k, color] of bands) {
      g.fillStyle = color;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI + (front ? 0 : Math.PI);
        const x = Math.cos(a) * r * k;
        const y = Math.sin(a) * r * k * 0.2;
        g.fillRect(Math.round(cx + x * 0.98 - y * 0.2), Math.round(cy + y + x * -0.17), 1, 1);
      }
    }
  }

  private drawProp(p: Prop) {
    const s = 1 / p.z;
    const { canvas, floats } = p.sprite;
    const x = this.w / 2 + p.x * s;
    if (x + canvas.width * s < -40 || x - canvas.width * s > this.w + 40) return;
    let y = this.horizon + p.y * s;
    if (!floats) y -= (canvas.height * s) / 2;
    this.g.globalAlpha = clamp((FAR - p.z) / 2.2);
    this.blit(canvas, x, y, s);
    this.g.globalAlpha = 1;
  }

  private drawGateRing() {
    const s = 1 / this.gate;
    const ship = this.shipPosition();
    this.g.globalAlpha = this.gate < 1 ? clamp((this.gate - 0.35) / 0.4) : 1;
    this.blit(this.gateArt, this.w / 2, mix(this.horizon, ship.y - 8, clamp(s)), Math.min(2.6, s * 0.86));
    this.g.globalAlpha = 1;
  }

  private drawSpeedLines() {
    const { g } = this;
    const power = Math.sin(clamp(this.boost) * Math.PI);
    for (let i = 0; i < 34; i++) {
      const a = (i * 2.399963) % (Math.PI * 2);
      const t = (i * 0.137 + this.travel * 0.16) % 1;
      const r1 = 26 + t * t * this.w * 0.6;
      const len = 4 + t * 46 * power;
      g.fillStyle = PARTY[i % 6];
      for (let k = 0; k < len; k += 1) g.fillRect(Math.round(this.w / 2 + Math.cos(a) * (r1 + k)), Math.round(this.horizon + Math.sin(a) * (r1 + k) * 0.75), 1, 1);
    }
  }

  private drawFoeSprite() {
    const f = this.foe!;
    const p = this.foePosition();
    const frame = Math.floor(f.age * 5) % 12;
    this.blit(this.foeSprite(f.kind, frame), p.x, p.y, p.scale);
    if (Math.abs(p.scale - 1) < 0.02) {
      // Retícula discreta de puntería
      const { g } = this;
      const hw = Math.round(FOE_W / 2 + 3 + Math.sin(this.time * 4));
      const hh = Math.round(FOE_H / 2 + 1 + Math.sin(this.time * 4));
      g.fillStyle = '#6cecf8';
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        const x = Math.round(p.x) + sx * hw;
        const y = Math.round(p.y) + sy * hh;
        g.fillRect(sx < 0 ? x : x - 4, y, 5, 1);
        g.fillRect(x, sy < 0 ? y : y - 4, 1, 5);
      }
    }
  }

  private drawShipSprite() {
    const { g } = this;
    const p = this.shipPosition();
    const bank = Math.round(clamp(p.bank + (this.hurt ? Math.sin(this.hurt * 30) * 2 : 0), -2, 2));
    if (this.hurt > 0 && Math.floor(this.hurt * 22) % 3 === 0) return;
    // Sombra o reflejo sobre el suelo
    const zone = this.zoneAt();
    if (ZONES[zone.base].floor) {
      g.globalAlpha = 0.4;
      g.fillStyle = '#05040f';
      for (let i = 0; i < 5; i++) g.fillRect(Math.round(p.x - 26 + Math.abs(i - 2) * 6), this.playH - 7 + i, 52 - Math.abs(i - 2) * 12, 1);
      g.globalAlpha = 1;
    }
    const angle = bank * 0.17;
    const y = p.y - 8;
    const length = 7 + Math.sin(this.time * 40) * 2 + easeOut(clamp(this.boost)) * 17;
    for (const k of [-1, 1]) {
      const ex = p.x + k * 14 * Math.cos(angle) - 8 * Math.sin(angle);
      const ey = y + 8 + k * 14 * Math.sin(angle) + 8;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const half = Math.max(0.5, 4.2 * (1 - t) + Math.sin(this.time * 50 + i) * 0.5);
        g.fillStyle = t < 0.3 ? '#e2ffff' : t < 0.6 ? '#6cecf8' : t < 0.82 ? '#12bfe0' : '#6f3fc0';
        g.fillRect(Math.round(ex - half), Math.round(ey + i), Math.max(1, Math.round(half * 2)), 1);
      }
    }
    const fist = this.streak >= 3 && this.boost > 0.05;
    const ship = this.shipSprite(bank, fist);
    g.drawImage(ship, Math.round(p.x - SHIP_W / 2), Math.round(y - SHIP_H / 2));
    if (this.hurt > 0.3 && Math.random() < 0.6) {
      this.particles.push({ x: p.x + (Math.random() - 0.5) * 24, y: p.y - 10, vx: (Math.random() - 0.5) * 16, vy: -26, life: 0.7, max: 0.7, size: 3, color: Math.random() < 0.5 ? '#454c7d' : '#6f7ba8', gravity: -10 });
    }
  }

  private drawShots() {
    if (!this.shots.length) return;
    const from = this.shipPosition();
    const to = this.foePosition();
    for (const s of this.shots) {
      if (s.t < 0) continue;
      const t = clamp(s.t / s.dur);
      const bow = Math.sin(t * Math.PI) * s.offset;
      const x = mix(from.x, to.x, t) + bow;
      const y = mix(from.y - 20, to.y, t) - Math.sin(t * Math.PI) * 8;
      this.blit(s.sprite, x, y, mix(2.4, 1, t));
      for (let i = 0; i < 2; i++) this.particles.push({ x: x + (Math.random() - 0.5) * 5, y: y + 5, vx: (Math.random() - 0.5) * 14, vy: 20, life: 0.26, max: 0.26, size: 2, color: i ? s.color : '#ffffff', gravity: 0 });
    }
  }

  private drawParticles() {
    const { g } = this;
    for (const r of this.rings) {
      if (r.t < 0) continue;
      const t = r.t / r.dur;
      const radius = mix(r.r, r.max, easeOut(t));
      const n = Math.ceil(radius * 5);
      g.fillStyle = r.color;
      const size = t < 0.4 ? 2 : 1;
      for (let i = 0; i < n; i++) {
        if (t > 0.6 && i % 2) continue;
        const a = (i / n) * Math.PI * 2;
        g.fillRect(Math.round(r.x + Math.cos(a) * radius), Math.round(r.y + Math.sin(a) * radius * 0.8), size, size);
      }
    }
    for (const p of this.particles) {
      const size = Math.max(1, Math.round(p.size * (p.life / p.max + 0.2)));
      g.fillStyle = p.color;
      g.fillRect(Math.round(p.x), Math.round(p.y), size, size);
    }
  }

  // ─── Portada y final ───────────────────────────────────────────────────

  private stage(): Rect {
    const s = this.stageCss;
    if (!s) return { x: 0, y: 0, w: this.w, h: this.h };
    return { x: s.x / this.unit, y: s.y / this.unit, w: s.w / this.unit, h: s.h / this.unit };
  }

  private kong(pose: KongPose): HTMLCanvasElement {
    return this.cached(`kong:${JSON.stringify(pose)}`, () => drawKong(pose));
  }

  private drawTitle() {
    const { g, w, h } = this;
    const stage = this.stage();
    const cx = Math.round(stage.x + stage.w / 2);
    g.drawImage(this.backdrop(0), 0, 0);
    this.drawTwinkles();
    const roomy = stage.h >= 205 && stage.w >= 150;
    const size = !roomy ? 2 : stage.h >= 245 && stage.w >= 200 ? 4 : 3;
    const logo = this.cached(`logo${size}`, () => drawLogo(roomy ? ['SYNTH', 'KONG'] : ['SYNTH-KONG'], size));
    const base = Math.round(Math.min(stage.y + stage.h - 8, h - 4));
    const sunR = roomy ? 76 : 56;
    this.blit(this.cached(`sun${sunR}`, () => drawSun(sunR)), cx, this.horizon - sunR * 0.42);
    this.drawFloor(0, h, cx);

    // Kong toca: cada pulso elige teclas y cabecea.
    const pulse = this.musicBeat() ?? this.time / 0.28;
    const beat = Math.floor(pulse);
    const step = Math.floor(beat / (this.calm.matches ? 2 : 1));
    if (step !== this.keyStep) {
      this.keyStep = step;
      const l = 2 + Math.floor(Math.random() * 6);
      const r = WHITE_KEYS - 3 - Math.floor(Math.random() * 6);
      this.pressed = [l, r];
      for (const key of this.pressed) {
        if (Math.random() < 0.55) {
          const color = PARTY[Math.floor(Math.random() * 5)];
          this.shots.push({ t: 0, dur: 2.2, offset: cx - SYNTH_W / 2 + 9 + key * 8, color, sprite: this.cached(`note${color}`, () => drawNote(color)) });
        }
      }
    }
    const [l, r] = this.pressed;
    const down = pulse - beat < 0.54;
    const pose: KongPose = {
      mood: beat % 24 === 23 ? 'blink' : beat % 48 > 30 ? 'cool' : 'idle',
      frame: beat % 8,
      left: [-SYNTH_W / 2 + 9 + l * 8, (down && beat % 2 ? 31 : 27) - (roomy ? 0 : 14)],
      right: [-SYNTH_W / 2 + 9 + r * 8, (down && beat % 2 ? 27 : 31) - (roomy ? 0 : 14)],
      bob: beat % 2,
      tilt: beat % 8 < 4 ? -1 : 1,
      legs: false,
      level: [0.3, 1, 0.5, 0.8][beat % 4],
    };
    const synthY = base - SYNTH_H;
    const sink = roomy ? 0 : 14;
    const kongY = synthY - KONG_H + 40 + sink;
    g.drawImage(this.kong(pose), cx - KONG_W / 2, kongY);
    g.drawImage(this.cached(`synth${this.pressed}:${beat % 7}`, () => drawSynth(this.pressed, beat % 7)), cx - SYNTH_W / 2, synthY);
    if (this.sprites.size > 160) this.sprites.clear();
    for (const s of this.shots) {
      const t = s.t / s.dur;
      g.globalAlpha = clamp((1 - t) * 3);
      this.blit(s.sprite, s.offset + Math.sin(s.t * 4 + s.offset) * 5, synthY - 4 - t * 84);
    }
    g.globalAlpha = 1;
    const logoY = Math.max(roomy ? 5 : 3, Math.min(kongY - logo.height + (roomy ? 20 : 15), stage.y + 14));
    g.drawImage(logo, Math.round(cx - logo.width / 2), Math.round(logoY + (this.calm.matches ? 0 : Math.sin(this.time * 1.6) * 1.5)));
    this.vignetteRight(w, h, stage);
  }

  /** Oscurece con trama el lado del panel para que se lea sin tapar el paisaje. */
  private vignetteRight(w: number, h: number, stage: Rect) {
    if (stage.w > w * 0.8) return;
    const { g } = this;
    const from = Math.round(stage.x + stage.w);
    const veil = this.cached(`veil${from}`, () => {
      const [canvas, ctx] = makeCanvas(w, h);
      ctx.fillStyle = '#07051a';
      for (let x = from - 10; x < w; x++) for (let y = 0; y < h; y++) if (bayer(x, y) + 0.5 < Math.min(0.5, (x - from + 10) / 120)) ctx.fillRect(x, y, 1, 1);
      return canvas;
    });
    g.drawImage(veil, 0, 0);
  }

  private drawWin() {
    const { g, w, h } = this;
    const stage = this.stage();
    const cx = Math.round(stage.x + stage.w / 2);
    g.drawImage(this.backdrop(4), 0, 0);
    this.drawTwinkles();
    const moon = this.propArt.moon[0].canvas;
    this.blit(moon, cx + stage.w * 0.3, stage.y + 44, 1);
    const ground = this.horizon;
    const palms = this.propArt.palm;
    for (let i = 0; i < Math.ceil(w / 46) + 1; i++) this.blit(palms[i % 2].canvas, i * 46 - 6, ground - 30 + (i % 3) * 5, 0.8);
    // Suelo de selva
    const tones = ['#177a45', '#0c4a35', '#0a3a30', '#06261f'];
    for (let y = ground; y < h; y++) {
      g.fillStyle = tones[Math.min(3, Math.floor(((y - ground) / (h - ground)) * 4))];
      g.fillRect(0, y, w, 1);
      g.fillStyle = '#3aae4e';
      for (let i = 0; i < 7; i++) if ((y + i * 5) % 9 === 0) g.fillRect((i * 173 + y * 61) % w, y - 1, 2, 2);
    }
    const feet = Math.round(Math.min(h - 6, stage.y + stage.h - 6));
    this.blit(this.cached('parked', () => drawShip(0, false, false)), stage.x + 40, ground + 6);
    for (const [dx, dy, s] of [[70, -4, 1], [92, -8, 0.8]] as const) this.blit(this.propArt.banana[0].canvas, cx + dx, feet + dy, s);

    const beat = Math.floor(this.time * (this.calm.matches ? 3 : 7));
    const turn = beat % 2 === 0;
    const cheer = beat % 28 > 19;
    const pose: KongPose = {
      mood: 'happy',
      frame: beat % 8,
      left: cheer ? [-50, turn ? -84 : -78] : turn ? [-15, 0] : [-46, -8],
      right: cheer ? [50, turn ? -78 : -84] : turn ? [46, -8] : [15, 0],
      bob: turn ? 1 : 0,
      tilt: 0,
      legs: true,
      level: turn ? 1 : 0.35,
    };
    g.drawImage(this.kong(pose), cx - KONG_W / 2, feet - KONG_H + (cheer && turn && !this.calm.matches ? -5 : 0));
    if (this.time > this.nextParty) {
      this.nextParty = this.time + 0.45 + Math.random() * 0.5;
      const color = PARTY[Math.floor(Math.random() * PARTY.length)];
      this.explode(Math.random() * w, 14 + Math.random() * h * 0.36, 26, [color, color, '#ffffff']);
    }
    this.drawParticles();
    this.vignetteRight(w, h, stage);
  }

  // ─── Presentación ──────────────────────────────────────────────────────

  private drawOverlay() {
    const { g, w, h } = this;
    if (this.flash > 0) {
      g.globalAlpha = this.flash;
      g.fillStyle = this.flashColor;
      g.fillRect(0, 0, w, h);
      g.globalAlpha = 1;
    }
    if (this.mode === 'play') {
      g.fillStyle = '#07051a';
      g.fillRect(0, this.playH, w, h - this.playH);
    }
    if (this.iris < 1) {
      // Cierre de iris de caricatura
      const cy = this.mode === 'play' ? this.playH - 38 : h * 0.6;
      const cx = this.mode === 'play' ? w / 2 : this.stage().x + this.stage().w / 2;
      const r = this.iris ** 1.4 * Math.hypot(w, h);
      g.fillStyle = '#05040f';
      for (let y = 0; y < h; y++) {
        const dy = y - cy;
        const half = Math.abs(dy) >= r ? 0 : Math.sqrt(r * r - dy * dy);
        g.fillRect(0, y, Math.max(0, Math.round(cx - half)), 1);
        g.fillRect(Math.round(cx + half), y, w, 1);
      }
    }
  }

  private present() {
    const { screen, w, h } = this;
    const scale = this.canvas.width / w;
    const dx = this.shake > 0.4 ? Math.round((Math.random() - 0.5) * this.shake) : 0;
    const dy = this.shake > 0.4 ? Math.round((Math.random() - 0.5) * this.shake) : 0;
    screen.imageSmoothingEnabled = false;
    screen.drawImage(this.buffer, dx * scale, dy * scale, w * scale, h * scale);
    if (this.hurt > 0.68 && !this.calm.matches) {
      // Interferencia de televisor al recibir un golpe
      for (let i = 0; i < 6; i++) {
        const y = Math.floor(Math.random() * this.playH);
        const band = 2 + Math.floor(Math.random() * 9);
        screen.drawImage(this.buffer, 0, y, w, band, (Math.random() - 0.5) * 22 * scale, y * scale, w * scale, band * scale);
      }
    }
  }
}
