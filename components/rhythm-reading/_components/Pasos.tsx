"use client";

import { useMemo, useRef, useState } from "react";
import type { Etapa } from "../_lib/etapas";
import { evaluar, evaluarPulso } from "../_lib/evaluacion";
import type { Resultado } from "../_lib/evaluacion";
import { compasLleno, fichasDe, generar, generarHueco, mismoSonido, nuevaSemilla, patronPulso } from "../_lib/generador";
import { cabeEn } from "../_lib/generador";
import type { TimbreId } from "../_lib/audio/timbres";
import { ajustePara, conFallos, conPaso, conReto, guardar, progresoActual, RETOS } from "../_lib/progreso";
import type { Progreso, Reto } from "../_lib/progreso";
import { TEXTOS } from "../_lib/textos";
import { duracionDe, firmaDe, largoCelula, leerCelula, leerPatron, PULSO, tiemposDe } from "../_lib/tipos";
import type { Compas, Evento, Figura, Locale, Patron } from "../_lib/tipos";
import { nombreFigura, Partitura } from "./Partitura";
import { Avance, Boton, COLOR, Informe, Nota, Zona } from "./piezas";
import { usePasada } from "./usePasada";

export interface PropsPaso { etapa: Etapa; locale: Locale; timbre: TimbreId; progreso: Progreso }

const RECIENTES = 12;
/** Patrones que no se han visto hace poco. */
function useNuevos(etapa: Etapa) {
  const vistos = useRef<string[]>([]);
  return (compases: number): Patron => {
    const p = generar(nuevaSemilla(), etapa, compases, progresoActual().fallos, vistos.current);
    vistos.current = [...vistos.current, firmaDe(p)].slice(-RECIENTES);
    return p;
  };
}

const coloresDe = (r: Resultado | null) => (r ? Object.fromEntries(r.notas.map((n) => [n.evento, COLOR[n.estado]])) : undefined);

function useError(locale: Locale) {
  const [fallo, setFallo] = useState(false);
  return {
    nota: fallo ? <Nota tono="mal">{TEXTOS[locale].errorAudio}</Nota> : null,
    con: (p: Promise<void>) => { setFallo(false); p.catch((e) => { console.error("[ritmo]", e); setFallo(true); }); },
  };
}

// ── Etapa 1 ──────────────────────────────────────────────────────────────────

export function Pulso({ etapa, locale, timbre }: PropsPaso) {
  const t = TEXTOS[locale];
  const zona = useRef<HTMLDivElement>(null);
  const pasada = usePasada(zona);
  const error = useError(locale);
  const [fin, setFin] = useState<{ r: Resultado; ajuste: number } | null>(null);
  const empezar = () => {
    setFin(null);
    const { patron, mudos } = patronPulso();
    error.con(pasada.iniciar({
      patron, mudos, bpm: etapa.bpm, cuenta: 1, clic: "todos", modelo: false, sostener: false, captura: true,
      alTerminar: (toques, o) => {
        const { ajusteMs, resultado } = evaluarPulso(patron, toques, o);
        setFin({ r: resultado, ajuste: ajusteMs });
        if (resultado.aprobado) guardar((p) => conPaso({ ...p, ajusteMs, ajusteLat: o.latenciaMs }, 1, "lee"));
      },
    }, timbre));
  };
  return (
    <>
      <Nota>{t.pulsoIntro}</Nota>
      <Zona {...{ zona, locale, timbre }} fase={pasada.fase} tiempo={pasada.tiempo} golpes={pasada.golpes} retrasoMs={pasada.retrasoMs} compas="4/4" sostener={false}
        aviso={pasada.fase === "suena" ? `${t.compas} ${pasada.tiempo.compas}/4` : undefined} />
      <div className="flex flex-wrap gap-3">
        {pasada.fase === "quieto" ? <Boton principal onClick={empezar}>▶ {fin ? t.otra : t.iniciar}</Boton> : <Boton onClick={pasada.parar}>■ {t.detener}</Boton>}
      </div>
      {error.nota}
      {fin && <Informe r={fin.r} locale={locale} />}
      {fin?.r.aprobado && <><Nota tono="bien">{t.pulsoAjuste(fin.ajuste)}</Nota><Nota>{t.pulsoRepite}</Nota></>}
    </>
  );
}

