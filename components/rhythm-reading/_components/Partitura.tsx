"use client";

import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { duracionDe, esSilencio, largoCompas, PULSO } from "../_lib/tipos";
import type { Figura, Locale, Patron } from "../_lib/tipos";

const ALTO = 112;
const TINTA = "#17131f";
const HUECO = "#7c3aed";

const NOMBRES: Record<Locale, Record<string, string>> = {
  es: { w: "entera", hd: "mitad con punto", h: "mitad", qd: "cuarto con punto", q: "cuarto", "8d": "octavo con punto", "8": "octavo", "16": "dieciseisavo" },
  en: { w: "whole note", hd: "dotted half note", h: "half note", qd: "dotted quarter note", q: "quarter note", "8d": "dotted eighth note", "8": "eighth note", "16": "sixteenth note" },
};
export function nombreFigura(f: Figura, locale: Locale): string {
  const s = esSilencio(f);
  const n = NOMBRES[locale][s ? f.slice(0, -1) : f];
  return s ? (locale === "es" ? `silencio de ${n}` : n.replace(/note$/, "rest")) : n;
}

/** Cuenta bajo cada nota. «pi-pa-pa-pa» es la convención del taller de Luis. */
export function cuentaDe(p: Patron, locale: Locale): string[] {
  let t = 0;
  let ligada = false;
  const total = largoCompas(p.compas);
  let dentro = 0;
  return p.compases.flat().map((e) => {
    const en = t % total;
    t += duracionDe(e.figura);
    const muda = esSilencio(e.figura) || ligada;
    ligada = !!e.liga;
    if (e.celula === "16 16 16 16") return dentro++ % 4 === 0 ? "pi" : "pa";
    if (muda) return "";
    if (en % PULSO === 0) return String(en / PULSO + 1);
    return en % PULSO === 2 ? (locale === "es" ? "y" : "&") : "";
  });
}

interface Props {
  patron: Patron;
  locale: Locale;
  /** Color por evento (índice plano). */
  colores?: Record<number, string>;
  /** Evento que se dibuja como «?». */
  hueco?: number;
  cuenta?: boolean;
  /** Dieciseisavos transcurridos; null = sin guía. Se lee en cada cuadro. */
  posicion?: RefObject<(() => number) | null>;
  /** Solo las figuras, sin compás ni barras: para los botones. */
  ficha?: boolean;
}

interface Marca { x: number; y: number; t: number; fin: number }

