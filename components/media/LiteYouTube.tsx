"use client";

import { useEffect, useRef, useState } from "react";
import { VIDEO_IR } from "./video-ir";

type Props = {
  /** URL de embed (youtube-nocookie). */
  src: string;
  title: string;
  playLabel: string;
  /** Se llama al pulsar play (p. ej. para pausar la música de fondo del sitio). */
  onPlay?: () => void;
};

/**
 * Muestra la miniatura del video y solo carga el reproductor de YouTube al
 * pulsar play: evita descargar cientos de KB de terceros en cada lección.
 */
export default function LiteYouTube({ src, title, playLabel, onPlay }: Props) {
  const [active, setActive] = useState(false);
  const [salto, setSalto] = useState({ segundos: 0, vez: 0 });
  const boton = useRef<HTMLButtonElement>(null);
  const marco = useRef<HTMLIFrameElement>(null);
  const videoId = src.match(/\/embed\/([\w-]{6,})/)?.[1];

  // Los capítulos de una lección piden saltar a un segundo de su video.
  useEffect(() => {
    const ir = (e: Event) => {
      const { id, segundos } = (e as CustomEvent<{ id: string; segundos: number }>).detail;
      if (id !== videoId) return;
      setSalto((s) => ({ segundos, vez: s.vez + 1 }));
      setActive(true);
      (marco.current ?? boton.current)?.scrollIntoView({ behavior: "smooth", block: "center" });
    };
    window.addEventListener(VIDEO_IR, ir);
    return () => window.removeEventListener(VIDEO_IR, ir);
  }, [videoId]);

  const frameStyle = { position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: "none" } as const;

  if (active || !videoId) {
    const url = new URL(src);
    if (active) url.searchParams.set("autoplay", "1");
    if (salto.segundos) url.searchParams.set("start", String(salto.segundos));
    return (
      <iframe
        key={salto.vez}
        ref={marco}
        src={url.toString()}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        style={frameStyle}
      />
    );
  }

  return (
    <button
      ref={boton}
      type="button"
      onClick={() => { onPlay?.(); setActive(true); }}
      aria-label={`${playLabel}: ${title}`}
      className="group"
      style={{ ...frameStyle, padding: 0, cursor: "pointer", background: "#000" }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- miniatura remota ligera; next/image no aporta aquí */}
      <img
        src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
        alt=""
        loading="lazy"
        style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.85 }}
      />
      <span
        aria-hidden="true"
        className="transition-transform group-hover:scale-110"
        style={{
          position: "absolute", top: "50%", left: "50%", width: 68, height: 48, marginTop: -24, marginLeft: -34,
          borderRadius: 12, background: "#ff0033", display: "flex", alignItems: "center", justifyContent: "center",
        }}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="#fff"><polygon points="7,4 20,12 7,20" /></svg>
      </span>
    </button>
  );
}
