// El telar que se mueve. La lanzadera corre lo que dura cada nota: un tiempo, un cuarto de tela. Al llegar a la orilla el batán
// aprieta, la tela avanza, la cadena trae otra tarjeta, sus agujeros deciden qué hilos suben y el hilo regresa.
import * as THREE from "three";
import { Camara, type Encuadre } from "./camara";
import { CAPAS, FINURA, HILOS, MEMORIA, POR_CAPA, POR_GOLPE, Tela } from "./seda";
import { ANCHO, armazon, brillo, celosia, CIGUENAL, EJE, engrane, FRENTE, lienzo, MARCO, materiales, type Materiales, Piezas, reflejos, SUELO, taller, Y_TABLA, Z_ATRAS, Z_MALLAS } from "./taller";

export type Figura = "q" | "8" | "16" | "h";
const PASO = ANCHO / HILOS, LINEAS = MEMORIA / POR_GOLPE;
/** Cilindro de las tarjetas: donde queda la que manda. */
const CIL = { y: 1.3, z: -1.28, lado: 0.4 }, TARJ = { w: 2.3, h: 0.375, paso: 0.415 }, N_TARJ = 15;
/** El batán cuelga del eje: `CUELGA` es lo que su plano queda delante de los largueros; `PASADOR`, a qué distancia del eje lo toma la biela. */
const CUELGA = 0.11, PASADOR = 4.9, X_PIERNA = 2.52, X_BIELA = 2.78;
/** Ángulo del batán para que el peine, a la altura de la tela, quede en `z`. */
const inclina = (z: number): number => { const p = CUELGA - 0.03; return Math.atan2(p, EJE.y) - Math.asin((z - 0.03 - EJE.z) / Math.hypot(EJE.y, p)); };
/** Del batán al mundo, en el plano del costado. */
const enBatan = (a: number, y: number, z: number): [number, number] => { const q = y - EJE.y, w = z + CUELGA; return [EJE.y + q * Math.cos(a) - w * Math.sin(a), EJE.z + q * Math.sin(a) + w * Math.cos(a)]; };
/** Dónde se estaciona la lanzadera: entera dentro de su caja. */
const CAJA = 2.49;
const SUBE = 0.6, BAJA = -0.2, ATRAS = -0.98;
/** Ancho de una línea ya apretada, tramos del hilo suelto, dónde descansa antes del golpe y hasta dónde llega el peine. */
const LINEA = POR_GOLPE * PASO, TIRAS = 64, REPOSO = -0.42, TOPE = -0.035;
/** Codo y biela: su largo sale de los dos extremos del recorrido, así el volante da la vuelta completa. */
const BIELA = (() => { const d = [ATRAS, TOPE].map((z) => { const [y, w] = enBatan(inclina(z), EJE.y - PASADOR, -CUELGA); return Math.hypot(y - CIGUENAL.y, w - CIGUENAL.z); }); return { r: (d[1] - d[0]) / 2, l: (d[1] + d[0]) / 2 }; })();

