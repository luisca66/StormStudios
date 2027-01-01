// La cámara: encuadres fijos para cada momento y, encima, la vista libre del alumno. Gira alrededor de un punto del
// telar; la distancia se mide contra su contorno, así al rodearlo no se mete entre los postes salvo que alguien se acerque.
import * as THREE from "three";
import { SUELO } from "./taller";

export type Encuadre = "sala" | "asiento" | "tela" | "larga";
export type Vista = "asiento" | "tarjetas" | "lanzadera" | "tela" | "costado" | "detras";
export const VISTAS: Vista[] = ["asiento", "tarjetas", "lanzadera", "tela", "costado", "detras"];
/** Esféricas alrededor de `m`; `sx` y `sy` corren el centro de la imagen para dejar lugar a los textos. */
interface Toma { m: THREE.Vector3; az: number; el: number; r: number; f: number; sx: number; sy: number }
/** Lo que eligió el alumno: `z` = 1 queda justo fuera del telar. */
interface Libre { m: THREE.Vector3; az: number; el: number; z: number; sx: number; sy: number }

const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z), lim = (x: number, a: number, b: number): number => Math.min(b, Math.max(a, x)), vuelta = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
const TOPE = 1.48, CUARTO = new THREE.Box3(V(-6.3, SUELO + 0.22, -6.7), V(7.9, 6.3, 12.9)), MIRA = new THREE.Box3(V(-2.7, -1.9, -4.7), V(2.7, 5.9, 4.6)), GUARDA = "telar.vista";
const hacia = (az: number, el: number): THREE.Vector3 => V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
function desde(p: THREE.Vector3, m: THREE.Vector3, f: number): Toma { const d = p.clone().sub(m), r = d.length(); return { m, az: Math.atan2(d.x, d.z), el: Math.asin(d.y / r), r, f, sx: 0, sy: 0 }; }
/** Distancia desde `m` hasta quedar fuera del telar en esa dirección, con esquinas redondas. */
function contorno(m: THREE.Vector3, d: THREE.Vector3): number {
  const a = Math.max(0.8, d.x > 0 ? 4.8 - m.x : 4.8 + m.x), b = Math.max(0.8, d.y > 0 ? 6.6 - m.y : 2.6 + m.y), c = Math.max(0.8, d.z > 0 ? 2.65 - m.z : 6.5 + m.z);
  return ((d.x / a) ** 4 + (d.y / b) ** 4 + (d.z / c) ** 4) ** -0.25;
}

/** Al bajar hasta el suelo la cámara resbala por él en vez de acercarse. */
function ojo(p: THREE.Vector3, m: THREE.Vector3, az: number, el: number, r: number): THREE.Vector3 { p.copy(hacia(az, el)).multiplyScalar(r).add(m); p.y = lim(p.y, CUARTO.min.y, CUARTO.max.y); return p; }

export class Camara {
  readonly cam = new THREE.PerspectiveCamera(50, 1, 0.05, 60);
  /** Ya no se mueve: el fondo se puede reutilizar. */
  quieta = false;
  private toma: Toma = desde(V(5, 2, 9), V(0, 0, 0), 40); private modo: Encuadre = "sala"; private libres = new Map<Encuadre, Libre>(); private ritmo = 2.4; private cual = 0; private salto = false;

  /** `cajas` son las maderas gruesas donde la cámara no se debe quedar parada. */
  constructor(private cajas: THREE.Box3[]) {
    try { const g = JSON.parse(localStorage.getItem(GUARDA) ?? "null") as { m: number[]; az: number; el: number; z: number } | null; if (g && [...g.m, g.az, g.el, g.z].every(Number.isFinite) && g.m.length === 3) this.libres.set("asiento", { m: V(g.m[0], g.m[1], g.m[2]).clamp(MIRA.min, MIRA.max), az: g.az, el: lim(g.el, -TOPE, TOPE), z: lim(g.z, 0.12, 6), sx: 0, sy: 0 }); } catch { /* sin almacenamiento */ }
  }
  get encuadre(): Encuadre { return this.modo; }
  /** Al cambiar de momento manda el encuadre fijo; solo la vista para tejer se conserva. */
  set encuadre(e: Encuadre) { if (e !== this.modo && e !== "asiento") this.libres.delete(e); this.modo = e; this.toma.az = vuelta(this.toma.az); const l = this.libres.get(e); if (l) l.az = this.toma.az + vuelta(l.az - this.toma.az); this.ritmo = e === "asiento" ? 2.4 : 1.7; }
  /** El alumno cambió la vista de este momento. */
  get movida(): boolean { return this.libres.has(this.modo); }

