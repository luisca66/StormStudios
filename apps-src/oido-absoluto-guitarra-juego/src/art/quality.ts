// quality.ts — Niveles de gráficos y resolución dinámica.
//
// El nivel fija lo caro de cambiar (sombras, MSAA, densidad de plantas y partículas); la
// escala de resolución se ajusta sola con el tiempo real de cada cuadro.

export type QualityChoice = "AUTO" | "LOW" | "MEDIUM" | "HIGH" | "ULTRA";
export const QUALITY_CHOICES: readonly QualityChoice[] = ["AUTO", "LOW", "MEDIUM", "HIGH", "ULTRA"];

export interface Quality {
  id: Exclude<QualityChoice, "AUTO">;
  /** Muestras MSAA del lienzo HDR. */
  samples: number;
  shadowSize: number;
  maxPixels: number;
  /** Multiplicador de hierba, partículas y nubes. */
  density: number;
  godRays: boolean;
}

const LEVELS: Record<Quality["id"], Quality> = {
  LOW: { id: "LOW", samples: 0, shadowSize: 1024, maxPixels: 0.75e6, density: 0.35, godRays: false },
  MEDIUM: { id: "MEDIUM", samples: 0, shadowSize: 2048, maxPixels: 1.2e6, density: 0.65, godRays: true },
  HIGH: { id: "HIGH", samples: 4, shadowSize: 2048, maxPixels: 2.1e6, density: 1, godRays: true },
  ULTRA: { id: "ULTRA", samples: 4, shadowSize: 4096, maxPixels: 4.2e6, density: 1.5, godRays: true },
};

export function gpuName(gl: WebGL2RenderingContext | WebGLRenderingContext): string {
  const ext = gl.getExtension("WEBGL_debug_renderer_info");
  return ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : "";
}

export function pickQuality(choice: QualityChoice, gpu: string): Quality {
  if (choice !== "AUTO") return LEVELS[choice];
  if (/swiftshader|llvmpipe|basic render/i.test(gpu)) return LEVELS.LOW;
  if (/RTX|RX [679]\d{3}|Apple M\d (Pro|Max|Ultra)/i.test(gpu)) return LEVELS.ULTRA;
  if (/GTX|Radeon RX|Arc|Apple M\d/i.test(gpu)) return LEVELS.HIGH;
  return LEVELS.MEDIUM;
}

const KEY = "resonancia-graficos-v1";
export function savedQuality(): QualityChoice {
  try {
    const value = localStorage.getItem(KEY) as QualityChoice | null;
    return value && QUALITY_CHOICES.includes(value) ? value : "AUTO";
  } catch { return "AUTO"; }
}
export function saveQuality(choice: QualityChoice): void {
  try { localStorage.setItem(KEY, choice); } catch { /* sigue vigente en esta sesión */ }
}

/** Baja la resolución si el cuadro se alarga; la sube con mucha más cautela. */
export class ResolutionGovernor {
  scale = 1;
  private average = 1 / 60;
  private cooldown = 3;
  private raises = 0;

  /** Tras cargar un mundo hay cuadros largos que no dicen nada del rendimiento. */
  rest(seconds: number): void { this.cooldown = Math.max(this.cooldown, seconds); this.average = 1 / 60; }

  /** Devuelve true cuando la escala cambió. */
  update(dt: number): boolean {
    if (dt <= 0 || dt > 0.25) return false;
    this.cooldown -= dt;
    if (this.cooldown > 1) return false;
    this.average += (dt - this.average) * 0.05;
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
