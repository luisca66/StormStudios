import "@fontsource/young-serif/latin-400.css";
import "@fontsource/alegreya-sans/latin-400.css";
import "@fontsource/alegreya-sans/latin-500.css";
import "@fontsource/alegreya-sans/latin-700.css";
import "./style.css";
import { mediana } from "@ritmo/evaluacion";
import { Sound } from "./audio";
import { figuraDe, FINURA, HILOS, POR_GOLPE, portada, SEDAS, type Tramo } from "./seda";
import { type Vista } from "./camara";
import { colorDe, componer } from "./melodia";
import { compasDe, inicioDe, MELODIA, NIVEL, numeroDeNota, tiemposEn, type Bi, type Ejercicio, type Suceso } from "./ritmos";
import { PULSO_PORTADA, SonidoPortada } from "./portada";
import { Partitura, type Marca } from "./partitura";
import { Telar } from "./telar";
import { Galeria } from "./galeria";
import type { Sala } from "./sala";
import { fullscreenSupported, isFullscreen, onFullscreenChange, toggleFullscreen } from "./fullscreen";

const en = new URLSearchParams(location.search).get("lang") === "en", en2 = en ? 1 : 0;
const t = (es: string, eng: string): string => (en ? eng : es);
const b = (x: Bi): string => x[en ? 1 : 0];
document.documentElement.lang = en ? "en" : "es"; document.title = `${t("El Telar", "The Loom")} · Storm Studios`;

const ui = document.getElementById("ui")!;
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", ...h: (Node | string | null)[]): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...h.filter((x): x is Node | string => x !== null && x !== "")); return e; };
const boton = (texto: string, cls: string, fn: () => void): HTMLButtonElement => { const x = el("button", cls, texto); x.type = "button"; x.onclick = () => { x.blur(); fn(); }; return x; };

let telar: Telar;
try { telar = new Telar(document.getElementById("stage") as HTMLCanvasElement); } catch (e) { ui.append(el("p", "fatal", t("Tu navegador no pudo iniciar los gráficos 3D.", "Your browser could not start 3D graphics."))); throw e; }

// ------------------------------------------------------------ Estado
/** Ventana de acierto, igual que en Lectura Rítmica: ±150 ms, sin pasar del 45 % de la distancia entre notas. */
const VENTANA = 0.15, PRECISO = 0.05;
/** Una nota larga cuenta si se sostiene al menos esta parte. */
const SOSTEN = 0.4;
/** Antes de un silencio hay que soltar a tiempo: margen en segundos, más corto si la nota o el silencio son cortos. */
const SUELTA = 0.3, margenSuelta = (dur: number, spb: number, parte: number): number => Math.min(SUELTA, dur * spb * parte);
/** Lo que se guarda en este navegador: la tela sigue donde se quedó. */
interface Guardado { nivel: number; ej: number; correctos: number; p: number; previas: number[] }
type Voz = 0 | 1; type Mano = "izq" | "der";
/** A dos manos cada una tiene su tecla: los dedos medios de cada lado. */
const TECLA: Record<Mano, string> = { izq: "D", der: "L" };
/** Nota que está corriendo: de `p0` a `p0 + lineas` mientras el reloj va de `de` a `fin`. */
interface Activa { /** Voz: 0 es la que lee; 1, la de la otra mano. */ v: Voz; m: number; i: number; p0: number; lineas: number; de: number; fin: number; en: number; dur: number; larga: boolean; /** Si va ligada, los tiempos que hay que sostener para llegar a la última nota ligada. */ ata: number; /** Si es síncopa, los que faltan para pasar sobre la parte fuerte. */ sincopa: number; /** El silencio que la corta: en qué compás y lugar está y cuánto dura. */ silencio: { m: number; i: number; dur: number } | null; /** Tecla o dedo que la toca: soltar otro no la corta. */ quien: string | number; callar: (() => void) | null }
interface Sesion extends Guardado {
  bpm: number; spb: number; inicio: number; inicioMs: number; medidas: number[]; bus: GainNode; lat: number;
  /** Último tiempo programado; la entrada va de −previo a −1. */
  sonado: number; previo: number;
  /** Línea de la tela donde empieza la figura del nivel. */
  base: number;
  marcas: Map<string, Marca>; juicio: Map<number, Marca>; /** Por qué no cuenta cada compás fallado: se queda la primera razón. */ fallas: Map<number, string>; cortas: number; juzgado: number; visto: number;
  /** Una nota por voz puede estar corriendo a la vez. */
  activas: [Activa | null, Activa | null]; /** Lo tejido por cada voz; a dos manos la tela avanza con la que va atrás. */ ps: [number, number];
  /** A dos manos, una sola línea repartida nota por nota. */ alterna: boolean; /** Mano que abre: 0, la derecha; 1, la izquierda. Sigue a quien toca. */ fase: 0 | 1; /** Última nota tocada y con qué mano. */ previa: { k: number; mano: Mano } | null;
  /** Dos ritmos a la vez, uno por mano (ejercicios con `otra`: nivel 8), y qué mano lleva la voz principal. */
  dos: boolean; lee: Mano; /** Salida de sonido de cada voz: la izquierda suena a la izquierda. */ salidas: [AudioNode, AudioNode];
  ayuda: boolean; malos: number; vacios: number; notas: number; /** Melodía del ejercicio, sacada de la seda: [vuelta][compás][nota]. El nivel 1 no la usa: lleva la suya, escrita. */ mel: number[][][] | null; limpios: number; medidos: number; errores: number[]; pausa: boolean; ultimo: [number, number]; /** Hubo algún toque desde el último compás juzgado. */ toco: boolean;
}
const leeManos = (): 1 | 2 => { try { return localStorage.getItem("telar.manos") === "2" ? 2 : 1; } catch { return 1; } };
/** Una o dos manos. Cada modo guarda sus propias telas. */
let manos: 1 | 2 = leeManos();
let sound: Sound | null = null, s: Sesion | null = null, reloj = 0, /** Lento, Medio o Rápido. */ vel = 1, auto = 0, autoP = 0, elegido = 0;
const apretados = new Set<string | number>(), portadaS = new SonidoPortada();
/** Línea de la portada en que entró el sonido, para que cada orilla caiga en el pulso. */
let ancla: number | null = null;
const leeSonido = (): boolean => { try { return localStorage.getItem("telar.sonido") !== "no"; } catch { return true; } };
let conSonido = leeSonido(), despierta = false;
/** Lo que se adelanta o atrasa esta persona con este equipo. Solo sirve con la misma salida de audio: unos audífonos Bluetooth y unos de cable no se parecen. */
const leeAjuste = (lat: number): number => { try { const g = JSON.parse(localStorage.getItem("telar.ajuste.3") ?? "null") as { a: number; lat: number } | null; return g && Math.abs(g.lat - lat) < 0.04 ? Number(g.a) || 0 : 0; } catch { return 0; } };
let ajuste = 0;
/** Con más retraso que esto, oír tu propia nota ya estorba para tocar. */
const TARDE = 0.11;
const retraso = el("div", "retraso"); retraso.setAttribute("role", "status"); let retrasoVisto = false, revisa = 0;
/** La salida puede cambiar a media canción (se conectan o se quitan audífonos): el juego se reajusta y avisa si el sonido llega tarde. */
function cuidarSalida(q: Sesion): void {
  if (!sound || performance.now() < revisa) return; revisa = performance.now() + 700; const l = sound.latencia;
  if (l > 0.001 && Math.abs(l - q.lat) > 0.03) { q.lat = l; q.errores = []; ajuste = leeAjuste(l); }
  const tarde = l > TARDE && !retrasoVisto; if (tarde && !retraso.classList.contains("ve")) retraso.replaceChildren(el("p", "", el("strong", "", t(`Tus notas suenan ${l.toFixed(2)} segundos tarde.`, `Your notes sound ${l.toFixed(2)} seconds late.`)), " ", t("Casi siempre es Bluetooth. Usa audífonos de cable o las bocinas de la computadora.", "It is almost always Bluetooth. Use wired headphones or the computer's speakers.")), boton(t("Entendido", "Got it"), "secundario", () => { retrasoVisto = true; retraso.classList.remove("ve"); }));
  retraso.classList.toggle("ve", tarde);
}
/** Una tela guardada por nivel, y el último nivel en que se tejió. */
/** El nivel de dos ritmos se toca siempre con las dos manos: su tela es una sola, sin importar el modo elegido. */
const doble = (n: number): boolean => !!NIVEL[n]?.ejercicios[0].otra;
/** Con cuántas manos se terminó cada seda; vacío si todavía no. */
const conManos = (n: number): (1 | 2)[] => { const m = manos, l = ([1, 2] as const).filter((k) => { manos = k; return leeTapete(n) !== null && !(k === 1 && doble(n)); }); manos = m; return l; }, misSedas = (): number[] => NIVEL.map((_, n) => n).filter((n) => conManos(n).length);
const guarda = (n = -1): string => (manos === 2 && !doble(n) ? "telar.dos.tela." : "telar.tela."), tapete = (n: number): string => `${manos === 2 && !doble(n) ? "telar.dos.tapete." : "telar.tapete."}${n}`;
function leeTela(n: number): Guardado | null {
  try {
    const g = JSON.parse(localStorage.getItem(guarda(n) + n) ?? "null") as (Guardado & { v?: number }) | null; if (!g || g.nivel !== n) return null;
    // Telas de versiones anteriores: lo bordado se queda igual y se busca qué ejercicio toca a esa altura de la figura.
    if ((g.v ?? 1) < 3) {
      if (n === 0 && !g.v) g.p = Math.max(0, g.p - 16); if (n === 1 && g.p > 64) g.p += 22; // orilla que se quitó; huerto que se agregó
      const l = NIVEL[n].ejercicios; g.ej = l.findIndex((_, k) => hasta(n, k) > g.p + 1e-6); if (g.ej < 0) return null; const de = g.ej ? hasta(n, g.ej - 1) : 0; g.correctos = Math.min(l[g.ej].meta - 1, Math.floor(((g.p - de) / (hasta(n, g.ej) - de)) * l[g.ej].meta));
    }
    const e = NIVEL[n].ejercicios[g.ej]; return e && g.correctos < e.meta && g.p >= 0 && g.p <= lineasDe(n) && Array.isArray(g.previas) && g.previas.every((k) => NIVEL[k]) ? { nivel: n, ej: g.ej, correctos: g.correctos, p: g.p, previas: g.previas } : null;
  } catch { return null; }
}
/** Un tapete terminado no se pierde nunca: queda aparte de la tela en curso. Devuelve los niveles que lleva debajo. */
function leeTapete(n: number): number[] | null {
  const hecho = (k: number): number[] | null => { try { const g = JSON.parse(localStorage.getItem(tapete(k)) ?? "null") as unknown; return Array.isArray(g) && g.every((j) => NIVEL[j]) ? (g as number[]) : null; } catch { return null; /* sin almacenamiento o dañado */ } }, suyo = hecho(n); if (suyo) return suyo;
  // También cuenta la que quedó debajo de otra, en curso o ya terminada.
  for (let k = n + 1; k < NIVEL.length; k++) for (const q of [leeTela(k)?.previas, hecho(k)]) { const i = q?.indexOf(n) ?? -1; if (q && i >= 0) return q.slice(0, i); } return null;
}
function guardar(q: Sesion, fin = false): void { try { localStorage.setItem(`${guarda()}ultima`, String(q.nivel)); if (fin) { localStorage.setItem(tapete(q.nivel), JSON.stringify(q.previas)); localStorage.removeItem(guarda(q.nivel) + q.nivel); const n = q.nivel + 1; /* la tela terminada espera, completa, al principio del nivel que sigue */ if (NIVEL[n] && !leeTela(n)) { localStorage.setItem(guarda(n) + n, JSON.stringify({ v: 3, nivel: n, ej: 0, correctos: 0, p: 0, previas: [...q.previas, q.nivel] })); localStorage.setItem(`${guarda()}ultima`, String(n)); } } else localStorage.setItem(guarda(q.nivel) + q.nivel, JSON.stringify({ v: 3, nivel: q.nivel, ej: q.ej, correctos: q.correctos, p: q.p, previas: q.previas } satisfies Guardado & { v: number })); } catch { /* sin almacenamiento */ } }
let tareas: { en: number; fn: () => void }[] = [];
const luego = (d: number, fn: () => void): void => { tareas.push({ en: reloj + d, fn }); };
const lineasDe = (n: number): number => figuraDe(n).filas / POR_GOLPE;
const compasesDe = (n: (typeof NIVEL)[number]): number => n.ejercicios.reduce((k, e) => k + e.meta, 0);
const ejDe = (q: Guardado): Ejercicio => NIVEL[q.nivel].ejercicios[q.ej];
/** Los compases de una voz: la principal y, con dos ritmos a la vez, la otra. */
const vozDe = (e: Ejercicio, v: Voz): Suceso[][] => (v ? e.otra ?? [] : e.compases), conTeclas = (q: Sesion): boolean => q.dos || q.alterna, voces = (q: Sesion): Voz[] => { const v = sola(q); return v !== null ? [v] : q.dos ? [0, 1] : [0]; };
/** Cada ejercicio a dos ritmos se arma por partes: cuatro compases con la izquierda sola, cuatro con la derecha sola y ocho juntas. */
const PARTES = [4, 8, 16], parteDe = (q: Sesion): number => (q.correctos < PARTES[0] ? 0 : q.correctos < PARTES[1] ? 1 : 2);
/** La voz que toca sola en esta parte; null si van las dos, o si el ejercicio lleva un solo ritmo. */
const sola = (q: Sesion): Voz | null => (q.dos && parteDe(q) < 2 ? vozEn(q, parteDe(q) ? "der" : "izq") : null);
/** Compases correctos con que acaba la parte, y a qué altura de la tela queda. */
const metaDe = (q: Sesion): number => (q.dos ? PARTES[parteDe(q)] : ejDe(q).meta), alturaDe = (q: Sesion): number => { const a = q.ej ? hasta(q.nivel, q.ej - 1) : 0; return a + (hasta(q.nivel, q.ej) - a) * (metaDe(q) / ejDe(q).meta); };
/** La ayuda se quita a los cuatro compases correctos; por partes, a los dos de cada mano y a los cuatro de las dos juntas. */
const QUITA = [2, 6, 12], conAyuda = (q: Sesion): boolean => (q.dos ? q.correctos < QUITA[parteDe(q)] : q.correctos < 4);
const manoDe = (q: Sesion, v: Voz): Mano => (v === 0 ? q.lee : q.lee === "der" ? "izq" : "der"), vozEn = (q: Sesion, m: Mano): Voz => (m === q.lee ? 0 : 1);
const clave = (v: Voz, m: number, i: number): string => `${v ? "b" : ""}${m}.${i}`, LADO: Record<Mano, string> = { izq: t("Izquierda", "Left"), der: t("Derecha", "Right") };
/** La mano que toca cada nota cuando se alternan. */
const manoDeNota = (q: Sesion, m: number, i: number): Mano => ((numeroDeNota(ejDe(q), m, i) + q.fase) % 2 ? "izq" : "der");
/** Dice de qué mano se habla, solo cuando hay dos ritmos. */
const deMano = (q: Sesion, v: Voz, x: string): string => (q.dos ? `${LADO[manoDe(q, v)]}: ${x[0].toLowerCase()}${x.slice(1)}` : x);
/** La tela avanza con la mano que va atrás. */
const alinear = (q: Sesion): void => { const v = sola(q); if (v !== null) q.ps[v ? 0 : 1] = q.ps[v]; q.p = q.dos ? Math.min(q.ps[0], q.ps[1]) : q.ps[0]; };
/** Líneas de la figura que ya deben estar tejidas al terminar el ejercicio `ej`. */
function hasta(nivel: number, ej: number): number { const l = NIVEL[nivel].ejercicios, suma = (x: Ejercicio[]): number => x.reduce((n, e) => n + e.pulsos, 0); return (suma(l.slice(0, ej + 1)) / suma(l)) * lineasDe(nivel); }

