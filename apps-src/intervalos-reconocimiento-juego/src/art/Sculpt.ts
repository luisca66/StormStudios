import { bayer, makeCanvas, RAMP_RGB, rgb, type RampName } from './palette';

/**
 * Sculpt: esculpe sprites con volúmenes simples (elipses, cápsulas, cajas) y los
 * reduce a una rampa de seis colores con trama, contorno y contraluz de neón.
 * Es la técnica de los sprites «prerrenderizados» de los 90, hecha al arrancar.
 * Lo último que se pinta queda delante.
 */

export interface PartOptions {
  /** Partes con el mismo grupo se funden; entre grupos se dibuja una línea de sombra. */
  group?: number;
  rot?: number;
  /** Aclara u oscurece toda la pieza (en pasos de rampa). */
  lift?: number;
  /** Sin contraluz (piezas emisivas u ocultas a la luz). */
  noRim?: boolean;
}

const LIGHT = normalize(-0.45, -0.7, 0.56);

function normalize(x: number, y: number, z: number) {
  const l = Math.hypot(x, y, z);
  return { x: x / l, y: y / l, z: z / l };
}

export class Sculpt {
  readonly w: number;
  readonly h: number;
  private readonly data: Uint8ClampedArray<ArrayBuffer>;
  private readonly group: Int16Array;
  private readonly dark: Uint8ClampedArray;
  private nextGroup = 1;
  /** Desplazamiento global: permite animar conjuntos completos. */
  ox = 0;
  oy = 0;
  rim: RampName = 'pink';

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.data = new Uint8ClampedArray(w * h * 4);
    this.group = new Int16Array(w * h);
    this.dark = new Uint8ClampedArray(w * h * 3);
  }

  newGroup(): number {
    return ++this.nextGroup + 1000;
  }

  private shade(x: number, y: number, nx: number, ny: number, nz: number, ramp: RampName, group: number, opt: PartOptions) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const colors = RAMP_RGB[ramp];
    const diffuse = Math.max(0, nx * LIGHT.x + ny * LIGHT.y + nz * LIGHT.z);
    let level = 0.9 + diffuse * 3.9 + (opt.lift ?? 0) + bayer(x, y) * 0.55;
    if (diffuse > 0.965) level += 0.8;
    let color = colors[Math.max(0, Math.min(5, Math.round(level)))];
    // Contraluz: el neón del horizonte recorta el lado opuesto a la luz.
    if (!opt.noRim && nx * 0.72 + ny * 0.42 > 0.62 && nz < 0.6) {
      color = RAMP_RGB[this.rim][nz < 0.36 ? 3 : 2];
    }
    this.write(x, y, color[0], color[1], color[2], group, colors[0]);
  }

  private write(x: number, y: number, r: number, g: number, b: number, group: number, dark: readonly number[]) {
    const i = y * this.w + x;
    this.data[i * 4] = r;
    this.data[i * 4 + 1] = g;
    this.data[i * 4 + 2] = b;
    this.data[i * 4 + 3] = 255;
    this.group[i] = group;
    this.dark[i * 3] = dark[0];
    this.dark[i * 3 + 1] = dark[1];
    this.dark[i * 3 + 2] = dark[2];
  }

  ell(cx: number, cy: number, rx: number, ry: number, ramp: RampName, opt: PartOptions = {}): this {
    cx += this.ox;
    cy += this.oy;
    const group = opt.group ?? this.newGroup();
    const c = Math.cos(opt.rot ?? 0);
    const s = Math.sin(opt.rot ?? 0);
    const reach = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - reach); y <= cy + reach; y++) {
      for (let x = Math.floor(cx - reach); x <= cx + reach; x++) {
        const dx = x + 0.5 - cx;
        const dy = y + 0.5 - cy;
        const u = (dx * c + dy * s) / rx;
        const v = (-dx * s + dy * c) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        this.shade(x, y, u * c - v * s, u * s + v * c, Math.sqrt(1 - d), ramp, group, opt);
      }
    }
    return this;
  }

  /** Cápsula de grosor variable: brazos, dedos, tubos. */
  cap(x1: number, y1: number, x2: number, y2: number, r1: number, r2: number, ramp: RampName, opt: PartOptions = {}): this {
    x1 += this.ox;
    x2 += this.ox;
    y1 += this.oy;
    y2 += this.oy;
    const group = opt.group ?? this.newGroup();
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len2 = dx * dx + dy * dy || 1;
    const r = Math.max(r1, r2) + 1;
    for (let y = Math.floor(Math.min(y1, y2) - r); y <= Math.max(y1, y2) + r; y++) {
      for (let x = Math.floor(Math.min(x1, x2) - r); x <= Math.max(x1, x2) + r; x++) {
        const px = x + 0.5 - x1;
        const py = y + 0.5 - y1;
        const t = Math.max(0, Math.min(1, (px * dx + py * dy) / len2));
        const rad = r1 + (r2 - r1) * t;
        const ex = (px - dx * t) / rad;
        const ey = (py - dy * t) / rad;
        const d = ex * ex + ey * ey;
        if (d > 1) continue;
        this.shade(x, y, ex, ey, Math.sqrt(1 - d), ramp, group, opt);
      }
    }
    return this;
  }

  /** Caja de esquinas redondeadas con canto biselado. */
  box(x0: number, y0: number, w: number, h: number, radius: number, ramp: RampName, opt: PartOptions = {}): this {
    const group = opt.group ?? this.newGroup();
    const cx = x0 + w / 2 + this.ox;
    const cy = y0 + h / 2 + this.oy;
    const c = Math.cos(opt.rot ?? 0);
    const s = Math.sin(opt.rot ?? 0);
    const reach = Math.hypot(w, h) / 2 + 1;
    const bevel = Math.max(1.2, Math.min(radius, 4));
    for (let y = Math.floor(cy - reach); y <= cy + reach; y++) {
      for (let x = Math.floor(cx - reach); x <= cx + reach; x++) {
        const dx = x + 0.5 - cx;
        const dy = y + 0.5 - cy;
        const u = dx * c + dy * s;
        const v = -dx * s + dy * c;
        const qx = Math.abs(u) - (w / 2 - radius);
        const qy = Math.abs(v) - (h / 2 - radius);
        const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
        const dist = outside + Math.min(Math.max(qx, qy), 0) - radius;
        if (dist > 0) continue;
        const edge = Math.max(0, 1 + dist / bevel);
        let nu = 0;
        let nv = 0;
        if (edge > 0) {
          if (qx > 0 && qy > 0) {
            nu = (qx / (outside || 1)) * Math.sign(u);
            nv = (qy / (outside || 1)) * Math.sign(v);
          } else if (qx > qy) nu = Math.sign(u);
          else nv = Math.sign(v);
        }
        nu *= edge * 0.9;
        nv *= edge * 0.9;
        this.shade(x, y, nu * c - nv * s, nu * s + nv * c, Math.sqrt(Math.max(0.05, 1 - nu * nu - nv * nv)), ramp, group, opt);
      }
    }
    return this;
  }

  /** Polígono plano; `level` elige el tono de la rampa. */
  poly(points: readonly (readonly [number, number])[], ramp: RampName, level: number, opt: PartOptions = {}): this {
    const group = opt.group ?? this.newGroup();
    const ys = points.map((p) => p[1] + this.oy);
    const colors = RAMP_RGB[ramp];
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const hits: number[] = [];
      for (let i = 0; i < points.length; i++) {
        const [ax, ay] = points[i];
        const [bx, by] = points[(i + 1) % points.length];
        const yy = y + 0.5 - this.oy;
        if (ay <= yy !== by <= yy) hits.push(ax + ((yy - ay) / (by - ay)) * (bx - ax) + this.ox);
      }
      hits.sort((a, b) => a - b);
      for (let i = 0; i + 1 < hits.length; i += 2) {
        for (let x = Math.ceil(hits[i] - 0.5); x < hits[i + 1] - 0.5; x++) {
          if (x < 0 || y < 0 || x >= this.w || y >= this.h) continue;
          const color = colors[Math.max(0, Math.min(5, Math.round(level + bayer(x, y) * 0.8)))];
          this.write(x, y, color[0], color[1], color[2], group, colors[0]);
        }
      }
    }
    return this;
  }

  /** Rectángulo de color puro: luces, pupilas, dientes. */
  px(x: number, y: number, w: number, h: number, hex: string): this {
    const color = rgb(hex);
    x = Math.round(x + this.ox);
    y = Math.round(y + this.oy);
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        if (i < 0 || j < 0 || i >= this.w || j >= this.h) continue;
        this.write(i, j, color[0], color[1], color[2], -1, color);
      }
    }
    return this;
  }

  /** Aplica las líneas entre piezas y el contorno, y entrega el lienzo. */
  finish(outline: string | null = '#07051a'): HTMLCanvasElement {
    const { w, h, data, group, dark } = this;
    const out = new Uint8ClampedArray(data);
    const line = outline ? rgb(outline) : null;
    const at = (x: number, y: number) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : group[y * w + x]);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        const g = group[i];
        const a = at(x - 1, y);
        const b = at(x + 1, y);
        const c = at(x, y - 1);
        const d = at(x, y + 1);
        if (g === 0) {
          if (line && (a || b || c || d)) {
            out[i * 4] = line[0];
            out[i * 4 + 1] = line[1];
            out[i * 4 + 2] = line[2];
            out[i * 4 + 3] = 255;
          }
        } else if (g > 0 && Math.max(a, b, c, d) > g) {
          out[i * 4] = dark[i * 3];
          out[i * 4 + 1] = dark[i * 3 + 1];
          out[i * 4 + 2] = dark[i * 3 + 2];
        }
      }
    }
    const [canvas, ctx] = makeCanvas(w, h);
    ctx.putImageData(new ImageData(out, w, h), 0, 0);
    return canvas;
  }
}
