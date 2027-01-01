// El obrero que teje cada seda en alta definición, fuera de la página. Lo ya tejido se guarda comprimido para la próxima visita.
import { pinturaHD } from "./seda";

/** En el sitio, el nombre del archivo cambia con cada versión, y con él la despensa. En desarrollo, subir el número si cambia un dibujo. */
const DESPENSA = "telar-hd-" + (import.meta.env.DEV ? "dev-1" : import.meta.url.split("/").pop()), clave = (n: number): string => `/telar-hd/${n}`;
const abrir = async (): Promise<Cache | null> => { try { for (const k of await caches.keys()) if (k.startsWith("telar-hd-") && k !== DESPENSA) await caches.delete(k); return await caches.open(DESPENSA); } catch { return null; } };
const largo = 1536 * 2352 * 4; let despensa: Promise<Cache | null> | null = null, cola: Promise<void> = Promise.resolve();

self.onmessage = (e: MessageEvent<number>) => { cola = cola.then(() => teje(e.data)); };
async function teje(n: number): Promise<void> {
  const c = await (despensa ??= abrir()); let d: Uint8Array | null = null;
  try { const r = await c?.match(clave(n)); if (r?.body) { const x = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()); if (x.length === largo) d = x; } } catch { /* se vuelve a tejer */ }
  const nueva = !d; d ??= pinturaHD(n); const copia = nueva && c ? d.slice() : null; (self as unknown as Worker).postMessage({ n, d }, [d.buffer as ArrayBuffer]);
  if (copia) try { const z = await new Response(new Blob([copia as Uint8Array<ArrayBuffer>]).stream().pipeThrough(new CompressionStream("gzip"))).blob(); await c!.put(clave(n), new Response(z)); } catch { /* sin espacio: se teje de nuevo la próxima vez */ }
}