// ------------------------------------------------------------ Interfaz
const carta = el("section", "carta"), hud = el("div", "hud"), cuenta = el("div", "cuenta"), aviso = el("div", "aviso"), pauta = el("div", "pauta"), papel = new Partitura(), velo = el("div", "velo"), nueva = el("div", "nueva");
aviso.setAttribute("aria-live", "polite"); nueva.setAttribute("aria-live", "polite");
ui.replaceChildren(hud, cuenta, aviso, nueva, pauta, carta, retraso, velo);

const TRAZO = { entrar: "M3 8V5a2 2 0 0 1 2-2h3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M21 16v3a2 2 0 0 1-2 2h-3", salir: "M9 3v3a2 2 0 0 1-2 2H4M20 9h-3a2 2 0 0 1-2-2V4M4 15h3a2 2 0 0 1 2 2v3M15 20v-3a2 2 0 0 1 2-2h3" };
const completa = boton("", "completa", () => alternarCompleta());
let medirEn = Infinity;
/** Dentro del sitio, su barra ya trae el botón: el nuestro solo aparece para salir, cuando la pantalla completa esconde esa barra. */
const enSitio = parent !== window;
// Sin foco después: si no, la barra espaciadora la abriría y cerraría al tocar.
function alternarCompleta(): void { void toggleFullscreen().finally(() => { completa.blur(); }); }
function pintarCompleta(): void {
  const si = isFullscreen(), txt = si ? t("Salir de pantalla completa", "Exit full screen") : t("Pantalla completa", "Full screen");
  completa.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${si ? TRAZO.salir : TRAZO.entrar}"/></svg>`;
  completa.title = `${txt} (F)`; completa.setAttribute("aria-label", txt); completa.hidden = enSitio && !si; bocina.classList.toggle("sola", completa.hidden);
}
addEventListener("resize", () => { medirEn = reloj + 0.4; });
const bocina = boton("", "completa bocina", () => { if (galeria) { conSonido = !conSonido; try { localStorage.setItem("telar.sonido", conSonido ? "si" : "no"); } catch { /* sin almacenamiento */ } volumenSalon(); pintarBocina(); return; } conSonido = !(conSonido && despierta); try { localStorage.setItem("telar.sonido", conSonido ? "si" : "no"); } catch { /* sin almacenamiento */ } if (conSonido) void despertarPortada(); else callarPortada(); pintarBocina(); });
if (fullscreenSupported()) { ui.append(completa); onFullscreenChange(pintarCompleta); pintarCompleta(); }
function pintarBocina(): void {
  const si = conSonido && despierta, txt = galeria ? (si ? t("Silenciar la música", "Mute the music") : t("Oír la música", "Hear the music")) : si ? t("Silenciar el telar", "Mute the loom") : t("Oír el telar", "Hear the loom"); bocina.title = txt; bocina.setAttribute("aria-label", txt); bocina.hidden = !auto && !galeria;
  bocina.innerHTML = `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="${si ? "M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" : "m16 9 5 6M21 9l-5 6"}"/></svg>`;
}
ui.append(bocina);
/** El navegador solo deja sonar después de un toque: el primero despierta el telar, salvo que sea para empezar a jugar. */
async function despertarPortada(): Promise<void> { sound ??= new Sound(); await sound.despertar(); despierta = true; pintarBocina(); }
function callarPortada(): void { if (sound) portadaS.parar(sound); ancla = null; }
const primerToque = (e: Event): void => { const b0 = (e.type === "keydown" ? document.activeElement : e.target) as Element | null; if (despierta || !auto || !conSonido || b0?.closest?.(".bocina") || (b0?.closest?.(".tejer") && (e.type !== "keydown" || ["Enter", " "].includes((e as KeyboardEvent).key)))) return; void despertarPortada(); };
addEventListener("pointerup", primerToque); addEventListener("keydown", primerToque);

function ponerCarta(cls: string, ...hijos: (Node | null)[]): void {
  carta.className = `carta ${cls}`; carta.replaceChildren(...hijos.filter((x): x is Node => !!x)); carta.style.animation = "none"; void carta.offsetWidth; carta.style.animation = "";
  // Con espera: un toque de más al terminar no debe apretar el botón.
  const p = carta.querySelector<HTMLButtonElement>(".primario"); luego(0.9, () => { /* si ya se está usando algo de la carta, no se le quita el foco */ if (p?.isConnected && carta.className.indexOf("fuera") < 0 && !carta.contains(document.activeElement)) p.focus({ preventScroll: true }); });
}
const quitarCarta = (): void => { carta.style.animation = ""; carta.className = "carta fuera"; (document.activeElement as HTMLElement | null)?.blur?.(); };
const acciones = (...x: (Node | null)[]): HTMLElement => el("div", "acciones", ...x);
let avisoN = 0;
function avisar(txt: string, cls = "", dura = 0.7): void { aviso.textContent = txt; aviso.className = `aviso ve ${cls}`; const n = ++avisoN; luego(dura, () => { if (n === avisoN) aviso.className = "aviso"; }); }
let nuevaN = 0;
function anunciar(a: string, z: string, dura = 3.4): void { nueva.replaceChildren(el("strong", "", a), el("span", "", z)); nueva.className = "nueva ve"; const n = ++nuevaN; luego(dura, () => { if (n === nuevaN) nueva.className = "nueva"; }); }

