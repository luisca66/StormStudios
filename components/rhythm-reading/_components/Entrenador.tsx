"use client";

import { useState, useSyncExternalStore } from "react";
import { Link } from "@/i18n/navigation";
import { ETAPAS, etapaDe } from "../_lib/etapas";
import { DEFAULT_TIMBRE_ID, TIMBRES } from "../_lib/audio/timbres";
import type { TimbreId } from "../_lib/audio/timbres";
import { guardadoBloqueado, guardar, PASOS, progresoActual, progresoServidor, superada, suscribir } from "../_lib/progreso";
import type { Paso } from "../_lib/progreso";
import { TEXTOS } from "../_lib/textos";
import type { Locale } from "../_lib/tipos";
import { Completa, Dictado, Eco, Escucha, Lee, Pulso } from "./Pasos";
import { Boton, Nota } from "./piezas";

const TIMBRES_EN: Record<TimbreId, string> = { hh: "Hi-hat", sd: "Snare", bd: "Bass drum", hho: "Open hi-hat", t1: "Tom 1", ft: "Floor tom", ride: "Ride", crash: "Crash" };
const PANELES = { escucha: Escucha, eco: Eco, lee: Lee, completa: Completa, dictado: Dictado };
const nada = () => () => {};

/** Las etapas de P02. `bloque="A"` muestra solo las cuatro que pide el curso de armonía. */
export function Entrenador({ locale, bloque }: { locale: Locale; bloque?: "A" }) {
  const t = TEXTOS[locale];
  const progreso = useSyncExternalStore(suscribir, progresoActual, progresoServidor);
  // Los patrones son aleatorios: se generan solo en el navegador.
  const listo = useSyncExternalStore(nada, () => true, () => false);
  const lista = bloque === "A" ? ETAPAS.filter((e) => e.bloque === "A") : ETAPAS;
  const etapa = lista.find((e) => e.n === progreso.etapa) ?? lista[0];
  const [pasoElegido, setPaso] = useState<{ n: number; paso: Paso } | null>(null);
  const [timbre, setTimbre] = useState<TimbreId>(DEFAULT_TIMBRE_ID);
  const hechos = progreso.pasos[etapa.n] ?? [];
  // Al llegar a una etapa se abre el primer paso pendiente y ahí se queda hasta que el alumno cambie.
  const [entrada, setEntrada] = useState<{ n: number; paso: Paso } | null>(null);
  if (listo && entrada?.n !== etapa.n) setEntrada({ n: etapa.n, paso: PASOS.find((p) => !hechos.includes(p)) ?? "lee" });
  const paso = pasoElegido?.n === etapa.n ? pasoElegido.paso : entrada?.n === etapa.n ? entrada.paso : "escucha";
  const pasada = superada(progreso, etapa.n);
  const ultima = etapa.n === lista[lista.length - 1].n;
  const ir = (n: number) => { guardar((p) => ({ ...p, etapa: n })); setPaso(null); };
  const Panel = PANELES[paso];
  const siguientePaso = PASOS[PASOS.indexOf(paso) + 1];

  return (
    <section className="ss-glass rounded-2xl p-4 sm:p-6 flex flex-col gap-5 not-prose" data-testid="entrenador" data-listo={listo} style={{ border: "1px solid rgba(255,255,255,0.1)", color: "#f0eeff" }}>
      <p className="text-sm rounded-xl px-4 py-3" data-testid="aviso-bluetooth" style={{ color: "#fde68a", background: "rgba(251,191,36,0.1)", border: "1px solid rgba(251,191,36,0.4)", lineHeight: 1.5 }}>{t.sinBluetooth}</p>
      <nav aria-label={t.etapas} className="flex flex-col gap-3">
        {(["A", "B"] as const).filter((b) => lista.some((e) => e.bloque === b)).map((b) => (
          <div key={b}>
            <p className="ss-mono text-xs mb-2" style={{ color: "#c4b5fd" }}>{b === "A" ? t.bloqueA : t.bloqueB}</p>
            <div className="flex flex-wrap gap-2">
              {lista.filter((e) => e.bloque === b).map((e) => {
                const ok = superada(progreso, e.n);
                const aqui = e.n === etapa.n;
                return (
                  <button key={e.n} type="button" onClick={() => ir(e.n)} aria-current={aqui ? "step" : undefined}
                    aria-label={`${t.etapa} ${e.n}: ${e.nombre[locale]}${ok ? `, ${t.superada}` : ""}`} title={e.nombre[locale]}
                    className="ss-mono text-sm rounded-lg" style={{
                      width: 44, height: 44, cursor: "pointer", color: aqui ? "#fff" : ok ? "#6ee7b7" : "#ddd6fe",
                      background: aqui ? "#7c3aed" : ok ? "rgba(16,185,129,0.16)" : "rgba(255,255,255,0.05)",
                      border: `1px solid ${aqui ? "#a78bfa" : ok ? "rgba(52,211,153,0.6)" : "rgba(255,255,255,0.18)"}`,
                    }}>{ok && !aqui ? "✓" : e.n}</button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <header>
        <p className="ss-mono text-xs" style={{ color: "#c4b5fd" }}>{t.etapa} {etapa.n}{pasada ? ` · ✓ ${t.superada}` : ""}</p>
        <h3 className="ss-serif" style={{ fontSize: "1.6rem", lineHeight: 1.2, margin: "4px 0 6px", color: "#f0eeff" }}>{etapa.nombre[locale]}</h3>
        <Nota>{etapa.explica[locale]}</Nota>
      </header>

      {etapa.n > 1 && (
        <div>
          <div className="flex flex-wrap gap-2">
            {PASOS.map((p) => <Boton key={p} activo={p === paso} onClick={() => setPaso({ n: etapa.n, paso: p })}>{hechos.includes(p) ? "✓ " : ""}{t.pasos[p]}</Boton>)}
          </div>
          <p className="text-xs mt-2" style={{ color: "rgba(240,238,255,0.65)" }}>{t.paraSuperar}</p>
        </div>
      )}

      {listo && (
        <div key={`${etapa.n}-${paso}`} className="flex flex-col gap-4" data-testid={`paso-${etapa.n === 1 ? "pulso" : paso}`}>
          {etapa.n === 1 ? <Pulso {...{ etapa, locale, timbre, progreso }} /> : <Panel {...{ etapa, locale, timbre, progreso }} />}
        </div>
      )}

      {etapa.n > 1 && hechos.includes(paso) && siguientePaso && !pasada && (
        <div><Boton onClick={() => setPaso({ n: etapa.n, paso: siguientePaso })}>{t.continuar}: {t.pasos[siguientePaso]} →</Boton></div>
      )}
      {pasada && (
        <div className="rounded-xl p-4 flex flex-col gap-3" style={{ background: "rgba(16,185,129,0.12)", border: "1px solid rgba(52,211,153,0.45)" }} data-testid="etapa-superada">
          <Nota tono="bien">✓ {t.etapaHecha}{etapa.n === 4 ? ` ${t.finA}` : etapa.n === 12 ? ` ${t.finB}` : ""}</Nota>
          <div className="flex flex-wrap gap-3 items-center">
            {!ultima && <Boton principal onClick={() => ir(etapa.n + 1)}>{t.siguienteEtapa}: {etapaDe(etapa.n + 1).nombre[locale]} →</Boton>}
            {etapa.n === 4 && <Link href={{ pathname: "/curso-armonia/[slug]", params: { slug: locale === "es" ? "p03-intervalos" : "p03-intervals" } }} className="underline text-sm" style={{ color: "#c4b5fd" }}>{t.irP03}</Link>}
            {etapa.n === 4 && bloque === "A" && <Link href="/herramientas/lectura-ritmica" className="underline text-sm" style={{ color: "#c4b5fd" }}>{t.irJuego}</Link>}
          </div>
        </div>
      )}

      <footer className="flex flex-wrap items-center justify-between gap-3 text-xs" style={{ color: "rgba(240,238,255,0.65)" }}>
        {!etapa.sostener && paso !== "completa" ? (
          <label className="flex items-center gap-2">{t.timbre}
            <select value={timbre} onChange={(e) => setTimbre(e.target.value as TimbreId)} className="rounded-lg px-2" style={{ background: "#1b1630", color: "#f0eeff", border: "1px solid rgba(255,255,255,0.2)", height: 36 }}>
              {TIMBRES.map((x) => <option key={x.id} value={x.id}>{locale === "es" ? x.label : TIMBRES_EN[x.id]}</option>)}
            </select>
          </label>
        ) : <span />}
        <span>{listo && guardadoBloqueado() ? t.noGuardado : t.guardado}</span>
      </footer>
    </section>
  );
}
