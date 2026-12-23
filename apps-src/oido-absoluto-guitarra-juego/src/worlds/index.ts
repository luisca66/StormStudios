import type { EnvironmentId } from "../environments";
import type { Scenery } from "./common";
import { forest, patio, reeds } from "./garden";
import { canyon, cathedral, lake } from "./stone";

const BUILD: Record<EnvironmentId, () => Scenery> = { guitarra: patio, corno: forest, piano: lake, fagot: reeds, coro: cathedral, cello: canyon };
const cache = new Map<EnvironmentId, Scenery>();

/** Cada paisaje se construye una vez y se guarda: volver a él es inmediato. */
export function scenery(id: EnvironmentId): Scenery {
  let s = cache.get(id);
  if (!s) cache.set(id, s = BUILD[id]());
  return s;
}
