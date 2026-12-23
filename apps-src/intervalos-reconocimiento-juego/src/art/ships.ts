import { Sculpt } from './Sculpt';
import { bayer, makeCanvas, RAMP_RGB, seeded, type RampName } from './palette';

export const SHIP_W = 84;
export const SHIP_H = 64;

/** Nave de Kong vista desde atrás. bank: -2..2; fist: puño arriba al encadenar aciertos. */
export function drawShip(bank: number, fist: boolean, pilot = true): HTMLCanvasElement {
  const sc = new Sculpt(SHIP_W, SHIP_H);
  const cx = 42;
  const cy = 40;
  const a = bank * 0.17;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const R = (x: number, y: number): [number, number] => [cx + x * c - y * s, cy + x * s + y * c];
  const E = (x: number, y: number, rx: number, ry: number, ramp: RampName, opt = {}) => {
    const [px, py] = R(x, y);
    sc.ell(px, py, rx, ry, ramp, { rot: a, ...opt });
  };
  const C = (x1: number, y1: number, x2: number, y2: number, r1: number, r2: number, ramp: RampName, opt = {}) => {
    const [ax, ay] = R(x1, y1);
    const [bx, by] = R(x2, y2);
    sc.cap(ax, ay, bx, by, r1, r2, ramp, opt);
  };
  // Alas
  for (const k of [-1, 1]) {
    sc.poly([R(k * 8, -1), R(k * 36, 7), R(k * 37, 10), R(k * 10, 9)], 'pink', k < 0 ? 3 : 2);
    C(k * 36, 1, k * 36, 13, 2.6, 2, 'gold');
  }
  // Kong de espaldas
  if (pilot) {
    if (fist) {
      C(12, -12, 21, -24, 5, 4.6, 'teal');
      E(22, -28, 5.4, 5, 'mint');
    }
    E(0, -9, 16, 9, 'teal');
    C(0, -30, 1, -36, 1, 1, 'steel');
    E(1, -37, 2, 2, 'pink', { noRim: true, lift: 1 });
    const skull = sc.newGroup();
    E(0, -26, 6, 5, 'teal', { group: skull });
    E(0, -19, 10.5, 9.5, 'teal', { group: skull });
    const band = sc.newGroup();
    for (let i = 0; i <= 30; i++) {
      const t = Math.PI * (1.02 + (0.96 * i) / 30);
      E(Math.cos(t) * 11.5, -17 + Math.sin(t) * 12, 1.5, 1.5, 'gold', { group: band });
    }
    for (const k of [-1, 1]) E(k * 12, -16, 3.4, 5, 'gold');
  }
  // Casco
  E(0, 3, 21, 10.5, 'steel');
  E(0, 0, 16, 5, 'steel', { lift: 0.8 });
  sc.poly([R(-2, -4), R(2, -4), R(3, 9), R(-3, 9)], 'pink', 3);
  // Toberas
  for (const k of [-1, 1]) {
    E(k * 14, 7, 8, 7.5, 'steel', { lift: -0.6 });
    E(k * 14, 7.5, 5.4, 5, 'cyan', { noRim: true, lift: 0.8 });
    E(k * 14, 8, 2.6, 2.4, 'cyan', { noRim: true, lift: 3 });
  }
  return sc.finish();
}

/** Los enemigos son aparatos de audio que desafinaron. Uno por zona. */
export const FOE_W = 76;
export const FOE_H = 64;