/** La figura vista de frente. */
function lamina(q: Tramo, y0 = 0, alto = q.filas): HTMLCanvasElement {
  const W = HILOS * FINURA, cv = el("canvas"); cv.width = W; cv.height = alto * FINURA; const c = cv.getContext("2d")!, im = c.createImageData(W, cv.height), rgb = SEDAS.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
  for (let y = 0; y < cv.height; y++) for (let x = 0, f = (q.filas - y0) * FINURA - 1 - y; x < W; x++) { const v = rgb[q.casillas[f * W + x]], i = (y * W + x) * 4; im.data[i] = v[0]; im.data[i + 1] = v[1]; im.data[i + 2] = v[2]; im.data[i + 3] = 255; }
  c.putImageData(im, 0, 0); return cv;
}
const laminas = new Map<number, HTMLCanvasElement>();
/** La figura con lo que falta todavía en urdimbre. `parte` va de 0 a 1. */
function ponerLamina(nivel: number, parte: number, cls = ""): HTMLElement {
  if (!laminas.has(nivel)) laminas.set(nivel, lamina(figuraDe(nivel))); const falta = el("i"); falta.style.height = `${(1 - parte) * 100}%`; return el("div", `lamina ${cls}`, laminas.get(nivel)!, falta);
}
let mapa: HTMLElement | null = null, cuentas: HTMLElement | null = null;
function ponerHud(): void {
  if (!s) return; const q = s, e = ejDe(q), total = NIVEL[q.nivel].ejercicios.length;
  cuentas = el("div", "cuentas"); cuentas.setAttribute("role", "img");
  pauta.replaceChildren(el("header", "", el("span", "", el("b", "", `${q.ej + 1}`), t(` de ${total}`, ` of ${total}`)), el("strong", "", b(e.nombre)), q.dos ? el("em", ["izq", "der", "dos"][parteDe(q)], [t("Izquierda sola", "Left alone"), t("Derecha sola", "Right alone"), t("Las dos juntas", "Both together")][parteDe(q)]) : null, cuentas), papel.caja); pauta.className = "pauta ve"; ponerCuentas(q);
  mapa = ponerLamina(q.nivel, q.p / lineasDe(q.nivel), "chica"); hud.replaceChildren(mapa, boton(t("Pausa", "Pause"), "secundario chico", pausar)); hud.classList.add("ve");
}
function ponerCuentas(q: Sesion): void { if (!cuentas) return; const META = ejDe(q).meta; cuentas.replaceChildren(...Array.from({ length: META }, (_, i) => el("i", `${i < q.correctos ? "si" : ""}${q.dos && (i === PARTES[0] || i === PARTES[1]) ? " corte" : ""}`))); cuentas.setAttribute("aria-label", t(`${q.correctos} de ${META} compases correctos`, `${q.correctos} of ${META} measures correct`)); }
function pintarPauta(q: Sesion): void {
  const e = ejDe(q), n = e.compases.length, M = Math.max(0, q.visto), vuelta = M - (M % n), anterior = (m: number): number => (vuelta + m > M ? vuelta - n + m : vuelta + m);
  papel.pintar(e, { otra: q.dos ? vozDe(e, 1) : null, arriba: q.lee === "der" ? 0 : 1, teclas: [TECLA.der, TECLA.izq], sola: sola(q),
    // En los compases que ya pasaron se ve la mano de la vuelta que sigue, para poder leer adelante.
    mano: q.alterna ? (m, i) => { const h = manoDeNota(q, q.visto < 0 ? m : vuelta + m + (m < M % n ? n : 0), i); return { tecla: TECLA[h], izq: h === "izq" }; } : null, ayuda: q.ayuda, sosten: t("sostén", "hold"), actual: q.visto < 0 ? -1 : M % n, motivo: (m) => (q.visto < 0 ? "" : q.fallas.get(anterior(m)) ?? ""), marca: (voz, m, i) => { const v = vozDe(e, voz)[m][i].viene; return q.visto < 0 ? "" : q.marcas.get(v ? clave(voz, vuelta + m - v.m, v.i) : clave(voz, vuelta + m, i)) ?? ""; }, compas: (m) => (q.visto < 0 ? "" : q.juicio.get(anterior(m)) ?? "") });
}