// ── 1 · Escucha ──────────────────────────────────────────────────────────────

/** Compás de muestra: la célula repetida, o acompañada de cuartos hasta llenarlo. */
function muestra(celula: string): Patron {
  const pulsos = largoCelula(celula) / PULSO;
  const compas: Compas = pulsos === 3 ? "3/4" : "4/4";
  const soloSilencio = leerCelula(celula).every((e) => e.figura.endsWith("r"));
  if (celula === "wr") return leerPatron(compas, "q q q q|wr|q q q q");
  const partes = soloSilencio ? (pulsos === 1 ? ["q", "qr", "q", "qr"] : ["h", "hr"]) : Array(tiemposDe(compas) / pulsos).fill(celula);
  const eventos = partes.flatMap((c) => leerCelula(c));
  return { compas, compases: [eventos, eventos] };
}

function Tarjeta({ celula, etapa, locale, timbre, alOir }: { celula: string; etapa: Etapa; locale: Locale; timbre: TimbreId; alOir: () => void }) {
  const t = TEXTOS[locale];
  const zona = useRef<HTMLDivElement>(null);
  const pasada = usePasada(zona);
  const error = useError(locale);
  const patron = useMemo(() => muestra(celula), [celula]);
  const nombre = leerCelula(celula).map((e) => nombreFigura(e.figura, locale)).join(" + ");
  return (
    <div className="rounded-xl p-3 flex flex-col gap-3" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)" }}>
      <p className="text-sm font-semibold" style={{ color: "#ddd6fe" }}>{nombre}</p>
      <Partitura patron={patron} locale={locale} cuenta posicion={pasada.posicion} />
      <div>
        {pasada.fase === "quieto"
          ? <Boton etiqueta={`${t.escuchar}: ${nombre}`} onClick={() => error.con(pasada.iniciar({ patron, bpm: etapa.bpm, cuenta: 1, clic: "todos", modelo: true, sostener: etapa.sostener, alTerminar: alOir }, timbre))}>▶ {t.escuchar}</Boton>
          : <Boton onClick={pasada.parar}>■ {t.detener}</Boton>}
      </div>
      {error.nota}
    </div>
  );
}

export function Escucha(props: PropsPaso) {
  const { etapa, locale, progreso } = props;
  const t = TEXTOS[locale];
  const oidas = useRef(new Set<string>());
  const alOir = (c: string) => {
    oidas.current.add(c);
    if (etapa.nuevas.every((x) => oidas.current.has(x))) guardar((p) => conPaso(p, etapa.n, "escucha"));
  };
  return (
    <>
      <Nota>{t.escuchaIntro}</Nota>
      {etapa.nuevas.map((c) => <Tarjeta key={c} {...props} celula={c} alOir={() => alOir(c)} />)}
      {progreso.pasos[etapa.n]?.includes("escucha") && <Nota tono="bien">✓ {t.escuchadas}</Nota>}
    </>
  );
}

// ── 2 · Eco ──────────────────────────────────────────────────────────────────

const META = 3;

