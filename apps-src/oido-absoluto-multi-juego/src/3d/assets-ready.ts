// assets-ready.ts — Espera a que terminen todas las descargas de modelos, hayan salido bien o no:
// quien falle deja entrar su reserva de primitivas y el juego arranca igual.

import { preloadBlenderAtlantis } from "./blender-atlantis";
import { preloadBlenderBalloon } from "./blender-balloon";
import { preloadBlenderCastle } from "./blender-castle";
import { preloadBlenderClam } from "./blender-clam";
import { preloadBlenderClouds } from "./blender-clouds";
import { preloadBlenderCrab } from "./blender-crab";
import { preloadBlenderFish } from "./blender-fish";
import { preloadBlenderGlub } from "./blender-glub";
import { pendingKits } from "./blender-kit-field";
import { preloadBlenderPortal } from "./blender-portal";
import { preloadBlenderRainbowPortal } from "./blender-rainbow-portal";
import { preloadBlenderReef } from "./blender-reef";
import { preloadBlenderSkyKit } from "./blender-sky-kit";
import { preloadBlenderTurtle } from "./blender-turtle";
import { preloadBlenderUnicorn } from "./blender-unicorn";
import { preloadBlenderWhale } from "./blender-whale";

export async function assetsReady(): Promise<void> {
  await Promise.allSettled([
    ...pendingKits, preloadBlenderAtlantis(), preloadBlenderBalloon(), preloadBlenderCastle(), preloadBlenderClam(),
    preloadBlenderClouds(), preloadBlenderCrab(), preloadBlenderFish(), preloadBlenderGlub(), preloadBlenderPortal(),
    preloadBlenderRainbowPortal(), preloadBlenderReef(), preloadBlenderSkyKit(), preloadBlenderTurtle(), preloadBlenderUnicorn(), preloadBlenderWhale(),
  ]);
}
