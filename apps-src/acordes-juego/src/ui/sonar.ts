// Sonar circular de la consola (PLAN §8): blips relativos al rumbo de la cámara.
// Canvas 2D autónomo; recibe datos por frame desde hud.tick().

import { INTERACTION } from "@/config";

export interface SonarBlip {
  /** Rumbo relativo a la mirada: 0 = al frente, + = a la derecha (radianes). */
  bearing: number;
  /** Distancia en unidades de mundo. */
  distance: number;
  /** Distancia tridimensional real usada para la interacción. */
  range: number;
  /** La criatura ya puede activarse. */
  inRange: boolean;
  /** Resalta el blip (criatura en escucha). */
  active?: boolean;
  /** H4c: blip grande (bramido del Leviatán al aparecer). */
  strong?: boolean;
}

const RANGE = 70; // distancia máx representada (== spawnRadiusMax)

export class Sonar {
  private ctx: CanvasRenderingContext2D;
  private sweep = 0;

  constructor(private canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Sonar: canvas 2D no disponible");
    this.ctx = ctx;
  }

  update(dt: number, blips: SonarBlip[]): void {
    this.sweep = (this.sweep + dt * 1.6) % (Math.PI * 2);
    const { ctx, canvas } = this, S = canvas.width, c = S / 2, R = c - 1, u = S / 320;
    const face = ctx.createRadialGradient(c, c, 0, c, c, R);
    face.addColorStop(0, "#0b2a2c"); face.addColorStop(0.7, "#061719"); face.addColorStop(1, "#02090b");
    ctx.fillStyle = face; ctx.fillRect(0, 0, S, S);

    // Retícula fina con graduación de rumbo.
    const plot = R * 0.86;
    ctx.lineWidth = u; ctx.strokeStyle = "rgba(150,226,206,.2)";
    for (const f of [1, 0.66, 0.33]) { ctx.beginPath(); ctx.arc(c, c, plot * f, 0, 7); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(c - plot, c); ctx.lineTo(c + plot, c); ctx.moveTo(c, c - plot); ctx.lineTo(c, c + plot); ctx.stroke();
    for (let i = 0; i < 72; i++) {
      const a = i / 72 * Math.PI * 2, major = i % 6 === 0, r0 = plot + 3 * u, r1 = r0 + (major ? 9 : 4) * u;
      ctx.strokeStyle = major ? "rgba(246,230,196,.75)" : "rgba(246,230,196,.28)";
      ctx.beginPath(); ctx.moveTo(c + Math.sin(a) * r0, c - Math.cos(a) * r0); ctx.lineTo(c + Math.sin(a) * r1, c - Math.cos(a) * r1); ctx.stroke();
    }
    // Alcance real para escuchar a una criatura.
    ctx.strokeStyle = "rgba(255,196,110,.62)"; ctx.setLineDash([5 * u, 5 * u]); ctx.lineWidth = 1.4 * u;
    ctx.beginPath(); ctx.arc(c, c, plot * (INTERACTION.interactMaxDistance / RANGE), 0, 7); ctx.stroke(); ctx.setLineDash([]);

    const grad = ctx.createConicGradient(this.sweep - Math.PI / 2, c, c);
    grad.addColorStop(0, "rgba(120,255,214,0)"); grad.addColorStop(0.8, "rgba(120,255,214,0)"); grad.addColorStop(1, "rgba(120,255,214,.34)");
    ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(c, c, plot, 0, 7); ctx.fill();

    // Contactos: se avivan cuando pasa el barrido. Arriba es el frente de la nave.
    for (const blip of blips) {
      const d = Math.min(1, blip.distance / RANGE) * plot * 0.95, x = c + Math.sin(blip.bearing) * d, y = c - Math.cos(blip.bearing) * d;
      const since = ((this.sweep - blip.bearing) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2), k = 0.5 + 0.5 * Math.exp(-since * 0.9);
      const rgb = blip.strong || blip.active || blip.inRange ? "255,206,128" : "138,255,220", r = (blip.strong ? 11 : blip.active ? 7.5 : 5.5) * u;
      const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 3.2);
      glow.addColorStop(0, `rgba(${rgb},${0.75 * k})`); glow.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = glow; ctx.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4);
      ctx.fillStyle = `rgba(${rgb},${k})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      if (blip.strong || blip.active) { ctx.strokeStyle = `rgba(${rgb},.6)`; ctx.beginPath(); ctx.arc(x, y, r * 2, 0, 7); ctx.stroke(); }
    }
    // La nave.
    ctx.fillStyle = "#f6e6c4"; ctx.beginPath(); ctx.moveTo(c, c - 7 * u); ctx.lineTo(c + 5 * u, c + 5 * u); ctx.lineTo(c - 5 * u, c + 5 * u); ctx.fill();
  }
}
