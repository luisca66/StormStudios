"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import type { EnCurso, Pasada } from "../_lib/audio/ejecucion";
import { DEFAULT_TIMBRE_ID } from "../_lib/audio/timbres";
import type { TimbreId } from "../_lib/audio/timbres";
import { mediana } from "../_lib/evaluacion";
import type { Toque } from "../_lib/evaluacion";
import { largoPatron, PULSO, tiemposDe } from "../_lib/tipos";

export type Fase = "quieto" | "cuenta" | "suena";

interface Opciones extends Pasada {
  /** Zona donde se toca; sin ella la pasada solo suena. */
  captura?: boolean;
  alTerminar?: (toques: Toque[], o: { inicioMs: number; bpm: number; latenciaMs: number }) => void;
}

/** Con más retraso que esto, oír tu propio golpe ya estorba para tocar (mismo límite que El Telar). */
const RETRASO_MS = 110;

/** Margen tras la última nota: deja entrar un toque atrasado antes de evaluar. */
const COLA_MS = 320;

export function usePasada(zona: RefObject<HTMLElement | null>) {
  const [fase, setFase] = useState<Fase>("quieto");
  /** Tiempo dentro del compás (1…n) y compás del patrón (0 = cuenta). */
  const [tiempo, setTiempo] = useState({ beat: 0, compas: 0 });
  const [golpes, setGolpes] = useState(0);
  /** Retraso de la salida de audio, solo si estorba (casi siempre Bluetooth). */
  const [retrasoMs, setRetraso] = useState(0);
  const posicion = useRef<(() => number) | null>(null);
  const limpiar = useRef<(() => void) | null>(null);
  const turno = useRef(0);

  const parar = useCallback(() => {
    turno.current++;
    limpiar.current?.();
    limpiar.current = null;
    posicion.current = null;
    setFase("quieto");
    setTiempo({ beat: 0, compas: 0 });
  }, []);
  useEffect(() => () => { turno.current++; limpiar.current?.(); }, []);

  const iniciar = useCallback(async (o: Opciones, timbre: TimbreId = DEFAULT_TIMBRE_ID) => {
    parar();
    const mio = ++turno.current;
    setFase("cuenta");
    const [{ ejecutar, tonoPresionado }, { playTimbre, preloadTimbre }] = await Promise.all([
      import("../_lib/audio/ejecucion"), import("../_lib/audio/timbres"),
    ]);
    if (o.captura && !o.sostener) await preloadTimbre(timbre);
    let en: EnCurso;
    try { en = await ejecutar(o, timbre); } catch (e) { if (mio === turno.current) parar(); throw e; }
    if (mio !== turno.current) { en.detener(); return; }

    const n = tiemposDe(o.patron.compas);
    const ms16 = 60000 / o.bpm / PULSO;
    posicion.current = en.posicion;
    const toques: Toque[] = [];
    const abiertos = new Map<string, { toque: Toque; soltar?: () => void }>();
    const medidas: number[] = [];

    let latenciaMs = en.medirLatenciaMs();
    const medirLatencia = () => {
      latenciaMs = en.medirLatenciaMs();
      setRetraso(latenciaMs > RETRASO_MS ? Math.round(latenciaMs) : 0);
    };

    const bajar = (quien: string, t: number) => {
      if (abiertos.has(quien)) return;
      const toque: Toque = { t };
      toques.push(toque);
      abiertos.set(quien, { toque, soltar: o.sostener ? tonoPresionado() : undefined });
      if (!o.sostener) void playTimbre(timbre);
      setGolpes((g) => g + 1);
    };
    const subir = (quien: string, t: number) => {
      const a = abiertos.get(quien);
      if (!a) return;
      a.toque.fin = t;
      a.soltar?.();
      abiertos.delete(quien);
    };
    const pd = (e: PointerEvent) => { e.preventDefault(); bajar(`p${e.pointerId}`, e.timeStamp); };
    const pu = (e: PointerEvent) => subir(`p${e.pointerId}`, e.timeStamp);
    const kd = (e: KeyboardEvent) => { if (e.code !== "Space") return; e.preventDefault(); if (!e.repeat) bajar("espacio", e.timeStamp); };
    const ku = (e: KeyboardEvent) => { if (e.code !== "Space") return; e.preventDefault(); subir("espacio", e.timeStamp); };
    const perder = () => [...abiertos.keys()].forEach((k) => subir(k, performance.now()));
    const el = o.captura ? zona.current : null;
    if (o.captura) {
      // Con el foco en un botón, la barra lo pulsaría.
      (document.activeElement as HTMLElement | null)?.blur?.();
      el?.addEventListener("pointerdown", pd);
      window.addEventListener("pointerup", pu);
      window.addEventListener("pointercancel", pu);
      window.addEventListener("keydown", kd);
      window.addEventListener("keyup", ku);
      window.addEventListener("blur", perder);
    }

    let raf = 0;
    let visto = "";
    const cuadro = () => {
      const pos = en.posicion();
      const b = Math.floor(pos / PULSO);
      const clave = String(b);
      if (pos > -PULSO) medidas.push(en.medirInicioMs());
      if (clave !== visto && b >= -o.cuenta * n && b < n * o.patron.compases.length) {
        visto = clave;
        medirLatencia();
        setTiempo({ beat: (((b % n) + n) % n) + 1, compas: b < 0 ? 0 : Math.floor(b / n) + 1 });
        setFase(b < 0 ? "cuenta" : "suena");
      }
      raf = requestAnimationFrame(cuadro);
    };
    raf = requestAnimationFrame(cuadro);
    const fin = en.inicioMs + largoPatron(o.patron) * ms16 + (o.captura ? COLA_MS : 60);
    let reloj: ReturnType<typeof setTimeout>;
    const terminar = () => {
      medidas.push(en.medirInicioMs());
      const inicioMs = mediana(medidas);
      medirLatencia();
      // Si el audio arrancó tarde, se espera lo que falte.
      const falta = fin + (o.captura ? latenciaMs : 0) + inicioMs - en.inicioMs - performance.now();
      if (falta > 15) { reloj = setTimeout(terminar, falta); return; }
      perder();
      parar();
      // Seguir la cuenta con la mano está bien: solo cuenta desde la entrada.
      const desde = inicioMs + latenciaMs - 300;
      o.alTerminar?.(toques.filter((q) => q.t >= desde), { inicioMs, bpm: o.bpm, latenciaMs });
    };
    reloj = setTimeout(terminar, Math.max(0, fin - performance.now()));

    limpiar.current = () => {
      clearTimeout(reloj);
      cancelAnimationFrame(raf);
      abiertos.forEach((a) => a.soltar?.());
      abiertos.clear();
      en.detener();
      el?.removeEventListener("pointerdown", pd);
      window.removeEventListener("pointerup", pu);
      window.removeEventListener("pointercancel", pu);
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
      window.removeEventListener("blur", perder);
    };
  }, [parar, zona]);

  return { fase, tiempo, golpes, retrasoMs, posicion, iniciar, parar };
}
