// Afinador (PLAN §12): arco graduado que se redibuja cada cuadro con getCurrentState().
// La aguja es una llama; el arco se llena de luz mientras se sostiene la nota.

import type { PitchState } from "@/audio/mic";
import { TUNER_GREEN_ZONE_CENTS, TUNER_NEEDLE_LERP } from "@/config";
import { midiToNote } from "@/music/theory";
import { t } from "../i18n";

export interface TunerRenderInput {
  state: PitchState;
  listening: boolean; // false → reposo (sin target)
  familyColor: string; // tinte cuando isOnPitch
  showNames: boolean; // OFF: no revelar nota/Hz (decisión §2.12 / §12)
  targetMidi: number; // para nombrar la nota detectada más cercana al target
}

const SCALE_CENTS = 50; // escala visible −50…+50
const HALF_ANGLE = 0.42, CREAM = "255,243,223", FONT = '"Asap Condensed", "Arial Narrow", sans-serif';

export class TunerView {
  private readonly ctx: CanvasRenderingContext2D;
  private needleCents = 0; // aguja suavizada (lerp exponencial)
  private readonly w: number;
  private readonly h: number;

  constructor(canvas: HTMLCanvasElement) {
    const dpr = Math.max(1.5, window.devicePixelRatio || 1);
    this.w = canvas.width; this.h = canvas.height;
    canvas.style.width = `${this.w}px`; canvas.style.height = `${this.h}px`;
    canvas.width = Math.round(this.w * dpr); canvas.height = Math.round(this.h * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D no disponible");
    ctx.scale(dpr, dpr);
    this.ctx = ctx;
  }

  render({ state, listening, familyColor, showNames, targetMidi }: TunerRenderInput): void {
    const { ctx, w, h } = this, voiced = listening && state.frequency > 0;
    // Aguja: sin voz cae al centro atenuada (§12).
    const goal = voiced ? Math.max(-SCALE_CENTS, Math.min(SCALE_CENTS, state.centsOff)) : 0;
    this.needleCents += (goal - this.needleCents) * TUNER_NEEDLE_LERP;
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = "round"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";

    const cx = w / 2, R = 440, cy = 26 + R, angle = (c: number) => -Math.PI / 2 + (c / SCALE_CENTS) * HALF_ANGLE;
    const at = (c: number, r: number): [number, number] => [cx + Math.cos(angle(c)) * r, cy + Math.sin(angle(c)) * r];
    const arc = (a: number, b: number, r: number) => { ctx.beginPath(); ctx.arc(cx, cy, r, angle(a), angle(b)); ctx.stroke(); };

    ctx.strokeStyle = `rgba(${CREAM},0.4)`; ctx.lineWidth = 1; arc(-SCALE_CENTS, SCALE_CENTS, R);
    // Zona afinada [tunable solo visual].
    ctx.strokeStyle = state.isOnPitch && voiced ? familyColor : `rgba(${CREAM},0.75)`; ctx.lineWidth = 3; arc(-TUNER_GREEN_ZONE_CENTS, TUNER_GREEN_ZONE_CENTS, R);
    ctx.font = `500 13px ${FONT}`;
    for (let c = -SCALE_CENTS; c <= SCALE_CENTS; c += 5) {
      const major = c % 25 === 0, [x0, y0] = at(c, R - 6), [x1, y1] = at(c, R - (c === 0 ? 20 : major ? 15 : 10));
      ctx.strokeStyle = `rgba(${CREAM},${major ? 0.85 : 0.38})`; ctx.lineWidth = c === 0 ? 1.8 : 1;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      if (major && c) { const [x, y] = at(c, R - 31); ctx.fillStyle = `rgba(${CREAM},0.75)`; ctx.fillText(`${c > 0 ? "+" : "−"}${Math.abs(c)}`, x, y); }
    }
    // Sostén: la luz crece desde el centro hacia ambos lados.
    if (listening && state.holdProgress > 0) {
      const reach = SCALE_CENTS * Math.min(1, state.holdProgress);
      ctx.strokeStyle = familyColor; ctx.lineWidth = 4; ctx.shadowColor = familyColor; ctx.shadowBlur = 12;
      arc(-reach, reach, R + 9); ctx.shadowBlur = 0;
    }

    // Llama-aguja.
    const [nx, ny] = at(this.needleCents, R), [tx, ty] = at(this.needleCents, R - 26);
    const color = !voiced ? `rgba(${CREAM},0.4)` : state.isOnPitch ? familyColor : "#ffb44a";
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(nx, ny); ctx.stroke();
    ctx.fillStyle = color; if (voiced) { ctx.shadowColor = color; ctx.shadowBlur = 16; }
    ctx.beginPath(); ctx.arc(nx, ny, voiced ? 6.5 : 4, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;

    // Fuera de rango grueso (> 200 cents): hacia dónde llevar la voz (§12).
    ctx.fillStyle = `rgb(${CREAM})`; ctx.font = `600 19px ${FONT}`;
    let text = listening ? t("tuner.listening") : "";
    if (voiced) {
      const c = Math.round(state.centsOff);
      // Nombre y Hz SOLO con «Mostrar nombres»: si no, sería leer la respuesta.
      if (showNames) text = `${midiToNote(targetMidi + Math.round(state.centsOff / 100))}, ${state.frequency.toFixed(1)} Hz`;
      else if (Math.abs(c) > 200) text = t(c < 0 ? "tuner.higher" : "tuner.lower");
      else text = `${c > 0 ? "+" : c < 0 ? "−" : ""}${Math.abs(c)} ¢`;
    } else ctx.fillStyle = `rgba(${CREAM},0.75)`;
    ctx.fillText(text, cx, h - 14);
  }
}
