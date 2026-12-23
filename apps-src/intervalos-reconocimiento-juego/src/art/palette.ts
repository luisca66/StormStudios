/** Paleta única del juego. Cada rampa va de la sombra a la luz. */
export const RAMPS = {
  teal: ['#0a2239', '#0e4358', '#13707a', '#1fa79b', '#4fd9bd', '#b6f7dd'],
  mint: ['#2a4a5e', '#4d7f86', '#7fb8a8', '#b4dfc2', '#e2f7dc', '#fbfff0'],
  steel: ['#12122e', '#272a52', '#454c7d', '#6f7ba8', '#a5b4d2', '#e8f1fb'],
  gold: ['#4a1c2e', '#8a3a2c', '#c9682a', '#f0a030', '#ffd35c', '#fff3b8'],
  pink: ['#3a0b3e', '#701058', '#b01f7c', '#ec3f9e', '#ff7dc0', '#ffd3ea'],
  cyan: ['#08264a', '#0a4a7c', '#0b80b4', '#12bfe0', '#6cecf8', '#e2ffff'],
  violet: ['#150a33', '#2a1457', '#48248a', '#6f3fc0', '#a374e8', '#dcc4ff'],
  ink: ['#05040f', '#0b0a1e', '#14122e', '#201c44', '#302a5e', '#4a4384'],
  red: ['#2e0618', '#64102a', '#a81f36', '#e8413f', '#ff8060', '#ffd2ac'],
  green: ['#06261f', '#0c4a35', '#177a45', '#3aae4e', '#86dc5c', '#e0fa9c'],
  sand: ['#2c1230', '#5a2440', '#96454a', '#cf7a58', '#f2b478', '#ffe6b0'],
} as const;

export type RampName = keyof typeof RAMPS;

export type RGB = readonly [number, number, number];

export function rgb(hex: string): RGB {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export const RAMP_RGB = Object.fromEntries(
  Object.entries(RAMPS).map(([name, colors]) => [name, colors.map(rgb)]),
) as unknown as Record<RampName, readonly RGB[]>;

/** Trama de Bayer 4×4: el degradado de los juegos de 16 bits. Valores en [-0.5, 0.5). */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);

export function bayer(x: number, y: number): number {
  return BAYER[(y & 3) * 4 + (x & 3)];
}

/** Aleatorio con semilla: los escenarios salen iguales en cada visita. */
export function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w));
  canvas.height = Math.max(1, Math.round(h));
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [canvas, ctx];
}
