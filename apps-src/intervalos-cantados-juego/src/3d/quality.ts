// quality.ts — Nivel de calidad según la gráfica y resolución que se ajusta sola.
// La PC de referencia usa gráficos integrados: ese nivel (MEDIUM) es el que manda.

export interface Quality {
  id: "LOW" | "MEDIUM" | "HIGH" | "ULTRA";
  samples: number;
  shadowSize: number;
  maxPixels: number;
  density: number;
  skySize: number;
  godRays: boolean;
}

const LEVELS: Record<Quality["id"], Quality> = {
  LOW: { id: "LOW", samples: 0, shadowSize: 1024, maxPixels: 0.7e6, density: 0.4, skySize: 512, godRays: false },
  MEDIUM: { id: "MEDIUM", samples: 0, shadowSize: 1536, maxPixels: 1.15e6, density: 0.75, skySize: 1024, godRays: true },
  HIGH: { id: "HIGH", samples: 4, shadowSize: 2048, maxPixels: 2.3e6, density: 1, skySize: 1024, godRays: true },
  ULTRA: { id: "ULTRA", samples: 4, shadowSize: 4096, maxPixels: 4.2e6, density: 1.4, skySize: 1536, godRays: true },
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

  rest(seconds: number): void { this.cooldown = Math.max(this.cooldown, seconds); this.average = 1 / 58; }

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
    if (this.average < 1 / 57 && this.scale < 1 && this.raises < 3) {
      this.scale = Math.min(1, this.scale + 0.06);
      this.raises += 1;
      this.cooldown = 10;
      return true;
    }
    return false;
  }
}
