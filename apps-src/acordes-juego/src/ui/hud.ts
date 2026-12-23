// HUD de la inmersión. En pantalla ancha los datos viven en los relojes de la cabina 3D y aquí solo
// quedan las teclas de respuesta y los avisos; en pantalla estrecha se usa un tablero compacto.

import { getLang, t } from "../i18n";
import { chordName, type ChordType } from "@/music/chords";
import { Sonar, type SonarBlip } from "./sonar";
import { INTERACTION, TIME_ATTACK_O2_START, type GameMode } from "@/config";
import type { Cockpit, CockpitLayout, ScreenRect } from "../3d/cockpit";

export class HUD {
  private sonar: Sonar;
  private answers: HTMLElement;
  private prompt: HTMLElement;
  private feedback: HTMLElement;
  private idle: HTMLElement;
  private state = { meters: 0, zone: 1, zoneName: "", score: 0, streak: 0, current: 0, total: 20, o2: TIME_ATTACK_O2_START, hull: 3 };
  private mode: GameMode = "EXPEDITION";
  private feedbackTimer = 0;
  private narrow = false;
  private idleText = "";

  constructor(private root: HTMLElement, private cockpit: Cockpit) {
    root.innerHTML = `
      <div id="hud-feedback" class="hud-feedback" role="status"></div>
      <aside class="compact">
        <canvas id="sonar-canvas" width="180" height="180"></canvas>
        <dl>
          <div><dt>${t("hud.depth")}</dt><dd id="c-depth"></dd></div>
          <div><dt>${t("hud.light")}</dt><dd id="c-quota"></dd></div>
          <div><dt>${t("hud.score")}</dt><dd id="c-score"></dd></div>
          <div><dd id="c-note"></dd></div>
        </dl>
      </aside>
      <div class="touch-controls">
        <div id="joy-zone" class="joy-zone"><div id="joy-knob" class="joy-knob"></div></div>
        <div class="vert-btns"><button id="btn-up" type="button">▲</button><button id="btn-down" type="button">▼</button></div>
      </div>
      <div class="answers">
        <p id="hud-idle" class="idle"></p>
        <div id="answer-prompt" class="answer-prompt hidden"></div>
        <div id="answer-area" class="answer-area"></div>
      </div>`;
    this.answers = this.q("#answer-area");
    this.prompt = this.q("#answer-prompt");
    this.feedback = this.q("#hud-feedback");
    this.idle = this.q("#hud-idle");
    this.sonar = new Sonar(this.q<HTMLCanvasElement>("#sonar-canvas"));
  }

  private q<T extends HTMLElement>(sel: string): T {
    const node = this.root.querySelector<T>(sel);
    if (!node) throw new Error(`HUD: falta ${sel}`);
    return node;
  }

  /** Asienta las teclas en el hueco de la consola 3D (px CSS). */
  setLayout(layout: CockpitLayout): void {
    this.narrow = layout.narrow;
    this.root.classList.toggle("narrow", layout.narrow);
    const r: ScreenRect | undefined = layout.answers;
    if (!r) return;
    for (const [k, v] of Object.entries({ x: r.x, y: r.y, w: r.width, h: r.height })) this.root.style.setProperty(`--answers-${k}`, `${v.toFixed(1)}px`);
  }

  /** Renglón propio del modo: racha, oxígeno o casco. */
  private note(): string {
    const s = this.state, streak = s.streak > 1 ? `${t("hud.streak")} ×${s.streak}` : "";
    if (this.mode === "TIME_ATTACK") return [`${t("hud.oxygen")} ${Math.ceil(s.o2)} s`, streak].filter(Boolean).join("   ");
    if (this.mode === "SURVIVAL") return [`${t("hud.hull")} ${s.hull}/3`, streak].filter(Boolean).join("   ");
    return streak;
  }

