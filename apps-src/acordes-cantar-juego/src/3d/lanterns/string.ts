// Cuerda de linternas: globo piloto de seda y farolillos de papel colgados a su altura
// interválica REAL (1 semitono = 0.55 u: las terceras se ven apiladas).
//
// La voz del alumno es una llama que sube y baja junto a la cuerda según su afinación y deja
// su trazo; cuando entra en la linterna activa, la va llenando de luz hasta encenderla.

import * as THREE from "three";
import { GAMEPLAY } from "@/config";
import type { Question } from "@/game/questions";
import { midiToNote } from "@/music/theory";
import { intervalToDegreeLabel } from "@/music/chords";
import { AIR, AIR_GLSL, onNearLayer } from "../art/air";
import { clothMaterial, envelopeGeometry } from "../balloon";
import { PIXELS as PIXEL_REF, glowTexture } from "../fx";

export type LanternState = "off" | "active" | "lit" | "ghost";

const GHOST = new THREE.Color(0x8fb4e8), EMBER = new THREE.Color(1, 0.62, 0.28);
const TRAIL = 56;

interface Lantern {
  root: THREE.Group;
  paper: THREE.ShaderMaterial;
  halo: THREE.Sprite;
  label: THREE.Sprite;
  state: LanternState;
  /** Luz actual y luz a la que tiende. */
  light: number;
  goal: number;
  color: THREE.Color;
  degree: string;
  note: string;
}

let kit: { paper: THREE.BufferGeometry; metal: THREE.BufferGeometry; pilot: THREE.BufferGeometry; brass: THREE.Material } | null = null;
function parts() {
  if (kit) return kit;
  const N = 26, profile = Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N, rib = 1 - 0.035 * Math.abs(Math.sin(t * Math.PI * 7));
    return new THREE.Vector2((0.15 + 0.235 * Math.sin(t * Math.PI) ** 0.62) * rib, (t - 0.5) * 0.66);
  });
  const paper = new THREE.LatheGeometry(profile, 28);
  const cap = [[0.02, 0.45], [0.05, 0.44], [0.1, 0.4], [0.168, 0.345], [0.168, 0.318], [0.15, 0.318]].map(([x, y]) => new THREE.Vector2(x, y));
  const base = [[0.15, -0.318], [0.165, -0.322], [0.165, -0.345], [0.09, -0.375], [0.03, -0.39], [0.018, -0.47], [0.03, -0.49], [0.0, -0.52]].map(([x, y]) => new THREE.Vector2(x, y));
  const a = new THREE.LatheGeometry(cap, 24).toNonIndexed(), b = new THREE.LatheGeometry(base, 24).toNonIndexed();
  const metal = new THREE.BufferGeometry();
  for (const name of ["position", "normal"] as const) {
    const x = a.attributes[name].array, y = b.attributes[name].array, all = new Float32Array(x.length + y.length);
    all.set(x); all.set(y, x.length); metal.setAttribute(name, new THREE.BufferAttribute(all, 3));
  }
  return kit = { paper, metal, pilot: envelopeGeometry(12, 4, 20), brass: new THREE.MeshStandardMaterial({ color: 0xcf9a4a, metalness: 1, roughness: 0.3, side: THREE.DoubleSide }) };
}

