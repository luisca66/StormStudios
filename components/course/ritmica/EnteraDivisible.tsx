"use client";

import { useRef, useState } from "react";
import { Boton, Nota } from "@/components/rhythm-reading/_components/piezas";
import { Partitura } from "@/components/rhythm-reading/_components/Partitura";
import { usePasada } from "@/components/rhythm-reading/_components/usePasada";
import { TEXTOS } from "@/components/rhythm-reading/_lib/textos";
import { leerPatron } from "@/components/rhythm-reading/_lib/tipos";
import type { Locale, Patron } from "@/components/rhythm-reading/_lib/tipos";

const veces = (c: string, n: number): Patron => leerPatron("4/4", Array(n).fill(c).join(" "));
const PARTES = [
  { n: 1, patron: veces("w", 1), es: "1 entera", en: "1 whole note" },
  { n: 2, patron: veces("h", 2), es: "2 mitades", en: "2 half notes" },
  { n: 4, patron: veces("q", 4), es: "4 cuartos", en: "4 quarter notes" },
  { n: 8, patron: veces("8", 8), es: "8 octavos", en: "8 eighth notes" },
  { n: 16, patron: veces("16", 16), es: "16 dieciseisavos", en: "16 sixteenth notes" },
];

/** La entera que se parte por mitades. El ancho nunca cambia: el tiempo tampoco. */
export function EnteraDivisible({ locale }: { locale: Locale }) {
  const t = TEXTOS[locale];
  const es = locale === "es";
  const zona = useRef<HTMLElement>(null);
  const { fase, iniciar, parar, posicion } = usePasada(zona);
  const [i, setI] = useState(0);
  const [fallo, setFallo] = useState(false);
  const parte = PARTES[i];
  const elegir = (k: number) => { parar(); setI(k); };
  return (
    <figure className="not-prose rounded-xl p-4 my-6 flex flex-col gap-4" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.12)" }} data-testid="entera-divisible">
      <div className="flex flex-wrap gap-2" role="group" aria-label={es ? "Partes de la entera" : "Parts of the whole note"}>
        {PARTES.map((p, k) => <Boton key={p.n} activo={k === i} onClick={() => elegir(k)} etiqueta={p[locale]}>{p.n === 1 ? "1" : `1/${p.n}`}</Boton>)}
      </div>
      <div className="flex" style={{ height: 52, gap: 2 }} role="img" aria-label={`${parte[locale]} = 1 ${es ? "entera" : "whole note"}`}>
        {Array.from({ length: parte.n }, (_, k) => (
          <span key={`${parte.n}-${k}`} className="ss-mono text-xs flex items-center justify-center" style={{
            flex: "1 1 0", minWidth: 0, borderRadius: 6, color: "#fff",
            background: Math.floor((k * 4) / parte.n) % 2 ? "#6d28d9" : "#047857",
          }}>{parte.n <= 8 ? (parte.n === 1 ? "1" : `1/${parte.n}`) : ""}</span>
        ))}
      </div>
      <Partitura patron={parte.patron} locale={locale} posicion={posicion} />
      <figcaption className="flex flex-wrap items-center gap-3 text-sm" style={{ color: "#ddd6fe" }}>
        {fase === "quieto"
          ? <Boton onClick={() => { setFallo(false); iniciar({ patron: parte.patron, bpm: 60, cuenta: 1, clic: "todos", modelo: true, sostener: true }).catch(() => setFallo(true)); }}>▶ {t.escuchar}</Boton>
          : <Boton onClick={parar}>■ {t.detener}</Boton>}
        <span aria-live="polite">{parte[locale]} {es ? (parte.n === 1 ? "llena los cuatro tiempos." : "llenan los mismos cuatro tiempos.") : parte.n === 1 ? "fills all four beats." : "fill the same four beats."}</span>
      </figcaption>
      {fallo && <Nota tono="mal">{t.errorAudio}</Nota>}
    </figure>
  );
}
