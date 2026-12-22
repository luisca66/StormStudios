// Nivel de gráficos según la tarjeta y resolución que se ajusta sola al ritmo real de cuadros.

const LEVELS = {
    LOW: { id: "LOW", samples: 0, maxPixels: 0.75e6, cube: 384, sky: 768, dust: 400, rays: false },
    MEDIUM: { id: "MEDIUM", samples: 0, maxPixels: 1.25e6, cube: 512, sky: 1024, dust: 800, rays: true },
    HIGH: { id: "HIGH", samples: 4, maxPixels: 2.1e6, cube: 768, sky: 1024, dust: 1200, rays: true },
    ULTRA: { id: "ULTRA", samples: 4, maxPixels: 4.2e6, cube: 1024, sky: 1536, dust: 1600, rays: true },
};

export function pickQuality(gl) {
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const gpu = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : "";
    if (/swiftshader|llvmpipe|basic render/i.test(gpu)) return LEVELS.LOW;
    if (/RTX|RX [679]\d{3}|Apple M\d (Pro|Max|Ultra)/i.test(gpu)) return LEVELS.ULTRA;
    if (/GTX|Radeon RX|Arc|Apple M\d/i.test(gpu)) return LEVELS.HIGH;
    return LEVELS.MEDIUM;
}

/** Baja la resolución si los cuadros se alargan; la sube con mucha más cautela. */
export class ResolutionGovernor {
    scale = 1;
    average = 1 / 60;
    cooldown = 3;
    raises = 0;

    rest(seconds) { this.cooldown = Math.max(this.cooldown, seconds); this.average = 1 / 60; }

    /** true cuando la escala cambió. */
    update(dt) {
        if (dt <= 0 || dt > 0.25) return false;
        this.cooldown -= dt;
        if (this.cooldown > 1) return false;
        this.average += (dt - this.average) * 0.05;
        if (this.cooldown > 0) return false;
        if (this.average > 1 / 46 && this.scale > 0.6) {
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
