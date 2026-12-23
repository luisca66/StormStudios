import { Sculpt } from './Sculpt';
import { bayer, makeCanvas, rgb, seeded, type RGB } from './palette';

/** Las cinco zonas del viaje: cuatro sectores cada una. */
export interface Zone {
  /** Colores del cielo, de arriba al horizonte. */
  sky: readonly string[];
  /** Suelo en perspectiva; las zonas de espacio abierto no tienen. */
  floor: { dark: string; light: string; lines: readonly [string, string, string]; water?: boolean } | null;
  /** Colores bajo el horizonte cuando no hay suelo. */
  below: readonly string[];
  skyline: 'city' | 'ice' | 'none' | 'jungle';
  props: readonly PropKind[];
  /** Lado mínimo al que pasan los objetos y separación entre ellos. */
  clearance: number;
}

export type PropKind = 'tower' | 'palm' | 'crystal' | 'rock' | 'moon' | 'satellite' | 'islet' | 'banana' | 'gas';

export const ZONES: readonly Zone[] = [
  {
    sky: ['#07051a', '#150a33', '#2a1457', '#48248a', '#9a2378', '#ec3f9e', '#ff8060', '#ffd35c'],
    floor: { dark: '#0e0828', light: '#170d3a', lines: ['#5a1a68', '#b01f7c', '#ff7dc0'] },
    below: [],
    skyline: 'city',
    props: ['tower', 'palm', 'palm', 'tower'],
    clearance: 120,
  },
  {
    sky: ['#05040f', '#071430', '#08264a', '#0a4a7c', '#0b80b4', '#1fa79b', '#6cecf8', '#e2ffff'],
    floor: { dark: '#062040', light: '#082b52', lines: ['#0a4a7c', '#0b80b4', '#6cecf8'], water: true },
    below: [],
    skyline: 'ice',
    props: ['crystal'],
    clearance: 120,
  },
  {
    sky: ['#05040f', '#0b0a1e', '#14122e', '#2c1230', '#5a2440', '#96454a', '#cf7a58'],
    floor: null,
    below: ['#96454a', '#5a2440', '#2c1230', '#14122e', '#05040f'],
    skyline: 'none',
    props: ['rock', 'rock', 'rock', 'satellite'],
    clearance: 90,
  },
  {
    sky: ['#05040f', '#150a33', '#2a1457', '#48248a', '#701058', '#b01f7c', '#a374e8'],
    floor: null,
    below: ['#b01f7c', '#48248a', '#2a1457', '#150a33', '#05040f'],
    skyline: 'none',
    props: ['gas', 'moon', 'gas', 'satellite', 'gas'],
    clearance: 100,
  },
  {
    sky: ['#05040f', '#06201f', '#0a2f35', '#0e4358', '#13707a', '#1fa79b', '#86dc5c', '#fff3b8'],
    floor: { dark: '#0a2239', light: '#0e3040', lines: ['#13707a', '#c9682a', '#ffd35c'] },
    below: [],
    skyline: 'jungle',
    props: ['islet', 'banana', 'islet', 'moon', 'banana'],
    clearance: 115,
  },
];

function ditheredRamp(colors: readonly RGB[], t: number, x: number, y: number): RGB {
  const v = Math.max(0, Math.min(colors.length - 1, t * (colors.length - 1) + bayer(x, y) * 0.95));
  return colors[Math.round(v)];
}

function noise2(seed: number) {
  const random = seeded(seed);
  const table = Array.from({ length: 4096 }, () => random());
  const at = (x: number, y: number) => table[(((y & 63) << 6) + (x & 63)) & 4095];
  const smooth = (x: number, y: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const fx = x - xi;
    const fy = y - yi;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    return (at(xi, yi) * (1 - sx) + at(xi + 1, yi) * sx) * (1 - sy) + (at(xi, yi + 1) * (1 - sx) + at(xi + 1, yi + 1) * sx) * sy;
  };
  return (x: number, y: number) => smooth(x, y) * 0.5 + smooth(x * 2.1, y * 2.1) * 0.3 + smooth(x * 4.3, y * 4.3) * 0.2;
}

