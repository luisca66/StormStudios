// La partitura de arriba: cuatro compases, con cada nota colocada según el tiempo en que suena. A dos manos, cada nota
// lleva debajo la tecla de la mano que la toca. Con dos ritmos a la vez son dos renglones: la derecha arriba.
import type { Ejercicio, Suceso } from "./ritmos";
/** «va» es una nota larga que todavía se está sosteniendo. */
export type Marca = "bien" | "mal" | "va" | "";
/** Renglón de una mano: qué voz lleva, a qué altura, tamaño de las notas y, a dos manos, su tecla. */
interface Renglon { voz: 0 | 1; y: number; r: number; tecla: string }
type Opciones = { /** El ritmo de la otra mano, si son dos a la vez. */ otra: Suceso[][] | null; /** Voz del renglón de arriba. */ arriba: 0 | 1; teclas: [string, string]; /** La voz que toca sola por ahora; la otra se ve apagada. */ sola?: 0 | 1 | null; /** Mano de cada nota cuando se alternan. */ mano: ((m: number, i: number) => { tecla: string; izq: boolean }) | null; ayuda: boolean; sosten: string; actual: number; motivo: (m: number) => string; marca: (voz: 0 | 1, m: number, i: number) => Marca; compas: (m: number) => Marca };
const TINTA = "#2b1710", BIEN = "#1f6b5a", MAL = "#a3324a";

function cabeza(c: CanvasRenderingContext2D, x: number, y: number, r: number, hueca: boolean, redonda: boolean): void {
  c.save(); c.translate(x, y); if (!redonda) c.rotate(-0.38); c.beginPath(); c.ellipse(0, 0, r * (redonda ? 1.5 : 1.18), r * 0.84, 0, 0, 7);
  if (hueca) { if (redonda) c.ellipse(0, 0, r * 0.62, r * 0.66, 0.5, 0, 7, true); else c.ellipse(0, 0, r * 0.92, r * 0.38, 0, 0, 7, true); c.fill("evenodd"); } else c.fill(); c.restore();
}
function silencio(c: CanvasRenderingContext2D, f: string, x: number, y: number, r: number): void {
  if (f === "wr") { c.fillRect(x - r * 1.5, y, r * 3, r * 1.05); return; }
  if (f === "hr") { c.fillRect(x - r * 1.5, y - r * 1.05, r * 3, r * 1.05); return; }
  c.save(); c.translate(x, y); c.scale(r, r);
  if (f === "16r") { c.lineWidth = 0.28; for (const [dx, dy] of [[0.12, -0.9], [-0.22, 0.25]]) { c.beginPath(); c.arc(-0.62 + dx, dy, 0.44, 0, 7); c.fill(); c.beginPath(); c.moveTo(-0.72 + dx, dy + 0.26); c.quadraticCurveTo(0.2 + dx, dy + 0.5, 0.72 + dx, dy - 0.3); c.stroke(); } c.beginPath(); c.moveTo(0.86, -1.24); c.lineTo(-0.25, 2.3); c.stroke(); }
  else if (f === "8r") { c.beginPath(); c.arc(-0.55, -0.9, 0.5, 0, 7); c.fill(); c.lineWidth = 0.3; c.beginPath(); c.moveTo(-0.7, -0.62); c.quadraticCurveTo(0.35, -0.35, 0.85, -1.2); c.lineTo(-0.1, 1.9); c.stroke(); }
  else { c.beginPath(); c.moveTo(-0.55, -2.7); c.lineTo(0.75, -1.05); c.bezierCurveTo(0.05, -0.35, 0.1, 0.1, 0.95, 1.05); c.bezierCurveTo(0, 0.75, -0.5, 1.3, 0.3, 2.35); c.bezierCurveTo(-1.35, 1.5, -1.05, 0.25, 0.1, 0.5); c.lineTo(-0.8, -0.65); c.bezierCurveTo(-0.05, -1.35, -0.05, -1.9, -0.55, -2.7); c.fill(); }
  c.restore();
}

