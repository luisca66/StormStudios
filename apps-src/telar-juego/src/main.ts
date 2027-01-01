import "@fontsource/young-serif/latin-400.css";
import "@fontsource/alegreya-sans/latin-400.css";
import "@fontsource/alegreya-sans/latin-500.css";
import "@fontsource/alegreya-sans/latin-700.css";
import "./style.css";
import { mediana } from "@ritmo/evaluacion";
import { Sound } from "./audio";
import { figuraDe, FINURA, HILOS, POR_GOLPE, portada, SEDAS, type Tramo } from "./seda";
import { type Vista } from "./camara";
import { MELODIA, NIVEL, type Bi, type Ejercicio, type Suceso } from "./ritmos";
import { PULSO_PORTADA, SonidoPortada } from "./portada";
import { Partitura, type Marca } from "./partitura";
import { Telar } from "./telar";
import { fullscreenSupported, isFullscreen, onFullscreenChange, toggleFullscreen } from "./fullscreen";

const en = new URLSearchParams(location.search).get("lang") === "en";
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
/** Nota que está corriendo: de `p0` a `p0 + lineas` mientras el reloj va de `de` a `fin`. */
interface Activa { m: number; i: number; p0: number; lineas: number; de: number; fin: number; en: number; dur: number; larga: boolean; /** El silencio que la corta: en qué compás y lugar está y cuánto dura. */ silencio: { m: number; i: number; dur: number } | null; /** Tecla o dedo que la toca: soltar otro no la corta. */ quien: string | number; callar: (() => void) | null }
interface Sesion extends Guardado {
  bpm: number; spb: number; inicio: number; inicioMs: number; medidas: number[]; bus: GainNode; lat: number;
  /** Último tiempo programado; la entrada va de −previo a −1. */
  sonado: number; previo: number;
  /** Línea de la tela donde empieza la figura del nivel. */
  base: number;
  marcas: Map<string, Marca>; juicio: Map<number, Marca>; /** Por qué no cuenta cada compás fallado: se queda la primera razón. */ fallas: Map<number, string>; cortas: number; juzgado: number; visto: number;
  activa: Activa | null; ayuda: boolean; malos: number; vacios: number; notas: number; limpios: number; medidos: number; errores: number[]; pausa: boolean; ultimo: number; /** Hubo algún toque desde el último compás juzgado. */ toco: boolean;
}
let sound: Sound | null = null, s: Sesion | null = null, reloj = 0, /** Lento, Medio o Rápido. */ vel = 1, auto = 0, autoP = 0, elegido = 0;
const apretados = new Set<string | number>(), portadaS = new SonidoPortada();
/** Línea de la portada en que entró el sonido, para que cada orilla caiga en el pulso. */
let ancla: number | null = null;
const leeSonido = (): boolean => { try { return localStorage.getItem("telar.sonido") !== "no"; } catch { return true; } };
let conSonido = leeSonido(), despierta = false;
const leeAjuste = (): number => { try { return Number(localStorage.getItem("telar.ajuste.2")) || 0; } catch { return 0; } };
let ajuste = leeAjuste();
/** Una tela guardada por nivel, y el último nivel en que se tejió. */
const GUARDA = "telar.tela.";
function leeTela(n: number): Guardado | null {
  try {
    const g = JSON.parse(localStorage.getItem(GUARDA + n) ?? "null") as (Guardado & { v?: number }) | null; if (!g || g.nivel !== n) return null;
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
  try { const g = JSON.parse(localStorage.getItem(`telar.tapete.${n}`) ?? "null") as unknown; if (Array.isArray(g) && g.every((k) => NIVEL[k])) return g as number[]; } catch { /* sin almacenamiento o dañado */ }
  for (let k = n + 1; k < NIVEL.length; k++) { const q = leeTela(k)?.previas ?? [], i = q.indexOf(n); if (i >= 0) return q.slice(0, i); } return null;
}
function guardar(q: Sesion, fin = false): void { try { localStorage.setItem(`${GUARDA}ultima`, String(q.nivel)); if (fin) { localStorage.setItem(`telar.tapete.${q.nivel}`, JSON.stringify(q.previas)); localStorage.removeItem(GUARDA + q.nivel); const n = q.nivel + 1; /* la tela terminada espera, completa, al principio del nivel que sigue */ if (NIVEL[n] && !leeTela(n)) { localStorage.setItem(GUARDA + n, JSON.stringify({ v: 3, nivel: n, ej: 0, correctos: 0, p: 0, previas: [...q.previas, q.nivel] })); localStorage.setItem(`${GUARDA}ultima`, String(n)); } } else localStorage.setItem(GUARDA + q.nivel, JSON.stringify({ v: 3, nivel: q.nivel, ej: q.ej, correctos: q.correctos, p: q.p, previas: q.previas } satisfies Guardado & { v: number })); } catch { /* sin almacenamiento */ } }
let tareas: { en: number; fn: () => void }[] = [];
const luego = (d: number, fn: () => void): void => { tareas.push({ en: reloj + d, fn }); };
const lineasDe = (n: number): number => figuraDe(n).filas / POR_GOLPE;
const compasesDe = (n: (typeof NIVEL)[number]): number => n.ejercicios.reduce((k, e) => k + e.meta, 0);
const ejDe = (q: Guardado): Ejercicio => NIVEL[q.nivel].ejercicios[q.ej];
/** Líneas de la figura que ya deben estar tejidas al terminar el ejercicio `ej`. */
function hasta(nivel: number, ej: number): number { const l = NIVEL[nivel].ejercicios, suma = (x: Ejercicio[]): number => x.reduce((n, e) => n + e.pulsos, 0); return (suma(l.slice(0, ej + 1)) / suma(l)) * lineasDe(nivel); }

// ------------------------------------------------------------ Interfaz
const carta = el("section", "carta"), hud = el("div", "hud"), cuenta = el("div", "cuenta"), aviso = el("div", "aviso"), pauta = el("div", "pauta"), papel = new Partitura(), velo = el("div", "velo"), nueva = el("div", "nueva");
aviso.setAttribute("aria-live", "polite"); nueva.setAttribute("aria-live", "polite");
ui.replaceChildren(hud, cuenta, aviso, nueva, pauta, carta, velo);

const TRAZO = { entrar: "M3 8V5a2 2 0 0 1 2-2h3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M21 16v3a2 2 0 0 1-2 2h-3", salir: "M9 3v3a2 2 0 0 1-2 2H4M20 9h-3a2 2 0 0 1-2-2V4M4 15h3a2 2 0 0 1 2 2v3M15 20v-3a2 2 0 0 1 2-2h3" };
const completa = boton("", "completa", () => alternarCompleta());
let botonMenu: HTMLButtonElement | null = null, medirEn = Infinity;
/** Dentro del sitio, su barra ya trae el botón: el nuestro solo aparece para salir, cuando la pantalla completa esconde esa barra. */
const enSitio = parent !== window;
// Sin foco después: si no, la barra espaciadora la abriría y cerraría al tocar.
function alternarCompleta(): void { void toggleFullscreen().finally(() => { completa.blur(); botonMenu?.blur(); }); }
function pintarCompleta(): void {
  const si = isFullscreen(), txt = si ? t("Salir de pantalla completa", "Exit full screen") : t("Pantalla completa", "Full screen");
  completa.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${si ? TRAZO.salir : TRAZO.entrar}"/></svg>`;
  completa.title = `${txt} (F)`; completa.setAttribute("aria-label", txt); completa.hidden = enSitio && !si; bocina.classList.toggle("sola", completa.hidden); if (botonMenu) botonMenu.textContent = txt;
}
addEventListener("resize", () => { medirEn = reloj + 0.4; });
const bocina = boton("", "completa bocina", () => { conSonido = !(conSonido && despierta); try { localStorage.setItem("telar.sonido", conSonido ? "si" : "no"); } catch { /* sin almacenamiento */ } if (conSonido) void despertarPortada(); else callarPortada(); pintarBocina(); });
if (fullscreenSupported()) { ui.append(completa); onFullscreenChange(pintarCompleta); pintarCompleta(); }
function pintarBocina(): void {
  const si = conSonido && despierta, txt = si ? t("Silenciar el telar", "Mute the loom") : t("Oír el telar", "Hear the loom"); bocina.title = txt; bocina.setAttribute("aria-label", txt); bocina.hidden = !auto;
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
  const p = carta.querySelector<HTMLButtonElement>(".primario"); luego(0.9, () => { if (p?.isConnected && carta.className.indexOf("fuera") < 0) p.focus({ preventScroll: true }); });
}
const quitarCarta = (): void => { carta.className = "carta fuera"; (document.activeElement as HTMLElement | null)?.blur?.(); };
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
  pauta.replaceChildren(el("header", "", el("span", "", el("b", "", `${q.ej + 1}`), t(` de ${total}`, ` of ${total}`)), el("strong", "", b(e.nombre)), cuentas), papel.caja); pauta.className = "pauta ve"; ponerCuentas(q);
  mapa = ponerLamina(q.nivel, q.p / lineasDe(q.nivel), "chica"); hud.replaceChildren(mapa, boton(t("Pausa", "Pause"), "secundario chico", pausar)); hud.classList.add("ve");
}
function ponerCuentas(q: Sesion): void { if (!cuentas) return; const META = ejDe(q).meta; cuentas.replaceChildren(...Array.from({ length: META }, (_, i) => el("i", i < q.correctos ? "si" : ""))); cuentas.setAttribute("aria-label", t(`${q.correctos} de ${META} compases correctos`, `${q.correctos} of ${META} measures correct`)); }
function pintarPauta(q: Sesion): void {
  const e = ejDe(q), n = e.compases.length, M = Math.max(0, q.visto), vuelta = M - (M % n), anterior = (m: number): number => (vuelta + m > M ? vuelta - n + m : vuelta + m);
  papel.pintar(e, { ayuda: q.ayuda, sosten: t("sostén", "hold"), actual: q.visto < 0 ? -1 : M % n, motivo: (m) => (q.visto < 0 ? "" : q.fallas.get(anterior(m)) ?? ""), marca: (m, i) => (q.visto < 0 ? "" : q.marcas.get(`${vuelta + m}.${i}`) ?? ""), compas: (m) => (q.visto < 0 ? "" : q.juicio.get(anterior(m)) ?? "") });
}

