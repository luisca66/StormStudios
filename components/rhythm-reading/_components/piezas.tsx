"use client";

import type { ReactNode, RefObject } from "react";
import type { Resultado, EstadoNota } from "../_lib/evaluacion";
import type { TimbreId } from "../_lib/audio/timbres";
import { TEXTOS } from "../_lib/textos";
import { tiemposDe } from "../_lib/tipos";
import type { Compas, Locale } from "../_lib/tipos";
import { DrumVisual } from "./DrumVisual";
import type { Fase } from "./usePasada";

export const COLOR: Record<EstadoNota, string> = {
  bien: "#15803d", temprano: "#c2410c", tarde: "#c2410c", corta: "#1d4ed8", larga: "#1d4ed8", omitida: "#b91c1c",
};

export function Boton({ children, onClick, principal, disabled, activo, etiqueta }: {
  children: ReactNode; onClick: () => void; principal?: boolean; disabled?: boolean; activo?: boolean; etiqueta?: string;
}) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-pressed={activo} aria-label={etiqueta}
      className="ss-mono text-sm px-4 py-2 rounded-xl transition-colors"
      style={{
        minHeight: 44,
        background: principal ? "#059669" : activo ? "rgba(139,92,246,0.3)" : "rgba(255,255,255,0.06)",
        border: `1px solid ${principal ? "#10b981" : activo ? "#a78bfa" : "rgba(255,255,255,0.18)"}`,
        color: principal ? "#fff" : "#f0eeff", opacity: disabled ? 0.4 : 1, cursor: disabled ? "not-allowed" : "pointer",
      }}>
      {children}
    </button>
  );
}

export const Nota = ({ children, tono }: { children: ReactNode; tono?: "bien" | "mal" }) => (
  <p className="text-sm" style={{ color: tono === "bien" ? "#6ee7b7" : tono === "mal" ? "#fdba74" : "rgba(240,238,255,0.78)", lineHeight: 1.6 }}>{children}</p>
);

export function Avance({ hechos, meta, etiqueta }: { hechos: number; meta: number; etiqueta: string }) {
  return (
    <div className="flex items-center gap-2" role="img" aria-label={`${etiqueta}: ${hechos} / ${meta}`} data-testid="avance">
      {Array.from({ length: meta }, (_, i) => (
        <span key={i} className="rounded-full" style={{ width: 14, height: 14, background: i < hechos ? "#34d399" : "transparent", border: "2px solid #34d399" }} />
      ))}
      <span className="ss-mono text-xs" style={{ color: "rgba(240,238,255,0.7)" }}>{etiqueta} {hechos}/{meta}</span>
    </div>
  );
}

export function Zona({ zona, locale, fase, tiempo, golpes, compas, sostener, timbre, aviso, retrasoMs = 0 }: {
  zona: RefObject<HTMLDivElement | null>; locale: Locale; fase: Fase; tiempo: { beat: number; compas: number };
  golpes: number; compas: Compas; sostener: boolean; timbre: TimbreId; aviso?: string; retrasoMs?: number;
}) {
  const t = TEXTOS[locale];
  const activa = fase !== "quieto";
  return (
    <>
    <div ref={zona} data-testid="zona" data-fase={fase} className="relative rounded-xl select-none flex items-center justify-center gap-6 px-4"
      style={{
        height: 132, touchAction: activa ? "none" : "auto", cursor: activa ? "pointer" : "default",
        background: fase === "suena" ? "rgba(139,92,246,0.2)" : "rgba(255,255,255,0.03)",
        border: `2px ${activa ? "solid rgba(167,139,250,0.7)" : "dashed rgba(255,255,255,0.18)"}`,
      }}>
      {!sostener && <div style={{ width: 96, height: 96, flexShrink: 0 }} aria-hidden><DrumVisual timbreId={timbre} hitKey={golpes} dim={!activa} /></div>}
      <div className="flex flex-col items-center gap-3 pointer-events-none">
        <div className="flex items-center gap-2" aria-hidden>
          {Array.from({ length: tiemposDe(compas) }, (_, i) => {
            const on = activa && tiempo.beat === i + 1;
            return (
              <span key={i} className="rounded-full flex items-center justify-center ss-mono text-sm font-bold"
                style={{ width: 32, height: 32, color: on ? "#0b0a14" : "rgba(240,238,255,0.6)", background: on ? (fase === "cuenta" ? "#fbbf24" : "#34d399") : "rgba(255,255,255,0.08)" }}>
                {i + 1}
              </span>
            );
          })}
        </div>
        <span className="text-xs text-center" style={{ color: "rgba(240,238,255,0.8)", maxWidth: 260 }}>
          {activa && aviso ? aviso : fase === "cuenta" ? t.entra : sostener ? t.zonaSostener : t.zona}
        </span>
      </div>
    </div>
    {retrasoMs > 0 && <div role="status" data-testid="retraso"><Nota tono="mal">{t.retraso(retrasoMs)}</Nota></div>}
    </>
  );
}

export function Informe({ r, locale }: { r: Resultado; locale: Locale }) {
  const t = TEXTOS[locale];
  const orden: EstadoNota[] = ["bien", "temprano", "tarde", "corta", "larga", "omitida"];
  const silencio = r.extras.filter((e) => e.enSilencio).length;
  return (
    <div role="status" data-testid="informe" data-aprobado={r.aprobado} className="rounded-xl p-4 flex flex-col gap-2"
      style={{ background: "rgba(255,255,255,0.05)", border: `1px solid ${r.aprobado ? "#34d399" : "#fb923c"}` }}>
      <p className="font-semibold" style={{ color: r.aprobado ? "#6ee7b7" : "#fdba74" }}>{r.aprobado ? `✓ ${t.aprobado}` : t.noAprobado}</p>
      <ul className="flex flex-wrap gap-2 text-xs m-0 p-0 list-none">
        {orden.map((e) => {
          const n = r.notas.filter((x) => x.estado === e).length;
          return n ? <li key={e} className="px-2 py-1 rounded-md" style={{ background: COLOR[e], color: "#fff" }}>{n} {(n === 1 ? t.estados : t.estadosPl)[e]}</li> : null;
        })}
        {r.extras.length > 0 && (
          <li className="px-2 py-1 rounded-md" style={{ background: "#86198f", color: "#fff" }}>
            {t.deMas(r.extras.length)}{silencio ? ` (${t.enSilencio(silencio)})` : ""}
          </li>
        )}
      </ul>
      {r.notas.filter((n) => n.errorMs !== null).length >= 3 && Math.abs(r.sesgoMs) >= 35 && <Nota>{t.tendencia(r.sesgoMs)}</Nota>}
    </div>
  );
}
