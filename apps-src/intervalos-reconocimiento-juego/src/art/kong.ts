import { Sculpt } from './Sculpt';

export type Mood = 'idle' | 'blink' | 'listen' | 'happy' | 'hurt' | 'cool';

const EYE = '#ff7dc0';
const EYE_HOT = '#ffe3f2';

/** Ojos de LED sobre la visera: toda la expresión de Kong vive aquí. */
function eyes(sc: Sculpt, cx: number, cy: number, k: number, mood: Mood, frame: number) {
  const u = Math.max(1, Math.round(k * 1.6));
  for (const side of [-1, 1]) {
    const x = Math.round(cx + side * 11 * k);
    const y = Math.round(cy);
    if (mood === 'happy') {
      sc.px(x - 3 * u, y + u, u, u, EYE).px(x - 2 * u, y, u, u, EYE_HOT).px(x - u, y - u, 2 * u, u, EYE_HOT);
      sc.px(x + u, y, u, u, EYE_HOT).px(x + 2 * u, y + u, u, u, EYE);
    } else if (mood === 'hurt') {
      for (let i = -2; i <= 2; i++) sc.px(x + i * u, y + i * u, u, u, '#ff8060').px(x + i * u, y - i * u, u, u, '#ff8060');
    } else if (mood === 'listen') {
      // Ecualizador: Kong está escuchando.
      for (let i = -2; i <= 2; i++) {
        const tall = 1 + Math.round(2 * Math.abs(Math.sin(frame * 1.3 + i * 1.7 + side)));
        sc.px(x + i * u, y + 2 * u - tall * u, Math.max(1, u - (u > 1 ? 1 : 0)), tall * u, i % 2 ? EYE : '#6cecf8');
      }
    } else if (mood === 'blink') {
      sc.px(x - 2 * u, y, 5 * u, u, EYE);
    } else if (mood === 'cool') {
      sc.px(x - 3 * u, y - u, 6 * u, u, EYE_HOT).px(x - 2 * u, y, 5 * u, u, EYE).px(x - u, y + u, 3 * u, u, EYE);
    } else {
      sc.px(x - u, y - 2 * u, 3 * u, 4 * u, EYE).px(x - u, y - 2 * u, u, 2 * u, EYE_HOT);
    }
  }
}

/** Cabeza de frente. (cx, cy) es el centro del cráneo y k la escala. */
export function kongHead(sc: Sculpt, cx: number, cy: number, k: number, mood: Mood, frame = 0) {
  const e = (x: number, y: number, rx: number, ry: number, ramp: Parameters<Sculpt['ell']>[4], opt = {}) =>
    sc.ell(cx + x * k, cy + y * k, rx * k, ry * k, ramp, opt);
  // Antena
  sc.cap(cx, cy - 20 * k, cx + 1.5 * k, cy - 34 * k, 1.5 * k, 1.1 * k, 'steel');
  e(2, -36, 4.2, 4.2, 'pink', { lift: frame % 8 < 4 ? 1 : 0, noRim: true });
  // Orejas (audífonos) por detrás
  for (const s of [-1, 1]) e(s * 27, 5, 7, 12, 'gold');
  // Cráneo con cresta de gorila
  const skull = sc.newGroup();
  e(0, -17, 15, 13, 'teal', { group: skull });
  e(0, 0, 26, 23, 'teal', { group: skull });
  // Diadema
  const band = sc.newGroup();
  for (let i = 0; i <= 60; i++) {
    const a = Math.PI * (1.03 + (0.94 * i) / 60);
    e(Math.cos(a) * 28, 4 + Math.sin(a) * 30, 2.5, 2.5, 'gold', { group: band });
  }
  for (const s of [-1, 1]) {
    e(s * 28.5, 6, 6, 10, 'gold');
    e(s * 30, 6, 3, 6, 'pink');
  }
  // Mejillas y hocico
  const face = sc.newGroup();
  e(0, 12, 22, 13, 'mint', { group: face, lift: -0.4 });
  e(0, 20, 20, 13.5, 'mint', { group: face });
  // Ceño
  e(0, -7, 24, 8, 'teal', { lift: 0.5 });
  // Visera
  sc.box(cx - 25 * k, cy - 6 * k, 50 * k, 15 * k, 6 * k, 'pink');
  sc.box(cx - 22.5 * k, cy - 3.8 * k, 45 * k, 10.5 * k, 4 * k, 'ink', { noRim: true, lift: -1.2 });
  const u = Math.max(1, Math.round(k * 1.4));
  sc.px(cx - 19 * k, cy - 2.6 * k, 5 * u, u, '#4a4384').px(cx - 20 * k, cy - 2.6 * k + u, 2 * u, u, '#4a4384');
  eyes(sc, cx, cy + 1 * k, k, mood, frame);
  // Nariz
  for (const s of [-1, 1]) sc.ell(cx + s * 4.5 * k, cy + 13.5 * k, 2.7 * k, 1.8 * k, 'ink', { noRim: true, lift: -1, rot: s * 0.4 });
  // Boca
  const my = cy + 23 * k;
  if (mood === 'happy') {
    sc.ell(cx, my, 11 * k, 6.2 * k, 'red', { noRim: true, lift: -1.6 });
    sc.px(cx - 8 * k, my - 4.6 * k, Math.round(16 * k), Math.max(1, Math.round(3 * k)), '#fbfff0');
  } else if (mood === 'hurt') {
    sc.box(cx - 9 * k, my - 3 * k, 18 * k, 6.5 * k, 2 * k, 'ink', { noRim: true, lift: -1 });
    for (let i = 0; i < 4; i++) sc.px(cx + (-7.5 + i * 4) * k, my - 1.6 * k, Math.max(1, Math.round(3 * k)), Math.max(1, Math.round(3.4 * k)), '#e2f7dc');
  } else {
    const w = 10 * k;
    for (let x = -w; x <= w; x++) {
      const bend = Math.round((1 - (x / w) ** 2) * 2.4 * k + (mood === 'cool' ? (x / w) * -1.6 * k : 0));
      sc.px(cx + x, my + bend - 1, 1, Math.max(1, Math.round(k * 1.8)), '#14304a');
    }
    if (mood === 'cool') sc.px(cx + 5 * k, my - 0.5 * k, Math.max(1, Math.round(4 * k)), Math.max(1, Math.round(2 * k)), '#fbfff0');
  }
}

