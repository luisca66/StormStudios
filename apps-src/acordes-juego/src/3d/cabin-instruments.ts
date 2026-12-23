// cabin-instruments.ts — Pantallas dibujadas en lienzo que la nave proyecta sobre la consola.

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

const ICE = "#e6f6fa", FAINT = "rgba(198,232,242,.6)", TICKS = 100;

/** Profundímetro: un arco de luz que se llena según la hondura, con las cifras al centro. */
export class DepthDial {
  readonly texture: THREE.CanvasTexture;
  private canvas = document.createElement("canvas");
  private ctx: CanvasRenderingContext2D;
  private key = "";
  private last: Parameters<DepthDial["draw"]> | null = null;

  constructor(private size = 512) {
    this.canvas.width = this.canvas.height = size;
    this.ctx = this.canvas.getContext("2d")!;
    this.texture = canvasTexture(this.canvas);
    void document.fonts?.ready.then(() => { this.key = ""; if (this.last) this.draw(...this.last); });
  }

  /** `at`: hondura recorrida, 0…1 sobre la escala de zonas. */
  draw(meters: number, zone: number, zoneName: string, score: number, note: string, quota: string, at: number): void {
    this.last = [meters, zone, zoneName, score, note, quota, at];
    const key = `${meters}|${zone}|${score}|${note}|${quota}|${Math.round(at * 100)}`;
    if (key === this.key) return;
    this.key = key;
    const c = this.ctx, S = this.size, R = S / 2, font = (k: number) => { c.font = `600 ${S * k}px "Barlow Condensed", sans-serif`; };
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = "#040d12"; c.fillRect(0, 0, S, S);
    c.translate(R, R);
    const polar = (a: number, r: number): [number, number] => [Math.sin(a) * r, -Math.cos(a) * r];
    for (let i = 0; i < TICKS; i++) {
      const k = (i + 0.5) / TICKS, a = dialAngle(k), lit = k <= at, color = zoneColor(Math.min(5, Math.floor(k * 5) + 1));
      c.strokeStyle = css(color, lit ? 1 : 0.24); c.lineWidth = S * 0.0085;
      c.beginPath(); c.moveTo(...polar(a, R * 0.93)); c.lineTo(...polar(a, R * (lit ? 0.8 : 0.855))); c.stroke();
    }
    // Marca de la nave sobre la escala.
    const here = dialAngle(at);
    c.fillStyle = "#ffffff"; c.beginPath(); c.moveTo(...polar(here, R * 0.775)); c.lineTo(...polar(here - 0.055, R * 0.7)); c.lineTo(...polar(here + 0.055, R * 0.7)); c.fill();
    c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.fillStyle = "#ffffff"; font(0.2); c.fillText(meters.toLocaleString("es-MX"), 0, R * 0.02);
    c.fillStyle = css(zoneColor(zone)); font(0.07); c.fillText(zoneName, 0, R * 0.2);
    c.strokeStyle = "rgba(198,232,242,.22)"; c.lineWidth = S * 0.003;
    c.beginPath(); c.moveTo(-R * 0.5, R * 0.29); c.lineTo(R * 0.5, R * 0.29); c.stroke();
    c.fillStyle = ICE; font(0.105); c.fillText(String(score), -R * 0.28, R * 0.52); c.fillText(quota, R * 0.28, R * 0.52);
    c.fillStyle = FAINT; font(0.058); c.fillText(t("hud.score"), -R * 0.28, R * 0.65); c.fillText(t("hud.light"), R * 0.28, R * 0.65);
    if (note) { c.fillStyle = "#ffd98f"; font(0.066); c.fillText(note, 0, R * 0.84); }
    this.texture.needsUpdate = true;
  }
}

/** Cinta de rumbo: los 360° del horizonte en una franja que se desliza. */
export function headingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas"); canvas.width = 2048; canvas.height = 128;
  const c = canvas.getContext("2d")!;
  c.fillStyle = "#000"; c.fillRect(0, 0, 2048, 128);
  c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#fff";
  for (let i = 0; i < 72; i++) c.fillRect((i / 72) * 2048 - 1.5, 88, 3, i % 6 ? 14 : 28);
  const labels = ["N", "30", "60", "E", "120", "150", "S", "210", "240", "W", "300", "330"];
  // N se dibuja también al final: su mitad izquierda cae en el otro extremo de la franja.
  [...labels, "N"].forEach((label, i) => {
    c.font = `600 ${label.length === 1 ? 74 : 52}px "Barlow Condensed", sans-serif`;
    c.fillText(label, (i / 12) * 2048, 46);
  });
  const texture = canvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
}

export const worldFraction = (y: number): number => THREE.MathUtils.clamp(y / WORLD.bottomY, 0, 1);
