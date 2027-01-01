// La partitura de arriba: cuatro compases, con cada nota colocada según el tiempo en que suena.
import type { Ejercicio, Suceso } from "./ritmos";
/** «va» es una nota larga que todavía se está sosteniendo. */
export type Marca = "bien" | "mal" | "va" | "";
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
  readonly caja = document.createElement("div"); private cv = document.createElement("canvas"); private guia = document.createElement("i"); private hilo = document.createElement("i");
  private W = 1000; private H = 118; private filas = 1;
  constructor() { this.caja.className = "papel"; this.guia.className = "guia"; this.hilo.className = "corre"; this.caja.append(this.cv, this.hilo, this.guia); this.cv.setAttribute("role", "img"); }
  /** Sitio de un compás: renglón, inicio y ancho. */
  private sitio(m: number, n: number): { f: number; x: number; w: number } { const pf = n / this.filas, f = Math.floor(m / pf), cab = f ? 14 : 58; return { f, x: cab + (m - f * pf) * ((this.W - cab - 12) / pf), w: (this.W - cab - 12) / pf }; }
  private equis(e: Ejercicio, m: number, en: number): number { const q = this.sitio(m, e.compases.length); return q.x + 27 + (q.w - 34) * (en / e.tiempos); }
  /** Compás que va sonando y punto dentro de él; null la esconde. */
  mover(e: Ejercicio, m: number | null, en = 0): void {
    this.guia.style.opacity = m === null ? "0" : "1"; if (m === null) return; const q = this.sitio(m, e.compases.length);
    this.guia.style.left = `${(this.equis(e, m, en) / this.W) * 100}%`; this.guia.style.top = `${((q.f * this.H + 8) / (this.H * this.filas)) * 100}%`; this.guia.style.height = `${((this.H - 16) / (this.H * this.filas)) * 100}%`;
  }
  /** El hilo de la nota larga crece mientras se sostiene. Null: ninguna. */
  correr(e: Ejercicio, m: number | null, en = 0, hasta = 0): void {
    this.hilo.style.opacity = m === null ? "0" : "1"; if (m === null) return; const q = this.sitio(m, e.compases.length), x = this.equis(e, m, en) - 7;
    this.hilo.style.left = `${(x / this.W) * 100}%`; this.hilo.style.width = `${(Math.max(6, this.equis(e, m, hasta) - x) / this.W) * 100}%`; this.hilo.style.top = `${((q.f * this.H + 83.5) / (this.H * this.filas)) * 100}%`; this.hilo.style.height = `${(7 / (this.H * this.filas)) * 100}%`;
  }
  pintar(e: Ejercicio, o: { ayuda: boolean; sosten: string; actual: number; motivo: (m: number) => string; marca: (m: number, i: number) => Marca; compas: (m: number) => Marca }): void {
    const alto = innerWidth / innerHeight < 1.15; const fina = e.compases.flat().some((x) => x.dur < 0.5); this.filas = (alto ? 2 : 1) * (fina ? 2 : 1); this.W = alto ? 560 : fina ? 1240 : 1000; const k = 2, H = this.H, c = this.cv.getContext("2d")!; this.cv.width = this.W * k; this.cv.height = H * this.filas * k; c.scale(k, k);
    const n = e.compases.length, r = 8.6; c.lineCap = "round"; c.textAlign = "center";
    e.compases.forEach((s, m) => {
      const q = this.sitio(m, n), y0 = q.f * H, y = y0 + 66, res = o.compas(m);
      if (m === o.actual) { c.fillStyle = "rgba(176,122,36,.2)"; c.fillRect(q.x + 2, y0 + 7, q.w - 4, H - 14); }
      if (res) { c.fillStyle = res === "bien" ? "rgba(31,107,90,.15)" : "rgba(163,50,74,.13)"; c.fillRect(q.x + 2, y0 + 7, q.w - 4, H - 14); }
      c.strokeStyle = TINTA; c.lineWidth = 1.5; c.beginPath(); c.moveTo(m % (n / this.filas) ? q.x : 10, y); c.lineTo(q.x + q.w, y); c.stroke();
      c.lineWidth = m === n - 1 ? 5 : 1.8; c.beginPath(); c.moveTo(q.x + q.w - (m === n - 1 ? 2 : 0), y - 22); c.lineTo(q.x + q.w - (m === n - 1 ? 2 : 0), y + 22); c.stroke(); if (m === n - 1) { c.lineWidth = 1.5; c.beginPath(); c.moveTo(q.x + q.w - 8, y - 22); c.lineTo(q.x + q.w - 8, y + 22); c.stroke(); }
      if (!m) { c.fillStyle = TINTA; c.font = '400 30px "Young Serif", serif'; c.fillText(e.compas[0], 34, y - 2); c.fillText("4", 34, y + 23); }
      const mot = o.motivo(m); if (mot) { c.fillStyle = MAL; c.font = '700 16px "Alegreya Sans", sans-serif'; c.fillText(mot, q.x + q.w / 2, y0 + H - 12, q.w - 12); }
      else if (o.ayuda) { c.fillStyle = "rgba(70,38,22,.72)"; c.font = '700 15px "Alegreya Sans", sans-serif'; for (let t = 0; t < e.tiempos; t++) c.fillText(String(t + 1), this.equis(e, m, t), y0 + H - 12); }
      s.forEach((x, i) => this.nota(c, e, m, i, x, s, y, r, o));
    });
  }
  private nota(c: CanvasRenderingContext2D, e: Ejercicio, m: number, i: number, x: Suceso, s: Suceso[], y: number, r: number, o: { ayuda: boolean; sosten: string; marca: (m: number, i: number) => Marca }): void {
    const est = o.marca(m, i), col = est === "bien" || est === "va" ? BIEN : est === "mal" ? MAL : TINTA, px = this.equis(e, m, x.en); c.fillStyle = c.strokeStyle = col;
    if (!x.suena) { silencio(c, x.fig, x.fig === "wr" ? (this.equis(e, m, 0) + this.equis(e, m, e.tiempos - 1)) / 2 : px + (x.fig === "hr" ? r * 1.5 : 0) + (s[i - 1]?.fig === "8" ? r * 0.9 : 0), y, r); return; }
    const f = x.fig, hueca = f[0] === "w" || f[0] === "h"; cabeza(c, px, y, r, hueca, f === "w");
    if (f.includes("d")) { c.beginPath(); c.arc(px + r * 2.1, y - r * 0.7, r * 0.3, 0, 7); c.fill(); }
    if (f !== "w") { c.lineWidth = r * 0.26; c.beginPath(); c.moveTo(px + r * 1.02, y - r * 0.3); c.lineTo(px + r * 1.02, y - r * 5); c.stroke(); }
    // Plicas unidas por tiempo: una barra para el octavo y otra más para el dieciseisavo; solas, llevan corchetes.
    if (x.dur < 1) {
      const T = Math.floor(x.en), de = (k: number): boolean => !!s[k] && s[k].suena && s[k].dur < 1 && Math.floor(s[k].en) === T, doble = (k: number): boolean => de(k) && s[k].dur === 0.25;
      const barra = (x0: number, x1: number, n: number): void => { c.fillStyle = TINTA; c.fillRect(x0 + r * 0.9, y - r * (5.1 - n * 1.15), x1 - x0 + r * 0.25, r * 0.72); };
      if (de(i + 1)) { const x2 = this.equis(e, m, s[i + 1].en); barra(px, x2, 0); if (doble(i) && doble(i + 1)) barra(px, x2, 1); }
      if (doble(i) && !doble(i - 1) && !doble(i + 1)) { if (de(i - 1)) barra(px - r * 1.5, px, 1); else if (de(i + 1)) barra(px, px + r * 1.5, 1); }
      if (!de(i - 1) && !de(i + 1)) for (let n = 0; n < (x.dur === 0.25 ? 2 : 1); n++) { const t = y - r * (5 - n * 1.2), a = px + r * 1.02; c.beginPath(); c.moveTo(a, t); c.bezierCurveTo(a + r * 0.2, t + r * 1.4, a + r * 1.9, t + r * 1.7, a + r * 1.1, t + r * 3.5); c.bezierCurveTo(a + r * 1.4, t + r * 2.2, a + r * 0.5, t + r * 1.7, a, t + r * 1.5); c.fill(); }
    }
    // «Sostén»: en las largas, mientras hay ayuda; antes de un silencio, siempre, porque ahí está lo difícil.
    const fin = this.equis(e, m, x.en + x.dur);
    if ((x.corta || (o.ayuda && x.dur >= 2)) && !est) { c.save(); c.fillStyle = "#8a4a12"; c.font = '700 15px "Alegreya Sans", sans-serif'; c.textAlign = "left"; if (x.dur >= 2) c.fillText(o.sosten, px + r * 1.9, y - r * 1.9); else { c.textAlign = "center"; c.fillText(o.sosten, Math.max(px + 10, (px + fin) / 2), y - r * 5 - 7); } c.restore(); }
    // Hilo de duración: de ayuda al principio, y después como respuesta de lo que se tejió.
    if (o.ayuda || est || x.corta) { const hasta = fin - (x.corta ? 11 : 15); c.lineWidth = 5; c.strokeStyle = est === "bien" ? BIEN : est === "mal" ? MAL : "rgba(120,72,34,.38)"; c.beginPath(); c.moveTo(px - 5, y + 21); c.lineTo(Math.max(px, hasta), y + 21); c.stroke();
      // Tope: aquí se suelta.
      if (x.corta) { c.lineWidth = 3; if (!est) c.strokeStyle = "#8a4a12"; c.beginPath(); c.moveTo(hasta + 2, y + 13); c.lineTo(hasta + 2, y + 28); c.stroke(); } }
  }
}