export function Partitura({ patron, locale, colores, hueco, cuenta, posicion, ficha }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const dibujo = useRef<HTMLDivElement>(null);
  const guia = useRef<HTMLDivElement>(null);
  const marcas = useRef<Marca[]>([]);
  const [ancho, setAncho] = useState(0);
  const [error, setError] = useState(false);

  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setAncho(Math.floor(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = dibujo.current;
    if (!el || ancho < 40) return;
    let vigente = true;
    import("vexflow").then(async (VF) => {
      await document.fonts?.ready;
      if (!vigente) return;
      const { Renderer, Stave, StaveNote, StaveTie, Voice, Formatter, Beam, Dot, Fraction, Barline, Annotation } = VF;
      el.innerHTML = "";
      marcas.current = [];
      const cabeza = ficha ? 0 : 78;
      const pedido = patron.compases.map((c) => 34 + c.reduce((s, e) => s + (duracionDe(e.figura) < PULSO ? 27 : 36), 0));
      // Reparte los compases en renglones según el ancho disponible.
      const renglones: number[][] = [[]];
      let usado = cabeza;
      pedido.forEach((w, m) => {
        const fila = renglones[renglones.length - 1];
        if (fila.length && usado + w > ancho - 4) { renglones.push([m]); usado = w + (ficha ? 0 : 40); }
        else { fila.push(m); usado += w; }
      });
      const alto = ficha ? 84 : cuenta ? ALTO + 14 : ALTO;
      const renderer = new Renderer(el, Renderer.Backends.SVG);
      renderer.resize(ancho, alto * renglones.length);
      const ctx = renderer.getContext();
      const textos = cuenta ? cuentaDe(patron, locale) : [];
      let plano = 0;
      let tiempo = 0;
      const notas: { nota: InstanceType<typeof StaveNote>; liga?: boolean }[] = [];
      renglones.forEach((fila, r) => {
        const extra = r === 0 ? cabeza : ficha ? 0 : 40;
        const libre = ancho - 4 - extra;
        const suma = fila.reduce((s, m) => s + pedido[m], 0);
        // El último renglón no se estira de más.
        const escala = Math.min(libre / suma, 2.1);
        let x = 1;
        fila.forEach((m, k) => {
          const w = pedido[m] * escala + (k === 0 ? extra : 0);
          const pauta = new Stave(x, r * alto - (ficha ? 22 : 8), w);
          if (ficha) pauta.setBegBarType(Barline.type.NONE).setEndBarType(Barline.type.NONE);
          else {
            if (k === 0) pauta.addClef("percussion");
            if (m === 0) pauta.addTimeSignature(patron.compas);
            if (m === patron.compases.length - 1) pauta.setEndBarType(Barline.type.END);
          }
          pauta.setContext(ctx).draw();
          const delCompas = patron.compases[m].map((e) => {
            const i = plano++;
            const s = esSilencio(e.figura);
            const punto = e.figura.includes("d");
            const nota = new StaveNote({
              // El silencio de entera cuelga de la cuarta línea; el de mitad se apoya en la tercera.
              keys: [e.figura === "wr" ? "d/5" : "b/4"], duration: e.figura.replace("d", ""), dots: punto ? 1 : 0, stemDirection: 1,
              ...(e.figura === "wr" && !ficha ? { alignCenter: true } : {}),
            });
            if (punto) Dot.buildAndAttach([nota], { all: true });
            const color = i === hueco ? "rgba(0,0,0,0)" : colores?.[i] ?? TINTA;
            nota.setStyle({ fillStyle: color, strokeStyle: color });
            nota.setStemStyle({ fillStyle: color, strokeStyle: color });
            nota.setFlagStyle({ fillStyle: color, strokeStyle: color });
            if (textos[i] && i !== hueco) {
              const a = new Annotation(textos[i]).setVerticalJustification(Annotation.VerticalJustify.BOTTOM);
              a.setFont("Arial", ancho < 480 && textos[i][0] === "p" ? 9 : 12, "bold");
              a.setStyle({ fillStyle: "#6d28d9", strokeStyle: "#6d28d9" });
              nota.addModifier(a);
            }
            notas.push({ nota, liga: e.liga });
            return { nota, i, d: duracionDe(e.figura), s };
          });
          const voz = new Voice({ numBeats: Number(patron.compas[0]), beatValue: 4 }).setStrict(false);
          voz.addTickables(delCompas.map((n) => n.nota));
          // Barra por pulso. El pulso del hueco va sin barra: lo delataría.
          const pulsos: (typeof delCompas)[] = [];
          let en = 0;
          for (const n of delCompas) { (pulsos[Math.floor(en / PULSO)] ??= []).push(n); en += n.d; }
          const barras = pulsos.filter((g) => g && g.every(({ i }) => i !== hueco))
            .flatMap((g) => Beam.generateBeams(g.map((n) => n.nota), { groups: [new Fraction(1, 4)], stemDirection: 1 }));
          new Formatter().joinVoices([voz]).format([voz], pauta.getNoteEndX() - pauta.getNoteStartX() - 14);
          voz.draw(ctx, pauta);
          barras.forEach((b) => b.setContext(ctx).draw());
          for (const { nota, i, d } of delCompas) {
            const cx = nota.getAbsoluteX() + 6;
            marcas.current.push({ x: cx, y: r * alto, t: tiempo, fin: tiempo + d });
            tiempo += d;
            if (i === hueco) {
              const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
              t.setAttribute("x", String(cx));
              t.setAttribute("y", String(r * alto + 62));
              t.setAttribute("text-anchor", "middle");
              t.setAttribute("font-size", "34");
              t.setAttribute("font-weight", "700");
              t.setAttribute("fill", HUECO);
              t.textContent = "?";
              el.querySelector("svg")?.appendChild(t);
            }
          }
          x += w;
        });
      });
      notas.forEach(({ nota, liga }, i) => {
        if (liga && notas[i + 1]) new StaveTie({ firstNote: nota, lastNote: notas[i + 1].nota, firstIndexes: [0], lastIndexes: [0] }).setContext(ctx).draw();
      });
      setError(false);
    }).catch((e) => {
      if (!vigente) return;
      console.error("[Partitura]", e);
      setError(true);
    });
    return () => { vigente = false; };
  }, [ancho, patron, locale, colores, hueco, cuenta, ficha]);

  // Guía: una línea que pasa por cada nota justo cuando suena.
  useEffect(() => {
    if (!posicion) return;
    let id = 0;
    const paso = () => {
      const g = guia.current;
      const p = posicion.current?.();
      const ms = marcas.current;
      const i = p === undefined || p < 0 ? -1 : ms.findIndex((m) => p < m.fin);
      if (g) {
        if (i < 0) g.style.opacity = "0";
        else {
          const m = ms[i];
          const sig = ms[i + 1];
          const hasta = sig && sig.y === m.y ? sig.x : ancho - 6;
          const x = m.x + ((p! - m.t) / (m.fin - m.t)) * (hasta - m.x);
          g.style.opacity = "1";
          g.style.transform = `translate(${x}px, ${m.y + 14}px)`;
        }
      }
      id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [posicion, ancho]);

  const lectura = patron.compases.map((c, m) => {
    const base = patron.compases.slice(0, m).flat().length;
    return c.map((e, i) => (base + i === hueco ? "?" : nombreFigura(e.figura, locale) + (e.liga ? (locale === "es" ? " ligado" : " tied") : ""))).join(", ");
  }).join(" | ");

  return (
    <div ref={caja} className="relative rounded-xl overflow-hidden" style={{ background: "#fff", minHeight: ficha ? 84 : ALTO }}
      role="img" aria-label={`${patron.compas}: ${lectura}`} data-testid="partitura">
      <div ref={dibujo} aria-hidden />
      {posicion && <div ref={guia} aria-hidden style={{ position: "absolute", left: -1, top: 0, width: 3, height: 74, borderRadius: 2, background: "rgba(124,58,237,0.55)", opacity: 0, pointerEvents: "none" }} />}
      {error && <p className="p-4 text-sm" style={{ color: "#b91c1c" }}>{locale === "es" ? "No se pudo dibujar la partitura. Recarga la página." : "The score could not be drawn. Reload the page."}</p>}
    </div>
  );
}
