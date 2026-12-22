// Regresión: dentro de la Terminal la vía va por el centro de la nave, y enderezarla no
// quiebra el trazado ni mueve lo que ya estaba construido junto al tren.
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
globalThis.document = { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => new Proxy({}, { get: (t, k) => t[k] ?? (() => ({ addColorStop() {}, data: new Uint8ClampedArray(4) })), set: (t, k, v) => { t[k] = v; return true; } }) }) };
const vite = await createServer({ root: fileURLToPath(new URL("..", import.meta.url)), server: { middlewareMode: true, ws: false }, appType: "custom", logLevel: "error" });
const THREE = await vite.ssrLoadModule("three");
const { TrackManager, newTrackFrame } = await vite.ssrLoadModule("/src/3d/track.ts");
let malos = 0;
for (let seed = 1; seed <= 15; seed++) {
  const track = new TrackManager(new THREE.Scene()), f = newTrackFrame(), at = (d) => { track.frameAt(d, f); return f.pos.clone(); };
  track.reset(seed); track.ensureBuilt(1680);
  const estacion = 1680 + 1540, antes = at(2000);
  track.straighten(estacion - 60); track.ensureReach(estacion + 1200);
  const a = at(estacion), eje = at(estacion + 150).sub(a).normalize();
  let desvio = 0, salto = 0, giro = 0, previo = null, rumbo = null;
  for (let d = estacion - 200; d < estacion + 1000; d += 2) {
    const p = at(d), t = f.tan.clone();
    if (d >= estacion && d <= estacion + 150) desvio = Math.max(desvio, p.clone().sub(a).cross(eje).length());
    if (previo) { salto = Math.max(salto, Math.abs(p.distanceTo(previo) - 2)); giro = Math.max(giro, t.angleTo(rumbo)); }
    previo = p; rumbo = t;
  }
  const ok = desvio < 0.15 && salto < 0.05 && giro < 0.05 && at(2000).distanceTo(antes) < 1e-6;
  if (!ok) malos++;
  console.log(`ruta ${String(seed).padStart(2)}  desvío ${desvio.toFixed(3)}  salto ${salto.toFixed(3)}  giro ${giro.toFixed(3)} ${ok ? "✔" : "✘"}`);
}
console.log(malos ? `✘ ${malos} rutas mal` : "✔ 15/15: la vía entra recta por el centro de la nave.");
await vite.close();
process.exit(malos ? 1 : 0);