const LIGAMENTO = /* glsl */ `
  uniform sampler2D uTar; uniform float uLA, uLB, uFase, uVib, uT;
  float azar(float n) { return fract(sin(n * 91.345) * 47453.5453); }
  float sube(float e, float l) { return texelFetch(uTar, ivec2(int(e), int(mod(l, ${LINEAS}.0))), 0).r; }
  // Los hilos vuelven al centro y luego sube cada uno según su agujero, con un respiro propio.
  vec2 calada(float e) {
    vec2 sal;
    float p = clamp((uFase - azar(e) * 0.1) / 0.9, 0.0, 1.0);
    if (p < 0.36) sal = vec2(sube(e, uLA), 1.0 - smoothstep(0.0, 1.0, p / 0.36));
    else { float q = (p - 0.36) / 0.64; sal = vec2(sube(e, uLB), smoothstep(0.0, 0.8, q) + sin(q * 9.4) * 0.07 * (1.0 - q)); }
    return sal;
  }
  float altura(float e) { vec2 c = calada(e); return mix(${BAJA.toFixed(3)}, ${SUBE.toFixed(3)}, c.x) * c.y; }
`;
const URDIMBRE_V = /* glsl */ `
  attribute vec3 aHilo; varying float vLado, vA, vS, vSube; ${LIGAMENTO}
  void main() {
    float e = aHilo.x, s = aHilo.y, zm = ${(Z_MALLAS / Z_ATRAS).toFixed(4)}, tienda = s < zm ? s / zm : 1.0 - (s - zm) / (1.0 - zm);
    float y = altura(e) * tienda + sin(s * 9.42) * sin(uT * 70.0 + e * 1.7) * uVib * 0.02;
    vec3 p = vec3((e + 0.5) * ${PASO.toFixed(6)} - ${(ANCHO / 2).toFixed(3)} + aHilo.z * ${(PASO * 0.33).toFixed(6)}, y, s * ${Z_ATRAS.toFixed(3)});
    vLado = aHilo.z; vA = y; vS = s; vSube = calada(e).x; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;
const URDIMBRE_F = /* glsl */ `
  varying float vLado, vA, vS, vSube; uniform float uLuz;
  void main() {
    float r = sqrt(max(0.0, 1.0 - vLado * vLado)), lz = 0.35 + 0.65 * r;
    vec3 c = mix(vec3(0.36, 0.25, 0.17), vec3(0.93, 0.8, 0.6), smoothstep(-0.16, 0.42, vA) * 0.78 + 0.16) * lz;
    c += vec3(1.0, 0.82, 0.55) * pow(max(0.0, 1.0 - abs(vLado + 0.35)), 5.0) * 0.28 * smoothstep(0.0, 0.5, vA);
    c *= mix(1.0, 0.22, smoothstep(0.42, 1.0, vS)) * mix(0.62, 1.0, smoothstep(0.0, 0.16, vS)) * uLuz;
    gl_FragColor = vec4(c * c * 1.15, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
const CORDON_V = /* glsl */ `
  attribute vec2 aHilo; varying float vY, vSube; ${LIGAMENTO}
  void main() {
    float e = aHilo.x, k = aHilo.y, a = altura(e), x = (e + 0.5) * ${PASO.toFixed(6)} - ${(ANCHO / 2).toFixed(3)}, f = mod(e, 8.0) / 8.0 - 0.44; vec3 p;
    if (k < 0.5) p = vec3(x, -1.5 + a, 0.0); else if (k < 1.5) p = vec3(x, a, 0.0); else if (k < 2.5) p = vec3(x, ${Y_TABLA.toFixed(2)}, f * 0.5); else p = vec3(x * 0.6, 4.6 + a * 0.4, f * 0.9);
    p.z += ${Z_MALLAS.toFixed(2)}; vY = p.y; vSube = calada(e).x * calada(e).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;
const CORDON_F = /* glsl */ `
  varying float vY, vSube; uniform float uLuz;
  void main() { vec3 c = mix(vec3(0.2, 0.13, 0.09), vec3(0.78, 0.6, 0.4), 0.2 + 0.72 * vSube) * mix(0.35, 1.0, smoothstep(-1.4, 0.7, vY)) * uLuz; gl_FragColor = vec4(c * c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

const TELA_V = /* glsl */ `
  attribute float aS; varying float vX, vS; varying vec3 vP, vN, vLargo;
  attribute vec3 aLargo;
  #ifdef CINTA
  attribute float aSaca;
  #endif
  void main() { vX = position.x / ${ANCHO.toFixed(2)} + 0.5; vS = aS; vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vLargo = normalize(mat3(modelMatrix) * aLargo); vec4 v = viewMatrix * w;
    // Mientras está suelto se asoma entre los hilos que lo tapan, sin moverse de su sitio en la pantalla.
    #ifdef CINTA
    v.xyz *= 1.0 - aSaca / length(v.xyz);
    #endif
    gl_Position = projectionMatrix * v; }`;
const TELA_F = /* glsl */ `
  uniform sampler2DArray uDib; uniform float uFilas, uBrillo, uGlow, uBatan, uHilo, uLado, uViva, uTrama, uJunto; uniform vec3 uSeda; varying float vX, vS; varying vec3 vP, vN, vLargo;
  vec4 dib(vec2 q, vec2 dx, vec2 dy) { float y = mod(q.y, ${MEMORIA * FINURA}.0) / ${POR_CAPA * FINURA}.0; return textureGrad(uDib, vec3(q.x / ${HILOS * FINURA}.0, fract(y), floor(y)), dx, dy); }
  void main() {
    float u = vX * ${HILOS * FINURA}.0, r = (uFilas - vS / ${PASO.toFixed(6)}) * ${FINURA}.0;
    vec2 e = vec2(${HILOS * FINURA}.0, ${POR_CAPA * FINURA}.0), gx = vec2(dFdx(u), dFdx(r)), gy = vec2(dFdy(u), dFdy(r)), dx = gx / e, dy = gy / e;
    float an = max(length(vec2(gx.x, gy.x)), length(vec2(gx.y, gy.y))), fino = smoothstep(0.8, 0.25, an), medio = smoothstep(3.6, 0.9, an);
    // De cerca se lee casilla por casilla; de lejos, el promedio.
    vec2 cel = vec2(floor(u) + 0.5, floor(r) + 0.5), q = mix(vec2(u, r), cel, fino);
    vec4 d = r < 0.0 ? vec4(0.4, 0.3, 0.19, 0.35) : dib(q, dx, dy);
    if (r < 0.0) { float a = fract(r / 96.0) * 96.0, w = max(fwidth(r), 0.6), b = 0.0; for (int k = 0; k < 2; k++) b = max(b, 1.0 - smoothstep(2.6, 2.6 + w, abs(a - 78.0 - float(k) * 10.0))); d = mix(d, vec4(0.25, 0.025, 0.05, 0.35), b); }
    // El hilo que aún no es tela se pinta con este mismo material: así, al llegar, no cambia de aspecto.
    #ifdef CINTA
    float hx = uLado > 0.0 ? vX : 1.0 - vX; if (hx > uHilo) discard;
    #endif
    // A dos manos van dos tramas: la izquierda lleva el fondo y la derecha el dibujo. Sueltas, cada una se asoma entera donde le
    // toca y en lo demás es un hilo delgado de su propia seda; al apretarse, entre las dos forman la línea completa.
    #ifdef CINTA
    if (uTrama > 0.5) { float esFig = step(0.55, d.a), mia = uTrama > 1.5 ? esFig : 1.0 - esFig; if (mia < 0.5) { if (abs(vS / ${LINEA.toFixed(6)} - 0.5) > 0.3 * (1.0 - uJunto)) discard; d = vec4(uSeda, 0.5); } }
    #endif
    float fig = smoothstep(0.5, 0.75, d.a), oro = (1.0 - smoothstep(0.04, 0.12, abs(d.a - 0.784))) * step(0.0, r);
    // Relieve: la figura flota sobre el fondo y recibe luz por el canto.
    float cant = 0.0; if (r > 1.0 && medio > 0.0) cant = (dib(q + vec2(-1.3, 1.3), dx, dy).a - dib(q + vec2(1.3, -1.3), dx, dy).a) * medio;
    float fu = fract(u) - 0.5, fv = fract(r) - 0.5, ie = floor(u), ir = floor(r);
    float amarre = mix(step(mod(ie + ir, 4.0), 0.5), step(mod(ie + ir * 5.0, 6.0), 0.5), fig);
    // Trama: hilo acostado que se abomba entre amarres. Amarre: un punto de urdimbre encima.
    float alto = mix(1.0 - fv * fv * 3.4, 1.0 - dot(vec2(fu, fv), vec2(fu, fv)) * 2.6, amarre * 0.8), hondo = mix(1.0, 0.48 + 0.6 * alto - amarre * 0.2, fino);
    float sarga = 1.0 - (1.0 - fig) * medio * 0.13 * (0.5 + 0.5 * cos((u + r) * 1.5708));
    vec3 onda = vec3(sin(vP.x * 2.3 + vS * 1.1) * 0.05, 0.0, sin(vP.x * 1.1 - vS * 3.1 + 1.0) * 0.06);
    // Por abajo se ve el revés: los mismos colores apagados, cruzados por las tramas que flotan sueltas.
    float reves = gl_FrontFacing ? 0.0 : 1.0; if (reves > 0.5) { float flota = 0.72 + 0.28 * sin(r * 3.14159) * medio, gris = dot(d.rgb, vec3(0.3, 0.55, 0.15)); d.rgb = mix(vec3(gris) * vec3(1.15, 0.98, 0.78), d.rgb, 0.55) * flota * (0.8 + 0.3 * fract(sin(floor(u / 7.0) * 12.9 + ir * 78.2) * 43758.5) * medio); oro = 0.0; cant = 0.0; }
    vec3 N = normalize((vN + onda) * (1.0 - 2.0 * reves) + vLargo * (-fv * 1.25 * fino) + vec3(fu * 0.7 * amarre * fino, 0.0, 0.0)), V = normalize(cameraPosition - vP);
    vec3 L1 = normalize(vec3(-0.62, 0.72, 0.36)), L2 = normalize(vec3(4.0, 3.6, 1.4) - vP), T = vec3(1.0, 0.0, 0.0);
    float dif = max(dot(N, L1), 0.0) * 0.78 + max(dot(N, L2), 0.0) * 0.34;
    vec3 h1 = normalize(L1 + V), h2 = normalize(L2 + V), Tw = normalize(mix(vLargo, T, 0.35 + 0.65 * fig));
    float s1 = pow(max(0.0, 1.0 - pow(dot(Tw, h1), 2.0)), 26.0) * max(dot(normalize(vN + onda), h1), 0.0), s2 = pow(max(0.0, 1.0 - pow(dot(Tw, h2), 2.0)), 40.0) * pow(max(dot(vN, h2), 0.0), 6.0);
    vec3 base = d.rgb * mix(0.68, 0.56, oro) * hondo * sarga; float centelleo = 0.7 + 0.6 * fract(sin(dot(vec2(ie, ir), vec2(12.98, 78.23))) * 43758.5) * fino;
    vec3 brilloC = mix(base * 1.4 + 0.02, vec3(1.0, 0.62, 0.2) * (0.35 + d.rgb), oro);
    vec3 c = base * (vec3(0.3, 0.29, 0.34) + dif * vec3(1.12, 0.98, 0.8)) + brilloC * (s1 * vec3(1.0, 0.86, 0.64) * (0.22 + 0.55 * fig + 1.3 * oro) + s2 * vec3(1.0, 0.66, 0.36) * (0.22 + 0.35 * fig + 1.5 * oro)) * hondo * centelleo;
    c *= 1.0 + cant * 0.75;
    // Sombra del batán y brillo de la línea recién apretada.
    float sombra = mix(1.0, smoothstep(-0.05, 0.5 + uBatan * 0.2, vS), 0.6);
    #ifdef CINTA
    sombra = mix(sombra, 1.0, uViva * 0.85);
    #endif
    c *= sombra;
    c += base * vec3(1.0, 0.8, 0.5) * uBrillo * exp(-vS * 26.0) * 2.2 + base * uGlow * exp(-pow((vP.x + vS * 0.8 - 5.0 + uGlow * 9.0) * 1.1, 2.0));
    #ifdef CINTA
    c = mix(c, d.rgb * hondo * 0.95, uViva * 0.8) + uViva * vec3(1.0, 0.72, 0.36) * uBrillo * 0.5 * exp(-abs(uHilo - hx) * 7.0);
    #endif
    c *= smoothstep(${(SUELO - 0.3).toFixed(2)}, -0.7, vP.y) * 0.5 + 0.5;
    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

const TARJ_V = /* glsl */ `
  attribute float aLinea, aFig, aLuz; varying vec2 vQ; varying float vLinea, vFig, vLuz; varying vec3 vN2;
  void main() { vQ = uv; vLinea = aLinea; vFig = aFig; vLuz = aLuz; vN2 = normalize(mat3(instanceMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`;
const TARJ_F = /* glsl */ `
  uniform sampler2D uTar, uFigs; uniform float uLuz; varying vec2 vQ; varying float vLinea, vFig, vLuz; varying vec3 vN2;
  float hoyo(vec2 p, float r) { float d = length(p), w = fwidth(d) + 0.0005; return smoothstep(r + w, r - w, d); }
  void main() {
    vec2 t = vec2(${TARJ.w}, ${TARJ.paso}), p = (vQ - 0.5) * t; float al = ${(TARJ.h / 2).toFixed(4)}, an = ${(TARJ.w / 2).toFixed(4)};
    float fibra = fract(sin(dot(floor(p * 190.0), vec2(12.9, 78.2))) * 43758.5);
    // Cordón rojo que cose una tarjeta con la otra.
    if (abs(p.y) > al) { float x = abs(p.x), h = min(abs(x - 0.98), min(abs(x - 0.3), 9.0)); if (h > 0.014) discard; gl_FragColor = vec4(vec3(0.2, 0.02, 0.03) * uLuz, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      return; }
    vec3 c = vec3(0.4, 0.25, 0.115) * (0.94 + fibra * 0.08); float borde = min(al - abs(p.y), an - abs(p.x)); c *= smoothstep(-0.004, 0.02, borde) * 0.3 + 0.7;
    // Dos campos de 24 columnas y 8 filas: un lugar por hilo de urdimbre.
    float x = abs(p.x) - 0.27, col = x / 0.0285, fila = (p.y + al * 0.86) / (al * 1.72) * 8.0, hueco = 0.0;
    if (col >= 0.0 && col < 24.0 && fila >= 0.0 && fila < 8.0) { float k = p.x < 0.0 ? 23.0 - floor(col) : 24.0 + floor(col); hueco = hoyo((vec2(fract(col), fract(fila)) - 0.5) * vec2(0.0285, al * 0.215), 0.0108) * step(0.5, texelFetch(uTar, ivec2(int(k * 8.0 + floor(fila)), int(mod(vLinea, ${LINEAS}.0))), 0).r); }
    hueco = max(hueco, hoyo(vec2(abs(p.x) - 1.04, p.y), 0.034)); hueco = max(hueco, hoyo(vec2(abs(p.x) - 0.98, abs(p.y) - al + 0.03), 0.012));
    c = mix(c, vec3(0.012, 0.007, 0.006), hueco);
    vec2 f = vec2(p.x / 0.46 + 0.5, p.y / 0.36 + 0.5);
    float tinta = 0.0;
    if (f.x > 0.0 && f.x < 1.0 && f.y > 0.0 && f.y < 1.0) { tinta = (gl_FrontFacing ? 1.0 : 0.0) * texture2D(uFigs, vec2((f.x + vFig) / 4.0, f.y)).r; c = mix(c, vec3(0.075, 0.004, 0.012), tinta); }
    float l = (0.42 + 0.72 * max(0.0, dot(vN2, normalize(vec3(-0.4, 0.45, 0.8))))) * mix(0.6, 1.0, vLuz);
    c = c * l + vec3(0.55, 0.32, 0.1) * vLuz * vLuz * 0.17 * (1.0 - hueco) * (1.0 - tinta);
    gl_FragColor = vec4(c * uLuz, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

/** Dibuja una figura; también la usa la interfaz. */
export function figura(c: CanvasRenderingContext2D, f: Figura, x: number, y: number, r: number, tinta: string): void {
  c.save(); c.translate(x, y); c.fillStyle = c.strokeStyle = tinta; c.lineWidth = r * 0.26; c.lineCap = "round";
  c.save(); c.rotate(-0.38); c.beginPath(); c.ellipse(0, 0, r * 1.18, r * 0.82, 0, 0, 7); if (f === "h") { c.ellipse(0, 0, r * 0.86, r * 0.36, 0, 0, 7, true); c.fill("evenodd"); } else c.fill(); c.restore();
  c.beginPath(); c.moveTo(r * 1.02, -r * 0.3); c.lineTo(r * 1.02, -r * 5.6); c.stroke();
  for (let k = 0; k < (f === "8" ? 1 : f === "16" ? 2 : 0); k++) { const t = -r * 5.6 + k * r * 1.5; c.beginPath(); c.moveTo(r * 1.02, t); c.bezierCurveTo(r * 1.2, t + r * 1.4, r * 2.9, t + r * 1.7, r * 2.1, t + r * 3.5); c.bezierCurveTo(r * 2.4, t + r * 2.2, r * 1.5, t + r * 1.7, r * 1.02, t + r * 1.5); c.fill(); }
  c.restore();
}

const mezcla = (a: number, b: number, t: number): number => a + (b - a) * t;
const suave = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export class Telar {
  readonly gl: THREE.WebGLRenderer; readonly tela = new Tela(); mat!: Materiales;
  /** Mientras otra escena usa la pantalla, el telar no toca su tamaño. */
  dormido = false;
  despertar(): void { this.dormido = false; this.medir(); this.gl.shadowMap.needsUpdate = true; }
  private escena = new THREE.Scene(); camara!: Camara; private get cam(): THREE.PerspectiveCamera { return this.camara.cam; }
  private tDib = new THREE.DataArrayTexture(this.tela.pintura, HILOS * FINURA, POR_CAPA * FINURA, CAPAS); private tTar = new THREE.DataTexture(this.tela.tarjetas, HILOS, LINEAS, THREE.RedFormat);
  private u = { uTar: { value: this.tTar }, uLA: { value: 0 }, uLB: { value: 0 }, uFase: { value: 1 }, uVib: { value: 0 }, uT: { value: 0 }, uLuz: { value: 1 }, uDib: { value: this.tDib }, uFilas: { value: 0 }, uBrillo: { value: 0 }, uGlow: { value: 0 }, uBatan: { value: 1 }, uHilo: { value: 0 }, uLado: { value: 1 }, uFigs: { value: null as THREE.Texture | null } };
  private atras!: THREE.Group; private batan = new THREE.Group(); private cilindro = new THREE.Group(); private lanzadera = new THREE.Group(); private canilla!: THREE.MeshStandardMaterial;
  /** Hilo de cada mano; a una mano solo se usa el primero. */
  private hilos: THREE.Mesh[] = []; private cintas = [0, 1].map(() => ({ uFilas: { value: 0 }, uHilo: { value: 0 }, uLado: { value: 1 }, uViva: { value: 1 }, uTrama: { value: 0 }, uJunto: { value: 0 }, uSeda: { value: new THREE.Color() } }));
  private lanzadera2!: THREE.Group; private canilla2!: THREE.MeshStandardMaterial; private repisa!: THREE.Group; private va2 = 0; private ciguenal = new THREE.Group(); private bielas = new THREE.Group(); private rama = 1;
  /** A dos manos: hasta dónde va la trama de la izquierda y la de la derecha, en líneas. Null: una sola trama. */
  dos: [number, number] | null = null; private cadena!: THREE.InstancedMesh; 
  private polvo!: THREE.Points; private motas!: THREE.Points; private motaV = new Float32Array(3 * 60); private motaN = 0;
  /** Lo que no se mueve (cuarto y armazón) se pinta una vez por encuadre, con su profundidad, y se reutiliza. */
  private fondo = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) });
  private borrador = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 2, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) }); private telonU: { c: { value: THREE.Texture }; p: { value: THREE.DepthTexture | null } } = { c: { value: this.fondo.texture }, p: { value: this.fondo.depthTexture } };
  /** Cuadros lentos mientras la cámara se mueve. */
  private pesa = 0;
  private fondoListo = false; private get quieta(): boolean { return this.camara.quieta; } private telon = new THREE.Scene(); private camT = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  get encuadre(): Encuadre { return this.camara.encuadre; }
  set encuadre(e: Encuadre) { this.camara.encuadre = e; }
  /** Líneas tejidas. */
  linea = 0;
  /** Parte de la línea actual por la que ya pasó el hilo, y dónde va la lanzadera. */
  private parte = 0; private va = 0;
  /** Se llama cada vez que una línea llega a la orilla. */
  alCerrar: ((lado: number) => void) | null = null;
  /** Figura que pide cada tarjeta, contando desde la que manda. */
  figuras: Figura[] = ["q"];
  /** Cuál de esas figuras toca ahora. */
  prox = 0;
  /** Reloj de las notas, una por entero: mueve el batán aunque nadie toque. Null: telar quieto. */
  pos: number | null = null; spb = 0.7;
  private desde = 9; private lado = 1; private bz = ATRAS; private temblor = 0; private nivel = 1; private lentos = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.gl.toneMapping = THREE.AgXToneMapping; this.gl.toneMappingExposure = 1.42; this.gl.shadowMap.enabled = true; this.gl.shadowMap.type = THREE.PCFShadowMap;
    this.gl.setClearColor("#0b0808"); this.escena.fog = new THREE.Fog("#1a1010", 9, 24); this.escena.environment = reflejos(this.gl); this.escena.environmentIntensity = 0.42;
    this.tDib.colorSpace = THREE.SRGBColorSpace; this.tDib.generateMipmaps = true; this.tDib.minFilter = THREE.LinearMipmapLinearFilter; this.tDib.magFilter = THREE.LinearFilter; this.tDib.wrapT = THREE.RepeatWrapping; this.tDib.anisotropy = 8;
    this.tTar.minFilter = this.tTar.magFilter = THREE.NearestFilter; this.tTar.unpackAlignment = 1;
    this.u.uFigs.value = lienzo(1024, 256, (c) => { c.fillStyle = "#000"; c.fillRect(0, 0, 1024, 256); (["q", "8", "16", "h"] as Figura[]).forEach((f, i) => figura(c, f, i * 256 + 112, 196, 30, "#fff")); }, false);
    this.u.uFigs.value.wrapS = this.u.uFigs.value.wrapT = THREE.ClampToEdgeWrapping;

    const m = this.mat = materiales(); // El cuarto se pinta al final: casi todo queda detrás del telar y así no se calcula dos veces.
    const cuarto = taller(m), marco = armazon(m); this.camara = new Camara(marco.userData.cajas as THREE.Box3[]); this.atras = cuarto.userData.atras as THREE.Group; cuarto.traverse((o) => { o.renderOrder = Math.max(o.renderOrder, 3); }); marco.traverse((o) => { o.renderOrder = 1; }); this.fijar(cuarto); this.fijar(marco); this.escena.add(cuarto, marco);
    this.telon.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: true, depthFunc: THREE.AlwaysDepth, uniforms: this.telonU, vertexShader: "varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }", fragmentShader: "uniform sampler2D c, p; varying vec2 v; void main() { gl_FragColor = vec4(texture2D(c, v).rgb, 1.0); gl_FragDepth = texture2D(p, v).r;\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}" }))); this.hacerTela(); this.hacerUrdimbre(); this.hacerBatan(m); this.hacerTarjetas(m); this.hacerPolvo(); this.luces();
    addEventListener("resize", () => this.medir()); this.medir();
  }

  private luces(): void {
    // Sol de tarde por la celosía: su dibujo cae sobre la madera.
    const sol = new THREE.SpotLight("#ffd3a0", 760, 40, 0.42, 0.5, 1.7); sol.position.set(-11.5, 8.6, 5.2); sol.target.position.set(0.3, 0.7, -1.4); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.camera.near = 4; sol.shadow.camera.far = 30; sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.02; sol.shadow.radius = 2;
    sol.map = lienzo(512, 512, (c) => { celosia(c, 512, 512, 74, "#1c1512", "#fff", 7); });
    const farol = new THREE.PointLight("#ff9c50", 22, 16, 1.7); farol.position.set(4.1, 3.2, 1.3);
    this.escena.add(...[sol, farol].map((l) => { l.layers.enable(1); return l; }), sol.target, this.cielo()); this.gl.shadowMap.autoUpdate = false; this.gl.shadowMap.needsUpdate = true;
  }

  private cielo(): THREE.Light { const h = new THREE.HemisphereLight("#9aa2c8", "#5a3524", 0.95); h.layers.enable(1); return h; }
  private fijar(o: THREE.Object3D): void { o.traverse((x) => x.layers.set(1)); }
  private pintar(): void {
    const { gl, cam, escena } = this;
    // Si girar va lento en esta gráfica, lo fijo se pinta a media nitidez mientras dura el movimiento.
    const f = this.quieta || this.pesa < 8 ? this.fondo : this.borrador, k = f === this.fondo ? 1 : 0.55;
    if (!this.fondoListo || !this.quieta) { const v = gl.getDrawingBufferSize(new THREE.Vector2()).multiplyScalar(k).round(); if (f.width !== v.x || f.height !== v.y) f.setSize(v.x, v.y); cam.layers.set(1); gl.setRenderTarget(f); gl.clear(); gl.render(escena, cam); gl.setRenderTarget(null); this.fondoListo = this.quieta; }
    this.telonU.c.value = f.texture; this.telonU.p.value = f.depthTexture; gl.autoClear = false; gl.clear(); gl.render(this.telon, this.camT); cam.layers.set(0); gl.render(escena, cam); gl.autoClear = true;
  }

  private hacerTela(): void {
    // La tela baja del remate al antepecho, cuelga y se tiende por el suelo hacia quien mira.
    const eje: [number, number][] = [], r = 0.17, zc = 2.06, yc = -0.13;
    for (let i = 0; i <= 30; i++) eje.push([(i / 30) * zc, (i / 30) * (yc + r)]);
    for (let i = 1; i <= 8; i++) { const a = (i / 8) * Math.PI / 2; eje.push([zc + Math.sin(a) * r, yc + Math.cos(a) * r]); }
    for (let i = 1; i <= 26; i++) { const t = i / 26; eje.push([zc + r + 0.05 * t + Math.sin(t * 3.1) * 0.03, mezcla(yc, SUELO + 0.2, t)]); }
    for (let i = 1; i <= 8; i++) { const a = (i / 8) * Math.PI / 2; eje.push([zc + r + 0.05 + 0.19 * (1 - Math.cos(a)), SUELO + 0.2 - 0.185 * Math.sin(a)]); }
    for (let i = 1; i <= 26; i++) { const t = i / 26; eje.push([zc + r + 0.24 + t * 2.3, SUELO + 0.016 + Math.max(0, Math.sin(t * 11 - 0.6)) * 0.03 * t]); }
    const nx = 16, pos: number[] = [], S: number[] = [], dir: number[] = [], idx: number[] = []; let s = 0;
    eje.forEach(([z, y], i) => {
      if (i) s += Math.hypot(z - eje[i - 1][0], y - eje[i - 1][1]); const a = eje[Math.max(0, i - 1)], b = eje[Math.min(eje.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let k = 0; k <= nx; k++) { pos.push((k / nx - 0.5) * ANCHO, y + (i > 64 ? Math.sin(k * 1.3) * 0.006 : 0), z); S.push(s); dir.push(0, (b[1] - a[1]) / l, (b[0] - a[0]) / l); if (i && k < nx) { const q = i * (nx + 1) + k, w = q - nx - 1; idx.push(w, q, w + 1, w + 1, q, q + 1); } }
    });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aS", new THREE.Float32BufferAttribute(S, 1)); g.setAttribute("aLargo", new THREE.Float32BufferAttribute(dir, 3)); g.setIndex(idx); g.computeVertexNormals();
    const q = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: TELA_V, fragmentShader: TELA_F, uniforms: this.u, side: THREE.DoubleSide })); q.frustumCulled = false; this.escena.add(q);
    const som = new THREE.Mesh(new THREE.PlaneGeometry(ANCHO + 1, 3.6), new THREE.MeshBasicMaterial({ map: lienzo(128, 128, (c) => { c.filter = "blur(9px)"; c.fillStyle = "rgba(0,0,0,.85)"; c.fillRect(16, 16, 96, 96); }), transparent: true, depthWrite: false })); som.rotation.x = -Math.PI / 2; som.position.set(0, SUELO + 0.006, 3.6); this.fijar(som); this.escena.add(som);
  }

  private hacerUrdimbre(): void {
    const M = 14, a: number[] = [], idx: number[] = [];
    for (let e = 0; e < HILOS; e++) for (let i = 0; i <= M; i++) { const s = i <= 8 ? (i / 8) * (Z_MALLAS / Z_ATRAS) : mezcla(Z_MALLAS / Z_ATRAS, 1, (i - 8) / (M - 8)), q = a.length / 3; a.push(e, s, -1, e, s, 1); if (i < M) idx.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute("aHilo", new THREE.Float32BufferAttribute(a, 3)); g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(a.length), 3)); g.setIndex(idx);
    const h = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: URDIMBRE_V, fragmentShader: URDIMBRE_F, uniforms: this.u, side: THREE.DoubleSide })); h.frustumCulled = false; this.escena.add(h);
    const b: number[] = []; for (let e = 0; e < HILOS; e++) for (const [x, y] of [[0, 1], [1, 2], [2, 3]]) b.push(e, x, e, y);
    const c = new THREE.BufferGeometry(); c.setAttribute("aHilo", new THREE.Float32BufferAttribute(b, 2)); c.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(b.length / 2 * 3), 3));
    const l = new THREE.LineSegments(c, new THREE.ShaderMaterial({ vertexShader: CORDON_V, fragmentShader: CORDON_F, uniforms: this.u })); l.frustumCulled = false; this.escena.add(l);
  }

  private hacerBatan(m: ReturnType<typeof materiales>): void {
    const P = new Piezas(), L = 6, X = X_PIERNA, cuero = new THREE.MeshStandardMaterial({ color: "#6b3a1c", roughness: 0.8 });
    // Mesa por donde corre la lanzadera, peine de latón entre dos reglas y la pieza que se empuja.
    P.viga(m.ebano, L, 0.2, 0.3, 0, -0.32, 0.02); P.viga(m.nogal, L, 0.05, 0.24, 0, -0.2, 0.06); P.viga(m.ebano, 5.36, 0.15, 0.17, 0, 0.62, -0.03, 0, 0, 0, 0.07); P.viga(m.laton, ANCHO + 0.1, 0.022, 0.03, 0, 0.53, -0.03); P.viga(m.laton, ANCHO + 0.1, 0.022, 0.03, 0, -0.17, -0.03);
    for (let i = 0; i <= 140; i++) P.viga(m.laton, 0.007, 0.7, 0.035, (i / 140 - 0.5) * (ANCHO + 0.04), 0.18, -0.03, 0, 0, 0, 0.002);
    for (const s of [-1, 1]) {
      // Larguero completo, del ojo que abraza el eje al pasador de la biela.
      P.viga(m.nogal, 0.13, 4.98, 0.12, s * X, EJE.y - 2.53, -CUELGA); P.rollo(m.hierro, 0.1, 0.17, s * X, EJE.y, -CUELGA); for (const k of [-1, 1]) P.viga(m.hierro, 0.016, 0.62, 0.1, s * X + k * 0.071, EJE.y - 0.32, -CUELGA, 0, 0, 0, 0.004); for (const y of [0.16, 0.34, 0.52]) P.rollo(m.laton, 0.02, 0.17, s * X, EJE.y - y, -CUELGA, 0, 0.02, 8);
      for (const y of [0.72, 0.5, -0.17, -0.45]) P.viga(m.laton, 0.15, 0.04, 0.14, s * X, y, -CUELGA); P.viga(m.hierro, 0.15, 0.2, 0.135, s * X, EJE.y - PASADOR, -CUELGA); P.rollo(m.hierro, 0.035, 0.32, s * (X + 0.16), EJE.y - PASADOR, -CUELGA); P.rollo(m.laton, 0.055, 0.025, s * (X + 0.325), EJE.y - PASADOR, -CUELGA);
      // Caja donde descansa la lanzadera: piso, frente, tope de cuero y testero.
      P.viga(m.nogal, 0.82, 0.05, 0.22, s * 2.57, -0.15, 0.07); P.viga(m.nogal, 0.84, 0.2, 0.035, s * 2.57, -0.1, 0.205); P.viga(m.laton, 0.84, 0.018, 0.045, s * 2.57, 0.005, 0.205); P.viga(m.nogal, 0.03, 0.22, 0.25, s * 2.982, -0.09, 0.09); P.viga(cuero, 0.025, 0.1, 0.1, s * 2.95, -0.055, 0.075);
    }
    P.viga(m.nogal, X * 2, 0.11, 0.09, 0, 3.5, -CUELGA); P.rollo(m.hierro, 0.045, MARCO * 2 + 0.3, 0, EJE.y, -CUELGA); for (const s of [-1, 1]) P.rollo(m.laton, 0.07, 0.04, s * (MARCO + 0.15), EJE.y, -CUELGA);
    const g = P.armar(false); g.position.set(0, -EJE.y, CUELGA); this.batan.add(g); this.batan.position.set(0, EJE.y, EJE.z); this.escena.add(this.batan); this.hacerCiguenal(m);
    // Lanzadera: barquito de madera con puntas de latón y la canilla de seda.
    const Q = new Piezas(), perfil = Array.from({ length: 25 }, (_, i): [number, number] => { const t = i / 24; return [0.098 * Math.sin(Math.PI * t) ** 0.62 + 0.001, (t - 0.5) * 1]; });
    Q.torneado(m.nogal, perfil, 0, 0, 0, 0, Math.PI / 2); for (const s of [-1, 1]) Q.poner(m.laton, new THREE.ConeGeometry(0.036, 0.15, 16), s * 0.48, 0, 0, 0, 0, -s * Math.PI / 2);
    const cuerpo = Q.armar(false); cuerpo.scale.set(1, 0.72, 1.12); this.canilla = new THREE.MeshStandardMaterial({ color: "#d29a3a", roughness: 0.38 }); const can = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.32, 6, 16), this.canilla); can.rotation.z = Math.PI / 2; can.position.y = 0.045;
    this.lanzadera.add(cuerpo, can); this.escena.add(this.lanzadera);
    // La segunda lanzadera corre por su propio carril, delante de la primera.
    this.canilla2 = new THREE.MeshStandardMaterial({ color: "#e0ac4c", roughness: 0.3, metalness: 0.35 }); const can2 = can.clone(); can2.material = this.canilla2; this.lanzadera2 = new THREE.Group(); this.lanzadera2.add(cuerpo.clone(), can2); this.escena.add(this.lanzadera2);
    const R = new Piezas(); R.viga(m.nogal, L, 0.05, 0.16, 0, -0.2, 0.3); R.viga(m.laton, L, 0.03, 0.012, 0, -0.17, 0.38); this.repisa = R.armar(false) as THREE.Group; this.repisa.position.copy(g.position); this.batan.add(this.repisa);
    // El hilo tendido: una línea de tela que todavía está suelta entre los hilos.
    for (const cinta of this.cintas) { const n = (TIRAS + 1) * 2, h = new THREE.BufferGeometry(), id: number[] = []; for (let i = 0; i < TIRAS; i++) id.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
    h.setIndex(id); h.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); h.setAttribute("aSaca", new THREE.BufferAttribute(new Float32Array(n), 1)); h.setAttribute("aS", new THREE.Float32BufferAttribute(Array.from({ length: n }, (_, i) => (i % 2 ? LINEA : 0)), 1)); h.setAttribute("normal", new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [0, 1, 0]).flat(), 3)); h.setAttribute("aLargo", new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [0, 0, 1]).flat(), 3));
    const hilo = new THREE.Mesh(h, new THREE.ShaderMaterial({ defines: { CINTA: 1 }, vertexShader: TELA_V, fragmentShader: TELA_F, uniforms: { ...this.u, ...cinta }, side: THREE.DoubleSide })); hilo.frustumCulled = false; this.hilos.push(hilo); this.escena.add(hilo); }
  }

  /** El cigüeñal: una vuelta por línea. Sus codos llevan dos placas, y la biela pasa entre ellas sin tocar el eje. */
  private hacerCiguenal(m: ReturnType<typeof materiales>): void {
    const r = BIELA.r, P = new Piezas(), R = new Piezas(); P.rollo(m.hierro, 0.05, (X_BIELA - 0.09) * 2, 0, 0, 0);
    for (const s of [-1, 1]) {
      for (const k of [-0.115, 0.115]) { P.viga(m.hierro, 0.05, r + 0.2, 0.16, s * X_BIELA + k, r / 2, 0); P.rollo(m.hierro, 0.17, 0.05, s * X_BIELA + k, -0.06, 0); } P.rollo(m.laton, 0.045, 0.28, s * X_BIELA, r, 0);
      const de = X_BIELA + 0.09, a = MARCO + 0.42; P.rollo(m.hierro, 0.05, a - de, s * (a + de) / 2, 0, 0); P.poner(m.laton, engrane(0.74, 56, 0.07), s * (MARCO + 0.3), 0, 0, 0, Math.PI / 2); P.rollo(m.hierro, 0.11, 0.13, s * (MARCO + 0.3), 0, 0); P.rollo(m.laton, 0.06, 0.03, s * a, 0, 0);
      // Biela: caña de nogal con un ojo de latón en cada punta.
      const x = s * X_BIELA; R.viga(m.nogal, 0.06, BIELA.l - 0.3, 0.1, x, BIELA.l / 2, 0); for (const y of [0, BIELA.l]) { R.rollo(m.laton, 0.085, 0.075, x, y, 0); R.viga(m.laton, 0.068, 0.2, 0.108, x, y ? y - 0.17 : 0.17, 0); }
    }
    this.ciguenal.add(P.armar(false)); this.ciguenal.position.set(0, CIGUENAL.y, CIGUENAL.z); this.bielas.add(R.armar(false)); this.escena.add(this.ciguenal, this.bielas);
  }
  /** Pone eje, batán, bielas y cigüeñal para que el peine quede en `z`: todo sale del mismo ángulo. */
  private mecer(z: number): number {
    const a = inclina(z); this.batan.rotation.x = a; const [y, w] = enBatan(a, EJE.y - PASADOR, -CUELGA), dy = y - CIGUENAL.y, dz = w - CIGUENAL.z, { r, l } = BIELA, d = Math.min(l + r - 1e-5, Math.max(l - r + 1e-5, Math.hypot(dy, dz))), n = Math.hypot(dy, dz), uy = dy / n, uz = dz / n, k = (r * r - l * l + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r * r - k * k)) * this.rama, py = uy * k + uz * h, pz = uz * k - uy * h;
    this.ciguenal.rotation.x = Math.atan2(pz, py); this.bielas.position.set(0, CIGUENAL.y + py, CIGUENAL.z + pz); this.bielas.rotation.x = Math.atan2(dz - pz, dy - py); return a;
  }

  private hacerTarjetas(m: ReturnType<typeof materiales>): void {
    const P = new Piezas(), l = CIL.lado - 0.03; P.viga(m.nogal, TARJ.w + 0.06, l, l, 0, 0, 0); for (const s of [-1, 1]) { P.viga(m.laton, 0.05, l + 0.03, l + 0.03, s * (TARJ.w / 2 + 0.05), 0, 0); P.rollo(m.hierro, 0.05, 0.5, s * (TARJ.w / 2 + 0.3), 0, 0); P.poner(m.laton, engrane(0.27, 8, 0.05, 4), s * (TARJ.w / 2 + 0.2), 0, 0, 0, Math.PI / 2); }
    this.cilindro.add(P.armar(false)); this.cilindro.position.set(0, CIL.y, CIL.z); this.escena.add(this.cilindro);
    const F = new Piezas(); for (const s of [-1, 1]) { F.viga(m.laton, 0.07, 2.9, 0.09, s * (TARJ.w / 2 + 0.44), CIL.y + 1.3, CIL.z); F.viga(m.laton, 0.14, 0.16, 0.16, s * (TARJ.w / 2 + 0.44), CIL.y, CIL.z); } F.viga(m.ebano, MARCO * 2 - 0.2, 0.12, 0.16, 0, CIL.y + 2.7, CIL.z - 0.02); const fijo = F.armar(false); this.fijar(fijo); this.escena.add(fijo);
    const g = new THREE.PlaneGeometry(TARJ.w, TARJ.paso, 1, 1); for (const k of ["aLinea", "aFig", "aLuz"]) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(N_TARJ), 1));
    this.cadena = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ vertexShader: TARJ_V, fragmentShader: TARJ_F, uniforms: this.u, side: THREE.DoubleSide }), N_TARJ); this.cadena.frustumCulled = false; this.escena.add(this.cadena);
  }

  private hacerPolvo(): void {
    const n = 220, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([(Math.random() - 0.5) * 11, Math.random() * 7 - 2, (Math.random() - 0.5) * 11], i * 3);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); const t = brillo("255,214,160");
    this.polvo = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.035, map: t, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false })); this.escena.add(this.polvo);
    const h = new THREE.BufferGeometry(); h.setAttribute("position", new THREE.BufferAttribute(new Float32Array(180).fill(-50), 3)); this.motas = new THREE.Points(h, new THREE.PointsMaterial({ size: 0.05, map: t, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })); this.motas.frustumCulled = false; this.escena.add(this.motas);
  }

  /** Avisa que la tela tiene tramos nuevos. */
  subirTela(): void { this.tDib.needsUpdate = true; this.tTar.needsUpdate = true; }
  /** Pone el telar en un punto de la tela, quieto. */
  colocar(p: number): void { this.linea = Math.floor(p + 1e-6); this.parte = this.va = this.va2 = Math.max(0, p - this.linea); this.lado = this.linea % 2 ? -1 : 1; this.desde = 9; this.subirTela(); }

  /** Lleva el tejido hasta `p`, en líneas con decimales. Cada orilla que cruza hace un ciclo completo. */
  tejer(p: number): void { const l = Math.floor(p + 1e-6); if (l > this.linea) { this.cerrar(l); this.alCerrar?.(this.lado); } if (l >= this.linea) this.parte = Math.max(0, p - this.linea); }
  /** Toque a tiempo: los hilos vibran y el tramo nuevo se enciende. */
  toque(fino: boolean): void { this.u.uVib.value = 1; this.u.uBrillo.value = fino ? 1.5 : 1; }

  /** El hilo llegó a la orilla: se aprieta la línea y el telar da un ciclo completo. */
  private cerrar(l: number): void {
    this.linea = l; this.desde = 0; this.rama = -1; /* pasado el golpe, el cigüeñal sigue de largo */ this.va = this.va2 = 0; this.lado = l % 2 ? -1 : 1; this.u.uVib.value = Math.max(this.u.uVib.value, 0.8); const fuerte = true;
    const p = this.motas.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < (fuerte ? 12 : 5); i++) { const k = this.motaN++ % 60; p.setXYZ(k, (Math.random() - 0.5) * ANCHO, 0.05, 0.05); this.motaV.set([(Math.random() - 0.5) * 0.7, 0.4 + Math.random() * 0.9, Math.random() * 0.6], k * 3); }
  }
  /** Fuera de tiempo: el batán rebota y nada avanza. */
  rebote(): void { this.temblor = 1; }
  destello(): void { this.u.uGlow.value = 1; }

  irDirecto(): void { this.camara.directo(); this.fondoListo = false; }

  cuadro(dt: number, t: number): void {
    const u = this.u; u.uT.value = t; this.desde += dt / this.spb; const T = this.desde;
    u.uVib.value *= Math.exp(-dt * 7); u.uBrillo.value *= Math.exp(-dt * 5); u.uGlow.value = Math.max(0, u.uGlow.value - dt / 1.8); this.temblor *= Math.exp(-dt * 12);

    // Batán: cabecea con el pulso. En el último tramo de la línea viene hasta el bordado, llega justo cuando se completa y regresa.
    let z = ATRAS; if (this.pos !== null) { const f = this.pos - Math.floor(this.pos); z += 0.12 * Math.max(suave(0.62, 1, f) ** 1.5, 1 - suave(0, 0.32, f)); }
    const viene = Math.min(1, Math.max(0, (this.parte - 0.86) / 0.14)); z = Math.max(z, mezcla(ATRAS, TOPE, viene * viene)); if (T < 0.42) z = Math.max(z, mezcla(TOPE, ATRAS, suave(0.04, 0.42, T)));
    this.bz += Math.max(-dt * 14, Math.min(dt * 14, z - this.bz)); z = this.bz;
    z += Math.sin(t * 90) * this.temblor * 0.02; if (this.rama < 0 && this.bz < ATRAS + 0.015) this.rama = 1; const ang = this.mecer(z); u.uBatan.value = -z;

    // Tarjeta y calada.
    const paso = suave(0.08, 0.34, T); u.uLA.value = this.linea - 1; u.uLB.value = this.linea; u.uFase.value = suave(0.04, 0.42, T); const entra = suave(0.1, 0.34, T); u.uFilas.value = (this.linea - 1 + entra) * POR_GOLPE;
    // La lanzadera espera a que abra la calada y luego alcanza al hilo.
    // Cada cuarto cae en su cuarto de tela; el último se apura un poco para dejarle paso al golpe.
    const punta = (x: number): number => (x < 0.75 ? x : Math.min(1, 0.75 + (x - 0.75) * (0.25 / 0.11))), de = (x: number): number => Math.min(1, Math.max(0, x - this.linea)), D = this.dos;
    if (T > 0.36) { const k = 1 - Math.exp(-dt * 16); this.va += (punta(D ? de(D[0]) : this.parte) - this.va) * k; this.va2 += ((D ? punta(de(D[1])) : 0) - this.va2) * k; }
    const giro = this.linea - 1 + paso; this.cilindro.rotation.x = giro * Math.PI / 2; this.ponerCadena(giro);

    // Lanzadera: cruza con la calada abierta y deja la trama esperando el golpe.
    const vuelo = this.va, xa = -this.lado * CAJA, xb = this.lado * CAJA, x = mezcla(xa, xb, vuelo), [yl, zl] = enBatan(ang, -0.055, 0.075), [y2, z2] = enBatan(ang, -0.09, 0.3); this.lanzadera.position.set(x, yl, zl); this.lanzadera.rotation.x = ang; this.lanzadera.rotation.y = Math.sin(vuelo * Math.PI) * 0.03;
    this.lanzadera2.visible = this.repisa.visible = !!D; this.lanzadera.scale.setScalar(D ? 0.7 : 0.8); if (D) { this.lanzadera2.scale.setScalar(0.7); this.lanzadera2.rotation.x = ang; this.lanzadera2.position.set(mezcla(xa, xb, this.va2), y2, z2); }
    const nueva = this.tela.trama(this.linea), fondo = "#a3172f", dibujo = nueva === "#7e1023" ? "#e0ac4c" : nueva; this.canilla.color.set(D || nueva === "#7e1023" ? fondo : nueva); this.canilla2.color.set(dibujo);
    // El hilo es una sola pieza de principio a fin: sale de la lanzadera, descansa en la calada, el peine lo empuja y, ya pegado, avanza con la tela.
    const llega = T < 0.36, lado = llega ? -this.lado : this.lado;
    for (const [j, hilo] of this.hilos.entries()) {
    const ci = this.cintas[j], avance = j ? this.va2 : this.va, tip = llega ? 1 : avance, carril = D ? (j ? 0.045 : -0.045) : 0; hilo.visible = (!j || (!!D && !llega)) && (llega ? entra < 1 : avance > 0.004);
    ci.uTrama.value = D && !llega ? j + 1 : 0; ci.uSeda.value.set(j ? dibujo : fondo);
    ci.uFilas.value = (this.linea + (llega ? 0 : 1)) * POR_GOLPE; ci.uHilo.value = llega ? 2 : tip + (tip > 0.995 ? 1 : 0); ci.uLado.value = lado; ci.uViva.value = llega ? 1 - suave(0.16, 0.34, T) : 1;
    const h = hilo.geometry.attributes.position as THREE.BufferAttribute, sa = hilo.geometry.attributes.aSaca as THREE.BufferAttribute, tenso = suave(0.9, 1, tip) * 0.8, empuja = z + 0.035 - LINEA / 2;
    for (let i = 0; i <= TIRAS; i++) {
      const k = i / TIRAS, d = Math.max(0, tip - k) * ANCHO + tenso; let hz = -LINEA / 2 + entra * LINEA;
      if (!llega) hz = Math.max(Math.min(empuja, -LINEA / 2), mezcla(-LINEA / 2, mezcla(j ? z2 : zl, REPOSO + carril, suave(0, 0.75, d)), suave(0, 0.1, k)));
      const junto = suave(-0.3, -LINEA, hz), g = mezcla(0.066, LINEA, junto) / 2, saca = 0.2 * (1 - junto) * suave(0.3, 0.7, d); if (i === TIRAS >> 1) ci.uJunto.value = junto; const hx = lado * (k - 0.5) * ANCHO, hy = 0.005 + Math.max(0, -hz) * 0.03; h.setXYZ(i * 2, hx, hy, hz - g); h.setXYZ(i * 2 + 1, hx, hy, hz + g); sa.setX(i * 2, saca); sa.setX(i * 2 + 1, saca);
    } h.needsUpdate = sa.needsUpdate = true; }

    const mp = this.motas.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < 60; i++) { const k = i * 3; this.motaV[k + 1] -= dt * 1.5; mp.setXYZ(i, mp.getX(i) + this.motaV[k] * dt, mp.getY(i) + this.motaV[k + 1] * dt, mp.getZ(i) + this.motaV[k + 2] * dt); if (mp.getY(i) < -0.2) mp.setY(i, -50); } mp.needsUpdate = true;
    this.polvo.position.set(Math.sin(t * 0.07) * 0.5, Math.sin(t * 0.11) * 0.4, 0);

    // Mientras la cámara viaja se pinta todo; al llegar, el fondo se calcula una vez y se reutiliza.
    if (this.camara.cuadro(dt)) this.fondoListo = false;
    // En pantallas altas la toma larga se aleja más que la pared del frente: entonces no se pinta.
    this.atras.visible = this.cam.position.z < FRENTE - 0.4;
    this.pintar(); this.vigilar(dt);
  }

  private M = new THREE.Matrix4(); private Q = new THREE.Quaternion(); private E = new THREE.Euler(); private V = new THREE.Vector3(); private UNO = new THREE.Vector3(1, 1, 1);
  private ponerCadena(giro: number): void {
    const g = this.cadena.geometry, aL = g.attributes.aLinea as THREE.BufferAttribute, aF = g.attributes.aFig as THREE.BufferAttribute, aZ = g.attributes.aLuz as THREE.BufferAttribute, base = Math.floor(giro), r = CIL.lado / 2 + 0.006, orden: Figura[] = ["q", "8", "16", "h"];
    for (let i = 0; i < N_TARJ; i++) {
      const n = base - 4 + i, j = n - giro; let y: number, z: number, a: number;
      if (j >= 0) { y = CIL.y + j * TARJ.paso; z = CIL.z + r + Math.sin(Math.min(1, j) * Math.PI) * 0.07; a = 0; }
      else if (j > -2) { a = -j * Math.PI / 2; y = CIL.y - Math.sin(a) * r; z = CIL.z + Math.cos(a) * r; }
      else { a = Math.PI; y = CIL.y + (-j - 2) * TARJ.paso; z = CIL.z - r; }
      this.M.compose(this.V.set(0, y, z), this.Q.setFromEuler(this.E.set(a, 0, 0)), this.UNO); this.cadena.setMatrixAt(i, this.M);
      aL.setX(i, Math.max(0, n)); const f = n - this.linea + this.prox; aF.setX(i, !this.figuras.length ? -3 : orden.indexOf(this.figuras[((f % this.figuras.length) + this.figuras.length) % this.figuras.length])); aZ.setX(i, Math.max(0, 1 - Math.abs(j)));
    }
    this.cadena.instanceMatrix.needsUpdate = aL.needsUpdate = aF.needsUpdate = aZ.needsUpdate = true;
  }

  private medir(): void { if (this.dormido) return; const w = innerWidth, h = innerHeight; this.gl.setPixelRatio(Math.min(devicePixelRatio, 1.5) * this.nivel); this.gl.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.fondoListo = false; }
  /** Prepara todos los materiales a la vez, sin detener la página. Cada uno para donde se pinta: lo fijo va al fondo. */
  async preparar(): Promise<void> {
    const { gl, cam, escena } = this, listos: Promise<unknown>[] = []; cam.layers.enable(1);
    for (const o of escena.children) if (!(o instanceof THREE.Light)) { gl.setRenderTarget(o.layers.mask & 2 ? this.fondo : null); listos.push(gl.compileAsync(o, cam, escena)); }
    gl.setRenderTarget(null); listos.push(gl.compileAsync(this.telon, this.camT)); await Promise.race([Promise.all(listos), new Promise((r) => setTimeout(r, 12000))]);
  }
  /** Mide cuánto cuesta un cuadro en esta gráfica y ajusta la resolución antes de que se note. */
  calibrar(): number {
    const g = this.gl.getContext(), px = new Uint8Array(4), cuesta = (): number => { const a = performance.now(); for (let i = 0; i < 4; i++) { this.pintar(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); } return (performance.now() - a) / 4; };
    this.pintar(); this.nivel = 1; this.medir(); cuesta(); let ms = 0;
    for (let i = 0; i < 3; i++) { ms = cuesta(); if (ms <= 17 || this.nivel <= 0.6) break; this.nivel = Math.max(0.6, this.nivel * Math.max(0.75, Math.sqrt(15.5 / ms))); this.medir(); }
    this.lentos = this.pesa = 0; return ms;
  }
  private vigilar(dt: number): void {
    if (!this.quieta) { if (this.pesa < 8) this.pesa = Math.max(0, this.pesa + (dt > 1 / 38 ? 1 : -0.5)); return; }
    this.lentos = dt > 1 / 26 ? this.lentos + 1 : Math.max(0, this.lentos - 2);
    if (this.lentos > 60 && this.nivel > 0.6) { this.nivel = Math.max(0.6, this.nivel - 0.12); this.lentos = 0; this.medir(); }
  }
  info(): Record<string, number> { return { nivel: this.nivel, llamadas: this.gl.info.render.calls, tri: this.gl.info.render.triangles, linea: this.linea }; }
}
