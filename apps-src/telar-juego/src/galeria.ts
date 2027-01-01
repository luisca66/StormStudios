// La interfaz de la sala del sultán: títulos, recorrido y las manos sobre la cámara.
import type { Bi } from "./ritmos";
import type { Sala, Fase } from "./sala";

/** El nombre de cada seda y lo que dice el sultán al presumirla. */
const SEDA: { nombre: Bi; dicho: Bi }[] = [
  { nombre: ["El árbol del simurgh", "The Simurgh's Tree"], dicho: ["Cuento las perlas cada noche y todavía no encuentro una fuera de lugar.", "I count the pearls every night and have yet to find one out of place."] },
  { nombre: ["El gran medallón", "The Great Medallion"], dicho: ["Por menos que esto he cambiado palacios. Y salí ganando.", "I have traded palaces for less than this. And come out ahead."] },
  { nombre: ["Los caballos de Samarcanda", "The Horses of Samarkand"], dicho: ["Acérquense con cuidado, que estos caballos todavía galopan.", "Step closer, but gently: these horses are still galloping."] },
  { nombre: ["Los dos dragones", "The Two Dragons"], dicho: ["Uno pasa por encima del otro y nunca se sueltan. Así quisiera yo a mis ministros.", "One crosses over the other and neither lets go. If only my ministers did the same."] },
  { nombre: ["Las tres liebres", "The Three Hares"], dicho: ["Cuéntenles las orejas. Yo llevo años y siempre me salen tres.", "Count their ears. I've been at it for years and I always get three."] },
  { nombre: ["La danza de Samarcanda", "The Dance of Samarkand"], dicho: ["Cuando nadie me ve, la bailo.", "When no one is watching, I dance it."] },
  { nombre: ["El elefante del palanquín", "The Elephant with the Howdah"], dicho: ["Pedí uno igual de verdad. No cupo por la puerta.", "I ordered a real one just like it. It would not fit through the door."] },
  { nombre: ["Las dos manos del telar", "The Two Hands at the Loom"], dicho: ["Yo mando en siete reinos. Quien tejió esto manda en el tiempo.", "I rule seven kingdoms. Whoever wove this rules time itself."] },
];
type T = (es: string, en: string) => string;
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", ...h: (Node | string)[]): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...h); return e; };
const trazo = (d: string, t = 22): string => `<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

export class Galeria {
  readonly caja = el("section", "galeria"); private titulo = el("div", "g-titulo"); private tira = el("div", "g-tira"); private guia = el("p", "g-guia"); private seguir: HTMLButtonElement; private fichas: HTMLButtonElement[] = []; private quita = new AbortController(); private calla = 0; private ant: HTMLButtonElement; private sig: HTMLButtonElement;
  constructor(private sala: Sala, private niveles: number[], private t: T, private i: 0 | 1, mini: (n: number) => HTMLCanvasElement, private como: (n: number) => string, salir: () => void) {
    const b = (txt: string, cls: string, fn: () => void, html = ""): HTMLButtonElement => { const x = el("button", cls); x.type = "button"; if (html) { x.innerHTML = html; x.title = txt; x.setAttribute("aria-label", txt); } else x.textContent = txt; x.onclick = () => { fn(); x.blur(); }; return x; };
    this.caja.setAttribute("aria-label", t("Las sedas que tejiste", "The silks you wove")); this.titulo.setAttribute("aria-live", "polite");
    this.ant = b(t("Seda anterior", "Previous silk"), "ficha", () => sala.anterior(), trazo("M15 5l-7 7 7 7")); this.sig = b(t("Siguiente", "Next"), "ficha", () => sala.siguiente(), trazo("M9 5l7 7-7 7"));
    this.fichas = niveles.map((n, k) => { const x = b(SEDA[n].nombre[i], "g-seda", () => sala.ir(k), " "), o = mini(n), c = document.createElement("canvas"); c.width = o.width / 2; c.height = o.height / 2; c.getContext("2d")!.drawImage(o, 0, 0, c.width, c.height); x.replaceChildren(c); return x; });
    this.seguir = b(t("Seguir la presentación", "Resume the show"), "secundario g-seguir", () => sala.soltar());
    this.tira.append(...(niveles.length > 1 ? [this.ant, ...this.fichas, this.sig] : [this.sig])); if (niveles.length < 2) { this.sig.title = t("Terminar o repetir", "Finish or replay"); this.sig.setAttribute("aria-label", this.sig.title); }
    this.caja.append(el("div", "g-cortina"), b(t("Volver al telar", "Back to the loom"), "secundario g-volver", salir), this.titulo, el("div", "g-pie", this.guia, this.seguir, this.tira)); sala.alCambiar = (f, k) => this.fase(f, k);
    // Mientras la sala está abierta, el ratón y las teclas son suyos, no del telar.
    const o = { capture: true, signal: this.quita.signal }, mio = (e: Event): boolean => { if ((e.target as Element | null)?.closest?.("button")) return false; e.stopImmediatePropagation(); return true; }; let jala: { id: number; x: number; y: number; gira: boolean; anduvo: number } | null = null;
    addEventListener("pointerdown", (e) => { if (!mio(e)) { e.stopImmediatePropagation(); return; } jala = { id: e.pointerId, x: e.clientX, y: e.clientY, gira: e.button === 2 || e.shiftKey, anduvo: 0 }; }, o);
    addEventListener("pointermove", (e) => { if (!jala || jala.id !== e.pointerId) return; e.stopImmediatePropagation(); const dx = e.clientX - jala.x, dy = e.clientY - jala.y; jala.anduvo += Math.abs(dx) + Math.abs(dy); jala.x = e.clientX; jala.y = e.clientY; if (jala.anduvo < 5) return; if (jala.gira) sala.girar(dx, dy); else sala.mover(dx, dy); document.body.classList.add("gira"); }, o);
    for (const k of ["pointerup", "pointercancel"] as const) addEventListener(k, (e) => { if (jala?.id === e.pointerId) { jala = null; document.body.classList.remove("gira"); } }, o);
    addEventListener("wheel", (e) => { e.stopImmediatePropagation(); e.preventDefault(); const d = Math.max(-90, Math.min(90, e.deltaY * (e.deltaMode ? 30 : 1))); sala.acercar(Math.exp(d * 0.0026), (e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2); }, { ...o, passive: false });
    addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.key.toLowerCase() === "f" || e.key === "Tab") return; if ((e.key === "Enter" || e.key === " ") && (document.activeElement as HTMLElement | null)?.closest?.(".galeria button")) { e.stopPropagation(); return; } e.stopImmediatePropagation();
      const a: Record<string, () => void> = { ArrowRight: () => sala.siguiente(), ArrowLeft: () => sala.anterior(), ArrowUp: () => sala.acercar(0.84), ArrowDown: () => sala.acercar(1.19), "+": () => sala.acercar(0.84), "=": () => sala.acercar(0.84), "-": () => sala.acercar(1.19), "0": () => sala.soltar(), " ": () => (sala.libre ? sala.soltar() : sala.siguiente()), Escape: () => { if (sala.libre) sala.soltar(); else salir(); } }; if (a[e.key]) { e.preventDefault(); if (!e.repeat || "+-=".includes(e.key) || e.key === "ArrowUp" || e.key === "ArrowDown") a[e.key](); }
    }, o);
  }
  private fase(f: Fase, k: number): void {
    const { t, i } = this, n = this.niveles.length, x = SEDA[this.niveles[Math.max(0, k)]], fin = f === "final"; this.caja.dataset.fase = f; clearTimeout(this.calla); if (fin) this.calla = window.setTimeout(() => { this.titulo.classList.remove("ve"); this.guia.classList.remove("ve"); this.caja.dataset.fase = "pasea"; }, 11500); this.fichas.forEach((b, j) => { b.classList.toggle("elegida", j === k && !fin); b.setAttribute("aria-current", String(j === k && !fin)); }); this.ant.disabled = !fin && k <= 0;
    if (f === "llega") { this.titulo.classList.remove("ve"); this.guia.classList.remove("ve"); this.seguir.hidden = true; return; }
    if (fin) this.titulo.replaceChildren(el("h2", "", n < 2 ? t("La tejiste tú", "You wove this") : n < 8 ? t(`${n} sedas tejidas por ti`, `${n} silks woven by you`) : t("Las ocho sedas, tejidas por ti", "All eight silks, woven by you")), el("p", "g-dicho", n < 8 ? t("«En mi salón siempre hay lugar para la que sigue.»", "“There is always room in my hall for the next one.”") : t("«No queda un muro libre en el palacio. Habrá que construir otro.»", "“There's not a bare wall left in the palace. I'll have to build another.”")));
    else if (f !== "libre") this.titulo.replaceChildren(el("h2", "", x.nombre[i]), el("p", "g-dicho", t(`«${x.dicho[i]}»`, `“${x.dicho[i]}”`)), el("p", "g-como", this.como(this.niveles[k])));
    this.titulo.classList.toggle("ve", f === "titulo" || f === "elogio" || fin); this.seguir.hidden = f !== "libre"; this.guia.textContent = t("Arrastra para recorrer la seda. Con la rueda te acercas hasta ver cada hilo.", "Drag to move across the silk. Scroll to get close enough to see each thread."); this.guia.classList.toggle("ve", f === "titulo" || fin);
  }
  cerrar(): void { clearTimeout(this.calla); this.quita.abort(); this.sala.alCambiar = null; document.body.classList.remove("gira"); this.caja.remove(); }
}