// ------------------------------------------------------------ Recorrido
function menu(): void {
  s = null; telar.dos = null; hud.classList.remove("ve"); pauta.className = "pauta"; nueva.className = "nueva"; cuenta.textContent = "";
  // En la portada el telar teje solo.
  telar.tela.vaciar(); for (let i = 0; i < 4; i++) telar.tela.agregar(portada()); autoP = 306; telar.colocar(autoP); telar.figuras = ["q"]; telar.prox = 0; telar.alCerrar = null; telar.encuadre = "sala"; auto = 1; ancla = null; pintarBocina(); pintarInicio();
}
const minis = new Map<number, HTMLCanvasElement>();
/** Pedacito de la figura del nivel para el menú. */
const mini = (n: number): HTMLCanvasElement => { let x = minis.get(n); if (!x) minis.set(n, x = lamina(figuraDe(n), n ? 0 : 36, n ? 384 : 216)); return x; };
/** Menú desplegable de niveles: a la vista queda solo el elegido, para que no tape el telar. */
function menuNiveles(estado: (i: number) => string, alElegir: () => void): HTMLElement {
  const caja = el("div", "nivel"), abre = boton("", "abre", () => (lista.hidden ? abrir() : cerrar(true))), lista = el("div", "lista"); lista.hidden = true; lista.id = "niveles"; lista.setAttribute("role", "listbox"); lista.setAttribute("aria-label", t("Nivel", "Level")); abre.setAttribute("aria-haspopup", "listbox"); abre.setAttribute("aria-controls", "niveles");
  const texto = (i: number): HTMLElement => el("span", "", el("b", "", `${i + 1} · ${b(NIVEL[i].nombre)}`), estado(i)), flecha = el("i", "flecha"); flecha.setAttribute("aria-hidden", "true");
  const pintar = (): void => { abre.replaceChildren(mini(elegido), texto(elegido), flecha); abre.setAttribute("aria-expanded", String(!lista.hidden)); abre.setAttribute("aria-label", t(`Nivel ${elegido + 1}: ${b(NIVEL[elegido].nombre)}. ${estado(elegido)}`, `Level ${elegido + 1}: ${b(NIVEL[elegido].nombre)}. ${estado(elegido)}`)); };
  const opciones = NIVEL.map((_, i) => { const x = boton("", "", () => { elegido = i; lista.hidden = true; pintar(); abre.focus(); alElegir(); }); x.setAttribute("role", "option"); x.tabIndex = -1; x.append(el("span", "hueco"), texto(i)); lista.append(x); return x; });
  // Los dibujos se hacen uno por uno al abrir: así el menú aparece de inmediato.
  const llenar = (i: number): void => { if (lista.hidden || i >= opciones.length) return; const h = opciones[i].querySelector(".hueco"); if (h) { const m = document.createElement("canvas"), o = mini(i); m.width = o.width; m.height = o.height; m.getContext("2d")!.drawImage(o, 0, 0); h.replaceWith(m); } setTimeout(() => llenar(i + 1), 0); };
  function abrir(): void {
    lista.hidden = false; lista.style.maxHeight = "none"; const alto = Math.min(lista.offsetHeight, innerHeight - 28), y = Math.min(abre.getBoundingClientRect().bottom + 6, innerHeight - 14 - alto); /* si abajo no cabe entera, sube lo necesario, como un menú del sistema */ lista.style.maxHeight = `${alto}px`; lista.style.top = `${y - caja.getBoundingClientRect().top}px`;
    opciones.forEach((x, i) => { x.className = i === elegido ? "elegida" : ""; x.setAttribute("aria-selected", String(i === elegido)); }); pintar(); opciones[elegido].focus(); requestAnimationFrame(() => setTimeout(() => llenar(0), 30));
  }
  function cerrar(foco: boolean): void { if (lista.hidden) return; lista.hidden = true; pintar(); if (foco) abre.focus(); }
  caja.addEventListener("keydown", (e) => {
    // Con el menú enfocado, las flechas son del menú y no de la cámara.
    if (lista.hidden) { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); e.stopPropagation(); abrir(); } return; }
    const i = opciones.indexOf(document.activeElement as HTMLButtonElement), n = opciones.length, a = { ArrowDown: Math.min(n - 1, i + 1), ArrowUp: Math.max(0, i - 1), Home: 0, End: n - 1 }[e.key]; e.stopPropagation();
    if (a !== undefined) { e.preventDefault(); opciones[a].focus(); } else if (e.key === "Escape") { e.preventDefault(); cerrar(true); }
  });
  caja.addEventListener("focusout", (e) => { if (document.hasFocus() && !caja.contains(e.relatedTarget as Node | null)) cerrar(false); });
  pintar(); caja.append(abre, lista); return caja;
}
/** La carta de inicio. `mismo` conserva el nivel elegido y no repite la entrada. */
function pintarInicio(mismo = false): void {
  const vels = el("div", "vels"); vels.setAttribute("role", "group"); vels.setAttribute("aria-label", t("Velocidad", "Speed"));
  const ponerVels = (): void => { const r = NIVEL[elegido]; vels.replaceChildren(...[t("Lento", "Slow"), t("Medio", "Medium"), t("Rápido", "Fast")].map((n, i) => { const x = boton(n, i === vel ? "elegida" : "", () => { vel = i; ponerVels(); (vels.children[i] as HTMLElement).focus(); }), k = Math.round(r.bpm * r.vels[i]); x.append(el("small", "", String(k))); x.setAttribute("aria-label", t(`${n}, ${k} tiempos por minuto`, `${n}, ${k} beats per minute`)); x.setAttribute("aria-pressed", String(i === vel)); return x; })); };
  const cuantas = el("div", "vels manos"); cuantas.setAttribute("role", "group"); cuantas.setAttribute("aria-label", t("Manos", "Hands"));
  // Cada modo tiene sus telas: al cambiar se vuelve a armar el menú con las suyas, sin mover el telar.
  ([[1, t("Una mano", "One hand")], [2, t("Dos manos", "Two hands")]] as const).forEach(([n, txt]) => { const x = boton(txt, n === manos ? "elegida" : "", () => { if (manos === n) return; manos = n; try { localStorage.setItem("telar.manos", String(n)); } catch { /* sin almacenamiento */ } pintarInicio(true); carta.querySelectorAll<HTMLElement>(".manos button")[n - 1]?.focus(); }); x.setAttribute("aria-pressed", String(n === manos)); cuantas.append(x); });
  const telas = NIVEL.map((_, i) => leeTela(i)); if (!mismo) try { const u = Number(localStorage.getItem(`${guarda()}ultima`)); if (telas[u]) elegido = u; } catch { /* sin almacenamiento */ }
  const ir = el("div", "acciones"), nota = el("p", "nota");
  const ponerManos = (): void => { const d = doble(elegido); cuantas.style.visibility = d ? "hidden" : ""; nota.textContent = d ? t("Este nivel se toca con las dos manos: la izquierda en la D y la derecha en la L, cada una con su propio ritmo. Primero una, luego la otra y al final juntas.", "This level takes both hands: left on D and right on L, each with its own rhythm. First one, then the other, then both together.") : manos === 2 ? t("Dedo medio izquierdo en la D y el derecho en la L. Las manos se alternan, una nota cada una: la letra bajo cada nota te dice cuál.", "Left middle finger on D, right one on L. Hands take turns, one note each: the letter under each note tells you which.") : t("Toca con la barra espaciadora, el mouse o el dedo; mejor con audífonos de cable. Arrastra el telar para verlo desde cualquier ángulo.", "Play with the spacebar, mouse or finger; wired headphones work best. Drag the loom to see it from any angle."); };
  const ponerIr = (): void => { const sigue = telas[elegido]; ir.replaceChildren(...[
    boton(sigue ? t("Seguir mi tela", "Continue my cloth") : t("Sentarse a tejer", "Sit down and weave"), "primario tejer", () => { const antes = leeTapete(elegido - 1); /* un nivel nuevo sigue sobre el último tapete terminado */ void empezar(sigue ?? { nivel: elegido, ej: 0, correctos: 0, p: 0, previas: antes ? [...antes, elegido - 1] : [] }); }),
    misSedas().length ? boton(t("Ver mis sedas", "See my silks"), "secundario tejer", () => void abrirGaleria()) : null,
    sigue ? boton(t("Empezar otra", "Start a new one"), "secundario tejer", () => { void empezar({ nivel: elegido, ej: 0, correctos: 0, p: 0, previas: [] }); }) : null].filter((x): x is HTMLButtonElement => !!x)); };
  ponerIr(); ponerVels(); ponerManos();
  const niveles = menuNiveles((i) => (telas[i] ? t(`Vas en el ejercicio ${telas[i].ej + 1} de ${NIVEL[i].ejercicios.length}`, `You are on exercise ${telas[i].ej + 1} of ${NIVEL[i].ejercicios.length}`) : leeTapete(i) ? t("Tapete terminado", "Cloth finished") : b(NIVEL[i].lema)), () => { ponerIr(); ponerVels(); ponerManos(); });
  luego(0, pintarCompleta);
  ponerCarta("inicio", el("h1", "", t("El Telar", "The Loom")), el("p", "lema", t("Lee el ritmo y tócalo a tiempo. Cada nota deja su hilo en la seda.", "Read the rhythm and play it in time. Every note leaves its thread in the silk.")),
    niveles, el("div", "ajustes", vels, cuantas), ir, el("p", "nota sinbt", t("Es un juego de precisión rítmica: te recomendamos no jugarlo con Bluetooth, porque el sonido llega tarde.", "This is a game of rhythmic precision: we recommend not playing it over Bluetooth, because the sound arrives late.")),
    nota, el("p", "credito", t("Desarrollado por Luis Cardenas para Storm Studios Learning", "Developed by Luis Cardenas for Storm Studios Learning"))); if (mismo) carta.style.animation = "none";
}
/** La misma música en tres tonalidades: la original, medio tono arriba y medio tono abajo. Al azar en cada ejercicio y cada vez que se entra, sin repetir la última. */
const TONOS = [-1, 0, 1];
/** El acorde que anuncia un ejercicio nuevo: raíz y quinta, que sirven en cualquier escala. */
const AVISO = [62, 69, 74, 81];
function elegirTono(): number {
  let antes: number | null = null; try { const x = localStorage.getItem("telar.tono"); antes = x === null ? null : Number(x); } catch { /* sin memoria, cualquiera */ }
  const otros = TONOS.filter((x) => x !== antes), n = otros[Math.floor(Math.random() * otros.length)]; try { localStorage.setItem("telar.tono", String(n)); } catch { /* nada que guardar */ } return n;
}
async function empezar(g: Guardado): Promise<void> {
  sound ??= new Sound(); await sound.despertar(); despierta = true; callarPortada(); quitarCarta(); velo.className = "velo ve"; sound.mudar(elegirTono());
  luego(0.55, () => {
    auto = 0; callarPortada(); pintarBocina(); telar.pos = null; telar.tela.vaciar(); let base = 0; for (const n of g.previas) { telar.tela.agregar(figuraDe(n)); base += lineasDe(n); } telar.tela.agregar(figuraDe(g.nivel)); telar.colocar(base + g.p); telar.encuadre = "asiento"; telar.irDirecto(); velo.className = "velo";
    sentarse({ ...g }, base);
  });
}
/** Prepara la sesión y arranca el reloj del ejercicio en que va la tela. */
function sentarse(g: Guardado, base: number): void {
  if (!sound) return; const bpm = NIVEL[g.nivel].bpm * NIVEL[g.nivel].vels[vel], spb = 60 / bpm, bus = sound.bus(), dos = !!NIVEL[g.nivel].ejercicios[g.ej]?.otra, alterna = manos === 2 && !dos;
  s = { ...g, base, bpm, spb, inicio: 0, inicioMs: 0, medidas: [], bus, lat: sound.latencia, sonado: 0, previo: 0, marcas: new Map(), juicio: new Map(), fallas: new Map(), cortas: 0, juzgado: -1, visto: -9, activas: [null, null], ps: [g.p, g.p], alterna, fase: 0, previa: null, dos, lee: "der", salidas: [bus, bus], ayuda: true, malos: 0, vacios: 0, notas: 0, mel: null, limpios: 0, medidos: 0, errores: [], pausa: false, ultimo: [-9, -9], toco: false };
  const q = s; ajuste = leeAjuste(q.lat); telar.figuras = []; telar.encuadre = "asiento"; telar.alCerrar = () => { if (sound && !q.pausa) sound.maquina(sound.ctx.currentTime, q.bus); };
  entrar(q, sound.ctx.currentTime + 1.2, 0);
}
/** Pone un ejercicio: ocho tiempos (seis en 3/4) para leerlo y entonces empieza. `desde` es la hora de audio en que arranca esa entrada. */
function entrar(q: Sesion, desde: number, yaSonados: number): void {
  const e = ejDe(q); q.previo = e.medidas[0] === 3 ? 6 : 8; q.inicio = desde + q.previo * q.spb; q.inicioMs = performance.now() + (q.inicio - sound!.ctx.currentTime) * 1000; q.medidas = []; q.sonado = -q.previo - 1 + yaSonados;
  q.marcas.clear(); q.juicio.clear(); q.fallas.clear(); q.juzgado = -1; q.visto = -9; q.ultimo = [-9, -9]; q.activas = [null, null]; q.ps = [q.p, q.p]; q.fase = 0; q.previa = null;
  if (conTeclas(q) && q.salidas[0] === q.bus) q.salidas = sound!.lados(q.bus, 0.45);
  q.ayuda = conAyuda(q); q.malos = q.vacios = 0; telar.spb = q.spb;
  q.mel = componer(q.nivel, e, figuraDe(q.nivel), POR_GOLPE, q.ej ? hasta(q.nivel, q.ej - 1) : 0, hasta(q.nivel, q.ej));
  const canta = q.mel ? q.mel.flat(2).filter(Boolean) : MELODIA; sound!.preparar([...AVISO, 38, 45, 50, ...canta, ...canta.map((n) => n + 12)]);
  ponerHud(); q.cortas = 0; pintarPauta(q); papel.mover(e, null); papel.correr(e, 0, null); papel.correr(e, 1, null);
  anunciar(b(e.nombre), q.alterna && !q.notas ? t("Una nota con cada mano. Empieza la derecha, con la L", "One note per hand. Start with the right, on L") : q.dos && parteDe(q) ? (parteDe(q) === 1 ? t("Ahora la derecha sola, con la L", "Now the right hand alone, on L") : t("Las dos juntas: D y L", "Both together: D and L")) : q.dos && !q.ej ? t("Cada mano lee su renglón. Primero la izquierda sola, con la D", "Each hand reads its own line. First the left alone, on D") : b(e.nuevo), Math.min(6.5, q.previo * q.spb));
}
function pausar(): void {
  if (!s || s.pausa || !sound) return; const q = s; for (const v of voces(q)) asentar(q, v); q.pausa = true; apretados.clear(); guardar(q); sound.callar(q.bus); retraso.classList.remove("ve"); telar.pos = null; cuenta.textContent = ""; aviso.className = "aviso"; nueva.className = "nueva"; hud.classList.remove("ve"); pauta.className = "pauta"; telar.encuadre = "larga"; const n = NIVEL[q.nivel].ejercicios.length;
  ponerCarta("", el("h2", "", t("Tu tela", "Your cloth")), el("p", "", t(`Vas en el ejercicio ${q.ej + 1} de ${n}, con ${q.correctos} de ${ejDe(q).meta} compases. Aquí te espera, aunque cierres la página.`, `You are on exercise ${q.ej + 1} of ${n}, with ${q.correctos} of ${ejDe(q).meta} measures. It waits here, even if you close the page.`)), acciones(boton(t("Seguir tejiendo", "Keep weaving"), "primario", () => { quitarCarta(); sentarse({ nivel: q.nivel, ej: q.ej, correctos: q.correctos, p: q.p, previas: q.previas }, q.base); }), boton(t("Volver al inicio", "Back to start"), "secundario", alInicio)));
}
function alInicio(): void { velo.className = "velo ve"; luego(0.5, () => { menu(); telar.irDirecto(); velo.className = "velo"; }); }
function terminar(q: Sesion): void {
  if (!sound) return; q.pausa = true; q.p = q.ps[0] = q.ps[1] = lineasDe(q.nivel); telar.dos = null; guardar(q, true); const c = sound.ctx.currentTime; [38, 50, 57, 62, 62 + colorDe(q.nivel), 69, 74].forEach((n, i) => sound!.pulsar(n, c + 0.3 + i * 0.11, q.bus, 0.32)); const bus = q.bus; setTimeout(() => sound?.callar(bus), 6500);
  telar.tejer(q.base + q.p); telar.pos = null; hud.classList.remove("ve"); pauta.className = "pauta"; nueva.className = "nueva"; aviso.className = "aviso"; telar.encuadre = "tela"; telar.destello(); luego(3.2, () => { if (s !== q) return; telar.encuadre = "larga"; luego(1.2, () => telar.destello()); });
  luego(5.6, () => {
    if (s !== q) return; const sig = NIVEL[q.nivel + 1];
    cartaFinal(q.nivel, sig ? boton(`${t("Seguir con", "Go on to")} ${b(sig.nombre).toLowerCase()}`, "primario", () => { quitarCarta(); const n = q.nivel + 1; elegido = n; telar.tela.agregar(figuraDe(n)); telar.subirTela(); sentarse({ nivel: n, ej: 0, correctos: 0, p: 0, previas: [...q.previas, q.nivel] }, q.base + lineasDe(q.nivel)); }) : null);
  });
}
function cartaFinal(nivel: number, seguir: HTMLButtonElement | null): void {
  const nv = NIVEL[nivel];
  ponerCarta("final", el("div", "texto", el("h2", "grande", t("La tejiste tú", "You wove this")), el("p", "", b(nv.fin)), el("p", "nota", t(`${nv.ejercicios.length} ejercicios, ${compasesDe(nv)} compases correctos.`, `${nv.ejercicios.length} exercises, ${compasesDe(nv)} correct measures.`)),
    acciones(seguir, boton(t("Que la presuma el sultán", "Let the sultan show it off"), "secundario", () => void abrirGaleria(nivel)), boton(t("Volver al inicio", "Back to start"), seguir ? "secundario" : "primario", alInicio))), ponerLamina(nivel, 1, "grande"));
}
// ------------------------------------------------------------ La sala del sultán
let sala: Sala | null = null, galeria: Galeria | null = null, abriendo = false, pista: HTMLAudioElement | null = null, volumen: GainNode | null = null;
const espera = el("div", "g-espera"); ui.append(espera);
/** Las dos músicas del salón se turnan: una por visita, y si la visita es larga, al acabar una sigue la otra. */
function musicaSalon(): void {
  let k = 0; try { k = (Number(localStorage.getItem("telar.salon")) || 0) % 2; localStorage.setItem("telar.salon", String(1 - k)); } catch { /* sin almacenamiento */ }
  if (!pista) { pista = new Audio(); pista.preload = "auto"; volumen = sound!.grabacion(pista); pista.onended = () => { const a = pista!; a.src = a.src.includes("salon-1") ? "./musica/salon-2.mp3" : "./musica/salon-1.mp3"; if (galeria) void a.play().catch(() => {}); }; }
  pista.src = `./musica/salon-${k + 1}.mp3`; pista.currentTime = 0; void pista.play().catch(() => { /* sin música, la presentación sigue */ }); volumenSalon();
}
function volumenSalon(): void { if (volumen && sound) volumen.gain.setTargetAtTime(galeria && conSonido ? 0.8 : 0, sound.ctx.currentTime, galeria ? 0.5 : 0.25); }
/** Abre la presentación con todas las sedas terminadas, empezando por la de `desde`. */
async function abrirGaleria(desde = -1): Promise<void> {
  const l = misSedas(); if (!l.length || abriendo || galeria) return; abriendo = true; sound ??= new Sound(); await sound.despertar(); despierta = true; callarPortada(); quitarCarta();
  espera.replaceChildren(el("strong", "", t("El sultán se está acomodando el turbante…", "The sultan is straightening his turban…")), el("i")); espera.style.setProperty("--va", "0.04"); espera.classList.add("ve"); await new Promise((r) => setTimeout(r, 480));
  auto = 0; s = null; telar.pos = null; telar.alCerrar = null; pintarBocina(); telar.dormido = true;
  // Si la sala no se puede armar (se cayó la red, la gráfica no pudo), se regresa al inicio en vez de esperar para siempre.
  try { const { Sala } = await import("./sala"); sala ??= new Sala(telar.gl, telar.mat);
  await sala.armar(l, (k) => espera.style.setProperty("--va", String(0.1 + k * 0.9))); if (!abriendo) { salirDeSala(); return; } sala.calentar();
  } catch (e) { console.error(e); sala = null; const sigue = abriendo; abriendo = false; salirDeSala(); if (sigue) alInicio(); luego(0.6, () => { const n = carta.querySelector<HTMLElement>(".inicio .nota"); if (n) { n.setAttribute("role", "alert"); n.style.color = "#ffb39a"; n.textContent = t("La sala no abrió. Recarga la página e inténtalo otra vez: tus sedas están guardadas.", "The hall did not open. Reload the page and try again: your silks are saved."); } }); return; }
  const bus = sound.bus(), snd = sound; bus.gain.value = 0.8; const en = (): number => snd.ctx.currentTime; sala.sultan.alAplaudir = () => { if (conSonido) snd.palma(en(), bus); }; sala.alSonar = (que, dur = 3) => { if (!conSonido) return; if (que === "cae") snd.seda(en(), dur, bus); else if (que === "llueve") [62, 69, 74, 78, 81, 86].forEach((n, i) => snd.pulsar(n, en() + i * 0.13, bus, 0.16)); };
  const como = (n: number): string => { const m = conManos(n), q = doble(n) ? t("un ritmo en cada mano", "one rhythm in each hand") : m.length > 1 ? t("a una y a dos manos", "with one hand and with two") : m[0] === 2 ? t("a dos manos", "with two hands") : t("a una mano", "with one hand"); return `${b(NIVEL[n].nombre)}, ${q}. ${t(`${compasesDe(NIVEL[n])} compases correctos.`, `${compasesDe(NIVEL[n])} correct measures.`)}`; };
  sound.mudar(0); galeria = new Galeria(sala, l, t, en2, mini, como, cerrarGaleria); ui.append(galeria.caja, completa, bocina); pintarBocina(); sala.empezar(Math.max(0, l.indexOf(desde))); musicaSalon(); abriendo = false; antes = performance.now(); setTimeout(() => espera.classList.remove("ve"), 60);
}
function salirDeSala(): void { sala?.cerrar(); telar.despertar(); espera.classList.remove("ve"); }
function cerrarGaleria(): void { if (abriendo) { abriendo = false; alInicio(); return; } if (!galeria) return; const g = galeria; velo.className = "velo ve"; velo.style.zIndex = "5"; sala?.soltar(); setTimeout(() => { if (galeria !== g) return; g.cerrar(); galeria = null; volumenSalon(); setTimeout(() => { if (!galeria) pista?.pause(); }, 900); salirDeSala(); alInicio(); luego(1, () => { velo.style.zIndex = ""; }); }, 480); }
// «← Volver» de la barra del sitio (GameShell): a media tela la guarda y regresa al inicio; desde el inicio, sale.
addEventListener("message", (e) => {
  if (e.origin !== location.origin || (e.data as { type?: string } | null)?.type !== "storm:back" || velo.classList.contains("ve")) return;
  if (carta.classList.contains("inicio") && !carta.classList.contains("fuera")) { parent.postMessage({ type: "storm:back-exit" }, location.origin); return; }
  if (galeria || abriendo) { cerrarGaleria(); return; } pausar(); alInicio();
});