function paperMaterial(color: THREE.Color): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { ...AIR, uColor: { value: color }, uLight: { value: 0 }, uFill: { value: 0 }, uSeed: { value: Math.random() * 9 } },
    vertexShader: "varying vec3 vL; varying vec3 vN; varying vec3 vW; void main() { vL = position; vN = normalize(mat3(modelMatrix) * normal); vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }",
    fragmentShader: /* glsl */`
      varying vec3 vL; varying vec3 vN; varying vec3 vW; uniform vec3 uColor; uniform float uLight; uniform float uFill; uniform float uSeed; ${AIR_GLSL}
      void main() {
        vec3 rel = vW - cameraPosition, d = normalize(rel), n = normalize(vN); if (dot(n, d) > 0.0) n = -n;
        float t = vL.y / 0.66 + 0.5, face = max(dot(n, -d), 0.0);
        float rib = smoothstep(0.0, 0.16, abs(sin(t * 21.99115)));
        float fibre = 0.9 + 0.1 * sin(atan(vL.z, vL.x) * 40.0 + sin(t * 30.0) * 2.0);
        vec3 paper = mix(vec3(0.62, 0.57, 0.5), uColor, 0.78) * (0.55 + 0.45 * rib) * fibre;
        vec3 col = paper * (uAirKeyColor * (max(dot(n, uAirKey), 0.0) * 0.34 + max(-dot(n, uAirKey), 0.0) * 0.2) + mix(uAmbGround, uAmbSky, n.y * 0.5 + 0.5) * 0.7);
        float flick = 0.94 + 0.04 * sin(uAirMisc.x * 13.0 + uSeed * 7.0) + 0.03 * sin(uAirMisc.x * 21.0 + uSeed);
        // La luz llena el farol desde abajo mientras se sostiene la nota.
        float level = smoothstep(uFill * 1.12, uFill * 1.12 - 0.14, t) * step(0.001, uFill);
        float glow = max(uLight, level * 0.85) * flick;
        vec3 core = mix(uColor, vec3(1.0, 0.86, 0.62), 0.35 + 0.35 * face * exp(-pow((t - 0.4) * 3.2, 2.0)));
        col += core * glow * (0.55 + 1.45 * pow(face, 1.5) * exp(-pow((t - 0.42) * 2.1, 2.0))) * (0.45 + 0.55 * rib) * 1.25;
        col += uColor * pow(1.0 - face, 3.0) * 0.2;
        gl_FragColor = vec4(mix(airApply(col, rel), col, 0.55), 1.0);
      }`,
  });
}

const RING_FRAG = /* glsl */`
varying vec2 vQ; uniform float uProgress; uniform float uOn; uniform vec3 uColor; uniform vec4 uAirMisc;
void main() {
  float r = length(vQ), a = fract(atan(vQ.x, vQ.y) / 6.2831853 + 1.0), w = fwidth(r);
  float line = smoothstep(w * 1.8, w * 0.5, abs(r - 0.86)), wide = smoothstep(0.022 + w, 0.022 - w, abs(r - 0.86));
  float done = step(a, uProgress);
  float ticks = smoothstep(0.03, 0.0, abs(fract(a * 12.0) - 0.5) / 12.0 * 6.28) * smoothstep(0.035, 0.03, abs(r - 0.94));
  float head = exp(-pow(length(vQ - 0.86 * vec2(sin(uProgress * 6.2831853), cos(uProgress * 6.2831853))) * 13.0, 2.0)) * step(0.002, uProgress);
  vec3 c = vec3(0.9, 0.86, 0.78) * (line * 0.16 + ticks * 0.2) * (0.75 + 0.25 * sin(uAirMisc.x * 2.6)) + mix(uColor, vec3(1.0), 0.35) * (wide * done * 1.7 + head * 2.6);
  gl_FragColor = vec4(c * uOn, 1.0);
}`;

const TRAIL_VERT = /* glsl */`
attribute vec2 aInk; uniform float uPixels; uniform vec3 uColor; varying vec4 vCol;
void main() {
  vCol = vec4(mix(vec3(1.0, 0.62, 0.3), uColor, aInk.y), aInk.x);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = clamp(0.2 * uPixels / gl_Position.w, 2.0, 26.0) * (0.45 + aInk.x * 0.55);
}`;