export function Eco({ etapa, locale, timbre, progreso }: PropsPaso) {
  const t = TEXTOS[locale];
  const zona = useRef<HTMLDivElement>(null);
  const pasada = usePasada(zona);
  const error = useError(locale);
  const nuevo = useNuevos(etapa);
  const [patron, setPatron] = useState<Patron>(() => generar(nuevaSemilla(), etapa, 1));
  const [turno, setTurno] = useState<"oye" | "tu">("oye");
  const [r, setR] = useState<Resultado | null>(null);
  const [bien, setBien] = useState(0);
  const colores = useMemo(() => coloresDe(r), [r]);

  const empezar = (p: Patron) => {
    setR(null);
    setTurno("oye");
    const base = { patron: p, bpm: etapa.bpm, cuenta: 1, clic: "todos" as const, sostener: etapa.sostener };
    error.con(pasada.iniciar({
      ...base, modelo: true,
      alTerminar: () => {
        setTurno("tu");
        error.con(pasada.iniciar({
          ...base, modelo: false, captura: true,
          alTerminar: (toques, o) => {
            const res = evaluar(p, toques, { ...o, latenciaMs: o.latenciaMs + ajustePara(progresoActual(), o.latenciaMs), sostener: etapa.sostener });
            setR(res);
            guardar((x) => conFallos(x, res));
            if (res.aprobado) {
              setBien((n) => n + 1);
              if (bien + 1 >= META) guardar((x) => conPaso(x, etapa.n, "eco"));
            }
          },
        }, timbre));
      },
    }, timbre));
  };
  const siguiente = () => { const p = nuevo(1); setPatron(p); empezar(p); };
  return (
    <>
      <Nota>{t.ecoIntro}</Nota>
      <Avance hechos={Math.min(bien, META)} meta={META} etiqueta={t.pasos.eco} />
      <Zona {...{ zona, locale, timbre }} fase={pasada.fase} tiempo={pasada.tiempo} golpes={pasada.golpes} retrasoMs={pasada.retrasoMs} compas={patron.compas} sostener={etapa.sostener}
        aviso={turno === "oye" ? t.ecoOye : t.ecoTu} />
      <div className="flex flex-wrap gap-3">
        {pasada.fase !== "quieto" ? <Boton onClick={pasada.parar}>■ {t.detener}</Boton>
          : r?.aprobado ? <Boton principal onClick={siguiente}>▶ {t.siguiente}</Boton>
            : <Boton principal onClick={() => empezar(patron)}>▶ {r ? t.otra : t.iniciar}</Boton>}
        {pasada.fase === "quieto" && r && !r.aprobado && <Boton onClick={siguiente}>{t.nuevo}</Boton>}
      </div>
      {error.nota}
      {r && <><Informe r={r} locale={locale} /><Nota>{t.ecoAsi}</Nota><Partitura patron={patron} locale={locale} colores={colores} cuenta /></>}
      {progreso.pasos[etapa.n]?.includes("eco") && <Nota tono="bien">✓ {t.hecho}</Nota>}
    </>
  );
}

// ── 3 · Lee ──────────────────────────────────────────────────────────────────

const largosDe = (n: number) => (n === 12 ? [4, 4, 8] : [2, 2, 4]);

