"use client";

import { useEffect, useRef } from "react";
import type { Palace } from "./scene/palace";
import type { Stage } from "./stage";
import styles from "./memoria.module.css";

type Props = {
  stage: Stage;
  ranges: string[];
  onReady: () => void;
};

// La comprobación se resuelve al compilar: deja Three.js fuera del Worker.
const loadPalace = () => (typeof window === "undefined" ? null : import("./scene/palace"));

/**
 * ¿Hay tarjeta gráfica de verdad? Sin aceleración, el navegador dibuja WebGL con
 * el procesador: cada cuadro tarda segundos y la página se congela.
 */
function hasGraphicsCard() {
  const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  if (!gl) return false;
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
}

/** Monta la escena. Three.js se descarga aparte y solo en esta página. */
export default function PalaceCanvas({ stage, ranges, onReady }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const rangesKey = ranges.join("|");

  useEffect(() => {
    const host = hostRef.current;
    // Sin escena, la práctica sigue completa sobre muros de color planos.
    if (!host || !hasGraphicsCard()) return;
    let cancelled = false;
    let palace: Palace | null = null;
    let observer: ResizeObserver | null = null;
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");

    (async () => {
      const fontFamily = getComputedStyle(host).fontFamily;
      const [scene] = await Promise.all([
        loadPalace(),
        document.fonts.load(`600 100px ${fontFamily}`, "0123456789").catch(() => undefined),
      ]);
      if (cancelled || !scene) return;
      host.appendChild(canvas);
      palace = scene.createPalace(canvas, {
        ranges: rangesKey.split("|"),
        fontFamily,
        reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        onRooms: stage.handleRooms,
      });
      palace.resize(host.clientWidth, host.clientHeight);
      stage.attach(palace);
      observer = new ResizeObserver(() => palace?.resize(host.clientWidth, host.clientHeight));
      observer.observe(host);
      host.dataset.ready = "true";
      onReady();
    })().catch(() => {
      // Sin WebGL la práctica sigue completa sobre muros de color planos.
      canvas.remove();
      console.warn("Memory palace scene is unavailable");
    });

    return () => {
      cancelled = true;
      observer?.disconnect();
      stage.detach();
      palace?.dispose();
      canvas.remove();
      delete host.dataset.ready;
    };
  }, [stage, rangesKey, onReady]);

  return <div ref={hostRef} className={styles.canvas} />;
}