  private fija(e: Encuadre): Toma {
    const a = this.cam.aspect, alto = Math.max(1, 1.5 / a), ancha = a > 1.15;
    if (e === "asiento") return desde(V(0, 2.06, 2.62 * Math.max(1, 1.18 / a) ** 0.9), V(0, 0.2, -0.34), Math.min(84, 55 * alto ** 0.42));
    if (e === "tela") return desde(V(0, 1.5, 1.9), V(0, -0.1, 0.85), 52 * alto ** 0.5);
    if (e === "larga") return ancha ? desde(V(-0.9, 3.7, 7.4 * alto), V(-1.35, -0.5, 1.2), 46) : desde(V(0, 3.9, Math.min(12.6, 7.4 * alto)), V(0, -1.7, 0.6), 46 + Math.max(0, alto - 1.7) * 11);
    return ancha ? desde(V(4.6, 1.5, 12.4), V(-2.5, 1.75, 0), 42) : desde(V(2.6, 1.6, 12.5), V(0, -0.6, 0), 50);
  }
  private destino(): Toma {
    const f = this.fija(this.modo), l = this.libres.get(this.modo); if (!l) return f;
    const d = hacia(l.az, l.el), m = l.m; let r = Math.max(0.45, l.z * contorno(m, d));
    // Dentro del cuarto, y nunca parada adentro de una viga.
    let pared = Infinity; for (const k of ["x", "z"] as const) if (Math.abs(d[k]) > 1e-5) pared = Math.min(pared, ((d[k] > 0 ? CUARTO.max[k] : CUARTO.min[k]) - m[k]) / d[k]);
    const p = V(0, 0, 0), choca = (x: number): boolean => { ojo(p, m, l.az, l.el, x); return this.cajas.some((c) => c.containsPoint(p)); }; r = Math.min(r, pared);
    if (choca(r)) for (let i = 1; i < 60; i++) { if (r + i * 0.04 < pared && !choca(r + i * 0.04)) { r += i * 0.04; break; } if (r - i * 0.04 > 0.4 && !choca(r - i * 0.04)) { r -= i * 0.04; break; } }
    return { m, az: l.az, el: l.el, r, f: f.f, sx: l.sx, sy: l.sy };
  }
  /** La vista libre de este momento; la primera vez parte de donde está el encuadre, sin brincos. */
  private libre(): Libre {
    this.ritmo = 14; let l = this.libres.get(this.modo); if (l) return l; const q = this.fija(this.modo); q.az = this.toma.az + vuelta(q.az - this.toma.az);
    // En portada y pausa el telar está a un lado: se gira alrededor de él y la imagen conserva su lugar.
    if (this.modo === "sala" || this.modo === "larga") {
      const c = V(0, this.modo === "sala" ? 1.3 : 0.4, this.modo === "sala" ? -0.8 : 0.4), ojo = hacia(q.az, q.el).multiplyScalar(q.r).add(q.m), k = new THREE.PerspectiveCamera(q.f, this.cam.aspect, 0.05, 60); k.position.copy(ojo); k.lookAt(q.m); k.updateMatrixWorld(); k.updateProjectionMatrix();
      const n = c.clone().project(k), t = desde(ojo, c, q.f); l = { m: c, az: this.toma.az + vuelta(t.az - this.toma.az), el: t.el, z: t.r / contorno(c, hacia(t.az, t.el)), sx: n.x, sy: n.y };
    } else l = { m: q.m, az: q.az, el: q.el, z: q.r / contorno(q.m, hacia(q.az, q.el)), sx: 0, sy: 0 };
    this.libres.set(this.modo, l); return l;
  }
  private guardar(): void { if (this.modo !== "asiento") return; try { const l = this.libres.get("asiento"); if (l) localStorage.setItem(GUARDA, JSON.stringify({ m: l.m.toArray(), az: vuelta(l.az), el: l.el, z: l.z })); else localStorage.removeItem(GUARDA); } catch { /* sin almacenamiento */ } }
  /** Gira en radianes. */
  girar(az: number, el: number): void { const l = this.libre(); l.az += az; l.el = lim(l.el + el, -TOPE, TOPE); this.guardar(); }
  private ejes(l: Libre): [THREE.Vector3, THREE.Vector3] { const d = hacia(l.az, l.el), x = V(Math.cos(l.az), 0, -Math.sin(l.az)); return [x, d.cross(x)]; }
  /** Acerca (`k` < 1) o aleja, hacia el punto de la pantalla (−1 a 1) donde está el cursor. */
  acercar(k: number, nx = 0, ny = 0): void {
    const l = this.libre(), z = lim(l.z * k, 0.12, 6), q = z / l.z, [x, y] = this.ejes(l), h = this.toma.r * Math.tan((this.toma.f * Math.PI) / 360) * (1 - q); l.z = z;
    l.m.addScaledVector(x, (nx - l.sx) * h * this.cam.aspect).addScaledVector(y, (ny - l.sy) * h).clamp(MIRA.min, MIRA.max); this.guardar();
  }
  /** Recorre el telar sin girar; en alturas de pantalla. */
  correr(dx: number, dy: number): void { const l = this.libre(), [x, y] = this.ejes(l), h = this.toma.r * Math.tan((this.toma.f * Math.PI) / 360) * 2; l.m.addScaledVector(x, -dx * h).addScaledVector(y, dy * h).clamp(MIRA.min, MIRA.max); this.guardar(); }
  /** Regresa al encuadre de siempre. */
  casa(): void { this.libres.delete(this.modo); this.cual = 0; this.toma.az = vuelta(this.toma.az); this.ritmo = 3.2; this.guardar(); }
  /** La siguiente vista con nombre, para tejer. */
  siguiente(): Vista {
    if (!this.movida) this.cual = 0; this.cual = (this.cual + 1) % VISTAS.length; const v = VISTAS[this.cual]; if (v === "asiento") { this.casa(); return v; }
    const [p, m] = ({ tarjetas: [V(1.5, 2.25, 1.35), V(0, 1.62, -1.2)], lanzadera: [V(-2.15, 1.0, 1.25), V(0.35, 0.18, -0.3)], tela: [V(0, 3.5, 1.25), V(0, -0.1, 0.72)], costado: [V(6.5, 2.5, 4.9), V(0, 1.35, -0.9)], detras: [V(-2.9, 3.6, -6.6), V(0, 1.1, -2.2)] } as Record<Exclude<Vista, "asiento">, [THREE.Vector3, THREE.Vector3]>)[v], t = desde(p, m, 0);
    this.libre(); this.libres.set(this.modo, { m, az: this.toma.az + vuelta(t.az - this.toma.az), el: t.el, z: t.r / contorno(m, hacia(t.az, t.el)), sx: 0, sy: 0 }); this.ritmo = 3.2; this.guardar(); return v;
  }