// ------------------------------------------------------------ El toque
const FALTO = t("Faltó una nota", "A note was missed");
interface Cerca { m: number; i: number; en: number; x: Suceso }
/** Notas de los compases vecinos, en tiempos desde el arranque del ejercicio. */
function vecinas(e: Ejercicio, x: number, v: Voz = 0): Cerca[] { const comp = vozDe(e, v), M = compasDe(e, x), out: Cerca[] = []; for (let m = Math.max(0, M - 1); m <= M + 1; m++) comp[((m % comp.length) + comp.length) % comp.length].forEach((n, i) => { if (n.suena) out.push({ m, i, en: inicioDe(e, m) + n.en, x: n }); }); return out; }
const pulsoDe = (q: Sesion, ms: number): number => ((ms - q.inicioMs) / 1000 - q.lat - ajuste / 1000) / q.spb;
/** Tiempos que faltan por sonar para juntar los compases del ejercicio, contando desde esa nota y suponiendo que todo sale bien. */
function faltan(q: Sesion, e: Ejercicio, v: Voz, m: number, i: number): number {
  const comp = vozDe(e, v), n = comp.length, suena = (k: number, de = 0): number => comp[k % n].reduce((t0, x, j) => t0 + ((x.suena || x.viene) && j >= de ? x.dur : 0), 0);
  const fin = metaDe(q); let buenos = q.correctos + (q.juzgado < m - 1 && !q.fallas.has(m - 1) ? 1 : 0), total = suena(m, i); if (!q.fallas.has(m)) buenos++;
  for (let k = m + 1; buenos < fin; k++, buenos++) total += suena(k); return total;
}
/** Deja la nota que corre en lo que ya tejió; completa si su tiempo se cumplió o la nota no se sostiene. */
function asentar(q: Sesion, v: Voz, completa = false): void { const a = q.activas[v]; if (!a) return; if (completa) { q.ps[v] = a.p0 + a.lineas; alinear(q); } a.callar?.(); q.activas[v] = null; if (a.larga) { const k = clave(v, a.m, a.i); if (q.marcas.get(k) === "va") q.marcas.set(k, "bien"); papel.correr(ejDe(q), v, null); if (completa) { q.cortas = 0; if (aviso.classList.contains("fijo")) aviso.className = "aviso"; pintarPauta(q); } } }
/** La misma regla en todos los niveles: se sostienen las notas de dos tiempos o más y las que van antes de un silencio. */
/** La nota que toca: la de la seda en esa vuelta o, en el nivel 1, la que sigue de la melodía escrita. */
const melodia = (q: Sesion, m: number, i: number): number => { const k = q.notas++, l = ejDe(q).compases.length; return q.mel?.[Math.floor(m / l) % 4][m % l][i] || MELODIA[k % MELODIA.length]; };
const sostiene = (x: Suceso): boolean => x.corta || x.ata > 0 || x.sincopa > 0 || x.son >= 2;
const cuanto = (d: number): string => { const n = Math.floor(d + 0.01), r = d - n; return r < 0.02 ? t(`${n} tiempos`, `${n} full beats`) : Math.abs(r - 0.5) < 0.02 ? t(`${n} tiempos y medio`, `${n}½ beats`) : r < 0.5 ? t(`${n} tiempos y un tercio`, `${n}⅓ beats`) : t(`${n} tiempos y dos tercios`, `${n}⅔ beats`); };
function fallar(q: Sesion, m: number, por: string): void { if (!q.fallas.has(m)) q.fallas.set(m, por); }
function tocar(ms: number, quien: string | number, mano: Mano = "der"): void {
  const q = s; if (!q || q.pausa || !sound) return; if (sola(q) !== null && vozEn(q, mano) !== sola(q)) { avisar(mano === "der" ? t("Por ahora, solo la izquierda", "Left hand only for now") : t("Por ahora, solo la derecha", "Right hand only for now"), "", 1.2); return; } const e = ejDe(q), v: Voz = q.dos ? vozEn(q, mano) : 0, otra: Voz = v ? 0 : 1, comp = vozDe(e, v), salida = q.salidas[q.alterna ? (mano === "der" ? 0 : 1) : v], x = pulsoDe(q, ms), ahora = sound.ctx.currentTime;
  const medirRetraso = (en: number): void => { const bruto = ((ms - q.inicioMs) / 1000 - q.lat - en * q.spb) * 1000; if (Math.abs(bruto) > 300) return; q.errores.push(bruto); if (q.errores.length > 16) q.errores.shift(); if (q.errores.length >= 4) { ajuste = Math.max(-180, Math.min(180, mediana(q.errores))); try { localStorage.setItem("telar.ajuste.3", JSON.stringify({ a: Math.round(ajuste), lat: +q.lat.toFixed(3) })); } catch { /* sin almacenamiento */ } } };
  // Durante la entrada se puede marcar el pulso: suena, pero no teje.
  if (x < -0.45) { medirRetraso(Math.round(x)); sound.sordo(ahora, q.bus); return; }
  const cerca = vecinas(e, x, v); let n: Cerca | null = null, d = Infinity; for (const c of cerca) { const k = Math.abs(x - c.en); if (k < d) { d = k; n = c; } }
  const M = Math.max(0, compasDe(e, x)); if (x * q.spb - q.ultimo[v] < 0.07) return; q.ultimo[v] = x * q.spb; q.toco = true;
  const hueco = n ? Math.min(...cerca.filter((c) => c !== n).map((c) => Math.abs(c.en - n!.en))) * q.spb : 9, /* si el tiempo se parte en tres, fuera de él hay que distinguir un tercio de una mitad */ margen = Math.min(VENTANA, hueco * 0.45, e.tercios && n && n.en % 1 > 0.01 ? q.spb * 0.12 : 9), llave = n ? clave(v, n.m, n.i) : "", err = n ? (x - n.en) * q.spb : 9;
  // El retraso del equipo se mide solo con las notas del pulso: si alguien toca parejo lo que va mecido, eso es un error suyo, no de la máquina.
  if (n && Math.abs(n.en - Math.round(n.en)) < 0.01) medirRetraso(n.en);
  // Toque de más: en un silencio, dentro de una nota que ya suena o repetido.
  if (!n || q.marcas.has(llave) || Math.abs(err) > margen * 2) { telar.rebote(); sound.sordo(ahora, q.bus); const z = Math.min(tiemposEn(e, M) - 0.01, x - inicioDe(e, M) + (e.tercios ? (e.compuesto && comp.flat().some((y) => y.dur < 0.2) ? 0.08 : 0.16) : 0.25)), en = comp[M % comp.length].find((y) => z >= y.en && z < y.en + y.dur); const ligada = !!en?.viene, calla = !!en && !en.suena && !ligada,
      // La otra mano sí tenía una nota ahí y nadie la ha tocado: se confundieron.
      cruzada = q.dos && sola(q) === null && vecinas(e, x, otra).some((c) => Math.abs(c.en - x) * q.spb < VENTANA && !q.marcas.has(clave(otra, c.m, c.i)));
    if (cruzada) { const de = manoDe(q, otra), txt = t(`Esa era de la ${de === "der" ? "derecha" : "izquierda"}`, `That one was for the ${de === "der" ? "right" : "left"} hand`); fallar(q, M, txt); avisar(txt, "mal", 1.2); pintarPauta(q); return; }
    fallar(q, M, deMano(q, v, ligada ? t("La nota ligada no se toca", "Don't tap the tied note") : calla ? t("Tocaste en un silencio", "You tapped on a rest") : t("Hubo un toque de más", "One tap too many"))); avisar(ligada ? t("Ligada: sigue sonando, no se toca", "Tied: it keeps sounding, no new tap") : calla ? t("Aquí hay silencio", "This is a rest") : t("Un solo toque por nota", "One tap per note"), "mal", 0.9); pintarPauta(q); return; }
  // La única regla de las dos manos: no repetir tecla de una nota a la siguiente. Si cambia de mano por su cuenta (empezó con la
  // izquierda o se saltó una nota), las letras se acomodan a lo que tocó.
  let repite = false;
  if (q.alterna) { const k = numeroDeNota(e, n.m, n.i), distinta = manoDeNota(q, n.m, n.i) !== mano; repite = distinta && q.previa?.k === k - 1 && q.previa.mano === mano; if (distinta && !repite) q.fase = q.fase ? 0 : 1; q.previa = { k, mano }; }
  const bien = Math.abs(err) <= margen; q.marcas.set(llave, !bien ? "mal" : sostiene(n.x) ? "va" : "bien"); q.vacios = 0;
  if (!bien) { fallar(q, n.m, deMano(q, v, err < 0 ? t("Tocaste antes", "You tapped early") : t("Tocaste después", "You tapped late"))); telar.rebote(); sound.sordo(ahora, q.bus); avisar(deMano(q, v, err < 0 ? t("Antes", "Early") : t("Después", "Late")), "mal"); pintarPauta(q); return; }
  if (repite) {
    const txt = mano === "der" ? t("Repetiste la L: tocaba la D", "You repeated L: it was D's turn") : t("Repetiste la D: tocaba la L", "You repeated D: it was L's turn");
    q.marcas.set(llave, "mal"); fallar(q, n.m, txt); telar.rebote(); sound.sordo(ahora, q.bus); avisar(txt, "mal", 1.2); pintarPauta(q); return;
  }
  asentar(q, v, true);
  // Un tiempo, un cuarto de tela. Si hubo compases fallados, lo que queda de la franja se reparte entre las notas que faltan.
  const nat = (hasta(q.nivel, q.ej) - (q.ej ? hasta(q.nivel, q.ej - 1) : 0)) / (q.dos ? (e.meta / comp.length) * comp.flat().reduce((k, y) => k + y.son, 0) : e.pulsos), paso = Math.max(nat * 0.25, Math.min(nat, (alturaDe(q) - q.ps[v]) / Math.max(0.5, faltan(q, e, v, n.m, n.i)))), tope = lineasDe(q.nivel) - 0.02;
  const larga = sostiene(n.x), r = n.x.tras, silencio = r && { ...r, m: n.m + r.m }, nota = v ? (n.x.en === 0 ? 38 : n.x.en === 2 ? 50 : 45) : melodia(q, n.m, n.i), seg = n.x.son * q.spb;
  q.activas[v] = { v, m: n.m, i: n.i, p0: q.ps[v], lineas: Math.max(0, Math.min(tope - q.ps[v], paso * n.x.son)), de: Math.min(x, n.en + 0.2), fin: n.en + n.x.son, en: n.en, dur: n.x.son, larga, ata: n.x.ata, sincopa: n.x.sincopa, silencio, quien,
    // Antes de un silencio el arco dura lo que dure la mano: si no suelta, se oye que invade el silencio.
    callar: silencio ? sound.arco(nota, ahora, Math.max(0.2, seg - err) + SUELTA + 0.1, salida) : larga ? sound.arco(nota, ahora, Math.max(0.3, seg - err), salida) : null };
  // La izquierda toca el bajo que a un solo ritmo pone el telar.
  if (v) { if (sola(q) !== null) sound.lanzar(ahora, seg, telar.linea % 2 ? -1 : 1, q.bus); sound.pulsar(nota, ahora, salida, 0.5, silencio ? seg : Math.min(seg * 2, q.spb * 2.5)); telar.toque(Math.abs(err) <= PRECISO); pintarPauta(q); return; }
  sound.lanzar(ahora, seg, telar.linea % 2 ? -1 : 1, q.bus); sound.pulsar(nota, ahora, salida, 0.6, seg * (silencio ? 1 : 2.2)); if (q.correctos >= e.meta / 2) sound.pulsar(nota + 12, ahora, salida, 0.11, seg * (silencio ? 0.9 : 1.6));
  telar.toque(Math.abs(err) <= PRECISO); pintarPauta(q);
}
function soltar(ms: number, quien: string | number): void {
  apretados.delete(quien); const q = s, a = q?.activas.find((y) => y?.quien === quien); if (!q || q.pausa || !a?.larga) return; const x = pulsoDe(q, ms), /* si la nota ya cruzó la barra, falla el compás donde se soltó */ m = Math.max(a.m, compasDe(ejDe(q), x));
  if (a.silencio) {
    a.callar?.(); a.callar = null;
    if ((a.fin - x) * q.spb <= margenSuelta(a.dur, q.spb, 0.45)) { q.marcas.set(clave(a.v, a.silencio.m, a.silencio.i), "bien"); pintarPauta(q); return; }
    q.ps[a.v] = avance(a, x); alinear(q); asentar(q, a.v); q.marcas.set(clave(a.v, a.m, a.i), "mal"); fallar(q, m, deMano(q, a.v, t("Soltaste antes del silencio", "You let go before the rest"))); q.cortas++;
    if (q.cortas > 1) avisar(t("Mantén presionado y suelta justo en el silencio", "Keep holding and let go right on the rest"), "mal fijo", 60); else avisar(t("Sostén hasta el silencio", "Hold until the rest"), "mal", 1.8); pintarPauta(q); return;
  }
  // Una ligada se sostiene al menos hasta su última nota, y una síncopa, hasta pasar la parte fuerte; las dos con una holgura corta.
  const apoyo = Math.max(a.ata, a.sincopa); if (x - a.en >= Math.max(a.dur * SOSTEN, apoyo - Math.min(0.08 / q.spb, apoyo * 0.25))) return;
  q.ps[a.v] = avance(a, x); alinear(q); asentar(q, a.v); q.marcas.set(clave(a.v, a.m, a.i), "mal"); fallar(q, m, deMano(q, a.v, a.ata ? t("Faltó sostener la ligadura", "The tied note wasn't held to the end") : a.sincopa ? t("Faltó sostener la síncopa", "You cut the syncopation short") : t(`Faltó sostener ${cuanto(a.dur)}`, `Hold it for ${cuanto(a.dur)}`))); q.cortas++;
  // Si se repite, el aviso se queda hasta que una nota larga salga bien.
  if (q.cortas > 1) avisar(t("No sueltes: mantén presionado mientras corre el hilo", "Don't let go: keep holding while the thread runs"), "mal fijo", 60); else if (a.ata) avisar(t("No sueltes: está ligada a la que sigue", "Keep holding: it's tied to the next note"), "mal", 1.8); else if (a.sincopa) avisar(t("No sueltes: la síncopa pasa sobre la parte fuerte", "Keep holding: the syncopation rings over the strong beat"), "mal", 1.8); else avisar(t(`No sueltes todavía: dura ${cuanto(a.dur)}`, `Don't let go yet: it lasts ${cuanto(a.dur)}`), "mal", 1.8); pintarPauta(q);
}
const avance = (a: Activa, x: number): number => a.p0 + a.lineas * Math.min(1, Math.max(0, (x - a.de) / Math.max(0.05, a.fin - a.de)));

