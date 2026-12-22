"use client";

import { useMemo, useRef, useState } from "react";
import { Partitura } from "@/components/rhythm-reading/_components/Partitura";
import { Boton, Nota } from "@/components/rhythm-reading/_components/piezas";
import { usePasada } from "@/components/rhythm-reading/_components/usePasada";
import { TEXTOS } from "@/components/rhythm-reading/_lib/textos";
import { leerPatron } from "@/components/rhythm-reading/_lib/tipos";
import type { Compas, Locale } from "@/components/rhythm-reading/_lib/tipos";

/** Ejemplo que se ve y se oye dentro del texto. `patron`: "q q h | w". */
export function Ejemplo({ patron, compas = "4/4", titulo, locale, percusion }: {
  patron: string; compas?: Compas; titulo: string; locale: Locale; /** Las props de MDX llegan como texto: percusion="si". */ percusion?: string;
}) {
  const t = TEXTOS[locale];
  const zona = useRef<HTMLElement>(null);
  const { fase, iniciar, parar, posicion } = usePasada(zona);
  const p = useMemo(() => leerPatron(compas, patron), [compas, patron]);
  const [fallo, setFallo] = useState(false);
  const oir = () => {
    setFallo(false);
    iniciar({ patron: p, bpm: 66, cuenta: 1, clic: "todos", modelo: true, sostener: !percusion }).catch(() => setFallo(true));
  };
  return (
    <figure className="not-prose rounded-xl p-3 my-6 flex flex-col gap-3" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.12)" }}>
      <Partitura patron={p} locale={locale} cuenta posicion={posicion} />
      <figcaption className="flex flex-wrap items-center gap-3 text-sm" style={{ color: "#ddd6fe" }}>
        {fase === "quieto" ? <Boton etiqueta={`${t.escuchar}: ${titulo}`} onClick={oir}>▶ {t.escuchar}</Boton> : <Boton onClick={parar}>■ {t.detener}</Boton>}
        <span className="flex-1" style={{ minWidth: 160 }}>{titulo}</span>
      </figcaption>
      {fallo && <Nota tono="mal">{t.errorAudio}</Nota>}
    </figure>
  );
}
