// main.ts — Interfaz: menú, controles de juego y avisos. El mundo lo dibuja Stage.
import "@fontsource-variable/archivo/wdth.css";
import "./styles.css";
import { AudioEngine } from "@/audio/engine";
import { MicPitchDetector } from "@/audio/pitch";
import { GameController, type GameState } from "@/game/controller";
import { GameEngine } from "@/game/engine";
import { LEVEL_INTERVALS } from "@/music/core";
import { lang, t, translateFeedback } from "@/i18n";
import { Stage } from "@/3d/stage";
import { ACCENTS } from "@/3d/worlds";
import { fullscreenSupported, isFullscreen, onFullscreenChange, toggleFullscreen } from "@/ui/fullscreen";

const INSTRUMENTS = ["Piano", "Cello", "Corno", "Coro", "Fagot", "Aleatorio"] as const;
const DIFFICULTIES = ["Lento", "Normal", "Rapido", "Maestro"] as const;
const VOICES = ["low", "high"] as const;
const LEVELS = Array.from({ length: 13 }, (_, i) => i + 1);
const SAVE_KEY = "intervalos-cantados:menu";

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const pretty = (note: string) => note.replace(/b/g, "♭").replace(/##/g, "𝄪").replace(/#/g, "♯");
/** El doble sostenido se dibuja: pocas fuentes lo traen y casi siempre sale diminuto. */
const DOUBLE_SHARP = `<svg class="ds" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" /><path class="k" d="M2.500 2.500h4.500v4.500h-4.500zM13 2.500h4.500v4.500h-4.500zM2.500 13h4.500v4.500h-4.500zM13 13h4.500v4.500h-4.500z" /></svg>`;
const interval = (key: string) => t.intervals[key as keyof typeof t.intervals] ?? key;
const icon = (d: string) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const ICONS = {
  back: "M15 5l-7 7 7 7", left: "M15 5l-7 7 7 7", right: "M9 5l7 7-7 7",
  expand: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5", shrink: "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5",
  sound: "M4 9.5v5h3.5L12 18.5v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11",
};

document.documentElement.lang = lang;
document.title = `${t.gameTitle} - Storm Studios Learning`;

$("app").innerHTML = `
  <div id="veil" class="veil on"><p>${t.loading}</p></div>
  <div id="danger" class="danger"></div>

  <section id="menu" class="menu">
    <header><h1>${t.gameTitle}</h1><p>${t.tagline}</p></header>
    <nav class="levels" aria-label="${t.selectLevel}">
      ${LEVELS.map((n) => `<button type="button" class="level" data-level="${n}" style="--c:${ACCENTS[n]}"><b>${n}</b><span>${interval(LEVEL_INTERVALS[n])}</span><i>${t.worldNames[n - 1]}</i></button>`).join("")}
    </nav>
    <div class="setup">
      <fieldset><legend>${t.voice}</legend><div class="chips" id="voices">${VOICES.map((v) => `<button type="button" data-v="${v}">${t.voices[v]}</button>`).join("")}</div></fieldset>
      <fieldset><legend>${t.instrument}</legend><div class="chips" id="instruments">${INSTRUMENTS.map((v) => `<button type="button" data-v="${v}">${t.instruments[v]}</button>`).join("")}</div></fieldset>
      <fieldset><legend>${t.enemySpeed}</legend><div class="chips" id="speeds">${DIFFICULTIES.map((v) => `<button type="button" data-v="${v}">${t.difficulties[v]}</button>`).join("")}</div></fieldset>
      <div class="mic" id="mic"><span class="dot"></span><p><b>${t.microphone}</b><span id="mic-text" role="status"></span></p><button type="button" id="mic-btn">${t.testMic}</button></div>
      <button type="button" class="play" id="start">${t.startGame}</button>
    </div>
  </section>

  <section id="hud" class="hud" hidden>
    <div class="corner left">
      <button type="button" class="tool" id="back">${icon(ICONS.back)}<span>${t.btnMenu}</span></button>
      <p class="where"><b id="where-level"></b><span id="where-count"></span></p>
    </div>
    <div class="challenge" id="challenge">
      <div class="ask"><span class="note" id="c-note">—</span><span class="arrow" id="c-arrow"></span><span class="name" id="c-name"></span>
        <button type="button" class="tool round" id="replay" title="${t.replayNote}" aria-label="${t.replayNote}">${icon(ICONS.sound)}</button></div>
      <p class="feedback" id="feedback" role="status" aria-live="polite"></p>
    </div>
    <div class="corner right">
      <dl><div><dt>${t.points}</dt><dd id="score">0</dd></div><div><dt>${t.streak}</dt><dd id="streak">0</dd></div><div><dt>${t.shields}</dt><dd class="shields" id="shields"></dd></div></dl>
    </div>
    <div class="tag" id="tag"><span></span></div>
    <div class="dock">
      <button type="button" class="aim" id="aim-l" aria-label="${t.aimLeft}" title="${t.aimLeft}">${icon(ICONS.left)}<kbd>A</kbd></button>
      <div class="console">
        <div class="tuner"><span class="end">${t.low}</span><div class="scale" id="scale"><i class="zone"></i><i class="needle" id="needle"></i></div><span class="end">${t.high}</span></div>
        <div class="charge" id="charge"><i id="charge-fill"></i><span id="charge-text"></span></div>
        <div class="keys">
          <output class="answer" id="answer" aria-label="${t.yourAnswer}">—</output>
          <div class="set">${"ABCDEFG".split("").map((k) => `<button type="button" data-key="${k}">${k}</button>`).join("")}</div>
          <div class="set acc">${[["bb", "♭♭"], ["b", "♭"], ["#", "♯"], ["##", DOUBLE_SHARP]].map(([k, l]) => `<button type="button" data-key="${k}" aria-label="${k}">${l}</button>`).join("")}</div>
          <button type="button" class="del" data-key="DELETE">${t.delete}</button>
          <button type="button" class="fire" id="fire" disabled>${t.fire}</button>
        </div>
      </div>
      <button type="button" class="aim" id="aim-r" aria-label="${t.aimRight}" title="${t.aimRight}">${icon(ICONS.right)}<kbd>D</kbd></button>
    </div>
    <div class="result" id="result" hidden role="dialog" aria-modal="true" aria-labelledby="r-title">
      <h2 id="r-title"></h2><p id="r-body"></p>
      <p class="total"><b id="r-score">0</b><span>${t.finalScore}</span></p>
      <div><button type="button" class="play" id="again">${t.playAgain}</button><button type="button" class="quiet" id="to-menu">${t.mainMenu}</button></div>
    </div>
  </section>
  <button type="button" class="tool round full" id="full" hidden></button>
`;

let answer = "";
let answerFor: unknown = null;
let screen = "";
let shownLevel = 0;

const audio = new AudioEngine();
const mic = new MicPitchDetector(audio.context());
const controller = new GameController(audio, mic);
let stage: Stage;
let engine: GameEngine;

function boot(): void {
  try {
    stage = new Stage($<HTMLCanvasElement>("view"));
  } catch (error) {
    console.error(error);
    $("veil").innerHTML = `<p>${t.noWebgl}</p>`;
    return;
  }
  engine = new GameEngine($<HTMLCanvasElement>("view"), controller, stage);
  engine.onFrame = live;
  restore();
  bind();
  controller.subscribe(render);
  if (import.meta.env.DEV) Object.assign(window, { juego: { controller, stage, engine, mic } });
}

function restore(): void {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY) ?? "{}");
    if (LEVELS.includes(s.level)) controller.selectLevel(s.level);
    if (INSTRUMENTS.includes(s.instrument)) controller.selectInstrument(s.instrument);
    if (DIFFICULTIES.includes(s.speed)) controller.selectDifficulty(s.speed);
    if (VOICES.includes(s.voice)) controller.selectVoice(s.voice);
  } catch { /* sin memoria guardada: valores de siempre */ }
}
function save(): void {
  const s = controller.getState();
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ level: s.selectedLevel, instrument: s.selectedInstrument, speed: s.difficulty, voice: s.voice })); } catch { /* navegación privada */ }
}

