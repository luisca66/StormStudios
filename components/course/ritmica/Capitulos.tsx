"use client";

import { VIDEO_IR } from "@/components/media/video-ir";

/** Capítulos del video de la lección: "15 El tempo | 87 La entera". */
export function Capitulos({ video, lista, titulo }: { video: string; lista: string; titulo: string }) {
  const capitulos = lista.split("|").map((c) => {
    const [, s, nombre] = c.trim().match(/^(\d+)\s+(.+)$/) ?? [];
    return { s: Number(s), nombre };
  });
  return (
    <nav aria-label={titulo} className="not-prose my-6">
      <p className="ss-mono text-xs mb-3" style={{ color: "#c4b5fd" }}>{titulo}</p>
      <div className="flex flex-wrap gap-2">
        {capitulos.map(({ s, nombre }) => (
          <button key={s} type="button" className="text-sm rounded-lg px-3" style={{ minHeight: 44, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.18)", color: "#f0eeff", cursor: "pointer" }}
            onClick={() => window.dispatchEvent(new CustomEvent(VIDEO_IR, { detail: { id: video, segundos: s } }))}>
            <span className="ss-mono" style={{ color: "#6ee7b7" }}>{Math.floor(s / 60)}:{String(s % 60).padStart(2, "0")}</span> {nombre}
          </button>
        ))}
      </div>
    </nav>
  );
}