export function Lee({ etapa, locale, timbre, progreso }: PropsPaso) {
  const t = TEXTOS[locale];
  const zona = useRef<HTMLDivElement>(null);
  const pasada = usePasada(zona);
  const error = useError(locale);
  const nuevo = useNuevos(etapa);
  const largos = largosDe(etapa.n);
  const [patron, setPatron] = useState<Patron>(() => generar(nuevaSemilla(), etapa, largos[0], progreso.fallos));
  const [conocido, setConocido] = useState(false);
  const [r, setR] = useState<Resultado | null>(null);
  const [racha, setRacha] = useState(0);
  const [reto, setReto] = useState<Reto | null>(null);
  const [medalla, setMedalla] = useState(false);
  const [guia, setGuia] = useState(true);
  const minimo = reto === "tempo" ? Math.round(etapa.bpm * 1.25) : etapa.bpm;
  const [bpm, setBpm] = useState(etapa.bpm);
  const colores = useMemo(() => coloresDe(r), [r]);
  const hecho = !!progreso.pasos[etapa.n]?.includes("lee");
  const cuentaAhora = !conocido && bpm >= minimo;

  const pedir = (n: number) => { setPatron(nuevo(largos[n % META])); setConocido(false); setR(null); };
  const elegirReto = (x: Reto | null) => {
    setReto(x);
    setMedalla(false);
    setRacha(0);
    setBpm(x === "tempo" ? Math.round(etapa.bpm * 1.25) : etapa.bpm);
    pedir(0);
  };
  const oir = () => {
    setConocido(true);
    error.con(pasada.iniciar({ patron, bpm, cuenta: 1, clic: "todos", modelo: true, sostener: etapa.sostener }, timbre));
  };
  const tocar = () => {
    setR(null);
    setMedalla(false);
    const suma = cuentaAhora;
    error.con(pasada.iniciar({
      patron, bpm, cuenta: 1, clic: reto === "uno" ? "uno" : "todos", modelo: false, sostener: etapa.sostener, captura: true,
      mudos: reto === "mudo" ? patron.compases.map((_, i) => i).filter((i) => i % 2) : undefined,
      alTerminar: (toques, o) => {
        const res = evaluar(patron, toques, { ...o, latenciaMs: o.latenciaMs + ajustePara(progresoActual(), o.latenciaMs), sostener: etapa.sostener });
        setR(res);
        setConocido(true);
        guardar((p) => conFallos(p, res));
        if (!suma) return;
        const n = res.aprobado ? racha + 1 : 0;
        setRacha(n);
        if (n < META) return;
        if (reto) { guardar((p) => conReto(p, etapa.n, reto)); setMedalla(true); } else guardar((p) => conPaso(p, etapa.n, "lee"));
      },
    }, timbre));
  };
  const seguir = () => { const n = racha >= META ? 0 : racha; setRacha(n); setMedalla(false); pedir(n); };
  const quieto = pasada.fase === "quieto";
  return (
    <>
      <Nota>{t.leeIntro}</Nota>
      <Avance hechos={Math.min(racha, META)} meta={META} etiqueta={t.racha} />
      <Partitura patron={patron} locale={locale} colores={colores} posicion={guia ? pasada.posicion : undefined} />
      <Zona {...{ zona, locale, timbre }} fase={pasada.fase} tiempo={pasada.tiempo} golpes={pasada.golpes} retrasoMs={pasada.retrasoMs} compas={patron.compas} sostener={etapa.sostener} />
      <div className="flex flex-wrap gap-3">
        {!quieto ? <Boton onClick={pasada.parar}>■ {t.detener}</Boton> : <>
          {r?.aprobado ? <Boton principal onClick={seguir}>{t.siguiente} →</Boton> : <Boton principal onClick={tocar}>▶ {r ? t.otra : t.iniciar}</Boton>}
          {r && !r.aprobado && <Boton onClick={seguir}>{t.nuevo}</Boton>}
          {!r && conocido && <Boton onClick={seguir}>{t.nuevo}</Boton>}
          <Boton onClick={oir}>♪ {t.escuchar}</Boton>
        </>}
      </div>
      {error.nota}
      {r && <Informe r={r} locale={locale} />}
      {medalla && <Nota tono="bien">🏅 {t.medalla}</Nota>}
      {quieto && conocido && !r?.aprobado && <Nota>{t.leePractica}</Nota>}
      {quieto && bpm < minimo && <Nota>{t.leeLento(minimo)}</Nota>}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm" style={{ color: "rgba(240,238,255,0.85)" }}>
        <label className="flex items-center gap-3">{t.tempo}
          <input type="range" min={40} max={140} value={bpm} disabled={!quieto} onChange={(e) => setBpm(Number(e.target.value))} style={{ accentColor: "#8b5cf6", width: 150 }} />
          <span className="ss-mono" style={{ minWidth: 60 }}>{bpm} bpm</span>
        </label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={guia} onChange={(e) => setGuia(e.target.checked)} style={{ width: 18, height: 18, accentColor: "#8b5cf6" }} />{t.guia}</label>
      </div>
      {hecho && (
        <div className="flex flex-col gap-3 pt-3" style={{ borderTop: "1px solid rgba(255,255,255,0.1)" }}>
          <Nota tono="bien">✓ {t.leeHecho}</Nota>
          <p className="text-sm font-semibold" style={{ color: "#ddd6fe" }}>{t.retosTitulo}. <span className="font-normal">{t.retosIntro}</span></p>
          <div className="flex flex-wrap gap-2">
            <Boton disabled={!quieto} activo={!reto} onClick={() => elegirReto(null)}>{t.sinReto}</Boton>
            {RETOS.map((x) => <Boton key={x} disabled={!quieto} activo={reto === x} onClick={() => elegirReto(x)}>{progreso.retos[etapa.n]?.includes(x) ? "🏅 " : ""}{t.retos[x]}</Boton>)}
          </div>
        </div>
      )}
    </>
  );
}

// ── 4 · Completa ─────────────────────────────────────────────────────────────

const META_COMPLETA = 4;
/** Fracción de entera, como en el video: cuarto = 1/4, octavo = 1/8, cuarto con punto = 3/8. */
const FRACCION: Record<number, string> = { 16: "1", 12: "3/4", 8: "1/2", 6: "3/8", 4: "1/4", 3: "3/16", 2: "1/8", 1: "1/16" };
const fraccion = (f: Figura) => FRACCION[duracionDe(f)];

