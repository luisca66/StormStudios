// La seda de la sala: una sola pieza que sale de su rollo, con cada hilo a la vista cuando uno se acerca.
import * as THREE from "three";
import { FINURA_HD, HILOS } from "./seda";
import { Piezas, type Materiales } from "./taller";

export const ANCHO_SEDA = 2.6, FILAS = 588, LARGO_SEDA = (ANCHO_SEDA * FILAS) / HILOS;
const ALMA = 0.062, GRUESO = 0.0125;

const VERT = /* glsl */ `
  uniform float uD, uT, uOnda, uBrisa; varying vec2 vQ; varying vec3 vP, vN, vTu, vTs;
  const float L = ${LARGO_SEDA.toFixed(5)}, RC = ${ALMA}, TH = ${GRUESO};
  // Lo que ya bajó cuelga; lo que falta sigue enrollado en la misma vara. Entre una cosa y otra no hay corte.
  vec3 lugar(float x, float s) {
    float R0 = sqrt(RC * RC + (L - uD) * TH / 3.14159265);
    if (s <= uD) {
      float w = smoothstep(0.0, 0.7, s) * smoothstep(0.0, 0.5, uD - s), k = s / L;
      float z = uBrisa * (sin(x * 2.9 + uT * 0.55) * 0.028 + sin(x * 6.1 - s * 0.8 - uT * 0.4) * 0.012 * k + sin(s * 1.6 - uT * 1.05 + x * 0.7) * 0.03) + uOnda * sin(s * 4.2 - uT * 10.0 + x * 0.4) * 0.11;
      return vec3(x, -s, z * w);
    }
    float r = sqrt(max(RC * RC, R0 * R0 - (s - uD) * TH / 3.14159265)), a = 6.2831853 * (R0 - r) / TH;
    return vec3(x, -uD - sin(a) * r, -R0 + cos(a) * r);
  }
  void main() {
    float x = position.x, s = position.y; vQ = vec2(x / ${ANCHO_SEDA.toFixed(3)} + 0.5, s / L);
    vec3 p = lugar(x, s), a = lugar(x + 0.01, s) - p, b = lugar(x, min(L, s + 0.004)) - lugar(x, max(0.0, s - 0.004));
    mat3 m = mat3(modelMatrix); vTu = normalize(m * a); vTs = normalize(m * b); vN = normalize(cross(vTs, vTu)); // hacia quien mira
    vec4 w = modelMatrix * vec4(p, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const FRAG = /* glsl */ `
  uniform sampler2D uDib; uniform vec3 uSol; uniform float uLuz, uHay; varying vec2 vQ; varying vec3 vP, vN, vTu, vTs;
  const vec2 G = vec2(${HILOS * FINURA_HD}.0, ${FILAS * FINURA_HD}.0);
  float az(vec2 p) { p = fract(p * vec2(0.1031, 0.1137)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
  float ruido(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(az(i), az(i + vec2(1, 0)), f.x), mix(az(i + vec2(0, 1)), az(i + vec2(1, 1)), f.x), f.y); }
  // Brillo de un hilo: se enciende de través, nunca a lo largo.
  float hebra(vec3 T, vec3 N, vec3 Lz, vec3 V, float e) { vec3 H = normalize(Lz + V); float h = dot(T, H); return pow(max(0.0, 1.0 - h * h), e) * pow(max(0.0, dot(N, H)), 5.0) * step(0.0, dot(N, Lz)); }
  void main() {
    vec2 g = vec2(vQ.x, 1.0 - vQ.y) * G, dx = dFdx(g), dy = dFdy(g); float an = max(length(dx), length(dy));
    float fino = smoothstep(0.8, 0.26, an), medio = smoothstep(4.5, 1.0, an), micro = smoothstep(0.17, 0.05, an);
    vec2 ij = floor(g), f = g - ij - 0.5; float hi = az(vec2(ij.y, 7.0));
    f.y += sin(g.x * 0.23 + hi * 6.28) * 0.07 * micro;
    vec4 d = textureGrad(uDib, mix(g, ij + 0.5, fino) / G, dx / G, dy / G);
    float fig = smoothstep(0.5, 0.75, d.a), oro = 1.0 - smoothstep(0.04, 0.12, abs(d.a - 0.784));
    // Ligamento: el fondo es sarga de 4; en la figura la trama flota sobre cinco hilos y el sexto la amarra.
    float P = fig > 0.5 ? 6.0 : 4.0, ph = mod(g.x - 0.5 + ij.y * (fig > 0.5 ? 5.0 : 1.0), P), da = min(ph, P - ph), lado = ph < P * 0.5 ? 1.0 : -1.0;
    float flota = smoothstep(0.35, 1.5, da), punto = smoothstep(0.02, 0.3, 1.0 - dot(vec2(min(da, 1.0), f.y) * vec2(1.9, 1.75), vec2(min(da, 1.0), f.y) * vec2(1.9, 1.75)));
    float lomo = sqrt(max(0.02, 1.0 - f.y * f.y * 3.7)), alto = mix(lomo * (0.7 + 0.3 * flota), 0.92, punto);
    // Dos cabos torcidos en cada hilo de seda; el oro es una laminilla enrollada sobre su alma.
    float giro = g.x * mix(0.62, 1.9, oro) + f.y * mix(1.35, 0.8, oro) + hi * 9.0, cabo = sin(giro * 6.2831853), surco = smoothstep(0.55, 1.0, -cabo);
    float fibra = (ruido(vec2(g.x * 1.7 + f.y * 5.0, g.y * 19.0)) - 0.5) * micro;
    vec3 N = normalize(vN - vTs * f.y * 1.75 * fino + vTu * (-lado * (1.0 - flota) * 0.55 * fino + cos(giro * 6.2831853) * 0.2 * micro));
    vec3 T = normalize(vTu + vN * lado * (1.0 - flota) * 0.6 * fino - vTs * 0.28 * cabo * micro), V = normalize(cameraPosition - vP);
    vec3 base = d.rgb * (1.0 + (hi - 0.5) * 0.16 * fino) * (1.0 + fibra * 0.5); base = mix(base, base * 0.55 + vec3(0.05, 0.016, 0.012), punto * fino);
    float hondo = mix(0.9, 0.12 + 0.9 * alto, fino) * (1.0 - surco * 0.42 * micro);
    // La figura va realzada: luz en un canto y sombra en el otro.
    float cant = 0.0; if (medio > 0.0) cant = (texture2D(uDib, (g + vec2(-1.6, 1.6)) / G).a - texture2D(uDib, (g + vec2(1.6, -1.6)) / G).a) * medio;
    vec3 L1 = normalize(uSol - vP), L2 = normalize(vec3(5.0, 3.4, 5.0) - vP), L3 = normalize(vec3(-1.0, 1.0, 8.0) - vP);
    vec3 C1 = vec3(1.0, 0.85, 0.67) * 1.75, C2 = vec3(1.0, 0.6, 0.33) * 0.75, C3 = vec3(0.5, 0.62, 1.0) * 0.4;
    vec3 dif = C1 * max(0.0, dot(N, L1)) + C2 * max(0.0, dot(N, L2)) + C3 * max(0.0, dot(N, L3)) + vec3(0.2, 0.17, 0.2);
    float e = mix(34.0, 80.0, fino); vec3 esp = C1 * hebra(T, N, L1, V, e) + C2 * hebra(T, N, L2, V, e) + C3 * hebra(T, N, L3, V, e);
    float chispa = mix(1.0, 0.55 + 1.5 * az(ij + floor(giro) * 3.1), oro * micro);
    vec3 tono = mix(mix(vec3(1.0), base * 2.4, 0.55) * mix(0.16, 0.34, fig), vec3(1.0, 0.72, 0.32) * 1.15 * chispa, oro);
    vec3 col = base * dif * hondo * (1.0 + cant * 0.5) * mix(1.0, 0.72, oro) + esp * tono * hondo * (1.0 - surco * 0.6 * micro);
    float orilla = smoothstep(0.0, 0.004, vQ.x) * smoothstep(1.0, 0.996, vQ.x); if (!gl_FrontFacing) col *= 0.35;
    gl_FragColor = vec4(mix(vec3(0.05, 0.015, 0.015), col, uHay) * uLuz * (0.55 + 0.45 * orilla), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

const plano = (nx: number, ny: number): THREE.BufferGeometry => {
  const g = new THREE.BufferGeometry(), p: number[] = [], ix: number[] = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) p.push((i / nx - 0.5) * ANCHO_SEDA, (j / ny) * LARGO_SEDA, 0);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); return g;
};
let DENSA: THREE.BufferGeometry | null = null, LIGERA: THREE.BufferGeometry | null = null, ROLLO: THREE.BufferGeometry | null = null;

/** Una seda con su vara de arriba, sus cordones y la vara en que viene enrollada. El origen es el centro de la vara de arriba. */
export class Seda {
  readonly g = new THREE.Group(); private vara: THREE.Group; private tela: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>; lista = false; private d = 0.16;
  constructor(readonly nivel: number, m: Materiales) {
    DENSA ??= plano(40, 900); LIGERA ??= plano(40, 120); ROLLO ??= plano(4, 900); /* mientras espera enrollada no ondula a lo ancho */
    this.tela = new THREE.Mesh(DENSA, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, uniforms: { uDib: { value: null }, uD: { value: 0.16 }, uT: { value: 0 }, uOnda: { value: 0 }, uBrisa: { value: 1 }, uSol: { value: new THREE.Vector3(-3.4, 7.4, 5.5) }, uLuz: { value: 0.5 }, uHay: { value: 0 } } })); this.tela.frustumCulled = false; this.g.add(this.tela);
    const P = new Piezas(), remate: [number, number][] = [[0, 0.13], [0.022, 0.125], [0.045, 0.09], [0.03, 0.05], [0.058, 0.035], [0.058, 0], [0, 0]], X = ANCHO_SEDA / 2;
    P.rollo(m.nogal, 0.045, ANCHO_SEDA + 0.26, 0, 0.03, -0.02); for (const s of [-1, 1]) { P.torneado(m.laton, remate, s * (X + 0.13), 0.03, -0.02, 0, -s * Math.PI / 2); P.rollo(m.laton, 0.009, 7, s * (X - 0.35), 3.55, -0.02, 1, 0.009, 6); P.poner(m.laton, new THREE.TorusGeometry(0.06, 0.012, 8, 20), s * (X - 0.35), 0.03, -0.02, 0, Math.PI / 2); }
    this.g.add(P.armar(false)); const B = new Piezas(); B.rollo(m.nogal, ALMA * 0.96, ANCHO_SEDA + 0.14, 0, 0, 0); for (const s of [-1, 1]) { B.torneado(m.laton, remate, s * (X + 0.07), 0, 0, 0, -s * Math.PI / 2); B.torneado(m.laton, [[0, 0], [0.012, -0.02], [0.02, -0.05], [0.014, -0.07], [0.034, -0.1], [0.046, -0.3], [0, -0.3]], s * (X + 0.14), -0.04, 0); } this.vara = B.armar(false); this.g.add(this.vara); this.bajar(0.16);
  }
  private get u(): Record<string, THREE.IUniform> { return this.tela.material.uniforms; }
  vestir(d: Uint8Array, gl: THREE.WebGLRenderer): void {
    const t = new THREE.DataTexture(d as Uint8Array<ArrayBuffer>, HILOS * FINURA_HD, FILAS * FINURA_HD, THREE.RGBAFormat); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = Math.min(16, gl.capabilities.getMaxAnisotropy()); t.needsUpdate = true; t.onUpdate = () => { t.image.data = null as never; t.onUpdate = null; };
    gl.initTexture(t); this.u.uDib.value = t; this.u.uHay.value = 1; this.lista = true;
  }
  /** Metros de seda que ya salieron del rollo. */
  bajar(d: number): void {
    this.d = Math.min(LARGO_SEDA - 0.06, Math.max(0.16, d)); this.u.uD.value = this.d; const R = Math.sqrt(ALMA * ALMA + ((LARGO_SEDA - this.d) * GRUESO) / Math.PI); this.vara.position.set(0, -this.d, -R); this.vara.children.forEach((x) => { x.rotation.x = 0; });
  }
  get abajo(): number { return this.d; } get abierta(): boolean { return this.d > LARGO_SEDA - 0.1; }
  cuadro(t: number, onda: number, brisa: number, luz: number, sol: THREE.Vector3): void { const u = this.u; u.uT.value = t; u.uOnda.value = onda; u.uBrisa.value = brisa; u.uLuz.value = luz; (u.uSol.value as THREE.Vector3).copy(sol); this.tela.geometry = this.abierta && onda < 0.002 ? LIGERA! : this.d <= 0.161 ? ROLLO! : DENSA!; }
  tirar(): void { (this.u.uDib.value as THREE.Texture | null)?.dispose(); this.tela.material.dispose(); }
}
