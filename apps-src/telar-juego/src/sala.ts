// La presentación de las sedas terminadas: el gran sultán las desenrolla una por una y las presume.
import * as THREE from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { brillo, reflejos, type Materiales } from "./taller";
import { pinturaHD } from "./seda";
import { ANCHO_SEDA, LARGO_SEDA, Seda } from "./tejido";
import { Sultan, type Gesto } from "./sultan";
import { palacio, type Palacio } from "./palacio";

type V3 = [number, number, number];
interface Toma { p: V3; m: V3; f: number; w: number; /** Profundidad de campo. */ a: number }
/** En qué va la presentación; la interfaz cambia con esto. */
export type Fase = "llega" | "titulo" | "cerca" | "elogio" | "final" | "libre";

const ALTO = 5.2, FILA = -3.05, SITIO = new THREE.Vector3(-2.38, 0, 0.85), FRENTE_S = new THREE.Vector3(0, 0, 2.1);
const suave = (x: number): number => { const k = Math.min(1, Math.max(0, x)); return k * k * k * (k * (k * 6 - 15) + 10); }, lim = (x: number, a: number, b: number): number => Math.min(b, Math.max(a, x)), mez = (a: number, b: number, k: number): number => a + (b - a) * k;
/** Lo que la cámara visita de cerca en cada seda: de 0 a 1, de izquierda a derecha y de arriba abajo. */
const DETALLES: [number, number][][] = [
  [[0.38, 0.535], [0.62, 0.185], [0.25, 0.85]], [[0.42, 0.245], [0.5, 0.1], [0.34, 0.835]], [[0.43, 0.575], [0.5, 0.325], [0.43, 0.85]], [[0.33, 0.185], [0.5, 0.385], [0.25, 0.78]],
  [[0.5, 0.315], [0.47, 0.215], [0.45, 0.9]], [[0.5, 0.245], [0.28, 0.715], [0.5, 0.875]], [[0.73, 0.255], [0.41, 0.215], [0.3, 0.86]], [[0.5, 0.285], [0.76, 0.455], [0.72, 0.895]],
];

/** Desenfoque de lente: un solo paso, con las muestras en espiral. */
const LENTE = /* glsl */ `
  uniform sampler2D tC, tZ; uniform vec2 uPx; uniform float uN, uF, uFoco, uAp; varying vec2 v;
  float lejos(vec2 q) { float z = texture2D(tZ, q).r * 2.0 - 1.0; return 2.0 * uN * uF / (uF + uN - z * (uF - uN)); }
  float borroso(float z) { return clamp(uAp * abs(z - uFoco) / z, 0.0, 1.0); }
  void main() {
    float z0 = lejos(v), c0 = borroso(z0); vec3 s = texture2D(tC, v).rgb; float w = 1.0; if (uAp > 0.02) for (int i = 1; i < TAPS; i++) { float r = sqrt(float(i) / float(TAPS)), a = float(i) * 2.39996; vec2 q = v + vec2(cos(a), sin(a)) * r * uPx * 15.0; float z = lejos(q), c = borroso(z); if (z > z0) c = min(c, c0 * 1.6); float k = smoothstep(r - 0.12, r + 0.02, c); s += min(texture2D(tC, q).rgb, vec3(9.0)) * k; w += k; }
    gl_FragColor = vec4(s / w, 1.0); }`;
const FINAL = /* glsl */ `
  uniform sampler2D tC; uniform float uT, uVelo; uniform vec2 uUno; varying vec2 v;
  vec3 m(vec2 q) { vec3 c = texture2D(tC, q).rgb; return c / (1.0 + dot(c, vec3(0.3, 0.58, 0.12))); } float l(vec3 c) { return sqrt(dot(c, vec3(0.3, 0.58, 0.12))); }
  // Alisa los bordes con escalones sin tocar el interior de la tela.
  vec3 liso() {
    vec3 a = m(v); float M = l(a), nw = l(m(v + vec2(-1.0, 1.0) * uUno)), ne = l(m(v + uUno)), sw = l(m(v - uUno)), se = l(m(v + vec2(1.0, -1.0) * uUno)), lo = min(M, min(min(nw, ne), min(sw, se))), hi = max(M, max(max(nw, ne), max(sw, se)));
    if (hi - lo > max(0.05, hi * 0.16)) { vec2 d = vec2(-((nw + ne) - (sw + se)), (nw + sw) - (ne + se)); float r = max((nw + ne + sw + se) * 0.03125, 0.0078); d = clamp(d / (min(abs(d.x), abs(d.y)) + r), -8.0, 8.0) * uUno; vec3 p = 0.5 * (m(v - d / 6.0) + m(v + d / 6.0)), q = p * 0.5 + 0.25 * (m(v - d * 0.5) + m(v + d * 0.5)); float k = l(q); a = k < lo || k > hi ? p : q; }
    return a / max(0.02, 1.0 - dot(a, vec3(0.3, 0.58, 0.12)));
  }
  void main() {
    vec2 d = v - 0.5; vec3 c = liso(); c *= mix(1.0, 0.36, smoothstep(0.3, 0.92, length(d * vec2(1.0, 0.9)))) * uVelo * 0.8;
    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    vec3 o = gl_FragColor.rgb; o = mix(vec3(dot(o, vec3(0.3, 0.58, 0.12))), o, 1.34); o = clamp(o, 0.0, 1.0); o = mix(o, o * o * (3.0 - 2.0 * o), 0.55); gl_FragColor.rgb = o;
    float g = fract(sin(dot(gl_FragCoord.xy + fract(uT) * 61.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5; gl_FragColor.rgb += g * 0.014; }`;
