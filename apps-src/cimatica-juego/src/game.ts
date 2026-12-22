// Reglas de la partida: las mismas de grados menores (20 aciertos, dos de retroceso por
// error, repetir gratis, tres tónicas, misma puntuación). Lógica pura, sin 3D ni DOM.
import { degreeOfPitchClass, type Degree, type Scale, type Timbre } from "./degrees";
import { buildQuestionSet, makeDegreeNoteSelector, type QuestionSample } from "./selector";

export type SpeedId = "FREE" | "SLOW" | "NORMAL" | "FAST" | "MASTER";
export const SPEEDS: Record<SpeedId, { window: number; mult: number }> = {
  /** Sin reloj, para principiantes: tampoco hay puntos extra por rapidez. */
  FREE: { window: Infinity, mult: 1 },
  SLOW: { window: 12.5, mult: 1 }, NORMAL: { window: 100 / 11, mult: 1.25 }, FAST: { window: 6.25, mult: 1.5 }, MASTER: { window: 4, mult: 2 },
};
export const GOAL = 20, SETBACK = 2, TONICS = 3;
const SISTER: Partial<Record<Degree, Degree>> = { III: "IIImaj", IIImaj: "III", VI: "VImel", VImel: "VI", VIIST: "VIIsen", VIIsen: "VIIST" };

export interface Config { scale: Scale; degrees: Set<Degree>; timbre: Timbre; speed: SpeedId }
export interface Result { correct: boolean; timedOut: boolean; degree: Degree; pitchClass: string; answered: Degree | null; sisters: boolean; sample: QuestionSample; lost: number }
export interface Final { points: number; errors: number; medal: "gold" | "silver" | "bronze"; perfect: boolean; bestStreak: number; accuracy: number }

export class Game {
  path: Degree[] = [];
  points = 0; streak = 0; bestStreak = 0; tonics = TONICS; errors = 0; answered = 0; hits = 0;
  left: number | null = null;
  question: { sample: QuestionSample; degree: Degree } | null = null;
  readonly stats = new Map<Degree, { hits: number; total: number }>();
  readonly set: QuestionSample[];
  private selector = makeDegreeNoteSelector();

  constructor(readonly cfg: Config) { this.set = buildQuestionSet(cfg.scale, cfg.degrees, cfg.timbre); }
  get window(): number { return SPEEDS[this.cfg.speed].window; }
  get done(): boolean { return this.path.length >= GOAL; }

  /** El sorteo de la casa: nunca sale la misma nota dos veces seguidas (regla de Luis). */
  draw(): QuestionSample { return this.selector.next(this.set)!; }
  ask(sample: QuestionSample): void {
    this.question = { sample, degree: degreeOfPitchClass(this.cfg.scale, sample.pitchClass)! };
    this.left = this.window;
  }
  /** Devuelve un resultado si el tiempo se agotó. */
  tick(dt: number): Result | null {
    if (this.left === null) return null;
    this.left -= dt;
    return this.left <= 0 ? this.answer(null) : null;
  }
  useTonic(): boolean { if (this.left === null || this.tonics <= 0) return false; this.tonics--; return true; }

  answer(d: Degree | null): Result | null {
    if (!this.question || this.left === null) return null;
    const { sample, degree } = this.question, correct = d === degree, fraction = Number.isFinite(this.window) ? Math.max(0, this.left / this.window) : 0;
    const st = this.stats.get(degree) ?? { hits: 0, total: 0 };
    st.total++; this.answered++;
    let lost = 0;
    if (correct) {
      st.hits++; this.hits++; this.streak++; this.bestStreak = Math.max(this.bestStreak, this.streak);
      this.points += Math.round((10 + 2 * this.streak + Math.round(5 * fraction)) * SPEEDS[this.cfg.speed].mult);
      this.path.push(degree);
    } else {
      this.streak = 0; this.errors++; lost = Math.min(SETBACK, this.path.length);
      this.path.length -= lost;
    }
    this.stats.set(degree, st);
    this.question = null; this.left = null;
    return { correct, timedOut: d === null, degree, pitchClass: sample.pitchClass, answered: d, sisters: !correct && d !== null && SISTER[degree] === d, sample, lost };
  }
  finish(): Final {
    const perfect = this.errors === 0 && this.tonics === TONICS;
    this.points += Math.round(100 * SPEEDS[this.cfg.speed].mult) + this.tonics * 15 + (perfect ? 150 : 0);
    return { points: this.points, errors: this.errors, medal: this.errors === 0 ? "gold" : this.errors <= 2 ? "silver" : "bronze", perfect, bestStreak: this.bestStreak, accuracy: this.hits / this.answered };
  }
}