export class Partitura {
  readonly caja = document.createElement("div"); private cv = document.createElement("canvas"); private guia = document.createElement("i"); private hilos = [document.createElement("i"), document.createElement("i")]; private renglones: Renglon[] = [{ voz: 0, y: 66, r: 8.6, tecla: "" }];
  private W = 1000; private H = 118; private filas = 1;
  constructor() { this.caja.className = "papel"; this.guia.className = "guia"; for (const h of this.hilos) h.className = "corre"; this.caja.append(this.cv, ...this.hilos, this.guia); this.cv.setAttribute("role", "img"); }
  /** El compás trae medida nueva: lleva su número. */
  private cambia(e: Ejercicio, m: number): boolean { return m > 0 && e.medidas[m] !== e.medidas[m - 1]; }
  /** Sitio de un compás: renglón, inicio, ancho y dónde empiezan sus notas. Cada uno ocupa según sus tiempos, para que el pulso se vea parejo. */
  private sitio(e: Ejercicio, m: number): { f: number; x: number; w: number; x0: number } {
    const pf = e.compases.length / this.filas, f = Math.floor(m / pf), cab = this.renglones.length > 1 ? (f ? 44 : 88) : f ? 14 : 58, fijo = (k: number): number => 34 + (this.cambia(e, k) ? (e.compuesto ? 40 : 30) : 0); let libre = this.W - cab - 12, T = 0;
    // En las líneas largas, los compases con dieciseisavos piden más lugar.
    const pesa = (k: number): number => e.medidas[k] * (pf < 4 || e.otra ? 1 : e.compases[k].some((z) => z.fig === "16") ? 1.3 : e.compuesto && e.compases.length > 4 && e.compases[k].length === 1 ? 0.6 : 1);
    for (let k = f * pf; k < (f + 1) * pf; k++) { libre -= fijo(k); T += pesa(k); } let x = cab; for (let k = f * pf; k < m; k++) x += fijo(k) + (pesa(k) * libre) / T; return { f, x, w: fijo(m) + (pesa(m) * libre) / T, x0: x + fijo(m) - 7 };
  }
  private equis(e: Ejercicio, m: number, en: number): number { const q = this.sitio(e, m); return q.x0 + (q.w - (q.x0 - q.x) - 7) * (en / e.medidas[m]); }
  /** Compás que va sonando y punto dentro de él; null la esconde. */
  mover(e: Ejercicio, m: number | null, en = 0): void {
    this.guia.style.opacity = m === null ? "0" : "1"; if (m === null) return; const q = this.sitio(e, m);
    this.guia.style.left = `${(this.equis(e, m, en) / this.W) * 100}%`; this.guia.style.top = `${((q.f * this.H + 8) / (this.H * this.filas)) * 100}%`; this.guia.style.height = `${((this.H - 16) / (this.H * this.filas)) * 100}%`;
  }
  /** El hilo de la nota larga crece mientras se sostiene. Null: ninguna. */
  /** Dónde acabó el último «sostén», para que dos seguidos no se encimen. */
  private letrero = { x: 0, y: -1 };
  correr(e: Ejercicio, voz: 0 | 1, m: number | null, en = 0, hasta = 0): void {
    const h = this.hilos[voz]; h.style.opacity = m === null ? "0" : "1"; if (m === null) return; const ry = this.renglones.find((z) => z.voz === voz)?.y ?? 66; let d = 0; for (; m + d < e.compases.length - 1 && hasta > e.medidas[m + d] + 1e-5; d++) hasta -= e.medidas[m + d]; const q = this.sitio(e, m + d), x = (this.sitio(e, m).f === q.f ? this.equis(e, m, en) : this.equis(e, m + d, 0)) - 7;
    h.style.left = `${(x / this.W) * 100}%`; h.style.width = `${(Math.max(6, this.equis(e, m + d, hasta) - x) / this.W) * 100}%`; h.style.top = `${((q.f * this.H + ry + 20.5) / (this.H * this.filas)) * 100}%`; h.style.height = `${(7 / (this.H * this.filas)) * 100}%`;
  }
  pintar(e: Ejercicio, o: Opciones): void {
    if (o.otra) { const g = e.tresillos ? 12 : 0, y = 62 + g, r = 8.2; this.H = 204 + g * 2; this.renglones = [{ voz: o.arriba, y, r, tecla: o.teclas[0] }, { voz: o.arriba ? 0 : 1, y: y + 90 + g, r, tecla: o.teclas[1] }]; } else { this.H = o.mano ? 142 : 118; this.renglones = [{ voz: 0, y: 66, r: 8.6, tecla: "" }]; }
    const alto = innerWidth / innerHeight < 1.15; const fina = o.otra ? false : e.compases.length > 4 || (e.tercios ? e.vuelta > 12 || (e.compuesto && e.compases.flat().some((x) => x.fig === "16" || (e.vuelta === 12 && x.fig[0] === "8"))) || (e.vuelta === 12 && e.compases.flat().some((x) => x.fig === "16" || x.fig === "qt")) : e.compases.flat().some((x) => x.dur < 0.5)); this.filas = (alto ? 2 : 1) * (fina ? 2 : 1); this.W = o.otra ? (alto ? 640 : 1240) : alto ? 560 : !fina ? 1000 : e.compuesto && e.compases.length > 4 && e.compases.flat().some((x) => x.fig === "16") ? 1400 : 1240;
    // Arriba del tresillo va su 3: el renglón baja un poco para que quepa.
    if (e.tresillos && !o.otra) { this.H += 12; this.renglones[0].y += 12; } const k = 2, H = this.H, c = this.cv.getContext("2d")!; this.cv.width = this.W * k; this.cv.height = H * this.filas * k; c.scale(k, k);
    const n = e.compases.length, R = this.renglones, dos = R.length > 1; c.lineCap = "round"; c.textAlign = "center";
    e.compases.forEach((_, m) => {
      const q = this.sitio(e, m), y0 = q.f * H, primero = !(m % (n / this.filas)), res = o.compas(m);
      if (m === o.actual) { c.fillStyle = "rgba(176,122,36,.2)"; c.fillRect(q.x + 2, y0 + 7, q.w - 4, H - 14); }
      if (res) { c.fillStyle = res === "bien" ? "rgba(31,107,90,.15)" : "rgba(163,50,74,.13)"; c.fillRect(q.x + 2, y0 + 7, q.w - 4, H - 14); }
      c.strokeStyle = TINTA; for (const z of R) { const y = y0 + z.y; c.lineWidth = 1.5; c.beginPath(); c.moveTo(primero ? (dos ? 34 : 10) : q.x, y); c.lineTo(q.x + q.w, y); c.stroke(); }
      // La barra une los dos renglones: las manos van en el mismo compás.
      const ya = y0 + R[0].y - R[0].r * 2.56, yb = y0 + R[R.length - 1].y + R[R.length - 1].r * 2.56;
      c.lineWidth = m === n - 1 ? 5 : 1.8; c.beginPath(); c.moveTo(q.x + q.w - (m === n - 1 ? 2 : 0), ya); c.lineTo(q.x + q.w - (m === n - 1 ? 2 : 0), yb); c.stroke(); if (m === n - 1) { c.lineWidth = 1.5; c.beginPath(); c.moveTo(q.x + q.w - 8, ya); c.lineTo(q.x + q.w - 8, yb); c.stroke(); }
      if (dos && primero) { c.lineWidth = 2.4; c.beginPath(); c.moveTo(34, ya); c.lineTo(34, yb); c.stroke(); for (const z of R) { const y = y0 + z.y; c.globalAlpha = o.sola === (z.voz ? 0 : 1) ? 0.35 : 1; c.fillStyle = z === R[0] ? "#8a4a12" : "#22406f"; c.beginPath(); c.roundRect(6, y - 11, 22, 22, 4); c.fill(); c.fillStyle = "#f3e3bd"; c.font = '700 16px "Alegreya Sans", sans-serif'; c.fillText(z.tecla, 17, y + 5.5); c.globalAlpha = 1; } }
      if (!m || this.cambia(e, m)) for (const z of R) { const y = y0 + z.y, x = m ? q.x + (e.compuesto ? 27 : 23) : dos ? 62 : 34; c.fillStyle = TINTA; c.font = '400 30px "Young Serif", serif'; c.fillText(String(e.medidas[m] * (e.compuesto ? 3 : 1)), x, y - 2); c.fillText(e.compuesto ? "8" : "4", x, y + 23); }
      const mot = o.motivo(m); if (mot) { c.fillStyle = MAL; c.font = '700 16px "Alegreya Sans", sans-serif'; c.fillText(mot, q.x + q.w / 2, y0 + H - 12, q.w - 12); }
      else if (o.ayuda) { c.fillStyle = "rgba(70,38,22,.72)"; c.font = '700 15px "Alegreya Sans", sans-serif'; for (let t = 0; t < e.medidas[m]; t++) c.fillText(String(t + 1), this.equis(e, m, t), y0 + H - 12); }
    });
    this.letrero = { x: 0, y: -1 };
    for (const z of R) { c.globalAlpha = o.sola === (z.voz ? 0 : 1) ? 0.3 : 1; (z.voz ? o.otra! : e.compases).forEach((s, m) => s.forEach((x, i) => this.nota(c, e, m, i, x, s, this.sitio(e, m).f * H + z.y, z, o))); } c.globalAlpha = 1;
  }
  /** Arco de la ligadura, de cabeza a cabeza. Si cambia de renglón, se parte en dos. */
  private arco(c: CanvasRenderingContext2D, x0: number, x1: number, y: number): void { const h = Math.min(11, 6 + (x1 - x0) * 0.05); c.beginPath(); c.moveTo(x0, y); c.bezierCurveTo(x0 + (x1 - x0) * 0.25, y + h, x1 - (x1 - x0) * 0.25, y + h, x1, y); c.bezierCurveTo(x1 - (x1 - x0) * 0.25, y + h - 3.6, x0 + (x1 - x0) * 0.25, y + h - 3.6, x0, y); c.fill(); }
  /** El 3 del tresillo o el 2 del dosillo. Si sus notas van unidas con barra basta el número; si no, lleva corchete. */
  private tresillo(c: CanvasRenderingContext2D, e: Ejercicio, m: number, g: Suceso[], y: number, r: number): void {
    const a = this.equis(e, m, g[0].en) + r * 1.02, b = this.equis(e, m, g[g.length - 1].en) + r * 1.02, x = (a + b) / 2, t = y - r * 5 - 9; c.fillStyle = c.strokeStyle = TINTA; c.font = 'italic 700 16px "Alegreya Sans", sans-serif'; c.textAlign = "center"; c.fillText(g[0].fig.includes("u") ? "2" : "3", x, t + 5);
    if (g.every((z) => z.fig === "8t" || z.fig === "8u")) return; c.lineWidth = 1.5; c.beginPath(); for (const [u, k] of [[a - 9, 1], [b + 9, -1]]) { c.moveTo(u, t + 5); c.lineTo(u, t); c.lineTo(x - k * 9, t); } c.stroke();
  }
  private nota(c: CanvasRenderingContext2D, e: Ejercicio, m: number, i: number, x: Suceso, s: Suceso[], y: number, z: Renglon, o: Opciones): void {
    const r = z.r, plica = 5, est = o.marca(z.voz, m, i), col = est === "bien" || est === "va" ? BIEN : est === "mal" ? MAL : TINTA, px = this.equis(e, m, x.en); if (x.grupo) this.tresillo(c, e, m, s.slice(i, i + x.grupo), y, r); c.fillStyle = c.strokeStyle = col;
    if (!x.suena && !x.viene) { const fr = x.fig.replace(/[tdu]/, ""); if (x.fig.includes("d")) { c.beginPath(); c.arc(px + r * 4, y - r * 0.6, r * 0.3, 0, 7); c.fill(); } silencio(c, fr, x.fig === "wr" ? (this.equis(e, m, 0) + this.equis(e, m, e.medidas[m] - 1)) / 2 : px + (fr === "hr" ? r * 1.5 : 0) + (s[i - 1]?.fig === "8" ? r * 0.9 : 0), y, r); return; }
    const f = x.fig, hueca = f[0] === "w" || f[0] === "h"; cabeza(c, px, y, r, hueca, f[0] === "w");
    if (f.includes("d")) { c.beginPath(); c.arc(px + r * (f[0] === "w" ? 2.4 : 2.1), y - r * 0.7, r * 0.3, 0, 7); c.fill(); }
    if (f[0] !== "w") { c.lineWidth = r * 0.26; c.beginPath(); c.moveTo(px + r * 1.02, y - r * 0.3); c.lineTo(px + r * 1.02, y - r * plica); c.stroke(); }
    // La tecla que toca esta nota, con un color por mano. La ligada no lleva: no se toca.
    if (o.mano && x.suena) { const h = o.mano(m, i); c.save(); c.fillStyle = h.izq ? "#22406f" : "#8a4a12"; c.beginPath(); c.roundRect(px - 9, y + 33, 18, 18, 4); c.fill(); c.fillStyle = "#fbf1d6"; c.font = '700 14px "Alegreya Sans", sans-serif'; c.textAlign = "center"; c.fillText(h.tecla, px, y + 46.5); c.restore(); }
    // Plicas unidas por tiempo: una barra para el octavo y otra más para el dieciseisavo; solas, llevan corchetes.
    const corchea = (z: Suceso): boolean => z.fig[0] === "8" || z.fig[0] === "1";
    if (corchea(x)) {
      const T = Math.floor(x.en), de = (k: number): boolean => !!s[k] && (s[k].suena || !!s[k].viene) && corchea(s[k]) && Math.floor(s[k].en) === T, doble = (k: number): boolean => de(k) && s[k].fig[0] === "1";
      const barra = (x0: number, x1: number, n: number): void => { c.fillStyle = TINTA; c.fillRect(x0 + r * 0.9, y - r * (5.1 - n * 1.15), x1 - x0 + r * 0.25, r * 0.72); };
      if (de(i + 1)) { const x2 = this.equis(e, m, s[i + 1].en); barra(px, x2, 0); if (doble(i) && doble(i + 1)) barra(px, x2, 1); }
      if (doble(i) && !doble(i - 1) && !doble(i + 1)) { if (de(i - 1)) barra(px - r * 1.5, px, 1); else if (de(i + 1)) barra(px, px + r * 1.5, 1); }
      if (!de(i - 1) && !de(i + 1)) for (let n = 0; n < (f[0] === "1" ? 2 : 1); n++) { const t = y - r * (5 - n * 1.2), a = px + r * 1.02; c.beginPath(); c.moveTo(a, t); c.bezierCurveTo(a + r * 0.2, t + r * 1.4, a + r * 1.9, t + r * 1.7, a + r * 1.1, t + r * 3.5); c.bezierCurveTo(a + r * 1.4, t + r * 2.2, a + r * 0.5, t + r * 1.7, a, t + r * 1.5); c.fill(); }
    }
    if (x.liga) {
      const m2 = s[i + 1] ? m : m + 1, x2 = this.equis(e, m2, s[i + 1]?.en ?? 0), a = this.sitio(e, m), b = this.sitio(e, m2), y1 = y + r * 1.15; c.fillStyle = col;
      if (a.f === b.f) this.arco(c, px + r * 0.35, x2 - r * 0.35, y1); else { this.arco(c, px + r * 0.35, a.x + a.w - 4, y1); this.arco(c, b.x + 4, x2 - r * 0.35, y1 + (b.f - a.f) * this.H); }
    }
    // La ligada no se toca: su duración y su aviso van con la nota que se tocó.
    if (x.viene) return;
    // «Sostén»: en las largas, mientras hay ayuda; antes de un silencio, siempre, porque ahí está lo difícil.
    const n = e.compases.length, tramos: { f: number; x0: number; x1: number }[] = [];
    for (let k = m, de = x.en, falta = x.son; falta > 1e-5 && k < n; k++) {
      const u = Math.min(falta, e.medidas[k] - de), q = this.sitio(e, k), x1 = this.equis(e, k, de + u), ya = tramos[tramos.length - 1]; falta -= u;
      if (ya && ya.f === q.f) ya.x1 = x1; else tramos.push({ f: q.f, x0: this.equis(e, k, de) - 5, x1 }); de = 0;
    }
    const fin = tramos[0].x1, ult = tramos.length - 1;
    if ((x.corta || (o.ayuda && (x.son >= 2 || x.ata > 0 || x.sincopa > 0))) && !est) { c.save(); c.fillStyle = "#8a4a12"; c.font = '700 15px "Alegreya Sans", sans-serif'; c.textAlign = "left"; if (x.dur >= 2) c.fillText(o.sosten, px + r * (f.includes("d") ? 2.9 : 1.9), y - r * 1.9); else { c.textAlign = "center"; const w = c.measureText(o.sosten).width, k = this.letrero, cx = Math.max(px + 10, (px + Math.min(fin, px + 90)) / 2, k.y === y ? k.x + w / 2 + 5 : 0); this.letrero = { x: cx + w / 2, y }; c.fillText(o.sosten, cx, y - r * 5 - (e.tresillos ? 20 : 7)); } c.restore(); }
    // Hilo de duración: de ayuda al principio, y después como respuesta de lo que se tejió. Con ligadura es uno solo, aunque cruce la barra.
    if (o.ayuda || est || x.corta) tramos.forEach((q, k) => {
      const yy = y + (q.f - tramos[0].f) * this.H, hasta = q.x1 - (k < ult ? 0 : x.corta ? 11 : 15); c.lineWidth = 5; c.strokeStyle = est === "bien" ? BIEN : est === "mal" ? MAL : "rgba(120,72,34,.38)"; c.beginPath(); c.moveTo(q.x0, yy + 24); c.lineTo(Math.max(q.x0 + 5, hasta), yy + 24); c.stroke();
      // Tope: aquí se suelta.
      if (x.corta && k === ult) { c.lineWidth = 3; if (!est) c.strokeStyle = "#8a4a12"; c.beginPath(); c.moveTo(hasta + 2, yy + 16); c.lineTo(hasta + 2, yy + 31); c.stroke(); }
    });
  }
}