const V2 = "varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";

/** Resorte crítico para la cámara: nunca corta ni frena de golpe. */
class Riel { v = 0; constructor(public x: number) {} a(meta: number, w: number, dt: number): number { const e = Math.exp(-w * dt), d = this.x - meta, q = (this.v + w * d) * dt; this.v = (this.v - w * q) * e; this.x = meta + (d + q) * e; return this.x; } pon(x: number): void { this.x = x; this.v = 0; } }

export class Sala {
  private escena = new THREE.Scene(); private cam = new THREE.PerspectiveCamera(38, 1, 0.03, 90); private pal: Palacio; readonly sultan = new Sultan(); private sedas: Seda[] = []; niveles: number[] = [];
  private sol = new THREE.SpotLight("#ffd6a2", 190, 34, 0.5, 0.7, 1.75); private petalos: THREE.InstancedMesh; private polvo: THREE.Points; private lluvia = 0; private semillas: number[][] = [];
  private rt: THREE.WebGLRenderTarget; private rl: THREE.WebGLRenderTarget; private bloom: UnrealBloomPass; private lente: FullScreenQuad; private fin: FullScreenQuad; private ul: Record<string, THREE.IUniform>; private uf: Record<string, THREE.IUniform>;
  private rp = [0, 5.4, 15].map((x) => new Riel(x)); private rm = [0, 3, 0].map((x) => new Riel(x)); private rf = new Riel(38); private ra = new Riel(0.2); private rw = new Riel(2);
  private mov: { de: THREE.Vector3; a: THREE.Vector3; t: number; dur: number; espera: number; sale: boolean }[] = []; private vistas = new Set<number>(); private cae = 0; private onda = 0; private luces: number[] = [];
  act = 0; private previa = -1; private t = 0; private reloj = 0; fase: Fase = "llega"; private camina = SITIO.clone(); private escala = 1; private ligera = false; private detalle = false; private lentos = 0; private terminado = false;
  /** Cuando la persona toma la cámara: punto de la seda que mira, distancia y giro. */
  libre: { x: number; y: number; d: number; az: number; el: number } | null = null;
  alCambiar: ((f: Fase, k: number) => void) | null = null; alSonar: ((que: "palma" | "cae" | "llega" | "llueve", dur?: number) => void) | null = null;

