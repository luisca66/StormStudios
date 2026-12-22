// quality.ts — Niveles de calidad y resolución dinámica.
//
// El juego tiene que verse lo mejor posible en una laptop con gráficos integrados y
// lucir de más en una tarjeta dedicada. El nivel fija lo caro de cambiar (sombras, MSAA,
// densidad); la escala de resolución se ajusta sola con el tiempo real de cada cuadro.

export type QualityId = "AUTO" | "LOW" | "MEDIUM" | "HIGH" | "ULTRA";

export interface Quality {
  id: Exclude<QualityId, "AUTO">;
  /** Muestras MSAA del lienzo HDR. */
  samples: number;
  shadowSize: number;
  maxPixels: number;
  grass: number;
  trees: number;
  forest: number;
  /** Tramos de terreno por delante (140 u cada uno). */
  tilesAhead: number;
  godRays: boolean;
}

const LEVELS: Record<Quality["id"], Quality> = {
  LOW: { id: "LOW", samples: 0, shadowSize: 1024, maxPixels: 0.75e6, grass: 0.35, trees: 0.6, forest: 0.5, tilesAhead: 8, godRays: false },
  MEDIUM: { id: "MEDIUM", samples: 0, shadowSize: 2048, maxPixels: 1.1e6, grass: 0.65, trees: 0.85, forest: 0.8, tilesAhead: 10, godRays: true },
  HIGH: { id: "HIGH", samples: 4, shadowSize: 2048, maxPixels: 2.1e6, grass: 1, trees: 1, forest: 1, tilesAhead: 12, godRays: true },
  ULTRA: { id: "ULTRA", samples: 4, shadowSize: 4096, maxPixels: 4.2e6, grass: 1.6, trees: 1, forest: 1.5, tilesAhead: 14, godRays: true },
};

export function gpuName(gl: WebGL2RenderingContext | WebGLRenderingContext): string {
  const ext = gl.getExtension("WEBGL_debug_renderer_info");
  return ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : "";
}

export function pickQuality(choice: QualityId, gpu: string): Quality {
  if (choice !== "AUTO") return LEVELS[choice];
  if (/swiftshader|llvmpipe|basic render/i.test(gpu)) return LEVELS.LOW;
  if (/RTX|RX [679]\d{3}|Apple M\d (Pro|Max|Ultra)/i.test(gpu)) return LEVELS.ULTRA;
  if (/GTX|Radeon RX|Arc|Apple M\d/i.test(gpu)) return LEVELS.HIGH;
  return LEVELS.MEDIUM;
}

/** Baja la resolución si el cuadro se alarga; la sube con mucha más cautela. */
export class ResolutionGovernor {
  scale = 1;
  private average = 1 / 60;
  private cooldown = 3;
  private raises = 0;

  /** Devuelve true cuando la escala cambió. */
  update(dt: number): boolean {
    if (dt <= 0 || dt > 0.25) return false;
    this.average += (dt - this.average) * 0.05;
    this.cooldown -= dt;
    if (this.cooldown > 0) return false;
    if (this.average > 1 / 48 && this.scale > 0.6) {
      this.scale = Math.max(0.6, this.scale - (this.average > 1 / 34 ? 0.15 : 0.08));
      this.cooldown = 2;
      return true;
    }
    if (this.average < 1 / 57 && this.scale < 1 && this.raises < 2) {
      this.scale = Math.min(1, this.scale + 0.06);
      this.raises += 1;
      this.cooldown = 10;
      return true;
    }
    return false;
  }
}
