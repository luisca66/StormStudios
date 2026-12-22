// fullscreen.js — Pantalla completa desde dentro del juego. El juego vive en un iframe
// del mismo origen, así que también atiende la que se abra desde la barra del sitio.

function rootDocument() {
  try {
    return window.top?.document ?? document;
  } catch {
    return document; // incrustado en otro origen: solo alcanzamos el nuestro
  }
}

export function fullscreenSupported() {
  return Boolean(document.fullscreenEnabled && document.documentElement.requestFullscreen);
}

export function isFullscreen() {
  return Boolean(document.fullscreenElement ?? rootDocument().fullscreenElement);
}

export async function toggleFullscreen() {
  try {
    if (isFullscreen()) await rootDocument().exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch (error) {
    console.warn("Pantalla completa no disponible:", error);
  }
  window.focus(); // el teclado debe seguir llegando al juego
}

export function onFullscreenChange(callback) {
  const docs = [...new Set([document, rootDocument()])];
  docs.forEach((doc) => doc.addEventListener("fullscreenchange", callback));
  return () => docs.forEach((doc) => doc.removeEventListener("fullscreenchange", callback));
}