export class LanternString {
  readonly group = new THREE.Group();
  readonly collision: THREE.Mesh;
  readonly familyColor: THREE.Color;
  /** Altura total, de la linterna grave a la aguda. */
  readonly span: number;
  docked = false;
  /** No reciclar por distancia (cuerda de la Ballena Celeste §7.5). */
  persistent = false;
  /** Puntos ×2 (ballena). */
  multiplier = 1;
  /** Aviso para chispas y para dejar la linterna en el cielo. */
  onSpark: ((at: THREE.Vector3, color: THREE.Color, count: number, keep: boolean) => void) | null = null;
  private fate: "alive" | "ascending" | "losing" = "alive";
  private fateT = 0;
  private lanterns: Lantern[] = [];
  private activeIndex = -1;
  private readonly phase = Math.random() * Math.PI * 2;
  private readonly pilot: THREE.Mesh;
  private readonly rope: THREE.Mesh;
  private readonly ring: THREE.Mesh;
  private readonly ringMat: THREE.ShaderMaterial;
  private readonly flame: THREE.Sprite;
  private readonly trail: THREE.Points;
  private readonly trailPos = new Float32Array(TRAIL * 3);
  private readonly trailInk = new Float32Array(TRAIL * 2);
  private trailClock = 0;
  private voice: { y: number; on: boolean; seen: number } = { y: 0, on: false, seen: 0 };
  private born = 0;