export interface KongPose {
  mood: Mood;
  frame: number;
  /** Manos respecto al centro del cuerpo. */
  left: readonly [number, number];
  right: readonly [number, number];
  bob: number;
  tilt: number;
  legs: boolean;
  /** Nivel 0..1 de los vúmetros del pecho. */
  level: number;
}

export const KONG_W = 184;
export const KONG_H = 172;

function arm(sc: Sculpt, side: number, sx: number, sy: number, hx: number, hy: number) {
  // Codo hacia afuera: silueta de gorila.
  const mx = (sx + hx) / 2;
  const my = (sy + hy) / 2;
  const dist = Math.hypot(hx - sx, hy - sy);
  const bend = Math.sqrt(Math.max(0, 37 ** 2 - (dist / 2) ** 2)) * 0.9;
  let nx = (hy - sy) / (dist || 1);
  let ny = -(hx - sx) / (dist || 1);
  if (nx * side < 0) {
    nx = -nx;
    ny = -ny;
  }
  const ex = mx + nx * bend;
  const ey = my + ny * bend;
  sc.cap(sx, sy, ex, ey, 14, 11, 'teal');
  sc.cap(ex, ey, hx, hy, 11.5, 14, 'teal');
  // Muñequera
  const t = 0.72;
  const wx = ex + (hx - ex) * t;
  const wy = ey + (hy - ey) * t;
  const a = Math.atan2(hy - ey, hx - ex);
  sc.box(wx - 4, wy - 14.5, 8, 29, 2, 'gold', { rot: a });
  sc.box(wx - 1.2, wy - 12, 2.4, 24, 1, 'pink', { rot: a, noRim: true });
}

function hand(sc: Sculpt, side: number, hx: number, hy: number) {
  sc.ell(hx, hy, 13, 11, 'mint');
  for (let i = 0; i < 4; i++) sc.ell(hx - 9 + i * 6, hy + 7, 3.6, 5.4, 'mint');
  sc.ell(hx - side * 11, hy + 1, 4, 6, 'mint', { rot: side * 0.5 });
}