/** Cierra un compás: cuenta si todas sus notas salieron bien y no hubo toques de más. */
function juzgar(q: Sesion, m: number): void {
  const e = ejDe(q), notas = e.compases[m % e.compases.length], suenan = voces(q).flatMap((v) => vozDe(e, v)[m % e.compases.length].map((x, i) => [x, i, v] as const)).filter(([x]) => x.suena); q.juzgado = m;
  for (const [, i, v] of suenan) if (!q.marcas.has(clave(v, m, i))) { q.marcas.set(clave(v, m, i), "mal"); fallar(q, m, deMano(q, v, FALTO)); }
  // Un compás callado solo cuenta si se viene leyendo bien: esperar no teje.
  const llega = notas[0].viene, sigue = !!llega && ["bien", "va"].includes(q.marcas.get(`${m - llega.m}.${llega.i}`) ?? "");
  const bien = !q.fallas.has(m) && (suenan.length > 0 || sigue || q.juicio.get(m - 1) === "bien"); if (!bien) fallar(q, m, FALTO); q.juicio.set(m, bien ? "bien" : "mal"); q.medidos++;
  if (bien) { q.correctos++; q.limpios++; q.malos = 0; if (q.dos ? QUITA.includes(q.correctos) : q.correctos === 4) q.ayuda = false; } else if (++q.malos >= 2) q.ayuda = true;
  if (suenan.length) { q.vacios = q.toco ? 0 : q.vacios + 1; q.toco = false; if (q.vacios && q.vacios % 2 === 0) avisar(t("El telar te espera. Entra en el uno", "The loom is waiting. Come in on beat one"), "", 2.6); }
  ponerCuentas(q);
  const corte = inicioDe(e, m + 1), desde = q.inicio + corte * q.spb, sonados = Math.max(0, q.sonado - corte + 1);
  if (q.dos && bien && (q.correctos === PARTES[0] || q.correctos === PARTES[1])) {
    // Terminó una mano: entra la que sigue, con su cuenta, sin que se pare el pandero.
    const a = q.ej ? hasta(q.nivel, q.ej - 1) : 0, y = a + (hasta(q.nivel, q.ej) - a) * (q.correctos / e.meta); for (const v of [0, 1] as Voz[]) { asentar(q, v, true); q.ps[v] = Math.max(q.ps[v], y); } q.p = Math.min(q.ps[0], q.ps[1]); guardar(q); [62, 69].forEach((n, i) => sound!.pulsar(n, sound!.ctx.currentTime + 0.05 + i * 0.09, q.bus, 0.18)); entrar(q, desde, sonados); return;
  }
  if (q.correctos < e.meta) { guardar(q); pintarPauta(q); return; }
  // Ya juntó sus compases correctos: entra el siguiente patrón sin que se pare el pandero.
  for (const v of voces(q)) { asentar(q, v, true); q.ps[v] = Math.max(q.ps[v], Math.min(hasta(q.nivel, q.ej), lineasDe(q.nivel) - 0.02)); } alinear(q); if (q.ej === NIVEL[q.nivel].ejercicios.length - 1) { terminar(q); return; }
  q.ej++; q.correctos = 0; guardar(q); telar.destello(); sound!.mudar(elegirTono()); AVISO.forEach((n, i) => sound!.pulsar(n, sound!.ctx.currentTime + 0.22 + i * 0.07, q.bus, 0.2)); entrar(q, desde, sonados);
}