/** Fondo fijo de una zona: cielo, estrellas, nubes y silueta del horizonte. */
export function drawBackdrop(index: number, w: number, h: number, horizon: number): HTMLCanvasElement {
  const zone = ZONES[index];
  const [canvas, ctx] = makeCanvas(w, h);
  const image = ctx.createImageData(canvas.width, canvas.height);
  const sky = zone.sky.map(rgb);
  const below = zone.below.map(rgb);
  const cloud = noise2(index * 31 + 5);
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      let color: RGB;
      if (y < horizon || !below.length) {
        let t = Math.pow(Math.min(1, y / horizon), 1.5);
        if (index === 3) t = t * 0.6 + Math.max(0, cloud(x / 46, y / 24) - 0.42) * 1.5;
        if (index === 2) t = t * 0.85 + Math.max(0, cloud(x / 70, y / 12) - 0.5) * 0.5;
        if (index === 4) t += Math.max(0, Math.sin(x / 38 + cloud(x / 40, 3) * 5) * 0.5 + 0.1) * Math.max(0, 1 - Math.abs(y / horizon - 0.45) * 2.6) * 0.3;
        color = ditheredRamp(sky, Math.min(1, t), x, y);
      } else {
        let t = Math.pow((y - horizon) / Math.max(1, h - horizon), 0.7);
        if (index === 3) t -= Math.max(0, cloud(x / 46, y / 24) - 0.45) * 1.1;
        color = ditheredRamp(below, Math.max(0, Math.min(1, t)), x, y);
      }
      const i = (y * canvas.width + x) * 4;
      image.data[i] = color[0];
      image.data[i + 1] = color[1];
      image.data[i + 2] = color[2];
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);

  const random = seeded(index * 97 + 11);
  const starZone = below.length ? h : horizon * 0.8;
  const stars = Math.round((w * starZone) / (below.length ? 330 : 420));
  for (let i = 0; i < stars; i++) {
    const x = Math.floor(random() * w);
    const y = Math.floor(random() ** 1.3 * starZone);
    ctx.fillStyle = ['#ffffff', '#a5b4d2', '#6f7ba8', '#dcc4ff'][Math.floor(random() * 4)];
    ctx.fillRect(x, y, 1, 1);
    if (random() < 0.06) {
      ctx.fillStyle = '#a374e8';
      ctx.fillRect(x - 1, y, 3, 1);
      ctx.fillRect(x, y - 1, 1, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x, y, 1, 1);
    }
  }
  drawSkyline(ctx, zone.skyline, w, horizon, random);
  return canvas;
}

function drawSkyline(ctx: CanvasRenderingContext2D, kind: Zone['skyline'], w: number, horizon: number, random: () => number) {
  const middle = w / 2;
  if (kind === 'city') {
    for (const [layer, color, light] of [[0, '#48174f', '#b01f7c'], [1, '#1c0c3a', '#ffd35c']] as const) {
      for (let x = -4; x < w; ) {
        const bw = 6 + Math.floor(random() * 12);
        const away = Math.min(1, Math.abs(x - middle) / (w * 0.4));
        const bh = Math.floor((6 + random() * 24) * (0.35 + away * 0.9) * (layer ? 0.75 : 1.15));
        ctx.fillStyle = color;
        ctx.fillRect(x, horizon - bh, bw, bh);
        if (random() < 0.3) ctx.fillRect(x + (bw >> 1), horizon - bh - 5, 1, 5);
        ctx.fillStyle = light;
        for (let wy = horizon - bh + 2; wy < horizon - 1; wy += 3) {
          for (let wx = x + 1; wx < x + bw - 1; wx += 2) if (random() < (layer ? 0.24 : 0.12)) ctx.fillRect(wx, wy, 1, 1);
        }
        x += bw + (layer ? Math.floor(random() * 5) : 0);
      }
    }
  } else if (kind === 'ice' || kind === 'jungle') {
    const tones = kind === 'ice' ? ['#0b80b4', '#0a4a7c'] : ['#0c4a35', '#06261f'];
    tones.forEach((tone, layer) => {
      ctx.fillStyle = tone;
      let height = 10;
      for (let x = 0; x < w; x++) {
        const away = 0.3 + Math.min(1, Math.abs(x - middle) / (w * 0.42));
        if (kind === 'ice') {
          const p = 23 + layer * 14;
          height = (p / 2 - Math.abs(((x + layer * 9) % p) - p / 2)) * (0.8 + ((Math.floor((x + layer * 9) / p) * 7) % 5) * 0.28);
        } else height = Math.max(3, Math.min(20, height + (random() - 0.5) * 4.4));
        const h = Math.round(height * away * (layer ? 0.7 : 1.25));
        ctx.fillRect(x, horizon - h, 1, h);
      }
    });
  }
}