/** Kong de frente, completo o de medio cuerpo. */
export function drawKong(pose: KongPose): HTMLCanvasElement {
  const sc = new Sculpt(KONG_W, KONG_H);
  const cx = KONG_W / 2;
  sc.oy = Math.round(pose.bob);
  const by = 104;
  if (pose.legs) {
    sc.oy = 0;
    for (const s of [-1, 1]) {
      sc.cap(cx + s * 20, 128, cx + s * 27, 154, 16, 12, 'teal');
      sc.ell(cx + s * 30, 162, 17, 8, 'mint');
      for (let i = 0; i < 3; i++) sc.ell(cx + s * 30 + (i - 1) * 9, 166, 5, 4.4, 'mint');
    }
    sc.oy = Math.round(pose.bob);
  }
  // Espalda y torso
  const torso = sc.newGroup();
  sc.ell(cx, by + 14, 34, 28, 'teal', { group: torso });
  sc.ell(cx, by - 14, 44, 27, 'teal', { group: torso });
  // Peto de sintetizador
  sc.box(cx - 31, by - 24, 62, 42, 9, 'steel');
  for (const s of [-1, 1]) {
    sc.ell(cx + s * 17, by - 4, 11.5, 11.5, 'gold');
    sc.ell(cx + s * 17, by - 4, 9.4, 9.4, 'ink', { noRim: true, lift: 0.4 });
    const cone = 3.4 + pose.level * 1.8;
    sc.ell(cx + s * 17, by - 4, cone, cone, 'pink', { noRim: true, lift: pose.level });
  }
  const bars = Math.round(pose.level * 6);
  for (let i = 0; i < 6; i++) {
    const on = i < bars;
    sc.px(cx - 3, by + 6 - i * 4, 6, 3, on ? (i > 4 ? '#ff7dc0' : i > 3 ? '#ffd35c' : '#6cecf8') : '#201c44');
  }
  sc.box(cx - 24, by + 10, 48, 4, 1.5, 'ink', { noRim: true });
  for (let i = 0; i < 8; i++) sc.px(cx - 21 + i * 5.5, by + 11, 3, 2, (pose.frame + i) % 8 < 3 ? '#4fd9bd' : '#13707a');
  // Hombros
  for (const s of [-1, 1]) sc.ell(cx + s * 43, by - 22, 19, 17, 'teal', { lift: 0.2 });
  const shoulderY = by - 18;
  arm(sc, -1, cx - 45, shoulderY, cx + pose.left[0], by + pose.left[1]);
  arm(sc, 1, cx + 45, shoulderY, cx + pose.right[0], by + pose.right[1]);
  kongHead(sc, cx + pose.tilt, 54 + Math.round(pose.bob * 0.6), 1.08, pose.mood, pose.frame);
  hand(sc, -1, cx + pose.left[0], by + pose.left[1]);
  hand(sc, 1, cx + pose.right[0], by + pose.right[1]);
  return sc.finish();
}

/** Retrato de la cabina. */
export const PORTRAIT_W = 64;
export const PORTRAIT_H = 60;

export function drawPortrait(mood: Mood, frame: number): HTMLCanvasElement {
  const sc = new Sculpt(PORTRAIT_W, PORTRAIT_H);
  const shake = mood === 'hurt' ? (frame % 2 ? 1 : -1) : 0;
  const hop = mood === 'happy' ? (frame % 4 < 2 ? -2 : 0) : mood === 'listen' ? (frame % 4 < 2 ? -1 : 0) : 0;
  for (const s of [-1, 1]) sc.ell(32 + s * 21, 61, 15, 11, 'teal');
  sc.ell(32, 60, 15, 8, 'steel');
  kongHead(sc, 32 + shake, 35 + hop, 0.79, mood, frame);
  return sc.finish();
}

/** Mandos del teclado que toca Kong en la portada. */
export const SYNTH_W = 176;
export const SYNTH_H = 34;
export const WHITE_KEYS = 21;

export function drawSynth(pressed: readonly number[], frame: number): HTMLCanvasElement {
  const sc = new Sculpt(SYNTH_W, SYNTH_H);
  sc.box(1, 3, SYNTH_W - 2, 29, 4, 'violet');
  sc.box(4, 1, SYNTH_W - 8, 13, 3, 'steel');
  sc.box(66, 3.5, 44, 7, 2, 'ink', { noRim: true, lift: -1 });
  for (let i = 0; i < 20; i++) {
    const y = Math.round(Math.sin(i * 0.8 + frame * 0.9) * 2);
    sc.px(68 + i * 2, 6 + y, 2, 1, '#4fd9bd');
  }
  for (let i = 0; i < 7; i++) {
    sc.ell(13 + i * 7.4, 7, 2.6, 2.6, i % 3 === 2 ? 'gold' : 'pink');
    sc.px(118 + i * 7.4, 4, 2, 6, '#14122e').px(117 + i * 7.4, 5 + ((i * 3) % 4), 4, 2, i % 2 ? '#6cecf8' : '#ffd35c');
  }
  const left = 5;
  for (let i = 0; i < WHITE_KEYS; i++) {
    const on = pressed.includes(i);
    const x = left + i * 8;
    sc.px(x, 15, 7, 14, on ? '#ff7dc0' : '#e8f1fb').px(x, 27, 7, 2, on ? '#ffd3ea' : '#a5b4d2');
  }
  for (let i = 0; i < WHITE_KEYS - 1; i++) if (![2, 6].includes(i % 7)) sc.px(left + i * 8 + 5, 15, 5, 8, '#0b0a1e').px(left + i * 8 + 6, 15, 2, 6, '#302a5e');
  return sc.finish();
}