function Ficha({ texto, locale, onClick, disabled, marca }: { texto: string; locale: Locale; onClick: () => void; disabled?: boolean; marca?: string }) {
  const patron = useMemo<Patron>(() => ({ compas: "4/4", compases: [leerCelula(texto)] }), [texto]);
  const nombre = leerCelula(texto).map((e) => nombreFigura(e.figura, locale) + (e.liga ? "~" : "")).join(" + ");
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={nombre} title={nombre} data-ficha={texto}
      className="rounded-xl overflow-hidden" style={{ background: "#fff", border: `3px solid ${marca ?? "transparent"}`, width: 74 + leerCelula(texto).length * 16, opacity: disabled ? 0.35 : 1, cursor: disabled ? "not-allowed" : "pointer" }}>
      <Glifo patron={patron} locale={locale} />
    </button>
  );
}
const Glifo = ({ patron, locale }: { patron: Patron; locale: Locale }) => <span className="block" aria-hidden style={{ pointerEvents: "none" }}><Partitura patron={patron} locale={locale} ficha /></span>;

export function Completa({ etapa, locale, progreso }: PropsPaso) {
  const t = TEXTOS[locale];
  const [h, setH] = useState(() => generarHueco(nuevaSemilla(), etapa));
  const [dada, setDada] = useState<Figura | null>(null);
  const [bien, setBien] = useState(0);
  const [fallo, setFallo] = useState(false);
  const eventos = h.patron.compases[0];
  const resto = eventos.reduce((s, e, i) => s + (i === h.indice ? 0 : duracionDe(e.figura)), 0);
  const total = tiemposDe(h.patron.compas) * PULSO;
  const acierto = dada === h.respuesta;
  const elegir = (f: Figura) => {
    setDada(f);
    if (f !== h.respuesta) { setFallo(true); return; }
    // Solo suma si sale a la primera.
    if (fallo) return;
    setBien((n) => n + 1);
    if (bien + 1 >= META_COMPLETA) guardar((p) => conPaso(p, etapa.n, "completa"));
  };
  const siguiente = () => { setH(generarHueco(nuevaSemilla(), etapa, [firmaDe(h.patron)])); setDada(null); setFallo(false); };
  const sumandos = eventos.map((e, i) => (i === h.indice ? (acierto ? fraccion(h.respuesta) : "?") : fraccion(e.figura))).join(" + ");
  return (
    <>
      <Nota>{t.completaIntro}</Nota>
      <Avance hechos={Math.min(bien, META_COMPLETA)} meta={META_COMPLETA} etiqueta={t.pasos.completa} />
      <Partitura patron={h.patron} locale={locale} hueco={acierto ? undefined : h.indice} />
      <p className="ss-mono text-sm" style={{ color: "#ddd6fe" }} data-testid="suma">{sumandos} = {h.patron.compas}</p>
      <div className="flex flex-wrap gap-3">{h.opciones.map((f) => <Ficha key={f} texto={f} locale={locale} disabled={acierto} onClick={() => elegir(f)} marca={dada === f ? (acierto ? "#10b981" : "#f97316") : undefined} />)}</div>
      <div role="status">
        {dada && !acierto && <Nota tono="mal">{t.completaMal(resto + duracionDe(dada) < total ? t.falta : t.sobra)}</Nota>}
        {acierto && <Nota tono="bien">✓ {t.completaBien}</Nota>}
      </div>
      {acierto && <div><Boton principal onClick={siguiente}>{t.siguiente} →</Boton></div>}
      {progreso.pasos[etapa.n]?.includes("completa") && <Nota tono="bien">✓ {t.hecho}</Nota>}
    </>
  );
}

// ── 5 · Dictado ──────────────────────────────────────────────────────────────

const LARGOS_DICTADO = [1, 1, 2];

/** Reparte las células escritas en compases; ninguna cruza la barra. */
function repartir(celulas: string[], compas: Compas): Evento[][] {
  const out: Evento[][] = [[]];
  for (const c of celulas) {
    if (compasLleno(out[out.length - 1], compas)) out.push([]);
    out[out.length - 1].push(...leerCelula(c));
  }
  return out;
}