  constructor(
    readonly id: number,
    readonly question: Question,
    familyColorHex: string,
    readonly instrument: string,
    private showNames: boolean,
    lang: "es" | "en",
  ) {
    this.familyColor = new THREE.Color(familyColorHex);
    const spacing = GAMEPLAY.lanternSpacingPerSemitone, k = parts();
    this.span = Math.max(...question.type.intervals) * spacing;
    const glow = glowTexture();

    for (const interval of question.type.intervals) {
      const root = new THREE.Group(); root.position.y = interval * spacing;
      const color = this.familyColor.clone(), paper = paperMaterial(color);
      root.add(new THREE.Mesh(k.paper, paper), new THREE.Mesh(k.metal, k.brass));
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      halo.renderOrder = 5;
      const degree = intervalToDegreeLabel(interval, lang), note = midiToNote(question.rootMidi + interval);
      const label = makeLabel(showNames ? note : degree);
      root.add(halo, label);
      this.group.add(root);
      this.lanterns.push({ root, paper, halo, label, state: "off", light: 0.09, goal: 0.09, color, degree, note });
    }

    this.pilot = new THREE.Mesh(k.pilot, clothMaterial({ a: `#${this.familyColor.clone().multiplyScalar(0.62).getHexString()}`, b: "#f4e8d2", c: "#f0932c" }));
    this.pilot.scale.setScalar(1.05); this.pilot.position.y = this.span + 1.65;
    this.rope = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, this.span + 2.6, 5, 1, true), new THREE.MeshStandardMaterial({ color: 0x6d5738, roughness: 0.95 }));
    this.rope.position.y = (this.span + 1.3) / 2;
    this.group.add(this.pilot, this.rope);

    this.ringMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fragmentShader: RING_FRAG,
      uniforms: { ...AIR, uProgress: { value: 0 }, uOn: { value: 0 }, uColor: { value: this.familyColor } },
      vertexShader: "varying vec2 vQ; void main() { vQ = position.xy; vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); mv.xy += position.xy * 0.82; gl_Position = projectionMatrix * mv; }",
    });
    this.ring = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.ringMat); this.ring.renderOrder = 8;
    this.flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: EMBER, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false }));
    this.flame.renderOrder = 9; this.flame.visible = this.ring.visible = false;
    const tg = new THREE.BufferGeometry(); tg.setAttribute("position", new THREE.BufferAttribute(this.trailPos, 3)); tg.setAttribute("aInk", new THREE.BufferAttribute(this.trailInk, 2));
    this.trail = new THREE.Points(tg, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, vertexShader: TRAIL_VERT,
      uniforms: { uPixels: PIXEL_REF, uColor: { value: this.familyColor } },
      fragmentShader: "varying vec4 vCol; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vCol.rgb * exp(-r * r * 6.0) * vCol.a * 0.75 * (1.0 - smoothstep(0.8, 1.0, r)), 1.0); }",
    }));
    this.trail.frustumCulled = false; this.trail.renderOrder = 8; this.trail.visible = false;
    this.group.add(this.ring, this.flame, this.trail);

    // Esfera de colisión lógica: envuelve toda la cuerda, radio 1.5× (§5.3).
    const collR = ((this.span + 3.5) / 2 + 1.2) * GAMEPLAY.clickRadiusFactor;
    this.collision = new THREE.Mesh(new THREE.SphereGeometry(collR, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
    this.collision.position.y = (this.span + 2) / 2;
    this.collision.userData.lanternString = this;
    this.group.add(this.collision);
    this.group.scale.setScalar(0.001);
    onNearLayer(this.group);
  }

  get noteCount(): number { return this.lanterns.length; }
  get worldPosition(): THREE.Vector3 { return this.group.position; }
  /** Centro visual, para encuadrar al amarrar. */
  center(target: THREE.Vector3): THREE.Vector3 { return target.copy(this.group.position).setY(this.group.position.y + this.span / 2); }

  setActive(index: number): void {
    if (this.activeIndex >= 0 && this.lanterns[this.activeIndex].state === "active") this.applyState(this.activeIndex, "off");
    this.activeIndex = index;
    this.ringMat.uniforms.uProgress.value = 0;
    if (index >= 0 && index < this.lanterns.length) this.applyState(index, "active");
  }

  /** La linterna activa se llena de luz con el sostén (§7.1). */
  setProgress(p: number): void {
    const l = this.lanterns[this.activeIndex];
    if (!l || l.state !== "active") return;
    l.paper.uniforms.uFill.value = p;
    l.goal = 0.13 + p * 0.3;
    this.ringMat.uniforms.uProgress.value = p;
  }

  /** Voz detectada, en cents respecto a la linterna activa; null = silencio. */
  setVoice(cents: number | null, onPitch: boolean): void {
    const l = this.lanterns[this.activeIndex];
    if (cents === null || !l) { this.voice.on = false; return; }
    const y = THREE.MathUtils.clamp(l.root.position.y + (cents / 100) * GAMEPLAY.lanternSpacingPerSemitone, -2.2, this.span + 2.2);
    if (this.voice.seen <= 0) this.voice.y = y;
    this.voice.on = onPitch;
    this.voice.seen = 0.25;
    this.voice.y += (y - this.voice.y) * 0.3;
  }

  /** Encendida: luz plena y nombre de la nota revelado (§2.12). */
  light(index: number): void {
    const l = this.lanterns[index]; if (!l) return;
    this.applyState(index, "lit"); l.light = 2.1;
    drawLabel(l.label, l.note);
    this.onSpark?.(l.root.getWorldPosition(new THREE.Vector3()), l.color, 34, false);
  }

  ghost(index: number): void {
    const l = this.lanterns[index]; if (!l) return;
    this.applyState(index, "ghost"); l.light = 0.9;
    drawLabel(l.label, l.note);
  }

  /** Vuelve a intacta (cambio de cuerda o soltar — §7.1). */
  resetLanterns(): void {
    this.lanterns.forEach((l, i) => { this.applyState(i, "off"); drawLabel(l.label, this.showNames ? l.note : l.degree); });
    this.activeIndex = -1;
  }

  private applyState(index: number, state: LanternState): void {
    const l = this.lanterns[index];
    l.state = state; l.paper.uniforms.uFill.value = 0;
    l.color.copy(state === "ghost" ? GHOST : this.familyColor);
    l.goal = { off: 0.09, active: 0.13, lit: 1.15, ghost: 0.4 }[state];
  }

  /** Completada: las linternas se sueltan y se quedan en el cielo. */
  startAscend(): void { this.fate = "ascending"; this.fateT = 0; this.docked = false; this.voice.seen = 0; }
  /** Perdida: se apaga y el viento se la lleva. */
  startLose(): void { this.fate = "losing"; this.fateT = 0; this.docked = false; this.voice.seen = 0; for (const l of this.lanterns) l.goal = 0; }
  get isDying(): boolean { return this.fate !== "alive"; }
  get isDead(): boolean { return this.fate !== "alive" && this.fateT > (this.fate === "ascending" ? 3 : 2); }

  update(dt: number, elapsed: number, wind: THREE.Vector3, eye?: THREE.Vector3): void {
    this.born = Math.min(1, this.born + dt * 0.9);
    const enter = 1 - (1 - this.born) ** 3;
    this.group.scale.setScalar(Math.max(0.001, enter));

    // Péndulo de toda la cuerda y vaivén propio de cada farol.
    const calm = this.docked ? 0.25 : 1;
    this.lanterns.forEach((l, i) => {
      const y = l.root.position.y, hang = (this.span + 1.6 - y) * 0.018 * calm;
      l.root.position.x = Math.sin(elapsed * 0.9 + this.phase - y * 0.12) * hang; l.root.position.z = Math.cos(elapsed * 0.7 + this.phase - y * 0.1) * hang;
      l.root.rotation.set(Math.sin(elapsed * 1.3 + i) * 0.05 * calm, elapsed * 0.12 + i, Math.cos(elapsed * 1.1 + i * 2) * 0.05 * calm);
      l.light += (l.goal - l.light) * Math.min(1, dt * (l.light > l.goal ? 2.2 : 9));
      l.paper.uniforms.uLight.value = l.light;
      const spark = l.state === "active" ? l.paper.uniforms.uFill.value * 0.55 : 0, shine = Math.max(l.light, spark);
      (l.halo.material as THREE.SpriteMaterial).color.copy(l.color).multiplyScalar(0.05 + shine * 0.62);
      l.halo.scale.setScalar(1.7 + shine * 2.5);
      l.halo.visible = this.fate !== "losing" || shine > 0.03;
    });

    if (eye) {
      // Las etiquetas conservan tamaño legible aunque el acorde largo obligue a alejarse.
      const k = !this.docked ? 1 : THREE.MathUtils.clamp(this.group.position.distanceTo(eye) / 10, 1, 2.3);
      for (const l of this.lanterns) l.label.scale.set(1.75 * k, 0.656 * k, 1), l.label.center.x = -0.5 / k;
      this.drawVoice(dt, elapsed, eye);
    }
    if (this.fate === "alive") {
      if (!this.docked) this.group.position.addScaledVector(wind, dt);
      return;
    }

    const before = this.fateT; this.fateT += dt;
    this.ring.visible = this.flame.visible = this.trail.visible = false;
    if (this.fate === "ascending") {
      // Una a una, de la grave a la aguda, dejan la cuerda y se suman al cielo.
      this.group.position.y += (1.2 + this.fateT * 2.2) * dt;
      this.lanterns.forEach((l, i) => {
        const when = 0.35 + i * 0.22;
        if (before < when && this.fateT >= when) { this.onSpark?.(l.root.getWorldPosition(new THREE.Vector3()), l.color, 16, true); l.root.visible = false; }
      });
      this.pilot.position.y += dt * this.fateT * 5; this.rope.visible = this.fateT < 0.4;
      this.group.scale.setScalar(Math.max(0.001, 1 - Math.max(0, this.fateT - 2.1) / 0.9));
    } else {
      this.group.position.addScaledVector(wind, dt * 16); this.group.position.y -= this.fateT * 2.4 * dt;
      this.group.rotation.z += dt * 0.35; this.group.rotation.x += dt * 0.2;
      this.group.scale.setScalar(Math.max(0.001, 1 - (this.fateT / 2) ** 3));
    }
  }

  private drawVoice(dt: number, elapsed: number, eye: THREE.Vector3): void {
    const l = this.lanterns[this.activeIndex], active = this.docked && l?.state === "active";
    this.ring.visible = active;
    if (l) this.ring.position.copy(l.root.position);
    this.ringMat.uniforms.uOn.value += ((active ? 1 : 0) - this.ringMat.uniforms.uOn.value) * Math.min(1, dt * 6);
    this.voice.seen -= dt;
    const heard = active && this.voice.seen > 0;
    // Plano de escritura: siempre de frente a la canasta, a la izquierda de la cuerda.
    const dx = eye.x - this.group.position.x, dz = eye.z - this.group.position.z, d = Math.hypot(dx, dz) || 1, fx = dx / d, fz = dz / d, rx = fz, rz = -fx;
    const front = 0.45;
    this.flame.visible = heard;
    if (heard) {
      const f = 0.9 + Math.sin(elapsed * 27) * 0.08;
      this.flame.position.set(fx * front, this.voice.y, fz * front);
      this.flame.scale.set(0.85, 1.05, 1).multiplyScalar((this.voice.on ? 1.35 : 0.95) * f);
      (this.flame.material as THREE.SpriteMaterial).color.copy(this.voice.on ? this.familyColor : EMBER).lerp(new THREE.Color(1, 1, 1), 0.25).multiplyScalar(this.voice.on ? 1.9 : 1.25);
    }
    this.trailClock += dt;
    if (this.trailClock > 0.035) {
      this.trailClock = 0;
      this.trailPos.copyWithin(3, 0, (TRAIL - 1) * 3); this.trailInk.copyWithin(2, 0, (TRAIL - 1) * 2);
      this.trailPos[1] = this.voice.y; this.trailInk[0] = heard ? 1 : 0; this.trailInk[1] = this.voice.on ? 1 : 0;
      let ink = 0;
      for (let i = 0; i < TRAIL; i++) {
        const x = -i * 0.062;
        this.trailPos[i * 3] = fx * front - rx * -x * 1; this.trailPos[i * 3 + 2] = fz * front - rz * -x * 1;
        if (i > 0) this.trailInk[i * 2] *= 0.968;
        ink = Math.max(ink, this.trailInk[i * 2]);
      }
      this.trail.visible = this.docked && ink > 0.02;
      this.trail.geometry.attributes.position.needsUpdate = this.trail.geometry.attributes.aInk.needsUpdate = true;
    }
  }

  dispose(scene: THREE.Scene): void {
    scene.remove(this.group);
    const shared = new Set<unknown>([kit?.paper, kit?.metal, kit?.pilot, kit?.brass]);
    this.group.traverse((o) => {
      if (o instanceof THREE.Sprite) { if (o.material.map !== glowTexture()) o.material.map?.dispose(); o.material.dispose(); return; }
      if (!(o instanceof THREE.Mesh || o instanceof THREE.Points)) return;
      if (!shared.has(o.geometry)) o.geometry.dispose();
      if (!shared.has(o.material)) (o.material as THREE.Material).dispose();
    });
  }
}

function makeLabel(text: string): THREE.Sprite {
  const canvas = document.createElement("canvas"); canvas.width = 256; canvas.height = 96;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false, depthTest: false, fog: false, toneMapped: false }));
  sprite.userData.canvas = canvas;
  // Siempre a la derecha del farol, se mire desde donde se mire.
  sprite.center.set(-0.5, 0.5); sprite.scale.set(1.75, 0.656, 1); sprite.renderOrder = 10;
  drawLabel(sprite, text);
  return sprite;
}

function drawLabel(sprite: THREE.Sprite, text: string): void {
  const ctx = (sprite.userData.canvas as HTMLCanvasElement).getContext("2d")!;
  ctx.clearRect(0, 0, 256, 96);
  ctx.font = '600 62px "Asap Condensed", "Arial Narrow", sans-serif';
  ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
  ctx.strokeStyle = "rgba(12,16,40,0.82)"; ctx.lineWidth = 11; ctx.strokeText(text, 10, 50);
  ctx.fillStyle = "#fff6e6"; ctx.fillText(text, 10, 50);
  (sprite.material.map as THREE.CanvasTexture).needsUpdate = true;
}