/** Sol de rayas de la portada. */
export function drawSun(r: number): HTMLCanvasElement {
  const [canvas, ctx] = makeCanvas(r * 2, r * 2);
  const colors = ['#fff3b8', '#ffd35c', '#f0a030', '#ff8060', '#ec3f9e', '#b01f7c'].map(rgb);
  const image = ctx.createImageData(r * 2, r * 2);
  for (let y = 0; y < r * 2; y++) {
    const t = y / (r * 2);
    const band = Math.floor((t - 0.46) * 15);
    const within = (t - 0.46) * 15 - band;
    if (band >= 0 && within < 0.14 + band * 0.075) continue;
    for (let x = 0; x < r * 2; x++) {
      if (Math.hypot(x + 0.5 - r, y + 0.5 - r) > r) continue;
      const c = ditheredRamp(colors, t, x, y);
      const i = (y * r * 2 + x) * 4;
      image.data[i] = c[0];
      image.data[i + 1] = c[1];
      image.data[i + 2] = c[2];
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

export interface PropSprite {
  canvas: HTMLCanvasElement;
  /** Los que flotan se colocan a cualquier altura; el resto se apoya en el suelo. */
  floats: boolean;
}

function palmOn(sc: Sculpt, x: number, base: number, tall: number, lean: number, size: number) {
  const trunk = sc.newGroup();
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    sc.ell(x + lean * t * t, base - tall * t, 3.4 - t * 1.2, 2.6, 'sand', { group: i % 2 ? trunk : sc.newGroup() });
  }
  const tx = x + lean;
  const ty = base - tall;
  for (const [dx, dy] of [[-1, 0.35], [1, 0.35], [-0.95, -0.15], [0.95, -0.15], [-0.55, -0.55], [0.6, -0.5]] as const) {
    const mx = tx + dx * size * 0.55;
    const my = ty + dy * size * 0.5 - size * 0.22;
    sc.cap(tx, ty, mx, my, 2.2, 4, 'green').cap(mx, my, tx + dx * size, ty + dy * size * 0.6 + size * 0.24, 4, 0.8, 'green');
  }
  sc.ell(tx - 2, ty + 2, 2.6, 2.6, 'gold').ell(tx + 3, ty + 2, 2.6, 2.6, 'gold');
}

export function drawProps(): Record<PropKind, PropSprite[]> {
  const random = seeded(404);
  const make = (w: number, h: number, floats: boolean, draw: (sc: Sculpt) => void): PropSprite => {
    const sc = new Sculpt(w, h);
    draw(sc);
    return { canvas: sc.finish(), floats };
  };
  const tower = (w: number, h: number, ramp: 'violet' | 'steel' | 'teal', sign: string) =>
    make(w, h, false, (sc) => {
      sc.box(2, 14, w - 4, h + 6, 2, ramp, { lift: -1.2 });
      sc.box(w * 0.24, 4, w * 0.5, 14, 2, ramp, { lift: -0.8 });
      sc.px(w / 2, 0, 1, 5, '#ff7dc0');
      for (let y = 20; y < h - 4; y += 7) for (let x = 6; x < w - 8; x += 6) if (random() < 0.6) sc.px(x, y, 3, 4, random() < 0.75 ? '#ffd35c' : '#6cecf8');
      sc.box(w * 0.3, h * 0.36, w * 0.4, h * 0.34, 2, 'ink', { noRim: true, lift: -1 });
      for (let y = 0; y < 5; y++) sc.px(w * 0.38, h * 0.4 + y * h * 0.058, Math.round(w * 0.24), 2, sign);
    });
  const crystal = (w: number, h: number, ramp: 'cyan' | 'violet' | 'pink') =>
    make(w, h, false, (sc) => {
      for (const [x, tall, half, lean] of [[0.3, 0.6, 8, -5], [0.72, 0.5, 8, 7], [0.5, 0.96, 11, 0]] as const) {
        const cx = w * x;
        const top = h - h * tall;
        sc.poly([[cx + lean, top], [cx - half, top + 16], [cx - half * 0.8, h], [cx, h]], ramp, 4);
        sc.poly([[cx + lean, top], [cx + half, top + 16], [cx + half * 0.8, h], [cx, h]], ramp, 2);
        sc.poly([[cx + lean, top + 3], [cx - half * 0.5, top + 17], [cx - half * 0.3, h - 8], [cx - 1, h - 14]], ramp, 5);
      }
    });
  const rock = (r: number, ramp: 'sand' | 'steel') =>
    make(r * 2 + 8, r * 2 + 8, true, (sc) => {
      const c = r + 4;
      const g = sc.newGroup();
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const q = r * (0.5 + random() * 0.22);
        sc.ell(c + Math.cos(a) * r * 0.36, c + Math.sin(a) * r * 0.36, q, q * 0.92, ramp, { group: g, lift: -0.6 });
      }
      for (let i = 0; i < 5; i++) {
        const x = c + (random() - 0.5) * r * 1.1;
        const y = c + (random() - 0.5) * r * 1.1;
        const q = 2 + random() * r * 0.17;
        sc.ell(x, y, q, q * 0.8, ramp, { lift: -2.2, noRim: true, group: g });
        sc.ell(x + 1, y + 1, q * 0.8, q * 0.6, ramp, { lift: -1.2, noRim: true, group: g });
      }
    });
  const gas = (ramp: 'pink' | 'cyan' | 'violet') => {
    const [canvas, ctx] = makeCanvas(96, 70);
    const n = noise2(ramp.length * 13);
    const tones = { pink: ['#701058', '#b01f7c', '#ec3f9e'], cyan: ['#0a4a7c', '#0b80b4', '#6cecf8'], violet: ['#48248a', '#6f3fc0', '#dcc4ff'] }[ramp];
    for (let y = 0; y < 70; y++) {
      for (let x = 0; x < 96; x++) {
        const d = 1 - Math.hypot((x - 48) / 48, (y - 35) / 35);
        const v = d * 1.1 + n(x / 14, y / 14) - 0.75 + bayer(x, y) * 0.45;
        if (d <= 0 || v < 0) continue;
        ctx.fillStyle = tones[v > 0.52 ? 2 : v > 0.24 ? 1 : 0];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return { canvas, floats: true };
  };
  return {
    tower: [tower(44, 120, 'violet', '#ec3f9e'), tower(58, 90, 'steel', '#6cecf8'), tower(38, 140, 'teal', '#ffd35c')],
    palm: [make(76, 96, false, (sc) => palmOn(sc, 34, 95, 62, 8, 30)), make(76, 84, false, (sc) => palmOn(sc, 42, 83, 50, -10, 28))],
    crystal: [crystal(54, 88, 'cyan'), crystal(46, 66, 'violet'), crystal(58, 108, 'cyan'), crystal(44, 54, 'pink')],
    rock: [rock(24, 'sand'), rock(15, 'steel'), rock(34, 'sand'), rock(10, 'sand')],
    moon: [make(64, 64, true, (sc) => {
      sc.ell(32, 32, 29, 29, 'violet');
      for (const [x, y, r] of [[22, 22, 6], [40, 30, 8], [27, 42, 5], [44, 46, 3]] as const) sc.ell(x, y, r, r * 0.85, 'violet', { lift: -1.6, noRim: true });
    })],
    satellite: [make(96, 44, true, (sc) => {
      for (const s of [-1, 1]) {
        sc.box(48 + s * 30 - 15, 13, 30, 18, 1, 'cyan', { lift: -1.2, rot: 0.1 });
        for (let i = 0; i < 4; i++) sc.px(48 + s * 30 - 11 + i * 7, 14, 1, 16, '#08264a');
      }
      sc.cap(20, 21, 76, 23, 1.4, 1.4, 'steel').box(39, 11, 18, 22, 4, 'gold').ell(48, 9, 8, 5, 'steel').px(47, 1, 2, 5, '#ff7dc0');
    })],
    islet: [make(92, 118, true, (sc) => {
      const g = sc.newGroup();
      sc.ell(46, 92, 24, 24, 'sand', { group: g, lift: -1 }).ell(46, 84, 36, 14, 'sand', { group: g });
      palmOn(sc, 42, 80, 48, 9, 28);
      sc.ell(46, 80, 38, 8, 'green');
    })],
    banana: [make(52, 40, true, (sc) => {
      const g = sc.newGroup();
      for (let i = 0; i <= 14; i++) {
        const a = Math.PI * (0.12 + (0.76 * i) / 14);
        const q = 3 + Math.sin((i / 14) * Math.PI) * 4.6;
        sc.ell(26 - Math.cos(a) * 19, 8 + Math.sin(a) * 19, q, q, 'gold', { group: g, lift: 0.4 });
      }
      sc.box(5, 8, 5, 5, 1, 'sand').box(42, 8, 5, 5, 1, 'sand');
    })],
    gas: [gas('pink'), gas('cyan'), gas('violet')],
  };
}

/** Portal de sector: aro de neón que se cruza al acertar. */
export function drawGate(): HTMLCanvasElement {
  const sc = new Sculpt(176, 176);
  const g = sc.newGroup();
  for (let i = 0; i < 260; i++) {
    const a = (i / 260) * Math.PI * 2;
    sc.ell(88 + Math.cos(a) * 80, 88 + Math.sin(a) * 80, 5.5, 5.5, 'violet', { group: g, lift: 0.4 });
  }
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    sc.ell(88 + Math.cos(a) * 80, 88 + Math.sin(a) * 80, 4, 4, i % 2 ? 'gold' : 'pink', { noRim: true, lift: 1.4 });
  }
  return sc.finish();
}

/** Notas musicales: los proyectiles de Kong. */
export function drawNote(color: string): HTMLCanvasElement {
  const rows = ['....#####', '....#####', '....#...#', '....#...#', '....#...#', '..###.###', '.####.###', '.###..##.'];
  const [canvas, ctx] = makeCanvas(rows[0].length + 2, rows.length + 2);
  const plot = (dx: number, dy: number, fill: string) => {
    ctx.fillStyle = fill;
    rows.forEach((row, y) => [...row].forEach((c, x) => c === '#' && ctx.fillRect(x + 1 + dx, y + 1 + dy, 1, 1)));
  };
  for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) plot(x, y, '#07051a');
  plot(0, 0, color);
  return canvas;
}

/** Logotipo: la tipografía de 8 píxeles convertida en letras cromadas de portada. */
export function drawLogo(lines: readonly string[], scale: number): HTMLCanvasElement {
  const chars = Math.max(...lines.map((l) => l.length));
  const pad = scale + 2;
  const slant = scale * 2;
  const cell = 9; // un píxel de aire entre letras
  const lineH = 8 * scale + scale;
  const w = chars * cell * scale + pad * 2 + slant;
  const h = lines.length * lineH + pad * 2;
  const [canvas, ctx] = makeCanvas(w, h);
  const mask = new Uint8Array(w * h);
  const rowOf = new Int16Array(h).fill(-1);
  lines.forEach((line, l) => {
    const [small, sctx] = makeCanvas(line.length * cell, 8);
    sctx.font = '8px "Press Start 2P"';
    sctx.textBaseline = 'top';
    sctx.fillStyle = '#fff';
    [...line].forEach((c, i) => sctx.fillText(c, i * cell, 0));
    const bits = sctx.getImageData(0, 0, small.width, 8).data;
    const x0 = Math.round((w - slant - line.length * cell * scale) / 2);
    for (let y = 0; y < 8 * scale; y++) {
      const yy = pad + l * lineH + y;
      rowOf[yy] = y;
      const shift = Math.round(slant * (1 - Math.floor(y / scale) / 7));
      for (let x = 0; x < small.width * scale; x++) {
        if (bits[(Math.floor(y / scale) * small.width + Math.floor(x / scale)) * 4 + 3] > 127) mask[yy * w + x0 + x + shift] = 1;
      }
    }
  });
  const depth = Math.max(1, scale >> 1);
  const at = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && mask[y * w + x] === 1;
  const chrome = ['#ffffff', '#e2ffff', '#6cecf8', '#12bfe0', '#0a4a7c', '#48248a', '#ec3f9e', '#ff7dc0', '#ffd35c', '#fff3b8'];
  const paint = (x: number, y: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  };
  // Contorno, canto y cara, de atrás hacia delante.
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let near = false;
    for (let j = -2; j <= depth + 2 && !near; j++) for (let i = -2; i <= 2; i++) if (at(x + i, y - j)) near = true;
    if (near) paint(x, y, '#07051a');
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (at(x, y)) {
      const t = (rowOf[y] / (7 * scale)) * (chrome.length - 1) + bayer(x, y) * 0.8;
      paint(x, y, chrome[Math.max(0, Math.min(chrome.length - 1, Math.round(t)))]);
    } else {
      for (let j = 1; j <= depth; j++) if (at(x, y - j)) {
        paint(x, y, '#b01f7c');
        break;
      }
    }
  }
  return canvas;
}
