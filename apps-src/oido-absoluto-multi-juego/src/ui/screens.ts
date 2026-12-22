import { GameState, GameStateManager } from "@/game/state";
import { COPY, GameCopy, getLocale } from "@/i18n";
import { WORLD_RANGES, completedInWorld, levelsOfWorld, getLevel, pitchName, pitchClassName, SequenceId } from "@/game/progression";

import { renderStatistics, downloadStatistics, sessionFigures, percentage, help } from "./statistics";

import { QUALITY_CHOICES, type QualityChoice } from "@/3d/art/quality";
import pradera from "./img/1.webp";
import oceano from "./img/2.webp";
import cosmos from "./img/3.webp";
import pantano from "./img/4.webp";
import nubes from "./img/5.webp";

export interface GraphicsControl { get(): QualityChoice; set(choice: QualityChoice): void }

const PICTURES = [pradera, oceano, cosmos, pantano, nubes];
const ICONS = {
  back: '<path d="M15 5l-7 7 7 7"/>',
  sound: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 010 6M18 6.5a8 8 0 010 11"/>',
  loop: '<path d="M5 11a6 6 0 016-5h7M15 3l3 3-3 3M19 13a6 6 0 01-6 5H6M9 21l-3-3 3-3"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  exit: '<path d="M10 5H5v14h5M14 8l4 4-4 4M18 12H9"/>',
};
const icon = (name: keyof typeof ICONS) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
const escape = (text: string) => text.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
const button = (action: string, label: string, primary = false, data = "") =>
  `<button class="${primary ? "primary" : "secondary"}-button" data-action="${action}" ${data}>${label}</button>`;
const notation = (s: GameState, c: GameCopy) => `<button class="tool notation" data-action="notation" aria-label="${c.notation}" aria-pressed="${s.accidentals === "flats"}"><span class="${s.accidentals === "sharps" ? "on" : ""}">♯</span><span class="${s.accidentals === "flats" ? "on" : ""}">♭</span></button>`;
const volume = (s: GameState, c: GameCopy) => `<label class="tool volume-control">${icon("sound")}<span class="sr-only">${c.volume}</span><input class="volume-slider" type="range" min="0" max="1" step="0.02" value="${s.volume}" style="--v:${s.volume * 100}%"></label>`;
const back = (action: string, c: GameCopy, data = "") => `<button class="secondary-button back-button" data-action="${action}" ${data}>${icon("back")}${c.back}</button>`;
const comment = (level: GameState["level"]) => escape(getLocale() === "en" ? level.commentEnglish : level.comment);
/** Las 37 alturas de E2 a E5 con las del nivel encendidas: se ve crecer el registro. */
const LOW = 40, SPAN = 36;
const register = (level: GameState["level"]) => `<svg class="register" viewBox="-1 0 ${SPAN + 2} 4" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2H${SPAN}"/>${level.pitches.map(p => `<rect x="${p.midi - LOW - 0.36}" y="0" width=".72" height="4" rx=".36"/>`).join("")}</svg>`;
const streakBar = (value: number, goal: number) => `<span class="streak-bar" aria-hidden="true">${Array.from({ length: goal }, (_, i) => `<i class="${i < value ? "on" : ""}"></i>`).join("")}</span>`;