export function drawFoe(kind: number, frame: number): HTMLCanvasElement {
  const sc = new Sculpt(FOE_W, FOE_H);
  const cx = 38;
  const blink = frame % 2 === 0;
  if (kind === 0) {
    // Platillo de vinilo
    sc.ell(cx, 38, 34, 11, 'ink', { lift: 1.2 });
    sc.ell(cx, 37, 27, 8, 'ink', { lift: 0.3 });
    sc.ell(cx, 36, 20, 6, 'ink', { lift: 1.2 });
    sc.ell(cx, 35, 13, 4.6, 'gold');
    sc.ell(cx, 27, 13, 13, 'cyan', { lift: -0.4 });
    sc.ell(cx, 28, 8, 7, 'red');
    sc.px(cx - 5, 26, 4, 3, '#fff3b8').px(cx + 2, 26, 4, 3, '#fff3b8').px(cx - 3, 27, 2, 2, '#05040f').px(cx + 2, 27, 2, 2, '#05040f');
    for (let i = 0; i < 5; i++) sc.ell(cx - 24 + i * 12, 44 - Math.abs(i - 2) * 1.6, 2.6, 2.2, (i + frame) % 2 ? 'gold' : 'pink', { noRim: true, lift: 1.4 });
  } else if (kind === 1) {
    // Casete alado
    const flap = blink ? -7 : 5;
    for (const s of [-1, 1]) {
      sc.poly([[cx + s * 20, 24], [cx + s * 36, 20 + flap], [cx + s * 33, 30 + flap], [cx + s * 36, 36 + flap * 0.6], [cx + s * 20, 38]], 'violet', 3);
    }
    sc.box(cx - 24, 16, 48, 33, 4, 'gold');
    sc.box(cx - 20, 19, 40, 19, 2, 'mint', { lift: -0.2 });
    sc.box(cx - 17, 24, 34, 11, 5, 'ink', { noRim: true });
    for (const s of [-1, 1]) {
      sc.ell(cx + s * 10, 29.5, 4.6, 4.6, 'steel', { lift: 1 });
      sc.px(cx + s * 10 - 1 + (blink ? -1 : 0), 28, 3, 3, '#a81f36');
    }
    sc.poly([[cx - 21, 19], [cx - 6, 25], [cx - 21, 23]], 'red', 2).poly([[cx + 21, 19], [cx + 6, 25], [cx + 21, 23]], 'red', 2);
    sc.poly([[cx - 14, 49], [cx - 11, 41], [cx + 11, 41], [cx + 14, 49]], 'gold', 2);
    for (let i = 0; i < 4; i++) sc.px(cx - 8 + i * 4.6, 42, 3, 4, '#fbfff0');
  } else if (kind === 2) {
    // Bocina gruñona
    for (const s of [-1, 1]) {
      sc.cap(cx + s * 18, 44, cx + s * 25, 55 + (blink ? s : -s), 3.4, 2.6, 'steel');
      sc.ell(cx + s * 26, 57 + (blink ? s : -s), 5, 3, 'gold');
      sc.poly([[cx + s * 12, 12], [cx + s * 22, 3], [cx + s * 21, 14]], 'gold', 3);
    }
    sc.box(cx - 22, 9, 44, 43, 5, 'violet');
    for (const s of [-1, 1]) {
      sc.ell(cx + s * 9.5, 20, 7, 6.4, 'mint');
      sc.px(cx + s * 9.5 - 2 - s, 19, 4, 5, '#05040f').px(cx + s * 9.5 - 2 - s, 19, 1, 1, '#ffffff');
      sc.cap(cx + s * 3, 17, cx + s * 17, 11, 2, 2, 'red');
    }
    const throb = blink ? 1.4 : 0;
    sc.ell(cx, 38, 12 + throb, 11 + throb, 'gold');
    sc.ell(cx, 38, 10, 9, 'ink', { noRim: true });
    sc.ell(cx, 38, 4.4 + throb, 4 + throb, 'red', { lift: 0.8 });
  } else if (kind === 3) {
    // Medusa de cables
    for (let i = 0; i < 5; i++) {
      const x = cx - 18 + i * 9;
      const sway = Math.sin(frame * 1.57 + i * 1.3) * 4;
      sc.cap(x, 30, x + sway * 0.6, 44, 1.9, 1.9, (['pink', 'gold', 'cyan', 'gold', 'pink'] as const)[i]);
      sc.cap(x + sway * 0.6, 44, x + sway, 52, 2.4, 2.4, 'ink', { lift: 1 });
      sc.cap(x + sway, 53, x + sway, 59, 1.4, 0.8, 'gold', { lift: 1 });
    }
    const bell = sc.newGroup();
    sc.ell(cx, 24, 25, 19, 'violet', { group: bell, lift: 0.4 });
    sc.box(cx - 25, 24, 50, 9, 4, 'violet', { group: bell });
    sc.ell(cx, 22, 13, 10, 'pink', { noRim: true });
    for (const s of [-1, 1]) sc.px(cx + s * 6 - 2, 18, 4, 6, '#ffe3f2').px(cx + s * 6 - 1, 20, 2, 4, '#05040f');
    for (let i = 0; i < 4; i++) sc.ell(cx - 18 + i * 12, 30, 2, 2, (i + frame) % 2 ? 'cyan' : 'gold', { noRim: true, lift: 1.5 });
  } else {
    // Metrónomo tirano
    const swing = [-0.5, -0.2, 0.2, 0.5, 0.2, -0.2][frame % 6];
    for (const s of [-1, 1]) sc.cap(cx + s * 12, 50, cx + s * 30, 42 + (blink ? 2 : -2), 4, 3, 'red').ell(cx + s * 32, 41 + (blink ? 2 : -2), 5, 5, 'gold');
    sc.poly([[cx - 11, 8], [cx + 11, 8], [cx + 23, 54], [cx - 23, 54]], 'sand', 2.4);
    sc.poly([[cx - 7, 13], [cx + 7, 13], [cx + 14, 42], [cx - 14, 42]], 'ink', 1.2);
    sc.box(cx - 26, 51, 52, 8, 3, 'gold');
    sc.cap(cx, 44, cx + Math.sin(swing) * 38, 44 - Math.cos(swing) * 38, 1.3, 1.3, 'steel', { lift: 1.5 });
    sc.box(cx + Math.sin(swing) * 27 - 4, 44 - Math.cos(swing) * 27 - 3, 8, 6, 2, 'red', { lift: 0.8 });
    for (const s of [-1, 1]) sc.ell(cx + s * 5.5, 30, 4.6, 5, 'gold', { lift: 1 }).px(cx + s * 5.5 - 1, 29, 3, 4, '#05040f');
    sc.px(cx - 7, 38, 14, 3, '#a81f36').px(cx - 5, 38, 2, 2, '#fff3b8').px(cx - 1, 38, 2, 2, '#fff3b8').px(cx + 3, 38, 2, 2, '#fff3b8');
  }
  return sc.finish();
}