// ------------------------------------------------------------ Recorrido
function menu(): void {
  s = null; hud.classList.remove("ve"); pauta.className = "pauta"; nueva.className = "nueva"; cuenta.textContent = "";
  // En la portada el telar teje solo.
  telar.tela.vaciar(); for (let i = 0; i < 4; i++) telar.tela.agregar(portada()); autoP = 306; telar.colocar(autoP); telar.figuras = ["q"]; telar.prox = 0; telar.alCerrar = null; telar.encuadre = "sala"; auto = 1; ancla = null; pintarBocina();
  const vels = el("div", "vels"); vels.setAttribute("role", "group"); vels.setAttribute("aria-label", t("Velocidad", "Speed"));
  const ponerVels = (): void => { const r = NIVEL[elegido]; vels.replaceChildren(...[t("Lento", "Slow"), t("Medio", "Medium"), t("Rápido", "Fast")].map((n, i) => { const x = boton(n, i === vel ? "elegida" : "", () => { vel = i; ponerVels(); (vels.children[i] as HTMLElement).focus(); }), k = Math.round(r.bpm * r.vels[i]); x.append(el("small", "", String(k))); x.setAttribute("aria-label", t(`${n}, ${k} tiempos por minuto`, `${n}, ${k} beats per minute`)); x.setAttribute("aria-pressed", String(i === vel)); return x; })); };
  const telas = NIVEL.map((_, i) => leeTela(i)); try { const u = Number(localStorage.getItem(`${GUARDA}ultima`)); if (telas[u]) elegido = u; } catch { /* sin almacenamiento */ }
  const niveles = el("div", "niveles"), ir = el("div", "acciones"); niveles.setAttribute("role", "group"); niveles.setAttribute("aria-label", t("Nivel", "Level"));
  const ponerIr = (): void => { const sigue = telas[elegido]; ir.replaceChildren(...[
    boton(sigue ? t("Seguir mi tela", "Continue my cloth") : t("Sentarse a tejer", "Sit down and weave"), "primario tejer", () => { void empezar(sigue ?? { nivel: elegido, ej: 0, correctos: 0, p: 0, previas: [] }); }),
    leeTapete(elegido) ? boton(t("Ver mi tapete", "See my finished cloth"), "secundario tejer", () => verTapete(elegido)) : null,
    sigue ? boton(t("Empezar otra", "Start a new one"), "secundario tejer", () => { void empezar({ nivel: elegido, ej: 0, correctos: 0, p: 0, previas: [] }); }) : null, botonMenu].filter((x): x is HTMLButtonElement => !!x)); };
  botonMenu = fullscreenSupported() && !enSitio ? boton("", "secundario", alternarCompleta) : null; ponerIr(); ponerVels();
  NIVEL.forEach((r, i) => { const x = boton("", i === elegido ? "elegida" : "", () => { elegido = i; niveles.querySelectorAll("button").forEach((q) => { q.className = q === x ? "elegida" : ""; q.setAttribute("aria-pressed", String(q === x)); }); ponerIr(); ponerVels(); }); x.setAttribute("aria-pressed", String(i === elegido)); const y0 = i ? 0 : 36, m = lamina(figuraDe(i), y0, i ? 384 : 216);
    x.append(m, el("span", "", el("b", "", `${i + 1} · ${b(r.nombre)}`), telas[i] ? t(`Vas en el ejercicio ${telas[i].ej + 1} de ${r.ejercicios.length}`, `You are on exercise ${telas[i].ej + 1} of ${r.ejercicios.length}`) : leeTapete(i) ? t("Tapete terminado", "Cloth finished") : b(r.lema))); niveles.append(x); });
  luego(0, pintarCompleta);
  ponerCarta("inicio", el("h1", "", t("El Telar", "The Loom")), el("p", "lema", t("Lee el ritmo y tócalo a tiempo. Cada nota deja su hilo en la seda.", "Read the rhythm and play it in time. Every note leaves its thread in the silk.")),
    niveles, vels, ir,
    el("p", "nota", t("Toca con la barra espaciadora, el mouse o el dedo; mejor con audífonos de cable. Arrastra el telar para verlo desde cualquier ángulo.", "Play with the spacebar, mouse or finger; wired headphones work best. Drag the loom to see it from any angle.")), el("p", "credito", t("Desarrollado por Luis Cardenas para Storm Studios Learning", "Developed by Luis Cardenas for Storm Studios Learning")));
}
async function empezar(g: Guardado): Promise<void> {
  sound ??= new Sound(); await sound.despertar(); despierta = true; callarPortada(); quitarCarta(); velo.className = "velo ve"; sound.preparar([...MELODIA, 38, 45, 50, 57]);
  luego(0.55, () => {
    auto = 0; callarPortada(); pintarBocina(); telar.pos = null; telar.tela.vaciar(); let base = 0; for (const n of g.previas) { telar.tela.agregar(figuraDe(n)); base += lineasDe(n); } telar.tela.agregar(figuraDe(g.nivel)); telar.colocar(base + g.p); telar.encuadre = "asiento"; telar.irDirecto(); velo.className = "velo";
    sentarse({ ...g }, base);
  });
}
/** Prepara la sesión y arranca el reloj del ejercicio en que va la tela. */
function sentarse(g: Guardado, base: number): void {
  if (!sound) return; const bpm = NIVEL[g.nivel].bpm * NIVEL[g.nivel].vels[vel], spb = 60 / bpm, bus = sound.bus();
  s = { ...g, base, bpm, spb, inicio: 0, inicioMs: 0, medidas: [], bus, lat: sound.latencia, sonado: 0, previo: 0, marcas: new Map(), juicio: new Map(), fallas: new Map(), cortas: 0, juzgado: -1, visto: -9, activa: null, ayuda: true, malos: 0, vacios: 0, notas: 0, limpios: 0, medidos: 0, errores: [], pausa: false, ultimo: -9, toco: false };
  const q = s; telar.figuras = []; telar.encuadre = "asiento"; telar.alCerrar = () => { if (sound && !q.pausa) sound.maquina(sound.ctx.currentTime, q.bus); };
  entrar(q, sound.ctx.currentTime + 1.2, 0);
}
/** Pone un ejercicio: ocho tiempos (seis en 3/4) para leerlo y entonces empieza. `desde` es la hora de audio en que arranca esa entrada. */
function entrar(q: Sesion, desde: number, yaSonados: number): void {
  const e = ejDe(q); q.previo = e.tiempos === 3 ? 6 : 8; q.inicio = desde + q.previo * q.spb; q.inicioMs = performance.now() + (q.inicio - sound!.ctx.currentTime) * 1000; q.medidas = []; q.sonado = -q.previo - 1 + yaSonados;
  q.marcas.clear(); q.juicio.clear(); q.fallas.clear(); q.juzgado = -1; q.visto = q.ultimo = -9; q.activa = null; q.ayuda = q.correctos < 4; q.malos = q.vacios = 0; telar.spb = q.spb;
  ponerHud(); q.cortas = 0; pintarPauta(q); papel.mover(e, null); papel.correr(e, null); anunciar(b(e.nombre), b(e.nuevo), Math.min(6.5, q.previo * q.spb));
}
function pausar(): void {
  if (!s || s.pausa || !sound) return; const q = s; asentar(q); q.pausa = true; apretados.clear(); guardar(q); sound.callar(q.bus); telar.pos = null; cuenta.textContent = ""; aviso.className = "aviso"; nueva.className = "nueva"; hud.classList.remove("ve"); pauta.className = "pauta"; telar.encuadre = "larga"; const n = NIVEL[q.nivel].ejercicios.length;
  ponerCarta("", el("h2", "", t("Tu tela", "Your cloth")), el("p", "", t(`Vas en el ejercicio ${q.ej + 1} de ${n}, con ${q.correctos} de ${ejDe(q).meta} compases. Aquí te espera, aunque cierres la página.`, `You are on exercise ${q.ej + 1} of ${n}, with ${q.correctos} of ${ejDe(q).meta} measures. It waits here, even if you close the page.`)), acciones(boton(t("Seguir tejiendo", "Keep weaving"), "primario", () => { quitarCarta(); sentarse({ nivel: q.nivel, ej: q.ej, correctos: q.correctos, p: q.p, previas: q.previas }, q.base); }), boton(t("Volver al inicio", "Back to start"), "secundario", alInicio)));
}
function alInicio(): void { velo.className = "velo ve"; luego(0.5, () => { menu(); telar.irDirecto(); velo.className = "velo"; }); }
function terminar(q: Sesion): void {
  if (!sound) return; q.pausa = true; q.p = lineasDe(q.nivel); guardar(q, true); const c = sound.ctx.currentTime; [38, 50, 57, 62, 65, 69, 74].forEach((n, i) => sound!.pulsar(n, c + 0.3 + i * 0.11, q.bus, 0.32)); const bus = q.bus; setTimeout(() => sound?.callar(bus), 6500);
  telar.tejer(q.base + q.p); telar.pos = null; hud.classList.remove("ve"); pauta.className = "pauta"; nueva.className = "nueva"; aviso.className = "aviso"; telar.encuadre = "tela"; telar.destello(); luego(3.2, () => { if (s !== q) return; telar.encuadre = "larga"; luego(1.2, () => telar.destello()); });
  luego(5.6, () => {
    if (s !== q) return; const sig = NIVEL[q.nivel + 1];
    cartaFinal(q.nivel, sig ? boton(`${t("Seguir con", "Go on to")} ${b(sig.nombre).toLowerCase()}`, "primario", () => { quitarCarta(); const n = q.nivel + 1; elegido = n; telar.tela.agregar(figuraDe(n)); telar.subirTela(); sentarse({ nivel: n, ej: 0, correctos: 0, p: 0, previas: [...q.previas, q.nivel] }, q.base + lineasDe(q.nivel)); }) : null);
  });
}
function cartaFinal(nivel: number, seguir: HTMLButtonElement | null): void {
  const nv = NIVEL[nivel];
  ponerCarta("final", el("div", "texto", el("h2", "grande", t("La tejiste tú", "You wove this")), el("p", "", b(nv.fin)), el("p", "nota", t(`${nv.ejercicios.length} ejercicios, ${compasesDe(nv)} compases correctos.`, `${nv.ejercicios.length} exercises, ${compasesDe(nv)} correct measures.`)),
    acciones(seguir, boton(t("Volver al inicio", "Back to start"), seguir ? "secundario" : "primario", alInicio))), ponerLamina(nivel, 1, "grande"));
}
/** Vuelve a poner en el telar un tapete ya terminado, para verlo con calma. */
function verTapete(n: number): void {
  const previas = leeTapete(n); if (!previas) return; callarPortada(); quitarCarta(); velo.className = "velo ve";
  luego(0.55, () => {
    auto = 0; pintarBocina(); telar.pos = null; telar.alCerrar = null; telar.figuras = []; telar.tela.vaciar(); let p = 0; for (const k of [...previas, n]) { telar.tela.agregar(figuraDe(k)); p += lineasDe(k); }
    telar.colocar(p); telar.encuadre = "larga"; telar.irDirecto(); velo.className = "velo"; cartaFinal(n, null);
  });
}
// «← Volver» de la barra del sitio (GameShell): a media tela la guarda y regresa al inicio; desde el inicio, sale.
addEventListener("message", (e) => {
  if (e.origin !== location.origin || (e.data as { type?: string } | null)?.type !== "storm:back" || velo.classList.contains("ve")) return;
  if (carta.classList.contains("inicio") && !carta.classList.contains("fuera")) { parent.postMessage({ type: "storm:back-exit" }, location.origin); return; }
  pausar(); alInicio();
});