export function mountUI(root: HTMLElement, manager: GameStateManager,
  onAnswerSelected: (correct: boolean) => void, onResetChallenge: () => void, triggerSpawn: () => void, graphics: GraphicsControl): void {
  const copy = COPY[getLocale()];
  const screenHost = document.createElement("div");
  const noticeHost = document.createElement("div");
  screenHost.className = noticeHost.className = "ui-screen-host";
  root.replaceChildren(screenHost, noticeHost);
  let shown = "";
  let noticeVisible = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const dismiss = () => {
    clearTimeout(timer);
    const state = manager.getState();
    if (!state.isPlaying || !state.feedback) return;
    const correct = state.feedback.correct;
    manager.dismissFeedback();
    if (correct) triggerSpawn(); else onResetChallenge();
  };
  manager.subscribe(state => {
    if (!state.feedback) clearTimeout(timer);
    // Keep level-list scroll position while toggling notation.
    const previous = screenHost.querySelector(".level-grid")?.scrollTop ?? 0;
    // Al repintar la misma pantalla el foco del teclado vuelve a su botón; en juego no,
    // porque la barra espaciadora es para avanzar.
    const active = document.activeElement as HTMLElement | null;
    const focus = active && screenHost.contains(active) && active.dataset.action ? { action: active.dataset.action, id: active.dataset.id } : null;
    root.dataset.screen = state.activeScreen;
    root.dataset.world = String(state.activeScreen === "level-selection" ? state.selectedWorld : state.activeScreen === "menu" ? getLevel(state.sequence, manager.continueLevel())!.world : state.scenario);
    root.classList.toggle("entering", shown !== state.activeScreen);
    screenHost.innerHTML = render(state, manager, copy, graphics);
    if (focus && shown === state.activeScreen && !state.isPlaying)
      screenHost.querySelector<HTMLElement>(`[data-action="${focus.action}"]${focus.id ? `[data-id="${focus.id}"]` : ""}`)?.focus({ preventScroll: true });
    if (shown !== state.activeScreen && state.activeScreen === "level-selection")
      screenHost.querySelector(".level-card.current")?.scrollIntoView({ block: "center" });
    const entered = shown !== state.activeScreen;
    shown = state.activeScreen;
    // Keep the notice mounted across answers so assistive technology announces it only once.
    if (noticeVisible !== state.storageWarning) {
      noticeVisible = state.storageWarning;
      noticeHost.innerHTML = noticeVisible ? `<aside class="storage-notice" role="status"><span>${copy.stats.storageWarning}</span><button class="chip" data-action="dismiss-storage-warning" aria-label="${copy.stats.dismiss}">×</button></aside>` : "";
    }
    const grid = screenHost.querySelector(".level-grid"); if (grid && !entered) grid.scrollTop = previous;
  });
  root.addEventListener("input", event => {
    const input = event.target as HTMLInputElement;
    if (!input.matches(".volume-slider")) return;
    input.style.setProperty("--v", `${Number(input.value) * 100}%`);
    manager.updateVolume(Number(input.value));
  });
  root.addEventListener("change", event => {
    const target = event.target as HTMLSelectElement;
    if (target.matches('[data-action="stats-filter"]'))
      manager.setStatsLevel(target.value === "all" ? null : Number(target.value));
    if (target.matches('[data-action="graphics"]')) graphics.set(target.value as QualityChoice);
  });
  root.addEventListener("click", event => {
    const target = (event.target as HTMLElement).closest<HTMLElement>("[data-action]");
    if (!target) return;
    const id = Number(target.dataset.id);
    switch (target.dataset.action) {
      case "statistics": manager.openStatistics(); break;
      case "stats-back": manager.closeStatistics(); break;
      case "dismiss-storage-warning": manager.dismissStorageWarning(); break;
      case "export-csv": downloadStatistics(manager, copy); break;
      case "clear-stats":
        if (window.confirm(`${copy.sequenceNames[manager.getState().sequence]}: ${copy.stats.clearConfirm}`)) manager.clearStatistics();
        break;
      case "world": manager.selectWorld(id); break;
      case "level": manager.selectLevel(id); break;
      case "scenario": manager.selectScenario(id); break;
      case "sequence": manager.selectSequence(target.dataset.id as SequenceId); break;
      case "resume": manager.selectLevel(manager.continueLevel()); break;
      case "notation": manager.toggleAccidentals(); break;
      case "warmup-note": manager.warmupNote(id); break;
      case "start": manager.confirmWarmup(); break;
      case "menu": manager.backToMenu(); break;
      case "advance": manager.advanceLevel(); break;
      case "loop": manager.toggleLoop(); break;
      case "replay": manager.replay(); break;
      case "hear-answer": manager.hearAnswer(); break;
      case "dismiss": dismiss(); break;
      case "answer": {
        if (!manager.getState().currentChallenge || manager.getState().feedback) return;
        const correct = manager.checkAnswer(id);
        onAnswerSelected(correct);
        clearTimeout(timer);
        timer = setTimeout(dismiss, correct ? 1800 : 6000);
        break;
      }
    }
  });
}

