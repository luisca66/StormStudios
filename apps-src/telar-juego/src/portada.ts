// El sonido de la portada: solo la máquina. El telar teje solo y cada orilla cae en su golpe. Luis la pidió sin música.
import type { Sound } from "./audio";
/** Segundos por tiempo; el telar cierra una línea cada dos. */
export const PULSO_PORTADA = 0.65;

export class SonidoPortada {
  private bus: GainNode | null = null; private t0 = 0; private k = -1;
  get suena(): boolean { return this.bus !== null; }
  /** Tiempos desde que empezó; null si no suena. */
  pos(s: Sound): number | null { return this.bus ? (s.ctx.currentTime - this.t0) / PULSO_PORTADA : null; }
  parar(s: Sound): void { const b = this.bus; if (!b) return; this.bus = null; const t = s.ctx.currentTime; b.gain.cancelScheduledValues(t); b.gain.setTargetAtTime(0, t, 0.16); setTimeout(() => b.disconnect(), 1200); }
  /** Se llama en cada cuadro y programa con un poco de anticipación. */
  cuadro(s: Sound): void {
    const c = s.ctx.currentTime, p = PULSO_PORTADA; if (!this.bus) { this.bus = s.bus(); this.bus.gain.setValueAtTime(0, c); this.bus.gain.linearRampToValueAtTime(0.75, c + 1.2); this.t0 = c + 0.15; this.k = -1; }
    while (this.t0 + (this.k + 1) * p * 2 < c + 0.3) {
      this.k++; const t = this.t0 + this.k * p * 2; if (t < c - 0.02) continue;
      // Batán, trinquete, tarjeta e hilos; en cuanto abre la calada, sale la lanzadera hacia el otro lado.
      s.maquina(t, this.bus); s.lanzar(t + p * 0.4, p * 1.5, this.k % 2 ? -1 : 1, this.bus);
    }
  }
}
