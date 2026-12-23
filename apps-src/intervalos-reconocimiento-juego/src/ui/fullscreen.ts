// fullscreen.ts — Pantalla completa desde dentro del juego. El juego vive en un iframe
// del mismo origen, así que también atiende la que se abra desde la barra del sitio.

function rootDocument(): Document {
  try {
    return window.top?.document ?? document;
  } catch {
    return document; // incrustado en otro origen: solo alcanzamos el nuestro
  }
}

export function fullscreenSupported(): boolean {
  return Boolean(document.fullscreenEnabled && document.documentElement.requestFullscreen);
}

export function isFullscreen(): boolean {
  return Boolean(document.fullscreenElement ?? rootDocument().fullscreenElement);
}

export async function toggleFullscreen(): Promise<void> {
  try {
    if (isFullscreen()) await rootDocument().exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch (error) {
    console.warn("Pantalla completa no disponible:", error);
  }
  window.focus(); // el teclado debe seguir llegando al juego
}

export function onFullscreenChange(callback: () => void): void {
  for (const doc of new Set([document, rootDocument()])) doc.addEventListener("fullscreenchange", callback);
}