// ------------------------------------------------------------ El toque
const FALTO = t("Faltó una nota", "A note was missed");
interface Cerca { m: number; i: number; en: number; x: Suceso }
/** Notas de los compases vecinos, en tiempos desde el arranque del ejercicio. */
function vecinas(e: Ejercicio, x: number): Cerca[] { const M = Math.floor(x / e.tiempos), out: Cerca[] = []; for (let m = Math.max(0, M - 1); m <= M + 1; m++) e.compases[((m % e.compases.length) + e.compases.length) % e.compases.length].forEach((n, i) => { if (n.suena) out.push({ m, i, en: m * e.tiempos + n.en, x: n }); }); return out; }
const pulsoDe = (q: Sesion, ms: number): number => ((ms - q.inicioMs) / 1000 - q.lat - ajuste / 1000) / q.spb;
/** Tiempos que faltan por sonar para juntar los compases del ejercicio, contando desde esa nota y suponiendo que todo sale bien. */
function faltan(q: Sesion, e: Ejercicio, m: number, i: number): number {
  const n = e.compases.length, suena = (k: number, de = 0): number => e.compases[k % n].reduce((t0, x, j) => t0 + (x.suena && j >= de ? x.dur : 0), 0);
  let buenos = q.correctos + (q.juzgado < m - 1 && !q.fallas.has(m - 1) ? 1 : 0), total = suena(m, i); if (!q.fallas.has(m)) buenos++;
  for (let k = m + 1; buenos < e.meta; k++, buenos++) total += suena(k); return total;
}
/** Deja la nota que corre en lo que ya tejió; completa si su tiempo se cumplió o la nota no se sostiene. */
function asentar(q: Sesion, completa = false): void { const a = q.activa; if (!a) return; if (completa) q.p = a.p0 + a.lineas; a.callar?.(); q.activa = null; if (a.larga) { const k = `${a.m}.${a.i}`; if (q.marcas.get(k) === "va") q.marcas.set(k, "bien"); papel.correr(ejDe(q), null); if (completa) { q.cortas = 0; if (aviso.classList.contains("fijo")) aviso.className = "aviso"; pintarPauta(q); } } }
/** La misma regla en todos los niveles: se sostienen las notas de dos tiempos o más y las que van antes de un silencio. */
const sostiene = (x: Suceso): boolean => x.corta || x.dur >= 2;
function fallar(q: Sesion, m: number, por: string): void { if (!q.fallas.has(m)) q.fallas.set(m, por); }
function tocar(ms: number, quien: string | number): void {
  const q = s; if (!q || q.pausa || !sound) return; const e = ejDe(q), x = pulsoDe(q, ms), ahora = sound.ctx.currentTime;
  const medirRetraso = (en: number): void => { const bruto = ((ms - q.inicioMs) / 1000 - q.lat - en * q.spb) * 1000; if (Math.abs(bruto) > 300) return; q.errores.push(bruto); if (q.errores.length > 16) q.errores.shift(); if (q.errores.length >= 4) { ajuste = Math.max(-180, Math.min(180, mediana(q.errores))); try { localStorage.setItem("telar.ajuste.2", String(Math.round(ajuste))); } catch { /* sin almacenamiento */ } } };
  // Durante la entrada se puede marcar el pulso: suena, pero no teje.
  if (x < -0.45) { medirRetraso(Math.round(x)); sound.sordo(ahora, q.bus); return; }
  const cerca = vecinas(e, x); let n: Cerca | null = null, d = Infinity; for (const c of cerca) { const k = Math.abs(x - c.en); if (k < d) { d = k; n = c; } }
  const M = Math.max(0, Math.floor(x / e.tiempos)); if (x * q.spb - q.ultimo < 0.07) return; q.ultimo = x * q.spb; q.toco = true;
  const hueco = n ? Math.min(...cerca.filter((c) => c !== n).map((c) => Math.abs(c.en - n!.en))) * q.spb : 9, margen = Math.min(VENTANA, hueco * 0.45), clave = n ? `${n.m}.${n.i}` : "", err = n ? (x - n.en) * q.spb : 9;
  if (n) medirRetraso(n.en);
  // Toque de más: en un silencio, dentro de una nota que ya suena o repetido.
  if (!n || q.marcas.has(clave) || Math.abs(err) > margen * 2) { telar.rebote(); sound.sordo(ahora, q.bus); const z = Math.min(e.tiempos - 0.01, x - M * e.tiempos + 0.25), en = e.compases[M % e.compases.length].find((y) => z >= y.en && z < y.en + y.dur); const calla = !!en && !en.suena; fallar(q, M, calla ? t("Tocaste en un silencio", "You tapped on a rest") : t("Hubo un toque de más", "One tap too many")); avisar(calla ? t("Aquí hay silencio", "This is a rest") : t("Un solo toque por nota", "One tap per note"), "mal", 0.9); pintarPauta(q); return; }
  const bien = Math.abs(err) <= margen; q.marcas.set(clave, !bien ? "mal" : sostiene(n.x) ? "va" : "bien"); q.vacios = 0;
  if (!bien) { fallar(q, n.m, err < 0 ? t("Tocaste antes", "You tapped early") : t("Tocaste después", "You tapped late")); telar.rebote(); sound.sordo(ahora, q.bus); avisar(err < 0 ? t("Antes", "Early") : t("Después", "Late"), "mal"); pintarPauta(q); return; }
  if (q.activa) asentar(q, true);
  // Un tiempo, un cuarto de tela. Si hubo compases fallados, lo que queda de la franja se reparte entre las notas que faltan.
  const nat = (hasta(q.nivel, q.ej) - (q.ej ? hasta(q.nivel, q.ej - 1) : 0)) / e.pulsos, paso = Math.max(nat * 0.25, Math.min(nat, (hasta(q.nivel, q.ej) - q.p) / Math.max(0.5, faltan(q, e, n.m, n.i)))), tope = lineasDe(q.nivel) - 0.02;
  const larga = sostiene(n.x), C = e.compases, mismo = C[n.m % C.length][n.i + 1], silencio = n.x.corta ? { m: mismo ? n.m : n.m + 1, i: mismo ? n.i + 1 : 0, dur: (mismo ?? C[(n.m + 1) % C.length][0]).dur } : null, nota = MELODIA[q.notas++ % MELODIA.length], seg = n.x.dur * q.spb;
  q.activa = { m: n.m, i: n.i, p0: q.p, lineas: Math.max(0, Math.min(tope - q.p, paso * n.x.dur)), de: Math.min(x, n.en + 0.2), fin: n.en + n.x.dur, en: n.en, dur: n.x.dur, larga, silencio, quien,
    // Antes de un silencio el arco dura lo que dure la mano: si no suelta, se oye que invade el silencio.
    callar: silencio ? sound.arco(nota, ahora, Math.max(0.2, seg - err) + SUELTA + 0.1, q.bus) : n.x.dur >= 2 ? sound.arco(nota, ahora, Math.max(0.3, seg - err), q.bus) : null };
  sound.lanzar(ahora, seg, telar.linea % 2 ? -1 : 1, q.bus); sound.pulsar(nota, ahora, q.bus, 0.6, seg * (silencio ? 1 : 2.2)); if (q.correctos >= e.meta / 2) sound.pulsar(nota + 12, ahora, q.bus, 0.11, seg * (silencio ? 0.9 : 1.6));
  telar.toque(Math.abs(err) <= PRECISO); pintarPauta(q);
}
function soltar(ms: number, quien: string | number): void {
  apretados.delete(quien); const q = s, a = q?.activa; if (!q || q.pausa || !a?.larga || a.quien !== quien) return; const x = pulsoDe(q, ms);
  if (a.silencio) {
    a.callar?.(); a.callar = null;
    if ((a.fin - x) * q.spb <= margenSuelta(a.dur, q.spb, 0.45)) { q.marcas.set(`${a.silencio.m}.${a.silencio.i}`, "bien"); pintarPauta(q); return; }
    q.p = avance(a, x); asentar(q); q.marcas.set(`${a.m}.${a.i}`, "mal"); fallar(q, a.m, t("Soltaste antes del silencio", "You let go before the rest")); q.cortas++;
    if (q.cortas > 1) avisar(t("Mantén presionado y suelta justo en el silencio", "Keep holding and let go right on the rest"), "mal fijo", 60); else avisar(t("Sostén hasta el silencio", "Hold until the rest"), "mal", 1.8); pintarPauta(q); return;
  }
  if ((x - a.en) / a.dur >= SOSTEN) return;
  q.p = avance(a, x); asentar(q); q.marcas.set(`${a.m}.${a.i}`, "mal"); fallar(q, a.m, t(`Faltó sostener ${a.dur} tiempos`, `Hold it for ${a.dur} full beats`)); q.cortas++;
  // Si se repite, el aviso se queda hasta que una nota larga salga bien.
  if (q.cortas > 1) avisar(t("No sueltes: mantén presionado mientras corre el hilo", "Don't let go: keep holding while the thread runs"), "mal fijo", 60); else avisar(t(`No sueltes todavía: dura ${a.dur} tiempos`, `Don't let go yet: it lasts ${a.dur} beats`), "mal", 1.8); pintarPauta(q);
}
const avance = (a: Activa, x: number): number => a.p0 + a.lineas * Math.min(1, Math.max(0, (x - a.de) / Math.max(0.05, a.fin - a.de)));