async function showWorld(level: number): Promise<void> {
  if (shownLevel === level) return;
  shownLevel = level;
  $("veil").classList.add("on");
  document.documentElement.style.setProperty("--accent", ACCENTS[level]);
  await new Promise((r) => setTimeout(r, 200));
  if (shownLevel !== level) return;
  if (await stage.load(level)) requestAnimationFrame(() => $("veil").classList.remove("on"));
}

async function start(): Promise<void> {
  const s = controller.getState();
  if (s.isLoadingMic) return;
  if (!s.micReady && !(await controller.initMic())) return;
  engine.reset();
  controller.startGame();
}

function bind(): void {
  document.querySelectorAll<HTMLButtonElement>(".level").forEach((b) => b.addEventListener("click", () => { controller.selectLevel(Number(b.dataset.level)); save(); }));
  $("instruments").addEventListener("click", (e) => { const v = (e.target as HTMLElement).dataset.v; if (v) { controller.selectInstrument(v); save(); } });
  $("voices").addEventListener("click", (e) => { const v = (e.target as HTMLElement).dataset.v; if (v === "low" || v === "high") { controller.selectVoice(v); save(); } });
  $("speeds").addEventListener("click", (e) => { const v = (e.target as HTMLElement).dataset.v; if (v) { controller.selectDifficulty(v); save(); } });
  $("mic-btn").addEventListener("click", () => void controller.initMic());
  $("start").addEventListener("click", () => void start());
  $("again").addEventListener("click", () => void start());
  for (const id of ["back", "to-menu"]) $(id).addEventListener("click", () => controller.setScreen("menu"));
  $("replay").addEventListener("click", () => controller.replayNote());
  $("fire").addEventListener("click", submit);
  document.querySelectorAll<HTMLButtonElement>("[data-key]").forEach((b) => b.addEventListener("click", () => type(b.dataset.key!)));
  for (const [id, key] of [["aim-l", "a"], ["aim-r", "d"]] as const) {
    const b = $(id);
    b.addEventListener("pointerdown", (e) => { b.setPointerCapture(e.pointerId); engine.hold(key, true); });
    for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(ev, () => engine.hold(key, false));
  }
  window.addEventListener("keydown", (e) => {
    const s = controller.getState(), k = e.key.toLowerCase();
    if (k === "f" && !e.repeat && !e.ctrlKey && !e.metaKey && fullscreenSupported()) { void toggleFullscreen(); return; }
    if (s.screen !== "game" || s.isGameOver || s.isLevelComplete) return;
    if (k === "a" || k === "arrowleft") $("aim-l").classList.add("on");
    if (k === "d" || k === "arrowright") $("aim-r").classList.add("on");
    if (e.key === "Backspace" || e.key === "Delete") type("DELETE");
    // Con el foco en un botón, Enter lo pulsa: aquí solo cuenta como disparo fuera de ellos.
    else if (e.key === "Enter" && !(document.activeElement instanceof HTMLButtonElement)) { e.preventDefault(); submit(); }
  });
  window.addEventListener("keyup", (e) => {
    const k = e.key.toLowerCase();
    if (k === "a" || k === "arrowleft") $("aim-l").classList.remove("on");
    if (k === "d" || k === "arrowright") $("aim-r").classList.remove("on");
  });
  const full = $("full");
  const paint = () => { const on = isFullscreen(); full.innerHTML = icon(on ? ICONS.shrink : ICONS.expand); full.title = `${on ? t.exitFullscreen : t.fullscreen} (F)`; full.setAttribute("aria-label", full.title); };
  full.hidden = !fullscreenSupported(); full.addEventListener("click", () => void toggleFullscreen()); onFullscreenChange(paint); paint();
}

