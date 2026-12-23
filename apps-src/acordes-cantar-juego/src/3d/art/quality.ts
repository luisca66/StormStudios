// quality.ts — Nivel de calidad según la gráfica y resolución que se ajusta sola.
// La PC de referencia usa gráficos integrados: ese nivel (MEDIUM) es el que manda.

export interface Quality {
  id: "LOW" | "MEDIUM" | "HIGH" | "ULTRA";
  samples: number;
  maxPixels: number;
  /** Árboles, partículas y aves. */
  density: number;
  godRays: boolean;
  /** Fracción de la resolución a la que se marchan las nubes, y pasos por rayo. */
  cloudScale: number;
  cloudSteps: number;
  /** Ancho del reflejo del lago (0 = solo cielo). */
  mirror: number;
}

const LEVELS: Record<Quality["id"], Quality> = {
  LOW: { id: "LOW", samples: 0, maxPixels: 0.7e6, density: 0.4, godRays: false, cloudScale: 0.25, cloudSteps: 26, mirror: 0 },
  MEDIUM: { id: "MEDIUM", samples: 0, maxPixels: 1.15e6, density: 0.75, godRays: true, cloudScale: 0.31, cloudSteps: 34, mirror: 420 },
  HIGH: { id: "HIGH", samples: 4, maxPixels: 2.3e6, density: 1, godRays: true, cloudScale: 0.5, cloudSteps: 52, mirror: 720 },
  ULTRA: { id: "ULTRA", samples: 4, maxPixels: 4.2e6, density: 1.4, godRays: true, cloudScale: 0.5, cloudSteps: 64, mirror: 1024 },
};

export function pickQuality(gl: WebGL2RenderingContext | WebGLRenderingContext): Quality {
  const forced = new URLSearchParams(location.search).get("quality")?.toUpperCase();
  if (forced && forced in LEVELS) return LEVELS[forced as Quality["id"]];
  const ext = gl.getExtension("WEBGL_debug_renderer_info");
  const gpu = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : "";
  if (/swiftshader|llvmpipe|basic render/i.test(gpu)) return LEVELS.LOW;
  if (/RTX|RX [679]\d{3}|Apple M\d (Pro|Max|Ultra)/i.test(gpu)) return LEVELS.ULTRA;
  if (/GTX|Radeon RX|Arc|Apple M\d/i.test(gpu)) return LEVELS.HIGH;
  return LEVELS.MEDIUM;
}

/** Baja la resolución si el cuadro se alarga; la sube con mucha más cautela. */
export class ResolutionGovernor {
  scale = 1;
  private average = 1 / 60;
  private cooldown = 2.5;
  private raises = 0;
  /** Promedio antes de la última bajada: si no mejora, el freno no son los píxeles. */
  private before = 0;

  /** Tras una carga o un cambio brusco no se juzga el rendimiento. */
  rest(seconds: number): void { this.cooldown = Math.max(this.cooldown, seconds); this.average = 1 / 58; }

  update(dt: number): boolean {
    if (dt <= 0 || dt > 0.25) return false;
    this.average += (dt - this.average) * 0.05;
    this.cooldown -= dt;
    if (this.cooldown > 0) return false;
    if (this.before && this.average > this.before * 0.93) {
      // Pantalla limitada (ahorro de batería, monitor de 30 Hz…): se devuelve la nitidez.
      this.before = 0;
      this.scale = 1;
      this.cooldown = 60;
      return true;
    }
    this.before = 0;
    if (this.average > 1 / 48 && this.scale > 0.6) {
      this.before = this.average;
      this.scale = Math.max(0.6, this.scale - (this.average > 1 / 34 ? 0.15 : 0.08));
      this.cooldown = 2;
      return true;
    }
    if (this.average < 1 / 57 && this.scale < 1 && this.raises < 3) {
      this.scale = Math.min(1, this.scale + 0.06);
      this.raises += 1;
      this.cooldown = 10;
      return true;
    }
    return false;
  }
}