/** Cierra un compás: cuenta si todas sus notas salieron bien y no hubo toques de más. */
function juzgar(q: Sesion, m: number): void {
  const e = ejDe(q), notas = e.compases[m % e.compases.length], suenan = notas.map((x, i) => [x, i] as const).filter(([x]) => x.suena); q.juzgado = m;
  for (const [, i] of suenan) if (!q.marcas.has(`${m}.${i}`)) { q.marcas.set(`${m}.${i}`, "mal"); fallar(q, m, FALTO); }
  // Un compás callado solo cuenta si se viene leyendo bien: esperar no teje.
  const bien = !q.fallas.has(m) && (suenan.length > 0 || q.juicio.get(m - 1) === "bien"); if (!bien) fallar(q, m, FALTO); q.juicio.set(m, bien ? "bien" : "mal"); q.medidos++;
  if (bien) { q.correctos++; q.limpios++; q.malos = 0; if (q.correctos === 4) q.ayuda = false; } else if (++q.malos >= 2) q.ayuda = true;
  if (suenan.length) { q.vacios = q.toco ? 0 : q.vacios + 1; q.toco = false; if (q.vacios && q.vacios % 2 === 0) avisar(t("El telar te espera. Entra en el uno", "The loom is waiting. Come in on beat one"), "", 2.6); }
  ponerCuentas(q);
  if (q.correctos < e.meta) { guardar(q); pintarPauta(q); return; }
  // Ya juntó sus compases correctos: entra el siguiente patrón sin que se pare el pandero.
  asentar(q, true); q.p = Math.max(q.p, Math.min(hasta(q.nivel, q.ej), lineasDe(q.nivel) - 0.02)); if (q.ej === NIVEL[q.nivel].ejercicios.length - 1) { terminar(q); return; }
  const corte = (m + 1) * e.tiempos, desde = q.inicio + corte * q.spb, sonados = Math.max(0, q.sonado - corte + 1); q.ej++; q.correctos = 0; guardar(q); telar.destello(); [62, 69, 74, 81].forEach((n, i) => sound!.pulsar(n, sound!.ctx.currentTime + 0.05 + i * 0.07, q.bus, 0.2)); entrar(q, desde, sonados);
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
    if (baja & 1 && tejiendo()) { if (instrumento === "mouse") { apretados.add(e.pointerId); tocar(e.timeStamp, e.pointerId); } else { const d = (duda = { id: e.pointerId, ms: e.timeStamp, x: e.clientX, y: e.clientY }); setTimeout(() => { if (duda === d) esToque(); }, 170); } }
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
addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") { raton(e); return; } if ((e.target as Element).closest("button")) return; if (tejiendo()) { apretados.add(e.pointerId); tocar(e.timeStamp, e.pointerId); } else dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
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
perilla.innerHTML = icono("M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3", 34); perilla.title = t("Arrastra para girar la vista (flechas)", "Drag to turn the view (arrow keys)"); perilla.setAttribute("aria-label", t("Girar la vista: arrastra o usa las flechas", "Turn the view: drag or use the arrow keys"));
let jala: { id: number; x: number; y: number } | null = null;
perilla.addEventListener("pointerdown", (e) => { jala = { id: e.pointerId, x: e.clientX, y: e.clientY }; perilla.setPointerCapture(e.pointerId); });
perilla.addEventListener("pointermove", (e) => { if (jala?.id !== e.pointerId) return; camara.girar(-(e.clientX - jala.x) * GIRO * 1.6, (e.clientY - jala.y) * GIRO * 1.6); jala.x = e.clientX; jala.y = e.clientY; });
for (const k of ["pointerup", "pointercancel"] as const) perilla.addEventListener(k, () => { jala = null; perilla.blur(); });
mando.append(rotulo, casa, deMando("M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12ZM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6", t("Cambiar de vista", "Change the view"), "V", otraVista), deMando("M5 12h14", t("Alejar", "Zoom out"), "−", () => camara.acercar(1.3)), deMando("M12 5v14M5 12h14", t("Acercar", "Zoom in"), "+", () => camara.acercar(1 / 1.3)), perilla); ui.append(mando);

addEventListener("keydown", (e) => {
  if (e.code === "Space" && s && !s.pausa) { e.preventDefault(); if (!e.repeat) { instrumento = "tecla"; apretados.add("Space"); tocar(e.timeStamp, "Space"); } }
  if (e.key.toLowerCase() === "f" && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && fullscreenSupported()) { e.preventDefault(); alternarCompleta(); }
  if (e.code === "Escape") pausar();
  if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key === "=" ? "+" : e.key === "_" ? "-" : e.key;
  if (k === "Shift") flechas.add(k); if (DE_VISTA.includes(k)) { e.preventDefault(); flechas.add(k); }
  if (!e.repeat && k.toLowerCase() === "v" && tejiendo()) otraVista(); if (!e.repeat && k === "0") { if (tejiendo()) aCasa(); else camara.casa(); }
});
addEventListener("keyup", (e) => { flechas.delete(e.key === "=" || e.key === "*" ? "+" : e.key === "_" ? "-" : e.key); });
addEventListener("keyup", (e) => { if (e.code === "Space" && s && !s.pausa) { e.preventDefault(); if (apretados.has("Space")) soltar(e.timeStamp, "Space"); } });
addEventListener("contextmenu", (e) => e.preventDefault());
addEventListener("resize", () => { if (s && !s.pausa) pintarPauta(s); });
document.addEventListener("visibilitychange", () => { if (document.hidden) { pausar(); callarPortada(); } });

// ------------------------------------------------------------ Cuadro
/** Programa el pandero y el bajo con un poco de anticipación. Solo el pulso: las subdivisiones las pone el alumno, nunca el acompañamiento. */
function musica(q: Sesion): void {
  const { ctx } = sound!, e = ejDe(q), T = e.tiempos;
  for (let k = q.sonado + 1; q.inicio + k * q.spb < ctx.currentTime + 0.25; k++) {
    q.sonado = k; const at = q.inicio + k * q.spb; if (at < ctx.currentTime - 0.02) continue; const uno = ((k % T) + T) % T === 0;
    sound!.pandero(at, uno, q.bus); if (k >= 0 && q.malos === 0 && q.correctos >= 1 && (uno || (T === 4 && k % 2 === 0))) sound!.pulsar(uno ? 38 : 45, at, q.bus, 0.3, q.spb * 1.9);
  }
}
let antes = performance.now();
function cuadro(ahora: number): void {
  requestAnimationFrame(cuadro);
  const dt = Math.min(0.1, Math.max(0, (ahora - antes) / 1000)); antes = ahora; reloj += dt;
  const listas = tareas.filter((x) => x.en <= reloj); if (listas.length) { tareas = tareas.filter((x) => x.en > reloj); for (const x of listas) x.fn(); }
  if (reloj > medirEn && (!s || s.pausa)) { medirEn = Infinity; telar.calibrar(); }
  if (auto) {
    if (sound && despierta && conSonido && !carta.classList.contains("fuera") && !document.hidden) portadaS.cuadro(sound); const m = sound ? portadaS.pos(sound) : null;
    // Con sonido, el telar sigue el reloj de audio; sin él, el propio.
    if (m !== null && m >= 0) { if (ancla === null) ancla = Math.ceil(autoP); autoP = Math.max(autoP, ancla + (m - sound!.latencia / PULSO_PORTADA) / 2); } else autoP += dt / 1.3;
     telar.spb = 0.65; telar.pos = autoP * 2; telar.tejer(autoP); if (autoP * POR_GOLPE > telar.tela.filas - 24) { telar.tela.agregar(portada()); telar.subirTela(); } }
  const q = s;
  if (q && !q.pausa && sound) {
    q.medidas.push(performance.now() + (q.inicio - sound.ctx.currentTime) * 1000); if (q.medidas.length > 90) q.medidas.shift(); if (q.medidas.length % 12 === 0) q.inicioMs = mediana(q.medidas);
    musica(q); let e = ejDe(q); const pos = (sound.ctx.currentTime - q.inicio - q.lat) / q.spb, tiempo = Math.floor(pos); telar.pos = pos;
    // Primera mitad de la entrada: leer. Segunda: contar.
    if (tiempo < 0 && tiempo >= -e.tiempos * (e.tiempos === 2 ? 2 : 1)) { if (cuenta.dataset.n !== String(tiempo)) { cuenta.dataset.n = String(tiempo); cuenta.textContent = String((((tiempo % e.tiempos) + e.tiempos) % e.tiempos) + 1); cuenta.classList.remove("ve"); void cuenta.offsetWidth; cuenta.classList.add("ve"); } } else if (cuenta.textContent) { cuenta.textContent = ""; delete cuenta.dataset.n; }
    const a = q.activa;
    if (a) { const x = pos, abajo = apretados.has(a.quien); q.p = avance(a, x); if (a.larga) papel.correr(e, a.m % e.compases.length, a.en - a.m * e.tiempos, Math.min(x, a.fin - 0.12) - a.m * e.tiempos); if (x >= a.fin && !(a.larga && abajo)) asentar(q, true);
      else if (a.silencio && x >= Math.min((a.m + 1) * e.tiempos + 0.58, a.fin + margenSuelta(a.silencio.dur, q.spb, 0.55) / q.spb + Math.max(0, ajuste / 1000) / q.spb)) { fallar(q, a.m, t("No soltaste en el silencio", "You held into the rest")); q.marcas.set(`${a.m}.${a.i}`, "mal"); q.marcas.set(`${a.silencio.m}.${a.silencio.i}`, "mal"); avisar(t("Suelta: hay silencio", "Let go: it's a rest"), "mal", 1); asentar(q, true); pintarPauta(q); }
      else if (a.larga && !a.silencio && x >= a.fin + 0.5) asentar(q, true); }
    telar.tejer(q.base + q.p);
    const M = Math.floor(pos / e.tiempos);
    // El fallo de una nota que nadie tocó se marca en cuanto pasa su ventana.
    for (const c of vecinas(e, pos)) if (c.m > q.juzgado && !q.marcas.has(`${c.m}.${c.i}`) && (pos - c.en) * q.spb > VENTANA * 2 + 0.05 + Math.max(0, ajuste / 1000)) { q.marcas.set(`${c.m}.${c.i}`, "mal"); fallar(q, c.m, FALTO); if (c.m === M) pintarPauta(q); }
    if (M !== q.visto && M >= 0) { q.visto = M; pintarPauta(q); }
    if (M >= 0) papel.mover(e, M % e.compases.length, pos - M * e.tiempos);
    if (mapa) (mapa.lastChild as HTMLElement).style.height = `${(1 - q.p / lineasDe(q.nivel)) * 100}%`;
    if (pos >= (q.juzgado + 2) * e.tiempos + 0.62) { juzgar(q, q.juzgado + 1); e = ejDe(q); }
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
    /** Empieza en el ejercicio pedido. */
    ir: (nivel: number, ej: number, correctos = 0) => { correctos = Math.min(correctos, NIVEL[nivel].ejercicios[ej].meta - 2); const p = ej ? hasta(nivel, ej - 1) : 0; void empezar({ nivel, ej, correctos, p: p + (hasta(nivel, ej) - p) * (correctos / NIVEL[nivel].ejercicios[ej].meta), previas: [] }); },
    tocar: (error = 0, falla: (m: number, i: number) => boolean = () => false, suelta = 0.85, ruido = 0) => {
      clearInterval(robot); const hechas = new Set<string>(), tecla = (tipo: string): boolean => dispatchEvent(new KeyboardEvent(tipo, { code: "Space" }));
      robot = window.setInterval(() => { const q = s; if (!q || q.pausa) return; const e = ejDe(q), x = pulsoDe(q, performance.now() - error); for (const c of vecinas(e, Math.max(0, x))) { const k = `${q.ej}.${q.inicio.toFixed(2)}.${c.m}.${c.i}`; const az = Math.sin((c.m * 7.3 + c.i * 3.1 + q.ej) * 12.9898) * 43758.5453, d = ((az - Math.floor(az)) * 2 - 1) * ruido / 1000 / q.spb; if (hechas.has(k) || x < c.en + d || x > c.en + 0.35) continue; hechas.add(k); if (falla(c.m, c.i)) continue; if (apretados.has("Space")) tecla("keyup"); tecla("keydown"); const mio = ++vez; setTimeout(() => { if (mio === vez) tecla("keyup"); }, suelta < 0 ? (c.x.dur * q.spb + suelta) * 1000 : c.x.dur * suelta * q.spb * 1000); } }, 4);
    },
  };
}