function type(key: string): void {
  const s = controller.getState();
  if (s.isGameOver || s.isLevelComplete || s.missileInFlight) return;
  if (key === "DELETE") answer = "";
  else if (key.length === 1 && "ABCDEFG".includes(key)) answer = key + answer.slice(1);
  else if (answer) answer = answer[0] + key;
  paintAnswer();
}

function submit(): void {
  if (!answer) return;
  // Si el disparo falla, la respuesta se queda: ya estaba validada y sirve para repetirlo.
  controller.submitAnswer(answer);
  if (controller.getState().feedbackKind === "wrong") { const a = $("answer"); a.classList.remove("no"); void a.offsetWidth; a.classList.add("no"); }
}

function paintAnswer(): void {
  const el = $("answer"), s = controller.getState();
  if (answer.endsWith("##")) el.innerHTML = `<span>${answer[0]}${DOUBLE_SHARP}</span>`; else el.textContent = answer ? pretty(answer) : "—";
  el.classList.toggle("empty", !answer);
  $<HTMLButtonElement>("fire").disabled = !s.missileCharged || s.missileInFlight || !answer;
}

function render(s: GameState): void {
  if (s.screen !== screen) {
    screen = s.screen;
    const game = s.screen === "game";
    $("menu").hidden = game; $("hud").hidden = !game;
    document.body.classList.toggle("playing", game);
    stage.setMode(game ? "game" : "menu");
    if (game) (document.activeElement as HTMLElement | null)?.blur();
  }
  void showWorld(s.selectedLevel);
  if (s.screen === "game") renderGame(s); else renderMenu(s);
}