// ------------------------------------------------------------ Entradas
const { camara } = telar, GIRO = 0.0055;
/** Con qué se está tocando. Mientras no sea el mouse, su botón izquierdo mueve la vista: un clic quieto sí toca. */
let instrumento: "tecla" | "mouse" | null = null;
const tejiendo = (): boolean => !!s && !s.pausa;
/** Vista con el mouse: qué botón la mueve y dónde iba. */
let bits = 0, arrastre: { x: number; y: number; correr: boolean } | null = null, duda: { id: number; ms: number; x: number; y: number } | null = null;
function esToque(): void { if (!duda) return; const d = duda; duda = null; instrumento = "mouse"; apretados.add(d.id); tocar(d.ms, d.id); }
/** Un solo lugar para el mouse: el navegador no avisa aparte cuando ya hay otro botón apretado. */
function raton(e: PointerEvent): void {
  const baja = e.buttons & ~bits, sube = bits & ~e.buttons, enBoton = !!(e.target as Element).closest?.("button"); bits = e.buttons;
  if (baja && !enBoton) {
    if (baja & 1 && tejiendo() && !conTeclas(s!)) { if (instrumento === "mouse") { apretados.add(e.pointerId); tocar(e.timeStamp, e.pointerId); } else { const d = (duda = { id: e.pointerId, ms: e.timeStamp, x: e.clientX, y: e.clientY }); setTimeout(() => { if (duda === d) esToque(); }, 170); } }
    else arrastre = { x: e.clientX, y: e.clientY, correr: !!(baja & 4) || e.shiftKey };
  }
  if (duda && Math.hypot(e.clientX - duda.x, e.clientY - duda.y) > 7) { arrastre = { x: duda.x, y: duda.y, correr: e.shiftKey }; duda = null; }
  if (sube & 1) { esToque(); if (apretados.has(e.pointerId)) soltar(e.timeStamp, e.pointerId); }
  if (arrastre) { const dx = e.clientX - arrastre.x, dy = e.clientY - arrastre.y; if (dx || dy) { if (arrastre.correr) camara.correr(dx / innerHeight, dy / innerHeight); else camara.girar(-dx * GIRO, dy * GIRO); arrastre.x = e.clientX; arrastre.y = e.clientY; } if (!(e.buttons & 7) || (tejiendo() && apretados.has(e.pointerId) && !(e.buttons & 6))) arrastre = null; }
  document.body.classList.toggle("gira", !!arrastre);
}
/** Dedos sobre la imagen cuando no se está tejiendo: uno gira, dos acercan y recorren. */
const dedos = new Map<number, { x: number; y: number }>();
function dedo(e: PointerEvent): void {
  const d = dedos.get(e.pointerId); if (!d) return; const otro = [...dedos].find(([k]) => k !== e.pointerId)?.[1], dx = e.clientX - d.x, dy = e.clientY - d.y;
  if (!otro) camara.girar(-dx * GIRO, dy * GIRO);
  else { const antes = Math.hypot(d.x - otro.x, d.y - otro.y), ya = Math.hypot(e.clientX - otro.x, e.clientY - otro.y); if (antes > 20 && ya > 20) camara.acercar(antes / ya, ((e.clientX + otro.x) / innerWidth) - 1, 1 - (e.clientY + otro.y) / innerHeight); camara.correr(dx / 2 / innerHeight, dy / 2 / innerHeight); }
  d.x = e.clientX; d.y = e.clientY;
}
addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") { raton(e); return; } if ((e.target as Element).closest("button")) return; if (tejiendo()) { apretados.add(e.pointerId); tocar(e.timeStamp, e.pointerId, e.clientX < innerWidth / 2 ? "izq" : "der"); } else dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") raton(e); else dedo(e); });
for (const k of ["pointerup", "pointercancel"] as const) addEventListener(k, (e) => { if (e.pointerType === "mouse") { raton(e); return; } dedos.delete(e.pointerId); if (apretados.has(e.pointerId)) soltar(e.timeStamp, e.pointerId); });
addEventListener("mousedown", (e) => { if (e.button === 1) e.preventDefault(); });
addEventListener("wheel", (e) => {
  e.preventDefault(); const k = e.deltaMode ? 30 : 1; if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { camara.girar(e.deltaX * k * 0.0025, 0); return; }
  camara.acercar(Math.exp(Math.max(-0.35, Math.min(0.35, e.deltaY * k * (e.ctrlKey ? 0.01 : 0.0014)))), (e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
}, { passive: false });
/** Flechas y +/− apretadas ahora: la vista se mueve parejo mientras duren. */
const flechas = new Set<string>(), DE_VISTA = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "+", "-"];
addEventListener("blur", () => { flechas.clear(); arrastre = duda = null; bits = 0; dedos.clear(); document.body.classList.remove("gira"); });
function moverConTeclas(dt: number): void {
  if (!flechas.size) return; const h = (flechas.has("ArrowRight") ? 1 : 0) - (flechas.has("ArrowLeft") ? 1 : 0), v = (flechas.has("ArrowUp") ? 1 : 0) - (flechas.has("ArrowDown") ? 1 : 0), z = (flechas.has("-") ? 1 : 0) - (flechas.has("+") ? 1 : 0);
  if (h || v) { if (flechas.has("Shift")) camara.correr(-h * dt * 0.5, v * dt * 0.5); else camara.girar(h * dt * 1.5, v * dt * 1.1); } if (z) camara.acercar(Math.exp(z * dt * 1.3));
}

// El mando: girar arrastrándolo (también con el dedo, sin que cuente como toque), acercar, cambiar de vista y volver.
const NOMBRES: Record<Vista, string> = { asiento: t("Tu lugar", "Your seat"), tarjetas: t("Las tarjetas", "The cards"), lanzadera: t("La lanzadera", "The shuttle"), tela: t("La tela, desde arriba", "The cloth from above"), costado: t("De costado", "From the side"), detras: t("Por detrás", "From behind") };
const icono = (d: string, n = 22): string => `<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const mando = el("div", "mando"), rotulo = el("span", "rotulo"), perilla = boton("", "perilla", () => {});
let rotuloN = 0; function rotular(x: string): void { rotulo.textContent = x; rotulo.className = "rotulo ve"; const n = ++rotuloN; luego(1.8, () => { if (n === rotuloN) rotulo.className = "rotulo"; }); }
const deMando = (d: string, txt: string, tecla: string, fn: () => void): HTMLButtonElement => { const x = boton("", "ficha", fn); x.innerHTML = icono(d); x.title = `${txt} (${tecla})`; x.setAttribute("aria-label", txt); return x; };
const otraVista = (): void => rotular(NOMBRES[camara.siguiente()]), aCasa = (): void => { camara.casa(); rotular(NOMBRES.asiento); };
const casa = deMando("M4 11 12 4l8 7M6.5 9.5V20h11V9.5", t("Volver a tu lugar", "Back to your seat"), "0", aCasa);
perilla.innerHTML = icono("M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3", 34); perilla.title = t("Arrastra para girar la vista (flechas)", "Drag to rotate the view (arrow keys)"); perilla.setAttribute("aria-label", t("Girar la vista: arrastra o usa las flechas", "Rotate the view: drag or use the arrow keys"));
let jala: { id: number; x: number; y: number } | null = null;
perilla.addEventListener("pointerdown", (e) => { jala = { id: e.pointerId, x: e.clientX, y: e.clientY }; perilla.setPointerCapture(e.pointerId); });
perilla.addEventListener("pointermove", (e) => { if (jala?.id !== e.pointerId) return; camara.girar(-(e.clientX - jala.x) * GIRO * 1.6, (e.clientY - jala.y) * GIRO * 1.6); jala.x = e.clientX; jala.y = e.clientY; });
for (const k of ["pointerup", "pointercancel"] as const) perilla.addEventListener(k, () => { jala = null; perilla.blur(); });
mando.append(rotulo, casa, deMando("M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12ZM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6", t("Cambiar de vista", "Change the view"), "V", otraVista), deMando("M5 12h14", t("Alejar", "Zoom out"), "−", () => camara.acercar(1.3)), deMando("M12 5v14M5 12h14", t("Acercar", "Zoom in"), "+", () => camara.acercar(1 / 1.3)), perilla); ui.append(mando);

addEventListener("keydown", (e) => {
  if (s && conTeclas(s) && !s.pausa && !e.ctrlKey && !e.metaKey && !e.altKey) for (const m of ["izq", "der"] as const) if (e.code === `Key${TECLA[m]}`) { e.preventDefault(); if (!e.repeat) { instrumento = "tecla"; apretados.add(e.code); tocar(e.timeStamp, e.code, m); } return; }
  if (e.code === "Space" && s && conTeclas(s) && !s.pausa) { e.preventDefault(); if (!e.repeat) avisar(t("A dos manos se toca con D y L", "Use D and L to play with two hands"), "", 1.8); return; }
  if (e.code === "Space" && s && !s.pausa) { e.preventDefault(); if (!e.repeat) { instrumento = "tecla"; apretados.add("Space"); tocar(e.timeStamp, "Space"); } }
  if (e.key.toLowerCase() === "f" && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && fullscreenSupported()) { e.preventDefault(); alternarCompleta(); }
  if (e.code === "Escape") pausar();
  if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key === "=" ? "+" : e.key === "_" ? "-" : e.key;
  if (k === "Shift") flechas.add(k); if (DE_VISTA.includes(k)) { e.preventDefault(); flechas.add(k); }
  if (!e.repeat && k.toLowerCase() === "v" && tejiendo()) otraVista(); if (!e.repeat && k === "0") { if (tejiendo()) aCasa(); else camara.casa(); }
});
addEventListener("keyup", (e) => { flechas.delete(e.key === "=" || e.key === "*" ? "+" : e.key === "_" ? "-" : e.key); });
addEventListener("keyup", (e) => { if (e.code === "Space" && s && !s.pausa) { e.preventDefault(); if (apretados.has("Space")) soltar(e.timeStamp, "Space"); } });
addEventListener("keyup", (e) => { if (apretados.has(e.code) && e.code !== "Space" && tejiendo()) soltar(e.timeStamp, e.code); });
addEventListener("contextmenu", (e) => e.preventDefault());
addEventListener("resize", () => { if (s && !s.pausa) pintarPauta(s); });
document.addEventListener("visibilitychange", () => { if (document.hidden) { pausar(); callarPortada(); } if (galeria) { if (document.hidden) pista?.pause(); else void pista?.play().catch(() => {}); } });

// ------------------------------------------------------------ Cuadro
/** Programa el pandero y el bajo con un poco de anticipación. Solo el pulso: las subdivisiones las pone el alumno, nunca el acompañamiento. */
function musica(q: Sesion): void {
  const { ctx } = sound!, e = ejDe(q);
  for (let k = q.sonado + 1; q.inicio + k * q.spb < ctx.currentTime + 0.25; k++) {
    q.sonado = k; const at = q.inicio + k * q.spb; if (at < ctx.currentTime - 0.02) continue; const M = compasDe(e, Math.max(0, k)), T = tiemposEn(e, M), de = k < 0 ? ((k % T) + T) % T : k - inicioDe(e, M), uno = de === 0;
    sound!.pandero(at, uno, q.bus); if (!q.dos && k >= 0 && q.malos === 0 && q.correctos >= 1 && (uno || (T === 4 && de === 2))) sound!.pulsar(uno ? 38 : 45, at, q.bus, 0.3, q.spb * 1.9);
  }
}
let antes = performance.now();
function cuadro(ahora: number): void {
  requestAnimationFrame(cuadro);
  sound?.fabricar(); const dt = Math.min(0.1, Math.max(0, (ahora - antes) / 1000)); antes = ahora; reloj += dt;
  const listas = tareas.filter((x) => x.en <= reloj); if (listas.length) { tareas = tareas.filter((x) => x.en > reloj); for (const x of listas) x.fn(); }
  if (galeria && sala) { sala.cuadro(dt); return; }
  if (reloj > medirEn && (!s || s.pausa)) { medirEn = Infinity; telar.calibrar(); }
  if (auto) {
    if (sound && despierta && conSonido && !carta.classList.contains("fuera") && !document.hidden) portadaS.cuadro(sound); const m = sound ? portadaS.pos(sound) : null;
    // Con sonido, el telar sigue el reloj de audio; sin él, el propio.
    if (m !== null && m >= 0) { if (ancla === null) ancla = Math.ceil(autoP); autoP = Math.max(autoP, ancla + (m - sound!.latencia / PULSO_PORTADA) / 2); } else autoP += dt / 1.3;
     telar.spb = 0.65; telar.pos = autoP * 2; telar.tejer(autoP); if (autoP * POR_GOLPE > telar.tela.filas - 24) { telar.tela.agregar(portada()); telar.subirTela(); } }
  const q = s;
  if (q && !q.pausa && sound) {
    q.medidas.push(performance.now() + (q.inicio - sound.ctx.currentTime) * 1000); if (q.medidas.length > 90) q.medidas.shift(); if (q.medidas.length % 12 === 0) q.inicioMs = mediana(q.medidas);
    musica(q); cuidarSalida(q); let e = ejDe(q); const pos = (sound.ctx.currentTime - q.inicio - q.lat) / q.spb, tiempo = Math.floor(pos); telar.pos = pos;
    // Primera mitad de la entrada: leer. Segunda: contar.
    if (tiempo < 0 && tiempo >= -e.medidas[0] * (e.medidas[0] === 2 ? 2 : 1)) { if (cuenta.dataset.n !== String(tiempo)) { cuenta.dataset.n = String(tiempo); cuenta.textContent = String((((tiempo % e.medidas[0]) + e.medidas[0]) % e.medidas[0]) + 1); cuenta.classList.remove("ve"); void cuenta.offsetWidth; cuenta.classList.add("ve"); } } else if (cuenta.textContent) { cuenta.textContent = ""; delete cuenta.dataset.n; }
    for (const a of [...q.activas]) if (a) { const x = pos, abajo = apretados.has(a.quien), /* compás donde termina, aunque haya cruzado la barra */ ult = compasDe(e, a.fin - 1e-5); q.ps[a.v] = avance(a, x); alinear(q); if (a.larga) papel.correr(e, a.v, a.m % e.compases.length, a.en - inicioDe(e, a.m), Math.min(x, a.fin - 0.12) - inicioDe(e, a.m)); if (x >= a.fin && !(a.larga && abajo)) asentar(q, a.v, true);
      else if (a.silencio && x >= Math.min(inicioDe(e, ult + 1) + 0.58, a.fin + margenSuelta(a.silencio.dur, q.spb, 0.55) / q.spb + Math.max(0, ajuste / 1000) / q.spb)) { fallar(q, ult, deMano(q, a.v, t("No soltaste en el silencio", "You held into the rest"))); q.marcas.set(clave(a.v, a.m, a.i), "mal"); q.marcas.set(clave(a.v, a.silencio.m, a.silencio.i), "mal"); avisar(deMano(q, a.v, t("Suelta: hay silencio", "Let go: it's a rest")), "mal", 1); asentar(q, a.v, true); pintarPauta(q); }
      else if (a.larga && !a.silencio && x >= a.fin + 0.5) asentar(q, a.v, true); }
    telar.dos = q.dos && sola(q) === null ? [q.base + q.ps[vozEn(q, "izq")], q.base + q.ps[vozEn(q, "der")]] : null; telar.tejer(q.base + q.p);
    const M = compasDe(e, pos);
    // El fallo de una nota que nadie tocó se marca en cuanto pasa su ventana.
    for (const v of voces(q)) for (const c of vecinas(e, pos, v)) if (c.m > q.juzgado && !q.marcas.has(clave(v, c.m, c.i)) && (pos - c.en) * q.spb > VENTANA * 2 + 0.05 + Math.max(0, ajuste / 1000)) { q.marcas.set(clave(v, c.m, c.i), "mal"); fallar(q, c.m, deMano(q, v, FALTO)); if (c.m === M) pintarPauta(q); }
    if (M !== q.visto && M >= 0) { q.visto = M; pintarPauta(q); }
    if (M >= 0) papel.mover(e, M % e.compases.length, pos - inicioDe(e, M));
    if (mapa) (mapa.lastChild as HTMLElement).style.height = `${(1 - q.p / lineasDe(q.nivel)) * 100}%`;
    if (pos >= inicioDe(e, q.juzgado + 2) + 0.62) { juzgar(q, q.juzgado + 1); e = ejDe(q); }
  }
  moverConTeclas(dt); mando.classList.toggle("ve", tejiendo()); casa.classList.toggle("ve", camara.movida); telar.cuadro(dt, reloj);
}
// El menú aparece de inmediato; el taller, en cuanto sus materiales están listos.
menu(); velo.className = "velo ve"; velo.style.zIndex = "-1"; Promise.all([telar.preparar(), document.fonts.ready]).then(() => { telar.irDirecto(); telar.cuadro(0.016, 0); telar.calibrar(); velo.className = "velo"; luego(0.6, () => { velo.style.zIndex = ""; }); antes = performance.now(); requestAnimationFrame(cuadro); (window as unknown as { listo: number }).listo = 1; });

if (import.meta.env.DEV) {
  /** Pruebas: toca lo escrito, con el teclado de verdad. `error` en ms; `falla(m, i)` omite una nota; `suelta` es la parte sostenida (negativa: segundos antes de que termine) y `ruido`, el desorden de una mano real, en ms. */
  let robot = 0, vez = 0;
  (window as unknown as Record<string, unknown>).telar = {
    telar, leeTela, sesion: () => s, portada: () => ({ suena: portadaS.suena, pos: sound && portadaS.pos(sound), linea: autoP, estado: sound?.ctx.state }), sonido: () => sound, estado: () => s && { ej: s.ej + 1, correctos: s.correctos, p: +s.p.toFixed(3), meta: hasta(s.nivel, s.ej), medidos: s.medidos, limpios: s.limpios, ajuste: Math.round(ajuste), ayuda: s.ayuda, pausa: s.pausa, info: telar.info() },
    manos: (n: 1 | 2) => { manos = n; },
    galeria: (d = -1) => abrirGaleria(d), sala: () => sala,
    /** Empieza en el ejercicio pedido. */
    ir: (nivel: number, ej: number, correctos = 0) => { correctos = Math.min(correctos, NIVEL[nivel].ejercicios[ej].meta - 2); const p = ej ? hasta(nivel, ej - 1) : 0; void empezar({ nivel, ej, correctos, p: p + (hasta(nivel, ej) - p) * (correctos / NIVEL[nivel].ejercicios[ej].meta), previas: [] }); },
    tocar: (error = 0, falla: (m: number, i: number, v: Voz) => boolean = () => false, suelta = 0.85, ruido = 0) => {
      clearInterval(robot); const hechas = new Set<string>(), ultima: Record<string, number> = {};
      robot = window.setInterval(() => { const q = s; if (!q || q.pausa) return; const e = ejDe(q), x = pulsoDe(q, performance.now() - error); for (const v of voces(q)) for (const c of vecinas(e, Math.max(0, x), v)) { const code = conTeclas(q) ? `Key${TECLA[q.alterna ? manoDeNota(q, c.m, c.i) : manoDe(q, v)]}` : "Space", tecla = (tipo: string): boolean => dispatchEvent(new KeyboardEvent(tipo, { code, key: code === "Space" ? " " : code[3].toLowerCase() })), k = `${q.ej}.${q.inicio.toFixed(2)}.${clave(v, c.m, c.i)}`; const az = Math.sin((c.m * 7.3 + c.i * 3.1 + q.ej + v * 5.7) * 12.9898) * 43758.5453, d = ((az - Math.floor(az)) * 2 - 1) * ruido / 1000 / q.spb; if (hechas.has(k) || x < c.en + d || x > c.en + 0.35) continue; hechas.add(k); if (falla(c.m, c.i, v)) continue; if (apretados.has(code)) tecla("keyup"); tecla("keydown"); const mio = (ultima[code] = ++vez); setTimeout(() => { if (mio === ultima[code]) tecla("keyup"); }, suelta < 0 ? (c.x.son * q.spb + suelta) * 1000 : c.x.son * suelta * q.spb * 1000); } }, 4);
    },
  };
}