// ─── Planeta ─────────────────────────────────────────────────────────────

const TEX_W = 256;
const TEX_H = 128;

function buildPlanetTexture(): Uint8Array {
  const random = seeded(77);
  const grid = Array.from({ length: 6 }, (_, o) => Array.from({ length: (4 << o) * ((2 << o) + 1) }, () => random()));
  const sample = (o: number, u: number, v: number) => {
    const gw = 4 << o;
    const gh = 2 << o;
    const x = u * gw;
    const y = v * gh;
    const xi = Math.floor(x);
    const yi = Math.min(gh - 1, Math.floor(y));
    const fx = x - xi;
    const fy = y - yi;
    const at = (i: number, j: number) => grid[o][j * gw + (i % gw)];
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    return (at(xi, yi) * (1 - sx) + at(xi + 1, yi) * sx) * (1 - sy) + (at(xi, yi + 1) * (1 - sx) + at(xi + 1, yi + 1) * sx) * sy;
  };
  const tex = new Uint8Array(TEX_W * TEX_H);
  for (let y = 0; y < TEX_H; y++) {
    for (let x = 0; x < TEX_W; x++) {
      let v = 0;
      const weights = [0.12, 0.34, 0.26, 0.15, 0.08, 0.05];
      for (let o = 0; o < 6; o++) v += sample(o, x / TEX_W, y / TEX_H) * weights[o];
      tex[y * TEX_W + x] = Math.max(0, Math.min(255, 128 + (v - 0.5) * 330));
    }
  }
  return tex;
}