export function Dictado({ etapa, locale, timbre, progreso }: PropsPaso) {
  const t = TEXTOS[locale];
  const zona = useRef<HTMLDivElement>(null);
  const pasada = usePasada(zona);
  const error = useError(locale);
  const nuevo = useNuevos(etapa);
  const [modelo, setModelo] = useState<Patron>(() => generar(nuevaSemilla(), etapa, 1));
  const [escrito, setEscrito] = useState<string[]>([]);
  const [estado, setEstado] = useState<"escribe" | "mal" | "bien" | "visto">("escribe");
  const [bien, setBien] = useState(0);
  const mio = useMemo<Patron>(() => ({ compas: modelo.compas, compases: repartir(escrito, modelo.compas) }), [escrito, modelo]);
  const ultimo = mio.compases[mio.compases.length - 1];
  const largo = ultimo.reduce((s, e) => s + duracionDe(e.figura), 0);
  const lleno = compasLleno(ultimo, modelo.compas);
  const completo = lleno && mio.compases.length === modelo.compases.length;
  const tiempo = lleno ? 0 : largo / PULSO;
  const cerrado = estado === "bien" || estado === "visto";
  const quieto = pasada.fase === "quieto";
  const tocar = (p: Patron) => error.con(pasada.iniciar({ patron: p, bpm: etapa.bpm, cuenta: 1, clic: "todos", modelo: true, sostener: etapa.sostener }, timbre));
  const revisar = () => {
    if (!mismoSonido(mio, modelo, etapa.sostener)) { setEstado("mal"); return; }
    setEstado("bien");
    setBien((n) => n + 1);
    if (bien + 1 >= META) guardar((p) => conPaso(p, etapa.n, "dictado"));
  };
  const siguiente = () => { setModelo(nuevo(LARGOS_DICTADO[bien % META])); setEscrito([]); setEstado("escribe"); };
  const escribir = (c: string) => { setEscrito((x) => [...x, c]); setEstado("escribe"); };
  return (
    <>
      <Nota>{t.dictadoIntro}</Nota>
      <Avance hechos={Math.min(bien, META)} meta={META} etiqueta={t.pasos.dictado} />
      <div className="flex flex-wrap items-center gap-3">
        {quieto ? <Boton principal onClick={() => tocar(modelo)}>▶ {t.escuchar}</Boton> : <Boton onClick={pasada.parar}>■ {t.detener}</Boton>}
        <span className="ss-mono text-sm" style={{ color: "#ddd6fe" }}>{modelo.compas} · {t.compas} {Math.min(mio.compases.length, modelo.compases.length)}/{modelo.compases.length}{!quieto && pasada.tiempo.beat ? ` · ${pasada.tiempo.beat}` : ""}</span>
      </div>
      {error.nota}
      {escrito.length ? <Partitura patron={mio} locale={locale} posicion={undefined} /> : <div className="rounded-xl flex items-center justify-center text-sm" style={{ background: "#fff", color: "#57534e", height: 112 }}>{t.vacio}</div>}
      {!cerrado && <div className="flex flex-wrap gap-2" data-testid="fichas">
        {fichasDe(etapa, modelo.compas).map((c) => <Ficha key={c} texto={c} locale={locale} disabled={completo || !cabeEn(c, modelo.compas, tiempo)} onClick={() => escribir(c)} />)}
      </div>}
      <div className="flex flex-wrap gap-3">
        {cerrado ? <Boton principal onClick={siguiente}>{t.siguiente} →</Boton> : <>
          <Boton principal disabled={!completo} onClick={revisar}>{t.revisar}</Boton>
          <Boton disabled={!escrito.length} onClick={() => { setEscrito((x) => x.slice(0, -1)); setEstado("escribe"); }}>⌫ {t.borrar}</Boton>
          {estado === "mal" && <><Boton disabled={!quieto} onClick={() => tocar(mio)}>♪ {t.tuyo}</Boton><Boton onClick={() => setEstado("visto")}>{t.verRespuesta}</Boton></>}
        </>}
      </div>
      <div role="status">
        {estado === "mal" && <Nota tono="mal">{t.dictadoMal}</Nota>}
        {estado === "bien" && <Nota tono="bien">✓ {firmaDe(mio) === firmaDe(modelo) ? t.dictadoBien : t.dictadoOtra}</Nota>}
        {estado === "visto" && <Nota>{t.respuesta}</Nota>}
      </div>
      {(estado === "visto" || (estado === "bien" && firmaDe(mio) !== firmaDe(modelo))) && <Partitura patron={modelo} locale={locale} />}
      {progreso.pasos[etapa.n]?.includes("dictado") && <Nota tono="bien">✓ {t.hecho}</Nota>}
    </>
  );
}