function render(s: GameState, manager: GameStateManager, c: GameCopy, graphics: GraphicsControl): string {
  if (s.activeScreen === "statistics") return renderStatistics(s, manager, c);
  const scenario = c.levels[s.scenario - 1];
  if (s.activeScreen === "menu") {
    const next = getLevel(s.sequence, manager.continueLevel())!;
    return `<main class="home">
    <div class="home-tools">${volume(s, c)}<label class="tool graphics">${c.graphics}<select data-action="graphics">${QUALITY_CHOICES.map(q => `<option value="${q}" ${graphics.get() === q ? "selected" : ""}>${c.graphicsOptions[q]}</option>`).join("")}</select></label></div>
    <section class="home-hero">
      <h1 class="wordmark">${c.appTitle}</h1><p class="lead">${c.appSubtitle}</p>
      ${s.methodCompleted ? `<p role="status" class="completion-message">${c.methodCompleted}</p>` : ""}
      <div class="home-actions">${button("resume", `${c.continueLevel} ${next.number}`, true)}${button("statistics", c.stats.title)}</div>
      <div class="sequence"><div class="segmented" role="group" aria-label="${c.sequence}">${(["Hombre", "Mujer"] as const).map(seq => `<button class="${s.sequence === seq ? "on" : ""}" data-action="sequence" data-id="${seq}" aria-pressed="${s.sequence === seq}">${c.sequenceNames[seq]}</button>`).join("")}</div>
      <p>${c.sequenceHelp}</p></div>
    </section>
    <nav class="journey" aria-label="${c.methodStages}">${c.levels.map((w, index) => {
      const id = index + 1, [first, last] = WORLD_RANGES[id], done = completedInWorld(s.progress, id);
      return `<button class="world-card ${next.world === id ? "current" : ""}" data-action="world" data-id="${id}" data-world="${id}">
        <img src="${PICTURES[index]}" alt="" draggable="false">
        <span class="world-body"><strong>${w.name}</strong><span>${w.menuSubtitle}</span>
        <span class="world-count">${c.levelsRange} ${first}–${last}<b>${done} / ${last - first + 1}</b></span></span>
        <span class="world-ticks" aria-hidden="true">${Array.from({ length: last - first + 1 }, (_, i) => `<i class="${s.progress.completed.includes(first + i) ? "on" : first + i === next.number ? "next" : ""}"></i>`).join("")}</span></button>`;
    }).join("")}</nav></main>`;
  }
  if (s.activeScreen === "level-selection") {
    const current = manager.continueLevel();
    return `<main class="screen level-screen">
    <header class="header-row">${back("menu", c)}<div class="header-tools">${notation(s, c)}${button("statistics", c.stats.title)}</div></header>
    <div><h1 class="title">${c.levels[s.selectedWorld - 1].name}</h1><p class="subtitle">${c.levels[s.selectedWorld - 1].menuSubtitle} ${c.sequence}: ${c.sequenceNames[s.sequence]}.</p></div>
    <section class="level-grid" aria-label="${c.chooseLevel}">${levelsOfWorld(s.sequence, s.selectedWorld).map(level => {
      const done = s.progress.completed.includes(level.number), streak = s.progress.streaks[level.number] ?? 0;
      return `<button class="level-card ${done ? "completed" : ""} ${level.number === current ? "current" : ""}" data-action="level" data-id="${level.number}" aria-label="${c.levelShort} ${level.number}${done ? `, ${c.completedMark}` : ""}. ${comment(level)}">
      <span class="level-number">${level.number}</span>
      <span class="level-body"><span class="level-comment">${comment(level)}</span>
      <span class="level-notes">${level.pitches.map(p => `<span>${escape(pitchName(p, s.accidentals))}</span>`).join(" ")}</span>${register(level)}</span>
      <span class="level-state">${done ? icon("check") : streak ? `${streak} / ${level.requiredStreak}` : ""}</span></button>`;
    }).join("")}</section></main>`;
  }
  if (s.activeScreen === "warmup") return `<main class="screen warmup-screen">
    <header class="header-row">${back("world", c, `data-id="${s.level.world}"`)}<div class="header-tools">${volume(s, c)}${notation(s, c)}</div></header>
    <div><h1 class="title">${c.levelShort} ${s.levelNumber}</h1><p class="subtitle">${comment(s.level)}</p></div>
    <section><h2>${c.warmupTitle}</h2><p class="subtitle">${c.warmupCopy}</p>
    <div class="keyboard-row ${s.level.pitches.length > 14 ? "many" : ""}">${s.level.pitches.map((pitch, index) => `<button class="key-btn" data-action="warmup-note" data-id="${index}">${escape(pitchName(pitch, s.accidentals))}</button>`).join("")}</div></section>
    <section><h2 id="scenario-title">${c.chooseScenario}</h2>
    <div class="scenario-options" role="group" aria-labelledby="scenario-title">${c.levels.map((item, index) => `<button class="scenario ${s.scenario === index + 1 ? "on" : ""}" data-action="scenario" data-id="${index + 1}" data-world="${index + 1}" aria-pressed="${s.scenario === index + 1}"><img src="${PICTURES[index]}" alt="" draggable="false"><span>${item.name}</span></button>`).join("")}</div></section>
    ${button("start", c.startGame, true)}</main>`;
  if (s.activeScreen === "victory") {
    const next = getLevel(s.sequence, s.levelNumber + 1);
    const nextLabel = next ? `${c.nextLevel}: ${next.number}` : c.finishMethod;
    return `<main class="screen victory-screen">${streakBar(s.level.requiredStreak, s.level.requiredStreak)}<h1 class="title">${c.victoryTitle}</h1><p class="lead">${c.levelShort} ${s.levelNumber}, ${scenario.name}. ${c.victoryBody}</p>
    <section class="stats-card"><div class="metric-heading"><h2>${c.stats.sessionSummary}</h2>${help(c.stats.sessionSummary, c.stats.helpSession, c)}</div>${sessionFigures(s.sessionSummary, c)}</section>
    ${button("advance", nextLabel, true)}<div class="victory-actions">${button("world", c.chooseLevel, false, `data-id="${s.level.world}"`)}${button("menu", c.mainMenu)}</div></main>`;
  }
  const feedback = s.feedback;
  return `<div class="hud-wrapper"><div class="hud-top">
    <div class="hud-streak"><div class="metric-heading"><span>${c.streak}</span><strong class="hud-value">${s.streak} / ${s.level.requiredStreak}</strong>${help(c.streak, c.stats.helpStreak, c)}</div>${streakBar(s.streak, s.level.requiredStreak)}
      <div class="hud-session">${c.stats.currentSession}: <strong>${percentage(s.sessionSummary?.percentage)}</strong>${help(c.stats.currentSession, c.stats.helpSession, c)}</div></div>
    <div class="hud-where"><strong>${c.levelShort} ${s.levelNumber}</strong><span>${scenario.name}</span></div>
    <p class="hud-instruction">${c.instructions[s.scenario - 1]}</p></div>
    ${s.isGateUnlocked ? `<p class="portal-message" role="status">${c.portal}</p>` : ""}
    <div class="hud-bottom">${s.currentChallenge && !feedback ? `<section class="answer-panel"><h2>${c.heardQuestion}</h2><div class="answer-grid">${s.level.answerClasses.map(pc => `<button class="answer-btn" data-action="answer" data-id="${pc}">${escape(pitchClassName(pc, s.accidentals))}</button>`).join("")}</div>${button("replay", c.replay)}</section>` : ""}
    <div class="game-toolbar">${volume(s, c)}${notation(s, c)}
    <button class="tool" data-action="loop" aria-pressed="${s.loopNote}">${icon("loop")}${c.loop}: ${s.loopNote ? c.on : c.off}</button>
    <button class="tool" data-action="menu">${icon("exit")}${c.exitToMenu}</button></div></div>
    ${feedback ? `<div class="feedback-toast ${feedback.correct ? "good" : "bad"}" role="${feedback.correct ? "status" : "alertdialog"}" aria-label="${feedback.correct ? c.correct : c.wrong}"><strong class="feedback-text">${feedback.correct ? c.correct : c.wrong}</strong>
      ${feedback.correct ? `<p>${c.correctSub}</p>` : `<p>${c.correctNote} <strong>${escape(pitchName(feedback.question.pitch, s.accidentals))}</strong> (${c.instruments[feedback.question.timbre]}), ${feedback.distance.semitones} ${feedback.distance.semitones === 1 ? c.semitone : c.semitones} ${feedback.distance.direction > 0 ? "↑" : feedback.distance.direction < 0 ? "↓" : ""}</p><div class="feedback-actions">${button("hear-answer", c.hearAnswer)}${button("dismiss", c.continue, true)}</div>`}</div>` : ""}
    <canvas id="radar-canvas" width="144" height="144"></canvas></div>`;
}