function renderMenu(s: GameState): void {
  document.querySelectorAll<HTMLButtonElement>(".level").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.level) === s.selectedLevel)));
  $("instruments").querySelectorAll<HTMLButtonElement>("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === s.selectedInstrument)));
  $("voices").querySelectorAll<HTMLButtonElement>("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === s.voice)));
  $("speeds").querySelectorAll<HTMLButtonElement>("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === s.difficulty)));
  const state = s.micError ? "bad" : s.isLoadingMic ? "wait" : s.micReady ? "ok" : "";
  $("mic").dataset.state = state;
  $("mic-text").textContent = s.micError ? translateFeedback(s.micError) : s.isLoadingMic ? t.micConnecting : s.micReady ? t.micOk : t.micOff;
  $("mic-btn").hidden = s.micReady || s.isLoadingMic;
  $<HTMLButtonElement>("start").disabled = s.isLoadingMic;
}

function renderGame(s: GameState): void {
  if (s.currentChallenge !== answerFor) { answerFor = s.currentChallenge; answer = ""; }
  paintAnswer();
  $("where-level").textContent = `${t.level} ${s.selectedLevel} · ${interval(LEVEL_INTERVALS[s.selectedLevel])}`;
  $("where-count").textContent = `${t.challengeCount} ${Math.min(s.currentIdx + 1, s.challenges.length)} / ${s.challenges.length}`;
  const c = s.currentChallenge, up = c?.direction === 1;
  $("challenge").classList.toggle("idle", !c);
  if (c) {
    $("c-note").textContent = pretty(c.rootDisplay);
    $("c-arrow").textContent = up ? "↑" : "↓";
    $("c-name").textContent = interval(c.intervalKey ?? LEVEL_INTERVALS[s.selectedLevel]);
    $("tag").firstElementChild!.textContent = `${pretty(c.rootDisplay)} ${up ? "↑" : "↓"} ${interval(c.intervalKey ?? LEVEL_INTERVALS[s.selectedLevel])}`;
  }
  $("score").textContent = String(s.score); $("streak").textContent = String(s.streak);
  $("shields").innerHTML = Array.from({ length: s.maxStrikes }, (_, i) => `<i class="${i < s.maxStrikes - s.strikes ? "" : "lost"}"></i>`).join("");
  $("shields").setAttribute("aria-label", `${s.maxStrikes - s.strikes} / ${s.maxStrikes}`);
  const fb = $("feedback"), text = translateFeedback(s.feedbackMessage ?? "");
  if (fb.textContent !== text) fb.textContent = text;
  fb.dataset.kind = s.feedbackKind ?? "";
  $<HTMLButtonElement>("replay").disabled = !c || s.isGameOver || s.isLevelComplete;

  const over = s.isGameOver || s.isLevelComplete, box = $("result");
  if (over && box.hidden) {
    $("r-title").textContent = s.isGameOver ? t.gameOver : t.victory;
    $("r-body").textContent = s.isGameOver ? t.defeatText : t.victoryBody(interval(LEVEL_INTERVALS[s.selectedLevel]));
    $("r-score").textContent = String(s.score);
    box.hidden = false; $("again").focus();
  } else if (!over) box.hidden = true;
  $("hud").classList.toggle("over", over);
}

/** Lo que cambia en cada cuadro: afinador, carga, etiqueta del enemigo y peligro. */
function live(): void {
  const s = controller.getState();
  const danger = $("danger");
  if (s.screen !== "game" || s.isGameOver || s.isLevelComplete) { danger.style.opacity = "0"; $("tag").style.opacity = "0"; return; }
  const m = mic.getCurrentState(), needle = $("needle"), heard = m.frequency > 0;
  const cents = heard ? Math.max(-50, Math.min(50, m.centsOff)) : 0;
  needle.style.left = `${cents + 50}%`;
  $("scale").dataset.state = !heard ? "" : m.isOnPitch ? "on" : "off";
  $("charge-fill").style.transform = `scaleX(${s.missileInFlight ? 0 : s.pitchHoldTime})`;
  $("charge").classList.toggle("full", s.missileCharged && !s.missileInFlight);
  const text = s.missileInFlight ? t.missileInFlight : s.missileCharged ? t.readyToFire : s.pitchHoldTime > 0 ? `${t.charging} ${Math.round(s.pitchHoldTime * 100)}%` : s.feedbackKind === "info" ? t.unarmed : t.chargeEmpty;
  const el = $("charge-text"); if (el.textContent !== text) el.textContent = text;
  danger.style.opacity = String(Math.max(0, engine.danger - 0.62) * 2.2);
  const p = stage.enemyOnScreen(), tag = $("tag");
  if (p && s.currentChallenge) {
    tag.style.opacity = "1"; tag.classList.toggle("locked", engine.aiming);
    tag.style.transform = `translate(${p.x.toFixed(1)}px, ${Math.max(118, p.y - p.r * 1.15 - 12).toFixed(1)}px)`;
  } else tag.style.opacity = "0";
}

// El ratón no se queda con el foco: así Enter siempre dispara, aunque se hayan pulsado letras en pantalla.
$("hud").addEventListener("mousedown", (e) => e.preventDefault());
boot();
document.addEventListener("visibilitychange", () => { if (document.hidden) controller.releaseMicrophone(); });
window.addEventListener("pagehide", () => controller.releaseMicrophone());
window.addEventListener("beforeunload", () => mic.dispose());