  directo(): void { const q = this.destino(); this.toma = { ...q, m: q.m.clone() }; this.salto = true; }
  /** Avanza hacia su destino. Devuelve true si la imagen cambió al quedarse quieta. */
  cuadro(dt: number): boolean {
    const q = this.destino(), c = this.toma, k = 1 - Math.exp(-dt * this.ritmo), va = (a: number, b: number): number => a + (b - a) * k; let cambio = this.salto; this.salto = false;
    const lejos = Math.max(c.m.distanceTo(q.m), Math.abs(c.r - q.r), Math.abs(c.az - q.az) * q.r, Math.abs(c.el - q.el) * q.r, Math.abs(c.f - q.f) * 0.1, Math.abs(c.sx - q.sx), Math.abs(c.sy - q.sy)); this.quieta = lejos < 0.006;
    if (this.quieta) { if (lejos > 0) { cambio = true; this.toma = { ...q, m: q.m.clone() }; } } else { c.m.lerp(q.m, k); c.az = va(c.az, q.az); c.el = va(c.el, q.el); c.r = va(c.r, q.r); c.f = va(c.f, q.f); c.sx = va(c.sx, q.sx); c.sy = va(c.sy, q.sy); }
    const t = this.toma, g = this.cam; ojo(g.position, t.m, t.az, t.el, t.r); g.fov = t.f; g.lookAt(t.m);
    const w = 1000 * g.aspect; if (t.sx || t.sy) g.setViewOffset(w, 1000, (-t.sx * w) / 2, t.sy * 500, w, 1000); else if (g.view) g.clearViewOffset(); g.updateProjectionMatrix(); return cambio;
  }
}