  private refresh(): void {
    const s = this.state, quota = `${Math.min(s.current, s.total)}/${s.total}`, note = this.note();
    this.cockpit.setGauges({ streak: s.streak, o2: Math.min(1, s.o2 / TIME_ATTACK_O2_START), hull: s.hull / 3 });
    if (!this.narrow) { this.cockpit.dial.draw(s.meters, s.zone, s.zoneName, s.score, note, quota, this.cockpit.depth); return; }
    this.q("#c-depth").textContent = `${s.meters.toLocaleString()} m`;
    this.q("#c-quota").textContent = quota;
    this.q("#c-score").textContent = String(s.score);
    this.q("#c-note").textContent = note;
  }

  setDepth(meters: number, zoneName: string, zone: number): void { Object.assign(this.state, { meters, zoneName, zone }); }
  setScore(score: number): void { this.state.score = score; }
  setStreak(streak: number): void { this.state.streak = streak; }
  setQuota(current: number, total: number): void {
    Object.assign(this.state, { current, total });
    this.cockpit.setQuota(Math.min(current, total), total);
  }
  setModeMeters(mode: GameMode): void { this.mode = mode; Object.assign(this.state, { o2: TIME_ATTACK_O2_START, hull: 3 }); }
  setO2(seconds: number): void { this.state.o2 = seconds; }
  setHull(remaining: number, _total: number): void { this.state.hull = remaining; }

  /** Muestra las teclas de respuesta (pool introducido o familia del eco). */
  showQuestion(options: ChordType[], onPick: (chordId: string) => void, onRelisten: () => void, familyLabel?: string): void {
    this.prompt.textContent = familyLabel ? `${t("hud.family")}: ${familyLabel}` : t("hud.answer");
    this.prompt.classList.remove("hidden");
    this.root.classList.add("asking");
    this.answers.innerHTML = "";
    const columns = options.length <= 4 ? options.length : Math.ceil(options.length / 2);
    this.answers.style.setProperty("--columns", String(columns));
    this.answers.style.setProperty("--rows", String(Math.ceil(options.length / columns)));

    const relisten = document.createElement("button");
    relisten.className = "answer-btn relisten";
    relisten.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12a7 7 0 1 0 2.2-5.1M5 4v4h4" /></svg><span>${t("hud.relisten")}</span>`;
    relisten.addEventListener("click", onRelisten);
    this.answers.appendChild(relisten);

    const lang = getLang();
    options.forEach((chord, i) => {
      const btn = document.createElement("button");
      btn.className = "answer-btn";
      btn.innerHTML = `<kbd>${i + 1}</kbd><span></span>`;
      btn.querySelector("span")!.textContent = chordName(chord, lang);
      btn.addEventListener("click", () => onPick(chord.id));
      this.answers.appendChild(btn);
    });
  }

  clearQuestion(): void {
    this.answers.innerHTML = "";
    this.prompt.classList.add("hidden");
    this.root.classList.remove("asking");
  }

  /** Tecla n (1..9) — para responder con el teclado. */
  pickByIndex(n: number): void {
    this.answers.querySelectorAll<HTMLButtonElement>(".answer-btn:not(.relisten)")[n - 1]?.click();
  }

  showFeedback(good: boolean, text: string): void {
    this.feedback.textContent = text;
    this.feedback.classList.remove("good", "bad", "show");
    void this.feedback.offsetWidth; // reinicia la entrada
    this.feedback.classList.add("show", good ? "good" : "bad");
    window.clearTimeout(this.feedbackTimer);
    this.feedbackTimer = window.setTimeout(() => this.feedback.classList.remove("show"), 2300);
  }

  /** Cada cuadro. */
  tick(dt: number, blips: SonarBlip[]): void {
    this.refresh();
    if (this.narrow) this.sonar.update(dt, blips);
    const nearest = blips.reduce<number>((best, b) => Math.min(best, b.range), Infinity);
    const near = nearest <= INTERACTION.interactMaxDistance;
    const text = near ? t("hud.idleNear") : `${t("hud.idle")}${Number.isFinite(nearest) ? ` · ${Math.round(nearest)} m` : ""}`;
    if (text !== this.idleText) { this.idleText = text; this.idle.textContent = text; this.idle.classList.toggle("near", near); }
  }
}