  constructor(private gl: THREE.WebGLRenderer, private mat: Materiales) {
    const { escena } = this; escena.background = new THREE.Color("#04060f"); escena.fog = new THREE.Fog("#0b0d1c", 13, 46); escena.environment = reflejos(gl); escena.environmentIntensity = 0.5; this.pal = palacio(mat); escena.add(this.pal.g, this.sultan.g);
    const { sol } = this; sol.position.set(-3.4, 7.4, 5.5); sol.target.position.set(-0.8, 1.6, 0.2); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.camera.near = 2; sol.shadow.camera.far = 18; sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.014; sol.shadow.radius = 3;
    const luna = new THREE.DirectionalLight("#7f9dff", 1.5); luna.position.set(5, 6, -7); const lam = new THREE.PointLight("#ff9646", 26, 16, 1.7); lam.position.set(5.4, 4.2, 3.4); const ras = new THREE.PointLight("#ffb070", 9, 9, 1.8); ras.position.set(-5.4, 2, 2.6); escena.add(sol, sol.target, luna, lam, ras, new THREE.HemisphereLight("#6f7cb8", "#54301c", 0.62));
    // Pétalos de rosa para el final y polvo de oro en el aire.
    const pe = new THREE.PlaneGeometry(0.085, 0.105, 4, 4), pp = pe.attributes.position; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i) / 0.0425, y = pp.getY(i) / 0.0525; pp.setX(i, pp.getX(i) * Math.sqrt(Math.max(0.06, 1 - y * y * 0.8)) * (1 - Math.max(0, -y) * 0.35)); pp.setZ(i, (x * x + y * y) * 0.016); } pe.computeVertexNormals(); this.petalos = new THREE.InstancedMesh(pe, new THREE.MeshStandardMaterial({ roughness: 0.6, side: THREE.DoubleSide, emissive: "#3a0410", emissiveIntensity: 0.5 }), 420); this.petalos.frustumCulled = false; this.petalos.visible = false; const co = new THREE.Color();
    for (let i = 0; i < 420; i++) { this.semillas.push([Math.random(), Math.random(), Math.random(), Math.random(), Math.random()]); this.petalos.setColorAt(i, co.set(["#b3122e", "#d83a52", "#8c0d22", "#eab04a", "#f2d9c4"][i % 5])); } escena.add(this.petalos);
    const g = new THREE.BufferGeometry(), q = new Float32Array(260 * 3); for (let i = 0; i < 260; i++) { q[i * 3] = (Math.random() - 0.5) * 16; q[i * 3 + 1] = Math.random() * 6.5; q[i * 3 + 2] = Math.random() * 9 - 3; } g.setAttribute("position", new THREE.BufferAttribute(q, 3)); this.polvo = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.032, map: brillo("255,206,130"), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })); this.polvo.frustumCulled = false; escena.add(this.polvo);
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) }); this.rl = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }); this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.2, 0.55, 1.6);
    this.ul = { tC: { value: this.rt.texture }, tZ: { value: this.rt.depthTexture }, uPx: { value: new THREE.Vector2() }, uN: { value: this.cam.near }, uF: { value: this.cam.far }, uFoco: { value: 5 }, uAp: { value: 0 } }; this.lente = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: this.ul, vertexShader: V2, fragmentShader: LENTE, defines: { TAPS: 34 }, depthTest: false, depthWrite: false }));
    this.uf = { tC: { value: this.rl.texture }, uT: { value: 0 }, uVelo: { value: 1 }, uUno: { value: new THREE.Vector2() } }; this.fin = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: this.uf, vertexShader: V2, fragmentShader: FINAL, depthTest: false, depthWrite: false }));
  }

  /** Teje las sedas en alta definición, varias a la vez y fuera de la página. */
  async armar(niveles: number[], avance: (k: number) => void): Promise<void> {
    for (const s of this.sedas) { this.escena.remove(s.g); s.tirar(); } this.niveles = niveles; this.sedas = niveles.map((n) => new Seda(n, this.mat)); this.luces = niveles.map(() => 0.42); this.sedas.forEach((s, k) => { s.g.position.copy(this.lugar(k)); s.g.rotation.y = this.giro(k); this.escena.add(s.g); });
    let listas = 0; const falta = niveles.map((n, k) => ({ n, k })), pon = (k: number, d: Uint8Array): void => { this.sedas[k].vestir(d, this.gl); avance(++listas / niveles.length); };
    const obrero = async (): Promise<void> => {
      let w: Worker | null = null; try { w = new Worker(new URL("./hd.ts", import.meta.url), { type: "module" }); } catch { /* sin obreros: se teje aquí mismo */ }
      for (let x = falta.shift(); x; x = falta.shift()) { const q = x, d = w ? await new Promise<Uint8Array | null>((r) => { const fin = setTimeout(() => r(null), 15000), ya = (v: Uint8Array | null): void => { clearTimeout(fin); r(v); }; w!.onmessage = (e: MessageEvent<{ d: Uint8Array }>) => ya(e.data.d); w!.onerror = () => ya(null); w!.postMessage(q.n); }) : null; if (!d) { w?.terminate(); w = null; } pon(q.k, d ?? pinturaHD(q.n)); await new Promise((r) => setTimeout(r, 0)); } const fin = w; if (fin) setTimeout(() => fin.terminate(), 12000); /* le da tiempo de guardar lo tejido */
    };
    // Los obreros tejen mientras la gráfica prepara el palacio: las dos esperas se vuelven una.
    const tejen = Promise.all(Array.from({ length: Math.min(4, niveles.length, Math.max(1, (navigator.hardwareConcurrency || 4) - 2)) }, obrero)); await new Promise((r) => setTimeout(r, 30)); this.medir(); this.petalos.visible = true; for (const s of this.sedas) s.cuadro(0, 0.01, 1, 1, this.sol.position); await this.gl.compileAsync(this.escena, this.cam); this.pintar(); this.petalos.visible = false; await tejen;
  }
  /** Compila y calienta todo detrás del velo, para que nada se trabe a media presentación. */
  calentar(): void { this.medir(); const g = this.gl.getContext(), px = new Uint8Array(4); this.petalos.visible = true; for (const s of this.sedas) s.cuadro(0, 0.01, 1, 1, this.sol.position); for (let i = 0; i < 2; i++) { this.pintar(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); } this.petalos.visible = false; for (let i = 0; i < 4; i++) { const a = performance.now(); for (let k = 0; k < 3; k++) { this.pintar(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); } const ms = (performance.now() - a) / 3; if (ms < (this.ligera ? 37 : 15) || this.escala <= 0.6) break; /* en gráficas modestas: menos muestras y reflejo más chico antes que perder nitidez */ if (!this.ligera && ms > 21) { this.ligera = true; this.rt.samples = 2; this.rt.dispose(); (this.lente.material as THREE.ShaderMaterial).defines.TAPS = 15; this.lente.material.needsUpdate = true; this.sol.shadow.mapSize.set(1024, 1024); this.sol.shadow.map?.dispose(); this.sol.shadow.map = null; } else this.escala = Math.max(0.6, this.escala * Math.max(0.72, Math.sqrt((this.ligera ? 34 : 13.5) / ms))); this.medir(); } this.lentos = 0; }
  medir(): void { const w = innerWidth, h = innerHeight, r = Math.min(devicePixelRatio || 1, 2) * (this.detalle ? Math.min(1, this.escala * 1.55) : this.escala); this.gl.setPixelRatio(r); this.gl.setSize(w, h, false); const W = Math.round(w * r), H = Math.round(h * r); this.rt.setSize(W, H); this.rl.setSize(W, H); this.bloom.setSize(W / 2, H / 2); this.pal.medir(W, H, this.ligera ? 0.34 : 0.6); this.ul.uPx.value.set(1 / H * (H / W), 1 / H).multiplyScalar(H / 1080); (this.uf.uUno.value as THREE.Vector2).set(1 / W, 1 / H); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }

  private lugar(k: number): THREE.Vector3 { const n = this.niveles.length; if (n < 2) return new THREE.Vector3(0, ALTO, 0); const x = (k - (n - 1) / 2) * 2.86; return new THREE.Vector3(x, ALTO, FILA + x * x * 0.012); }
  private giro(k: number): number { const n = this.niveles.length; return n < 2 ? 0 : -(k - (n - 1) / 2) * 0.05; }

  empezar(k = 0): void { this.vistas.clear(); this.terminado = false; this.lluvia = 0; this.petalos.visible = false; this.mov = []; this.previa = -1; this.camina.copy(SITIO); this.libre = null; this.sedas.forEach((s, i) => { s.bajar(0.16); s.g.position.copy(this.lugar(i)); s.g.rotation.y = this.giro(i); this.luces[i] = 0.42; }); [0.6, 5.3, 14.5].forEach((x, i) => this.rp[i].pon(x)); [0, 3.1, 0].forEach((x, i) => this.rm[i].pon(x)); this.rf.pon(40); this.rw.pon(0.9); this.act = -1; this.ir(k); }
  /** Presenta la seda `k`; la que estaba al frente regresa a su lugar. */
  ir(k: number): void {
    if (k === this.act && !this.terminado) { this.libre = null; this.t = this.T0 + 5.1; this.cambia("titulo"); return; } const n = this.niveles.length, antes = this.terminado ? -1 : this.act; this.libre = null; this.previa = antes; this.terminado = false; this.act = k; this.t = 0; this.onda = 0; this.cae = this.sedas[k].abajo;
    if (n > 1) { if (antes >= 0) { this.sedas[antes].bajar(LARGO_SEDA); this.vistas.add(antes); this.mueve(antes, this.lugar(antes), 2.6, 0, true); } this.mueve(k, new THREE.Vector3(0, ALTO, 0), 2.5, antes >= 0 ? 0.9 : 0.5, false); } this.alSonar?.("llega"); this.cambia("llega");
  }
  siguiente(): void { if (this.act + 1 < this.niveles.length && !this.terminado) this.ir(this.act + 1); else if (!this.terminado) this.acabar(); else this.ir(0); }
  anterior(): void { if (this.terminado) this.ir(this.niveles.length - 1); else if (this.act > 0) this.ir(this.act - 1); }
  private acabar(): void { const k = this.act; this.sedas[k].bajar(LARGO_SEDA); this.vistas.add(k); if (this.niveles.length > 1) this.mueve(k, this.lugar(k), 2.8, 0, true); this.terminado = true; this.libre = null; this.t = 0; this.cambia("final"); }
  private mueve(k: number, a: THREE.Vector3, dur: number, espera: number, sale: boolean): void { this.mov[k] = { de: this.sedas[k].g.position.clone(), a, t: 0, dur, espera, sale }; }
  private cambia(f: Fase): void { if (f !== this.fase || f === "llega") { this.fase = f; this.alCambiar?.(f, this.act); } }
  /** Segundos antes de las palmadas: lo que tarda la seda en llegar al frente. */
  private get T0(): number { return this.niveles.length < 2 ? 2.2 : this.previa >= 0 ? 3.5 : 3.1; }

  // ---- La persona toma la cámara.
  tomar(): NonNullable<Sala["libre"]> { if (!this.libre) { const k = this.terminado ? -1 : this.act; if (k < 0) this.libre = { x: 0, y: 2.9, d: 10.5, az: 0, el: 0.02 }; else { if (!this.sedas[k].abierta) { this.t = Math.max(this.t, this.T0 + 2); } const d = this.fase === "cerca" ? lim(Math.hypot(this.rp[0].x - this.rm[0].x, this.rp[1].x - this.rm[1].x, this.rp[2].x - this.rm[2].x), 0.2, 2) : 6.4; this.libre = { x: this.fase === "cerca" ? lim(this.rm[0].x, -ANCHO_SEDA / 2, ANCHO_SEDA / 2) : 0, y: this.fase === "cerca" ? this.rm[1].x : ALTO - LARGO_SEDA / 2, d, az: 0, el: 0 }; } this.cambia("libre"); } return this.libre; }
  soltar(): void { if (!this.libre) return; this.libre = null; if (!this.terminado) { this.t = this.T0 + 17.3; this.cambia("elogio"); } else this.cambia("final"); }
  mover(dx: number, dy: number): void { const l = this.tomar(), k = (2 * l.d * Math.tan((this.cam.fov * Math.PI) / 360)) / innerHeight, X = this.terminado ? 9.5 : ANCHO_SEDA / 2 + 0.1; l.x = lim(l.x - dx * k, -X, X); l.y = lim(l.y + dy * k, this.terminado ? 1.4 : ALTO - LARGO_SEDA - 0.1, ALTO + 0.1); }
  girar(dx: number, dy: number): void { const l = this.tomar(); l.az = lim(l.az - dx * 0.005, -1.1, 1.1); l.el = lim(l.el + dy * 0.004, -0.5, 0.7); }
  /** Acerca hacia el punto que se señala (de -1 a 1 en pantalla). */
  acercar(f: number, px = 0, py = 0): void { const l = this.tomar(), h = Math.tan((this.cam.fov * Math.PI) / 360), d = lim(l.d * f, this.terminado ? 2.4 : 0.15, this.terminado ? 15 : 8.5), c = l.d - d; l.x += px * h * this.cam.aspect * c; l.y += py * h * c; l.d = d; this.mover(0, 0); }

  private toma(): Toma {
    const t = this.t, T = this.T0, s = this.sedas[Math.max(0, this.act)], an = this.cam.aspect < 1.5 ? 1.5 / this.cam.aspect : 1, l = this.libre;
    if (l) { const c = Math.cos(l.el); return { p: [l.x + Math.sin(l.az) * c * l.d, Math.max(0.25, l.y + Math.sin(l.el) * l.d), Math.cos(l.az) * c * l.d + (this.terminado ? -1.6 : 0)], m: [l.x, l.y, this.terminado ? -1.6 : 0], f: 34, w: 5.5, a: l.d < 2 ? 0.45 : 0 }; }
    if (this.terminado) {
      const n = this.niveles.length, an2 = an * lim(0.52 + n * 0.062, 0.62, 1); if (t < 4.4) return { p: [Math.sin(t * 0.3) * 0.7, 3.1, 13.3 * an2], m: [0, 2.55, -1.4], f: 50, w: 1.5, a: 0 }; if (t < 9.8) return { p: [(n < 2 ? -1.5 : 0.5) + (t - 4.4) * 0.05, 1.75, n < 2 ? 5.4 : 6.3], m: [n < 2 ? -1.55 : 0, 1.62, n < 2 ? 0.8 : 1.6], f: 33, w: 1.9, a: 0.5 }; const k = Math.sin((t - 9.8) * 0.13), ab = Math.max(0, (n - 4) * 1.15); return { p: [k * (ab + 1.1), 3 + Math.cos(t * 0.17) * 0.35, (12.9 - Math.abs(k) * 3.6) * an2], m: [k * ab * 1.05, 2.8, -1.6], f: 46, w: 1, a: 0 };
    }
    if (t < T) return { p: [0.7 - t * 0.12, 2.35, 9.7 * an], m: [-0.35, 2.95, 0], f: 38, w: this.previa < 0 ? 1.15 : 1.9, a: 0 };
    if (t < T + 1.5) return { p: [-0.95, 1.96, 4.1], m: [-2.1, 1.72, 0.85], f: 31, w: 3.1, a: 0.85 };
    if (t < T + 5.1) { const k = suave((t - T - 1.5) / 3.6); return { p: [mez(-1.15, 0.1, k), mez(1.35, 2.3, k), mez(6.1, 8.3, k) * an], m: [mez(-1, -0.5, k), mez(4.15, ALTO - s.abajo * 0.66, k), 0], f: 40, w: 2.6, a: 0 }; }
    if (t < T + 8.3) { const k = (t - T - 5.1) / 3.2; return { p: [-1.5 - k * 0.25, 2.55, (8.9 - k * 0.5) * an], m: [-1.95, 2.72, 0], f: 38, w: 1.7, a: 0 }; }
    if (t < T + 17.3) {
      // De cerca: tres lugares de la tela. Entre uno y otro se levanta apenas y vuelve a posarse.
      const q = (t - T - 8.3) / 9, D = DETALLES[this.niveles[this.act]], u = q * 3, i = Math.min(2, Math.floor(u)), e = u - i, a = D[i], b = D[Math.min(2, i + 1)], k = i < 2 ? suave((e - 0.62) / 0.38) : 0, x = (mez(a[0], b[0], k) - 0.5 + (e - 0.3) * 0.022 * (1 - k)) * ANCHO_SEDA, y = ALTO - mez(a[1], b[1], k) * LARGO_SEDA, d = [0.66, 0.42, 0.74][i] * (1 - Math.min(e, 0.62) * 0.42) * (1 - k) + k * ([0.66, 0.42, 0.74][Math.min(2, i + 1)] + 0.02) + Math.sin(k * Math.PI) * 0.42, az = [0.5, -0.46, 0.42][i] * (1 - k) + [0.5, -0.46, 0.42][Math.min(2, i + 1)] * k;
      return { p: [x + Math.sin(az) * d, y - 0.1 * d, Math.cos(az) * d], m: [x, y, 0], f: 34, w: q < 0.14 ? 2.5 : 3.6, a: 0.62 };
    }
    return { p: [-2 + (t - T - 17.3) * 0.06, 1.98, 5.5], m: [-2.95, 1.86, 0.4], f: 34, w: 2, a: 0.6 };
  }

  cuadro(dt: number): void {
    this.reloj += dt; this.t += dt; const { t, T0: T, act, sultan: S } = this, s = this.sedas[act];
    // ---- La seda
    const ya = this.vistas.has(act);
    if (!this.terminado) {
      if (ya && t >= T && t < T + 5.1 && !this.libre) { this.t = T + 5.1; this.cambia("titulo"); return; }
      const a = T + 2, x = (t - a) / 3.1; if (!s.abierta && x > 0) { if (this.cae < 0.2) this.alSonar?.("cae", 3); const k = lim(x, 0, 1), e = k < 0.84 ? (k / 0.84) ** 1.75 * (1.9 - 0.9 * (k / 0.84)) : 1, d = mez(0.16, LARGO_SEDA, lim(e, 0, 1)), v = (d - this.cae) / Math.max(dt, 0.001); this.onda = Math.min(0.55, Math.max(this.onda, v * 0.13)); this.cae = d; s.bajar(d); }
      if (s.abierta && !this.libre) { if (t > T + 22.6) { this.vistas.add(act); this.siguiente(); return; } this.cambia(t < T + 8.3 ? "titulo" : t < T + 17.3 ? "cerca" : "elogio"); }
    } else this.sedas.forEach((x, k) => { /* las que no alcanzó a presentar se sueltan solas, una tras otra */ const q = (t - 1 - k * 0.22) / 2.4; if (!x.abierta && q > 0) x.bajar(Math.max(x.abajo, mez(0.16, LARGO_SEDA, suave(q)))); });
    if (this.terminado && !this.libre && t > 5.2 && !this.lluvia) { this.lluvia = 0.001; this.petalos.visible = true; this.alSonar?.("llueve"); }
    this.onda *= Math.exp(-dt * (s.abierta ? 1.25 : 0.2));
    this.mov.forEach((m, k) => { if (!m) return; m.t += dt; const q = (m.t - m.espera) / m.dur, g = this.sedas[k].g; if (q <= 0) return; const e = suave(q); g.position.set(mez(m.de.x, m.a.x, m.sale ? suave(q * 1.15) : suave(q * 1.25 - 0.25)), ALTO, mez(m.de.z, m.a.z, m.sale ? suave(q * 1.3 - 0.3) : suave(q * 1.35))); g.rotation.y = mez(m.sale ? 0 : this.giro(k), m.sale ? this.giro(k) : 0, e) + Math.sin(Math.min(1, q) * Math.PI) * (m.a.x > m.de.x ? 0.12 : -0.12); if (q >= 1) delete this.mov[k]; });
    // El sol se pasea por la tela cuando se ve de cerca: así el hilo enseña su brillo.
    const cerca = this.fase === "cerca" || (this.libre !== null && this.libre.d < 2.4), so = new THREE.Vector3(-3.4, 7.4, 5.5), sv = cerca ? new THREE.Vector3(this.rm[0].x + Math.sin(this.reloj * 0.62) * 3.4, this.rm[1].x + 2.1 + Math.cos(this.reloj * 0.43) * 0.8, 2.3) : so; this.solS.lerp(sv, 1 - Math.exp(-dt * 1.6));
    this.sedas.forEach((x, k) => { const meta = this.terminado ? 0.66 : k === act ? 1 : ya || this.vistas.has(k) ? 0.5 : 0.36; this.luces[k] += (meta - this.luces[k]) * (1 - Math.exp(-dt * 1.5)); x.cuadro(this.reloj + k * 3.7, k === act && !this.terminado ? this.onda : 0, k === act && cerca ? 0.25 : 1, this.luces[k], k === act && !this.terminado ? this.solS : so); });

    // ---- El sultán
    let g: Gesto = "orgullo"; const u = t - T;
    if (this.terminado) { const meta = this.niveles.length < 2 ? SITIO : FRENTE_S, d = this.camina.distanceTo(meta), paso = Math.min(d, dt * Math.min(1.05, 0.25 + d * 1.3)); if (d > 0.001) this.camina.addScaledVector(meta.clone().sub(this.camina).normalize(), paso); g = t < 5.1 ? "bienvenida" : t < 9.2 ? "reverencia" : Math.floor((t - 9.2) / 7) % 2 ? "orgullo" : "bienvenida"; S.teMira = 1; }
    else { const d = this.camina.distanceTo(SITIO), paso = Math.min(d, dt * Math.min(1.2, 0.25 + d * 1.3)); if (d > 0.001) this.camina.addScaledVector(SITIO.clone().sub(this.camina).normalize(), paso);
      if (this.libre) { g = s.abierta ? (Math.floor(this.reloj / 6) % 2 ? "muestra" : "barba") : "sigue"; S.teMira = 0.3; } else if (u < 0) { g = this.previa < 0 && t < 2 ? "bienvenida" : "orgullo"; S.teMira = this.previa < 0 ? (t < 2 ? 1 : 0.2) : 0.1; } else if (u < 1.3) { g = "palmas"; S.teMira = 0.85; } else if (u < 2) { g = "alza"; S.teMira = 0; } else if (u < 5.3) { g = "sigue"; S.teMira = 0; } else if (u < 8.3) { g = "muestra"; S.teMira = suave((u - 6.3) / 0.8); } else if (u < 17.6) { g = "barba"; S.teMira = 0.1; } else if (u < 20.4) { g = "beso"; S.teMira = 1; } else { g = "orgullo"; S.teMira = 0.9; } }
    S.haz(g); S.punto.set(s.g.position.x + (g === "sigue" ? -0.7 : 0), g === "sigue" ? ALTO - s.abajo : g === "alza" ? ALTO : 3.3, s.g.position.z); S.camara.copy(this.cam.position); const giro = this.terminado && this.niveles.length > 1 ? 0 : 0.34, av = this.camina.distanceTo(this.antes) / Math.max(dt, 0.001); this.antes.copy(this.camina); this.pasos += av * dt * 5.4; S.g.position.copy(this.camina); S.g.position.y = Math.abs(Math.sin(this.pasos)) * 0.022 * Math.min(1, av); S.g.rotation.z = Math.sin(this.pasos) * 0.018 * Math.min(1, av); this.rumbo += (giro - this.rumbo) * (1 - Math.exp(-dt * 2)); S.g.rotation.y = this.rumbo; S.cuadro(Math.min(dt, 0.05), this.reloj);

    // ---- Cámara
    const q = this.toma(), w = this.rw.a(q.w, 3, dt); q.p.forEach((x, i) => this.rp[i].a(x, w * 1.25, dt)); q.m.forEach((x, i) => this.rm[i].a(x, w * 1.35, dt)); const mano = this.libre ? 0 : Math.min(0.02, this.rp[2].x * 0.0022), r = this.reloj; this.cam.position.set(this.rp[0].x + Math.sin(r * 0.71) * mano, this.rp[1].x + Math.sin(r * 0.93 + 1) * mano, this.rp[2].x); this.cam.lookAt(this.rm[0].x, this.rm[1].x, this.rm[2].x); const f = this.rf.a(q.f, w, dt); if (Math.abs(f - this.cam.fov) > 0.001) { this.cam.fov = f; this.cam.updateProjectionMatrix(); } this.ul.uAp.value = this.ra.a(q.a, 2.4, dt); this.ul.uFoco.value = this.cam.position.distanceTo(new THREE.Vector3(...this.rm.map((x) => x.x) as V3));

    // ---- Aire
    this.pal.cuadro(r); const pp = this.polvo.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < pp.count; i++) { pp.setY(i, (pp.getY(i) + dt * (0.05 + (i % 7) * 0.012)) % 6.5); pp.setX(i, pp.getX(i) + Math.sin(r * 0.3 + i) * dt * 0.05); } pp.needsUpdate = true; (this.polvo.material as THREE.PointsMaterial).opacity = cerca ? 0.12 : 0.55;
    if (this.petalos.visible) { this.lluvia += dt; const M = this.M, E = this.E, Q = this.Q; for (let i = 0; i < 420; i++) { const [a, b, c, d, e] = this.semillas[i], ciclo = 9.5 + d * 5, v = this.lluvia - c * 9, n = v < 0 ? -1 : v % ciclo, suelo = this.terminado ? 0.02 : 0.02, y = Math.max(suelo, 7.6 - n * (0.72 + e * 0.35)), h = y > suelo ? 1 : 0, x = (a - 0.5) * 15 + Math.sin(n * 1.3 + i) * 0.34 * h, z = b * 9 - 2.6 + Math.cos(n * 1.1 + i * 2) * 0.3 * h; E.set(h ? n * (1.1 + d * 2) : Math.PI / 2 - 0.1, h ? n * (0.8 + e) : i, h ? Math.sin(n * 2 + i) : 0); M.compose(this.A.set(x, n < 0 ? -5 : y, z), Q.setFromEuler(E), this.B.setScalar(0.8 + e * 0.7)); this.petalos.setMatrixAt(i, M); } this.petalos.instanceMatrix.needsUpdate = true; if (!this.terminado && this.lluvia > 2) { this.petalos.visible = false; this.lluvia = 0; } }
    // De cerca solo cabe la tela: se guarda lo que no se ve y toda la fuerza se va a la nitidez del hilo.
    const de = this.cam.position.z < 1.15 && !this.terminado; if (de !== this.detalle) { this.detalle = de; this.pal.piso.visible = !de; S.g.visible = !de; this.medir(); }
    this.uf.uT.value = r; this.pintar(); this.lentos = dt > 1 / 22 ? this.lentos + 1 : Math.max(0, this.lentos - 1); if (this.lentos > 45 && this.escala > 0.6) { this.escala = Math.max(0.6, this.escala - 0.12); this.lentos = 0; this.medir(); }
  }
  private solS = new THREE.Vector3(-3.4, 7.4, 5.5); private antes = SITIO.clone(); private pasos = 0; private rumbo = 0.34; private M = new THREE.Matrix4(); private E = new THREE.Euler(); private Q = new THREE.Quaternion(); private A = new THREE.Vector3(); private B = new THREE.Vector3();
  private pintar(): void {
    const { gl } = this, z = gl.shadowMap.autoUpdate; gl.shadowMap.autoUpdate = false; gl.shadowMap.needsUpdate = true; gl.setRenderTarget(this.rt); gl.clear(); gl.render(this.escena, this.cam); gl.setRenderTarget(this.rl); this.lente.render(gl); this.bloom.render(gl, this.rl, this.rl, 0, false); gl.setRenderTarget(null); this.fin.render(gl); gl.shadowMap.autoUpdate = z;
  }
  info(): Record<string, unknown> { return { act: this.act, t: +this.t.toFixed(2), T0: this.T0, fase: this.fase, escala: +this.escala.toFixed(2), terminado: this.terminado, abajo: this.sedas[this.act]?.abajo, llamadas: this.gl.info.render.calls }; }
  /** Libera las telas en alta definición al salir; el palacio se queda listo por si regresa. */
  cerrar(): void { for (const s of this.sedas) { this.escena.remove(s.g); s.tirar(); } this.sedas = []; this.mov = []; }
}