let planetTexture: Uint8Array | null = null;

/** Geometría de la esfera para un radio: se calcula una vez y se reutiliza al girar. */
interface Globe { r: number; size: number; index: Int32Array; u: Float32Array; row: Int32Array; cloudRow: Int32Array; light: Float32Array; edge: Uint8Array; canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; image: ImageData }
let globe: Globe | null = null;

function buildGlobe(r: number): Globe {
  const size = Math.ceil(r * 2) + 2;
  const [canvas, ctx] = makeCanvas(size, size);
  const index: number[] = [];
  const u: number[] = [];
  const row: number[] = [];
  const cloudRow: number[] = [];
  const light: number[] = [];
  const edge: number[] = [];
  const c = size / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (x + 0.5 - c) / r;
      const ny = (y + 0.5 - c) / r;
      const d = nx * nx + ny * ny;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d);
      const tx = nx * 0.96 + ny * 0.28;
      const ty = ny * 0.96 - nx * 0.28;
      const v = Math.asin(Math.max(-1, Math.min(1, ty))) / Math.PI + 0.5;
      const lit = Math.max(0, nx * -0.5 + ny * -0.55 + nz * 0.67);
      index.push(y * size + x);
      u.push(Math.atan2(tx, nz) / (Math.PI * 2) + 1);
      row.push(Math.min(TEX_H - 1, (v * TEX_H) | 0) * TEX_W);
      cloudRow.push(Math.min(TEX_H - 1, ((v * 0.9 + 0.05) * TEX_H) | 0) * TEX_W);
      light.push(0.2 + lit * 4.6 + bayer(x, y) * 0.9);
      edge.push(nz < 0.3 && lit > 0.25 ? 1 : nz < 0.26 ? 2 : 0);
    }
  }
  return { r, size, index: Int32Array.from(index), u: Float32Array.from(u), row: Int32Array.from(row), cloudRow: Int32Array.from(cloudRow), light: Float32Array.from(light), edge: Uint8Array.from(edge), canvas, ctx, image: ctx.createImageData(size, size) };
}

/** El planeta de Kong: selva, mar violeta y nubes, con el terminador del lado del neón. */
export function drawPlanet(radius: number, spin: number): HTMLCanvasElement {
  planetTexture ??= buildPlanetTexture();
  const r = Math.max(3, radius);
  if (globe?.r !== r) globe = buildGlobe(r);
  const { index, u, row, cloudRow, light, edge, image, ctx, canvas } = globe;
  const tex = planetTexture;
  const { green, gold, violet, mint, cyan, pink } = RAMP_RGB;
  const mask = TEX_W - 1;
  for (let i = 0; i < index.length; i++) {
    const t = tex[row[i] + (((u[i] + spin) * TEX_W) & mask)];
    const cloud = tex[cloudRow[i] + (((u[i] + 0.4 + spin * 1.6) * TEX_W) & mask)];
    let ramp = t > 128 ? green : t > 119 ? gold : violet;
    let level = light[i] + (t > 128 ? (t - 145) / 40 : (t - 110) / 40);
    if (cloud > 176) {
      ramp = mint;
      level += 0.5;
    }
    if (edge[i] === 1) {
      ramp = cyan;
      level = 4;
    } else if (edge[i] === 2) {
      ramp = pink;
      level = 2;
    }
    const color = ramp[Math.max(0, Math.min(5, Math.round(level)))];
    const o = index[i] * 4;
    image.data[o] = color[0];
    image.data[o + 1] = color[1];
    image.data[o + 2] = color[2];
    image.data[o + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}
