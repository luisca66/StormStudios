// cabin-instruments.ts — Carátulas dibujadas en lienzo que viven dentro de los relojes de latón.

import * as THREE from "three";
import { FAMILY_GLOW, WORLD, ZONES } from "@/config";
import { t } from "@/i18n";

const css = (hex: number, a = 1) => `rgba(${(hex >> 16) & 255},${(hex >> 8) & 255},${hex & 255},${a})`;
export const zoneColor = (zone: number): number => FAMILY_GLOW[ZONES[Math.max(0, Math.min(4, zone - 1))].families[0]];

/** Barrido de la aguja: 0 = superficie, 1 = fondo de la fosa. */
export const dialAngle = (k: number): number => THREE.MathUtils.degToRad(-135 + 270 * k);

export function canvasTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.anisotropy = 8;
  return texture;
}

/** Profundímetro: escala por zonas en el borde y cifras de la inmersión al centro. */
export class DepthDial {
  readonly texture: THREE.CanvasTexture;
  private canvas = document.createElement("canvas");
  private face = document.createElement("canvas");
  private ctx: CanvasRenderingContext2D;
  private key = "";

  constructor(private size = 512) {
    this.canvas.width = this.canvas.height = this.face.width = this.face.height = size;
    this.ctx = this.canvas.getContext("2d")!;
    this.texture = canvasTexture(this.canvas);
    this.paintFace();
    void document.fonts?.ready.then(() => { this.paintFace(); this.key = ""; });
  }

  private paintFace(): void {
    const c = this.face.getContext("2d")!, S = this.size, R = S / 2;
    c.setTransform(1, 0, 0, 1, 0, 0);
    const bg = c.createRadialGradient(R, R * 0.8, 0, R, R, R);
    bg.addColorStop(0, "#0d2027"); bg.addColorStop(0.75, "#071318"); bg.addColorStop(1, "#02070a");
    c.fillStyle = bg; c.fillRect(0, 0, S, S);
    c.translate(R, R);
    const polar = (a: number, r: number): [number, number] => [Math.sin(a) * r, -Math.cos(a) * r];
    ZONES.forEach((zone, i) => {
      c.strokeStyle = css(zoneColor(zone.index), 0.85); c.lineWidth = S * 0.012;
      c.beginPath(); c.arc(0, 0, R * 0.89, dialAngle(i / 5) - Math.PI / 2 + 0.02, dialAngle((i + 1) / 5) - Math.PI / 2 - 0.02); c.stroke();
    });
    for (let i = 0; i <= 50; i++) {
      const a = dialAngle(i / 50), major = i % 10 === 0;
      c.strokeStyle = major ? "#f6e6c4" : "rgba(246,230,196,.45)"; c.lineWidth = major ? S * 0.007 : S * 0.0035;
      c.beginPath(); c.moveTo(...polar(a, R * 0.84)); c.lineTo(...polar(a, R * (major ? 0.75 : 0.795))); c.stroke();
    }
    c.fillStyle = "#f6e6c4"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `600 ${S * 0.066}px "Barlow Condensed", sans-serif`;
    [0, ...ZONES.map((z) => z.metersBottom)].forEach((m, i) => i % 5 && c.fillText(m >= 1000 ? `${m / 1000}k` : String(m), ...polar(dialAngle(i / 5), R * 0.62)));
  }

  draw(meters: number, zone: number, zoneName: string, score: number, note: string, quota: string): void {
    const key = `${meters}|${zone}|${score}|${note}|${quota}`;
    if (key === this.key) return;
    this.key = key;
    const c = this.ctx, S = this.size, R = S / 2;
    c.drawImage(this.face, 0, 0);
    c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.fillStyle = css(zoneColor(zone)); c.shadowColor = css(zoneColor(zone)); c.shadowBlur = S * 0.03;
    c.font = `600 ${S * 0.18}px "Barlow Condensed", sans-serif`;
    c.fillText(meters.toLocaleString("es-MX"), R, R * 0.98);
    c.shadowBlur = 0;
    c.font = `600 ${S * 0.066}px "Barlow Condensed", sans-serif`; c.fillStyle = "rgba(246,230,196,.86)";
    c.fillText(zoneName, R, R * 1.15);
    c.font = `600 ${S * 0.1}px "Barlow Condensed", sans-serif`; c.fillStyle = "#fff3d8";
    c.fillText(String(score), R * 0.72, R * 1.45); c.fillText(quota, R * 1.28, R * 1.45);
    c.font = `600 ${S * 0.056}px "Barlow Condensed", sans-serif`; c.fillStyle = "rgba(246,230,196,.62)";
    c.fillText(t("hud.score"), R * 0.72, R * 1.57); c.fillText(t("hud.light"), R * 1.28, R * 1.57);
    if (note) { c.fillStyle = "#ffcf7a"; c.font = `600 ${S * 0.064}px "Barlow Condensed", sans-serif`; c.fillText(note, R, R * 1.76); }
    this.texture.needsUpdate = true;
  }
}

/** Rosa de la brújula flotante: una banda que envuelve la bola. */
export function compassTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas"); canvas.width = 1024; canvas.height = 256;
  const c = canvas.getContext("2d")!;
  c.fillStyle = "#081216"; c.fillRect(0, 0, 1024, 256);
  c.fillStyle = "#efe2c4"; c.fillRect(0, 74, 1024, 108);
  c.textAlign = "center"; c.textBaseline = "middle";
  for (let i = 0; i < 72; i++) {
    const x = (i / 72) * 1024 + 7, major = i % 6 === 0;
    c.fillStyle = "#23160c"; c.fillRect(x - 1, 74, major ? 4 : 2, major ? 26 : 14);
  }
  ["N", "30", "60", "E", "120", "150", "S", "210", "240", "W", "300", "330"].forEach((label, i) => {
    c.fillStyle = i === 0 ? "#b5341c" : "#23160c"; c.font = `700 ${label.length === 1 ? 74 : 44}px "Barlow Condensed", sans-serif`;
    c.fillText(label, (i / 12) * 1024 + 9, 142);
  });
  const texture = canvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
}

export const worldFraction = (y: number): number => THREE.MathUtils.clamp(y / WORLD.bottomY, 0, 1);
