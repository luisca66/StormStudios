// Figuras de la placa. Modelo simplificado de Chladni en placa circular: la arena se
// junta donde u = J_n(k r)·cos(nθ) + b·J_0(q r) vale cero. n es el número del grado.
import { DEGREES, FIELD_ROWS, type Degree } from "./music";

export function besselJ(n: number, x: number): number {
  const steps = 96;
  let s = 0;
  for (let i = 0; i < steps; i++) { const t = ((i + 0.5) / steps) * Math.PI; s += Math.cos(n * t - x * Math.sin(t)); }
  return s / steps;
}
interface Mode { n: number; k: number; b: number; q: number; phase: number }
const mode = (n: number, k: number, b: number, q: number, flip = false): Mode => ({ n, k, b, q, phase: (n * Math.PI) / 2 + (flip ? Math.PI : 0) });
export const MODES: Record<Degree, Mode> = {
  I:      mode(0, 0, 1, 16.1),
  II:     mode(2, 11.6, 0.55, 9),
  IIfr:   mode(2, 17.6, -0.5, 14, true),
  III:    mode(3, 12.0, 0.6, 9.4),
  IIImaj: mode(3, 17.0, -0.5, 13.4, true),
  IV:     mode(4, 13.2, 0.62, 10),
  IVly:   mode(4, 18.4, -0.5, 15, true),
  V:      mode(5, 14.0, 0.62, 11),
  VI:     mode(6, 15.2, 0.62, 11.6),
  VImel:  mode(6, 20.2, -0.5, 16, true),
  VIIST:  mode(7, 16.4, -0.62, 12.4),
  VIIsen: mode(7, 21.2, 0.55, 17),
};
export const FIELD_W = 256;
/** RGBA por muestra: parte radial con giro, parte circular, fase y n. */
export const PROFILES: Float32Array = (() => {
  const out = new Float32Array(FIELD_W * FIELD_ROWS * 4);
  for (const d of Object.keys(DEGREES) as Degree[]) {
    const m = MODES[d], row = DEGREES[d].row;
    const f = new Float32Array(FIELD_W);
    let top = 1e-6;
    for (let i = 0; i < FIELD_W; i++) { f[i] = m.k ? besselJ(m.n, (m.k * i) / (FIELD_W - 1)) : 0; top = Math.max(top, Math.abs(f[i])); }
    for (let i = 0; i < FIELD_W; i++) {
      const o = (row * FIELD_W + i) * 4;
      out[o] = m.k ? f[i] / top : 0;
      out[o + 1] = m.b * besselJ(0, (m.q * i) / (FIELD_W - 1));
      out[o + 2] = m.phase; out[o + 3] = m.n;
    }
  }
  return out;
})();
export function fieldAt(d: Degree, x: number, y: number): number {
  const r = Math.min(1, Math.hypot(x, y)), o = (DEGREES[d].row * FIELD_W + Math.round(r * (FIELD_W - 1))) * 4;
  return PROFILES[o] * Math.cos(PROFILES[o + 3] * Math.atan2(y, x) + PROFILES[o + 2]) + PROFILES[o + 1];
}

// El sello: un anillo por nota, del centro al borde. Pétalos = número del grado.
export const SEAL_IN = 0.1, SEAL_OUT = 0.945;
export const petal = (n: number, th: number): number => n === 0 ? 0 : 0.27 * Math.cos(n * (th + Math.PI / 2)) + 0.05 * Math.cos(2 * n * (th + Math.PI / 2));

/** Miniatura punteada de una figura (los botones son las figuras mismas). */
export function drawFigure(cv: HTMLCanvasElement, d: Degree, color: string): void {
  const s = cv.width, ctx = cv.getContext("2d")!, img = ctx.createImageData(s, s), h = s / 2;
  const c = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const px = (x + 0.5 - h) / (h - 2), py = (y + 0.5 - h) / (h - 2), r = Math.hypot(px, py);
    if (r > 1) continue;
    const e = 0.02, u = fieldAt(d, px, py);
    const g = Math.hypot(fieldAt(d, px + e, py) - u, fieldAt(d, px, py + e) - u) / e + 0.4;
    const a = Math.max(0, 1 - (Math.abs(u) / g) * h / 1.7), o = (y * s + x) * 4;
    img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = 255 * Math.min(1, a * 1.3);
  }
  ctx.putImageData(img, 0, 0);
}

/** Sello en 2D para la colección y la imagen descargable. */
export function drawSeal(cv: HTMLCanvasElement, degrees: Degree[], opts: { bg?: string; grains?: number } = {}): void {
  const s = cv.width, ctx = cv.getContext("2d")!, R = s * 0.44, k = degrees.length;
  ctx.clearRect(0, 0, s, s);
  if (opts.bg) { ctx.fillStyle = opts.bg; ctx.fillRect(0, 0, s, s); }
  let seed = 7;
  const rnd = (): number => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const gauss = (): number => (rnd() + rnd() + rnd() - 1.5) / 1.5;
  const total = opts.grains ?? s * 55, dot = Math.max(0.7, s / 900), step = (SEAL_OUT - SEAL_IN) / k;
  for (let i = 0; i < total; i++) {
    const th = rnd() * Math.PI * 2, x = Math.sqrt(rnd()) * k, ring = Math.min(k - 1, Math.floor(x)), info = DEGREES[degrees[ring]];
    let local: number;
    if (rnd() < 0.24) local = rnd() < 0.5 ? 0 : 1;
    else local = 0.5 - petal(info.n, th) + (info.altered ? (rnd() < 0.5 ? 0.075 : -0.075) : 0);
    const r = (SEAL_IN + (ring + local) * step + gauss() * 0.012) * R;
    ctx.fillStyle = rnd() < 0.35 ? info.color : "#f2e6cf";
    ctx.globalAlpha = 0.45 + rnd() * 0.55;
    ctx.fillRect(s / 2 + Math.cos(th) * r, s / 2 + Math.sin(th) * r, dot, dot);
  }
  ctx.globalAlpha = 1;
}
