// Bootstrap de Batisfera: i18n, menú, settings, audio y mundo 3D (F0–F2).

import * as THREE from "three";
import { t, getLang } from "./i18n";
import { Game3D } from "@/3d/renderer";
import { HUD } from "@/ui/hud";
import {
  INSTRUMENTS,
  ZONES,
  STORAGE_KEYS,
  type GameMode,
  type InstrumentChoice,
  depthMeters,
  MUSIC_FADE_IN_MS,
  MUSIC_FADE_OUT_MS,
  MUSIC_TRACK_URLS,
  MUSIC_VOLUME_SCALE,
  zoneAtY,
} from "@/config";
import { CHORD_TYPES, CHORD_BY_ID, FAMILY_NAMES, chordName } from "@/music/chords";
import { chordNotes, hasSamplesFor, noteToMidi, midiToNote } from "@/music/theory";
import { QuestionMachine } from "@/game/questions";
import { DiveState, type DiveEndReason } from "@/game/state";
import { distanceToInteractionRange, shouldCancelListening } from "@/game/listening";
import { loadBitacora, recordAttempt, saveUnlockedZone } from "@/game/persistence";
import { SPECIES } from "@/3d/creatures/species";
import { AMBIENT_BUBBLES_URL, AMBIENT_THRUSTERS_URL, FAMILY_GLOW, WORLD } from "@/config";
import { SamplePlayer, resolveInstrument } from "@/audio/samples";
import { Sfx } from "@/audio/sfx";
import { Portraits } from "@/3d/portraits";
import { fullscreenSupported, isFullscreen, onFullscreenChange, toggleFullscreen } from "@/ui/fullscreen";
import type { Creature } from "@/3d/creatures/base";
import type { Instrument } from "@/config";

interface Settings {
  instrument: InstrumentChoice;
  volume: number; // 0..1
}

const DEFAULT_SETTINGS: Settings = { instrument: "Piano", volume: 0.8 };

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.settings);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings(s: Settings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(s));
  } catch {
    // almacenamiento no disponible: seguir sin persistir
  }
}

// Zona máxima desbloqueada (persistencia completa llega en F7; aquí solo lectura segura).
function unlockedZone(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.progress);
    if (!raw) return 1;
    const parsed = JSON.parse(raw) as { unlockedZone?: number };
    const z = parsed.unlockedZone ?? 1;
    return Math.min(5, Math.max(1, z));
  } catch {
    return 1;
  }
}

// ---------- Estado del menú ----------
const settings = loadSettings();
let selectedMode: GameMode = "EXPEDITION";
let selectedStartZone = 1;

const player = new SamplePlayer();
player.setVolume(settings.volume);
const sfx = new Sfx();
sfx.setVolume(settings.volume);

// ---------- Helpers de DOM ----------
function el<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Elemento #${id} no encontrado`);
  return node as T;
}

let toastTimer = 0;
function showToast(message: string): void {
  const toast = el<HTMLDivElement>("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2200);
}

function renderChipRow<T extends string | number>(
  container: HTMLElement,
  items: { value: T; label: string; disabled?: boolean }[],
  selected: T,
  onSelect: (value: T) => void,
): void {
  container.innerHTML = "";
  for (const item of items) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip" + (item.value === selected ? " selected" : "");
    btn.textContent = item.label;
    btn.disabled = Boolean(item.disabled);
    btn.addEventListener("click", () => {
      onSelect(item.value);
      renderMenu(); // re-render para refrescar selección
    });
    container.appendChild(btn);
  }
}

function renderMenu(): void {
  const modes = el("mode-options");
  modes.innerHTML = "";
  for (const mode of ["EXPEDITION", "TIME_ATTACK", "SURVIVAL"] as GameMode[]) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mode" + (mode === selectedMode ? " selected" : "");
    btn.setAttribute("role", "radio");
    btn.setAttribute("aria-checked", String(mode === selectedMode));
    btn.innerHTML = `<b>${t(`mode.${mode}`)}</b><span>${t(`mode.${mode}.desc`)}</span>`;
    btn.addEventListener("click", () => { selectedMode = mode; renderMenu(); });
    modes.appendChild(btn);
  }

  renderChipRow<InstrumentChoice>(
    el("timbre-options"),
    ([...INSTRUMENTS, "Aleatorio"] as InstrumentChoice[]).map((i) => ({ value: i, label: t(`timbre.${i}`) })),
    settings.instrument,
    (i) => {
      settings.instrument = i;
      saveSettings(settings);
    },
  );

  // La sonda: cada zona es un tramo del cable; elegirla baja la cámara hasta ahí.
  const maxZone = unlockedZone();
  if (selectedStartZone > maxZone) selectedStartZone = maxZone;
  const line = el("zone-options");
  line.innerHTML = "";
  for (const zone of ZONES) {
    const locked = zone.index > maxZone, btn = document.createElement("button");
    btn.type = "button";
    btn.className = "depth-stop" + (zone.index === selectedStartZone ? " selected" : "");
    btn.disabled = locked;
    btn.style.setProperty("--glow", `#${FAMILY_GLOW[zone.families[0]].toString(16).padStart(6, "0")}`);
    btn.innerHTML = `<i></i><b>${t(zone.nameKey)}</b><span>${zone.metersTop.toLocaleString()}–${zone.metersBottom.toLocaleString()} m</span><em>${
      locked ? t("menu.locked") : zone.families.map((f) => FAMILY_NAMES[f][getLang()]).join(" · ")}</em>`;
    btn.addEventListener("click", () => {
      if (selectedStartZone !== zone.index) sfx.play("glide");
      selectedStartZone = zone.index;
      game.previewZone(zone.index);
      renderMenu();
    });
    line.appendChild(btn);
  }
}

// ---------- Arranque ----------
const volumeSlider = el<HTMLInputElement>("volume-slider");
volumeSlider.value = String(Math.round(settings.volume * 100));
volumeSlider.addEventListener("input", () => {
  settings.volume = Number(volumeSlider.value) / 100;
  player.setVolume(settings.volume);
  sfx.setVolume(settings.volume);
  saveSettings(settings);
});

// ---------- Mundo 3D (F2) y HUD (F3) ----------
const game = new Game3D(el<HTMLCanvasElement>("game-canvas"));
const hud = new HUD(el("hud"), game.cockpit);
hud.setLayout(game.cockpit.layout);
game.cockpit.onLayout = (layout) => hud.setLayout(layout);
game.cockpit.onLightStored = () => sfx.play("store");
game.setMenuChords((zone) => CHORD_TYPES.find((c) => c.family === ZONES[zone - 1].families[0])!);
renderMenu();

function showScreen(id: string): void {
  for (const section of document.querySelectorAll<HTMLElement>("#ui-root .screen")) {
    section.classList.toggle("hidden", section.id !== id);
    section.classList.toggle("active", section.id === id);
  }
  document.body.dataset.screen = id;
}
showScreen("menu-screen");

function returnToMenu(): void {
  cancelListening(false);
  game.leaveDive(selectedStartZone);
  player.stopLoop("bubbles");
  player.stopLoop("thrusters");
  player.stopPlaylist("music");
  thrustersActive = false;
  dive = null;
  paused = false;
  showScreen("menu-screen");
  renderMenu(); // refresca zonas desbloqueadas
}

// Inspección (?debug=1, solo dev): permite bajar a zonas cerradas sin reponer el límite.
let debugFreeDepth = false;

game.onDepth = (meters, y) => {
  hud.setDepth(meters, t(zoneAtY(y).nameKey), zoneAtY(y).index);
  if (!dive || dive.ended) return;
  dive.trackDepth(meters);

  const zone = zoneAtY(y).index;
  if (zone !== dive.zoneIndex) {
    dive.enterZone(zone);
    hud.setQuota(dive.capturesInZone, dive.quota);
    game.player.depthLimit = debugFreeDepth ? null : dive.allowedBottomY();
    cancelListening();
    showZoneTransition(zone);
  }

  if (dive.reachedBottom(y)) endDive("COMPLETE");
};

game.onFrame = (dt) => {
  hud.tick(dt, game.blips);
  if (listening && dive && !paused && !dive.ended) {
    listeningElapsedSec += dt;
    const distance = listening.position.distanceTo(game.player.position);
    if (shouldCancelListening(listeningElapsedSec, distance)) cancelListening();
  }
  // Contrarreloj: el O₂ drena solo mientras no haya pausa (F6).
  if (dive && !paused && !dive.ended && dive.mode === "TIME_ATTACK") {
    const out = dive.tickO2(dt);
    hud.setO2(dive.o2);
    if (out) endDive("O2_OUT");
  }

  if (dive && !paused && !dive.ended) {
    const moving = game.player.isMoving;
    if (moving && !thrustersActive) {
      thrustersActive = true;
      player.startLoop("thrusters", AMBIENT_THRUSTERS_URL, 1.0);
    } else if (!moving && thrustersActive) {
      thrustersActive = false;
      player.stopLoop("thrusters");
    }
  } else if (thrustersActive) {
    thrustersActive = false;
    player.stopLoop("thrusters");
  }
};

// ---------- Sesión de inmersión (F5) ----------
const questions = new QuestionMachine();
let dive: DiveState | null = null;
let paused = false;
let thrustersActive = false;

// El generador alimenta al spawner con el avance de la zona actual.
game.creatures.setAssigner((zoneIndex) => {
  if (!dive || dive.ended || paused) return null;
  // H1: el pool introducido usa el máximo histórico (no regresa al fallar).
  const q = questions.next(zoneIndex, dive.zoneIntroProgress, dive.quota);
  return q ? { chord: q.chord, rootNote: q.rootNote, isReview: q.isReview } : null;
});

// Timbre por criatura: "Aleatorio" se resuelve UNA vez por pregunta (PLAN §3.3).
const creatureInstrument = new WeakMap<Creature, Instrument>();
let listening: Creature | null = null;
let listeningElapsedSec = 0;
let chordPlaybackToken = 0;

function cancelListening(resumeMusic = true): void {
  chordPlaybackToken++;
  if (listening?.state === "LISTENING") listening.state = "IDLE";
  listening = null;
  listeningElapsedSec = 0;
  player.stopChord();
  hud.clearQuestion();
  if (resumeMusic) player.resumePlaylist("music", MUSIC_FADE_IN_MS);
}

async function playCreatureChord(creature: Creature): Promise<void> {
  player.unlock();
  const token = ++chordPlaybackToken;
  await player.pausePlaylist("music", MUSIC_FADE_OUT_MS);
  if (
    token !== chordPlaybackToken ||
    listening !== creature ||
    creature.state !== "LISTENING"
  ) return;
  let instrument = creatureInstrument.get(creature);
  if (!instrument) {
    instrument = resolveInstrument(settings.instrument);
    creatureInstrument.set(creature, instrument);
  }
  const notes = chordNotes(creature.rootNote, creature.chord);
  await player.playChord(notes, instrument);
  if (token !== chordPlaybackToken || listening !== creature) {
    player.stopChord();
    return;
  }
  creature.pulse(notes.length); // H4a: un destello por nota, escalonados
  game.sing(creature);
}

game.onCreatureTapped = (creature) => {
  if (!dive || dive.ended || paused) return;
  if (creature.state !== "IDLE" && creature.state !== "LISTENING") return;
  const distance = creature.position.distanceTo(game.player.position);
  const metersAway = distanceToInteractionRange(distance);
  if (metersAway > 0) {
    hud.showFeedback(
      false,
      t("feedback.approach").replace("{meters}", String(metersAway)),
    );
    return;
  }
  if (listening && listening !== creature && listening.state === "LISTENING") {
    cancelListening(false); // la música sigue pausada mientras cambia de criatura
  }
  listening = creature;
  listeningElapsedSec = 0;
  creature.state = "LISTENING";
  void playCreatureChord(creature); // re-click = re-escuchar, ilimitado

  const options = questions.optionsFor(
    { chord: creature.chord, rootNote: creature.rootNote, isReview: creature.isReview },
    dive.zoneIndex,
    dive.zoneIntroProgress, // H1: los botones tampoco regresan al fallar
    dive.quota,
  );
  const familyLabel = creature.isReview
    ? FAMILY_NAMES[creature.chord.family][getLang()]
    : undefined;
  hud.showQuestion(options, answerCurrent, () => {
    if (listening !== creature || creature.state !== "LISTENING") return;
    listeningElapsedSec = 0;
    void playCreatureChord(creature);
  }, familyLabel);
};

function answerCurrent(chordId: string): void {
  if (!dive || !listening || listening.state !== "LISTENING") return;
  const creature = listening;
  chordPlaybackToken++;
  listening = null;
  listeningElapsedSec = 0;
  hud.clearQuestion();
  player.stopChord();
  player.resumePlaylist("music", MUSIC_FADE_IN_MS);

  const zoneProgressBefore = dive.capturesInZone; // H1: para avisar racha perdida
  const result = dive.answer(creature.chord.id, chordId, creature.isLeviathan);
  recordAttempt(creature.chord.id, result.correct, creature.speciesId); // F7: guarda YA
  // La luz se lanza antes de contar la captura: así sabe a qué frasco va.
  if (result.correct) game.catchLight(creature);
  else {
    game.hurt(dive.mode === "SURVIVAL");
    sfx.play(dive.mode === "SURVIVAL" ? "crack" : "creak");
  }
  hud.setScore(dive.score);
  hud.setStreak(dive.streak);
  hud.setQuota(dive.capturesInZone, dive.quota);

  if (result.correct) {
    player.playCorrect();
    creature.capture();
    if (result.thermoclineOpened) {
      game.player.depthLimit = dive.allowedBottomY();
      game.environment.setThermoclineOpen(dive.zoneIndex, true);
      sfx.play("thermocline");
      hud.showFeedback(true, `${t("feedback.correct")} +${result.points} — ${t("feedback.zoneOpen")}`);
      // Solo Expedición desbloquea zonas de forma persistente (PLAN §6.4).
      if (dive.mode === "EXPEDITION") saveUnlockedZone(dive.zoneIndex + 1);
    } else {
      hud.showFeedback(true, `${t("feedback.correct")} +${result.points}`);
    }
  } else {
    player.playIncorrect();
    creature.flee(game.player.position);
    hud.showFeedback(
      false,
      `${t("feedback.wrong")} ${t("feedback.was")} ${chordName(creature.chord, getLang())}`,
    );
    if (dive.mode === "SURVIVAL") {
      hud.setHull(result.hullRemaining, 3);
      if (result.hullRemaining === 0) endDive("HULL_OUT");
    }
    // H1: si había progreso de zona y esta aún no estaba abierta, avisar el reinicio.
    if (zoneProgressBefore > 0 && !dive.isZoneOpen(dive.zoneIndex)) {
      window.setTimeout(() => {
        if (dive && !dive.ended && !paused) {
          hud.showFeedback(false, t("feedback.quotaReset"));
        }
      }, 1900);
    }
  }
}

// Teclas 1..9 responden; R re-escucha (PLAN §9).
window.addEventListener("keydown", (e) => {
  if (!dive || paused || e.target instanceof HTMLInputElement) return;
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= 9) hud.pickByIndex(n);
  if (e.key.toLowerCase() === "r" && listening) {
    listeningElapsedSec = 0;
    void playCreatureChord(listening);
  }
});

function showZoneTransition(zoneIndex: number): void {
  const zone = ZONES[zoneIndex - 1];
  el("zt-name").textContent = t(zone.nameKey);
  el("zt-meters").textContent =
    `${zone.metersTop.toLocaleString()}–${zone.metersBottom.toLocaleString()} m`;
  el("zt-family").textContent = zone.families
    .map((f) => FAMILY_NAMES[f][getLang()])
    .join(" · ");
  const section = el("zone-transition");
  section.classList.remove("hidden");
  window.setTimeout(() => section.classList.add("hidden"), 2650);
}

function startDive(): void {
  player.unlock(); // debe ejecutarse sincrónicamente dentro del gesto del botón
  sfx.unlock();
  void player.preloadEffects(); // primer gesto: desbloquea y precarga SFX
  questions.reset();
  dive = new DiveState(selectedMode, selectedStartZone);
  paused = false;
  cancelListening(false);
  game.creatures.clear();
  game.creatures.spawningEnabled = true;
  hud.clearQuestion();
  hud.setModeMeters(selectedMode);
  hud.setScore(0);
  hud.setStreak(0);
  hud.setQuota(dive.capturesInZone, dive.quota);
  game.cockpit.reset(selectedMode);
  if (selectedMode === "TIME_ATTACK") hud.setO2(dive.o2);
  if (selectedMode === "SURVIVAL") hud.setHull(3, 3);
  game.player.depthLimit = dive.allowedBottomY();
  for (let boundary = 1; boundary <= 4; boundary++) {
    game.environment.setThermoclineOpen(boundary, dive.isZoneOpen(boundary));
  }
  showScreen("hud");
  game.startDive(selectedStartZone);
  sfx.play("seal");
  showZoneTransition(selectedStartZone);
  player.startLoop("bubbles", AMBIENT_BUBBLES_URL, 0.35);
  player.startPlaylist("music", MUSIC_TRACK_URLS, MUSIC_VOLUME_SCALE);
}

function endDive(reason: DiveEndReason): void {
  if (!dive || dive.ended) return;
  dive.ended = reason;
  game.stopDive();
  player.stopLoop("bubbles");
  player.stopLoop("thrusters");
  cancelListening(false);
  player.stopPlaylist("music");
  thrustersActive = false;

  const reasonKey =
    reason === "COMPLETE" ? "summary.complete" : reason === "O2_OUT" ? "summary.o2out" : reason === "HULL_OUT" ? "summary.hullout" : "";
  el("summary-reason").textContent = reasonKey ? t(reasonKey) : "";
  el("summary-stats").innerHTML = (
    [
      [t("summary.score"), dive.score],
      [t("summary.captures"), dive.captures],
      [t("summary.accuracy"), `${dive.accuracy()}%`],
      [t("summary.bestStreak"), dive.bestStreak],
      [t("summary.maxDepth"), `${dive.maxDepthMeters.toLocaleString()} m`],
    ] as [string, string | number][]
  )
    .map(([k, v]) => `<div class="row"><span>${k}</span><b>${v}</b></div>`)
    .join("");
  showScreen("summary-screen");
}

// Pausa (Esc): congela controles; O₂ (F6) también se detendrá aquí.
game.player.onEscape = () => {
  if (!dive || dive.ended) return;
  if (paused) resumeDive();
  else pauseDive();
};

function pauseDive(): void {
  paused = true;
  game.stopDive();
  player.stopLoop("thrusters");
  thrustersActive = false;
  showScreen("pause-screen");
}

function resumeDive(): void {
  paused = false;
  showScreen("hud");
  game.player.setEnabled(true);
}

// Controles táctiles: solo en dispositivos touch (PLAN §9).
if ("ontouchstart" in window || navigator.maxTouchPoints > 0) {
  document.body.classList.add("touch");
  game.player.attachTouchControls(
    el("joy-zone"),
    el("joy-knob"),
    el("btn-up"),
    el("btn-down"),
  );
}

el("pause-resume").addEventListener("click", resumeDive);
el("pause-quit").addEventListener("click", returnToMenu);
el("home-btn").addEventListener("click", returnToMenu);

// Pantalla completa, siempre a la mano.
const fullscreenBtn = el<HTMLButtonElement>("fullscreen-btn");
const paintFullscreen = (): void => {
  const label = t(isFullscreen() ? "menu.exitFullscreen" : "menu.fullscreen");
  el("fullscreen-label").textContent = label;
  fullscreenBtn.title = label;
  fullscreenBtn.setAttribute("aria-label", label);
};
fullscreenBtn.hidden = !fullscreenSupported();
fullscreenBtn.addEventListener("click", () => { void toggleFullscreen(); fullscreenBtn.blur(); });
onFullscreenChange(paintFullscreen);
paintFullscreen();
el("summary-retry").addEventListener("click", startDive);
el("summary-menu").addEventListener("click", returnToMenu);

el("start-btn").addEventListener("click", startDive);

// ---------- Bitácora del biólogo (F7): colección = estadísticas ----------
const portraits = new Portraits(game.renderer);

function buildBitacora(): void {
  const data = loadBitacora();
  const lang = getLang();
  const grid = el("bitacora-grid");
  let captured = 0;

  grid.innerHTML = CHORD_TYPES.map((chord) => {
    const entry = data[chord.id];
    const isCaptured = (entry?.correct ?? 0) > 0;
    const isSeen = !isCaptured && (entry?.attempts ?? 0) > 0;
    if (isCaptured) captured++;

    const color = "#" + FAMILY_GLOW[chord.family].toString(16).padStart(6, "0");
    const stateClass = isCaptured ? "captured" : isSeen ? "seen" : "unseen";
    const name = isCaptured || isSeen ? chordName(chord, lang) : "???";
    const species = entry?.speciesId
      ? SPECIES.find((s) => s.id === entry.speciesId)
      : undefined;
    const detail = isCaptured
      ? `${species ? (lang === "en" ? species.en : species.es) + " · " : ""}${Math.round((entry!.correct / entry!.attempts) * 100)}%`
      : isSeen
        ? `${t("bitacora.seen")} · ${entry!.attempts} ${t("bitacora.attempts").toLowerCase()}`
        : t("bitacora.unseen");

    const portrait = isCaptured && species ? `<canvas data-species="${species.id}" data-color="${FAMILY_GLOW[chord.family]}" width="150" height="110"></canvas>` : "";
    return `<div class="bit-card ${stateClass}" style="--glow:${color}">
      <div class="specimen">${portrait}</div><b>${name}</b><span>${detail}</span>
    </div>`;
  }).join("");

  el("bitacora-count").textContent = `${captured}/${CHORD_TYPES.length}`;
  portraits.fill(grid.querySelectorAll<HTMLCanvasElement>("canvas[data-species]"));
}

el("bitacora-btn").addEventListener("click", () => {
  buildBitacora();
  showScreen("bitacora-screen");
});
el("bitacora-back").addEventListener("click", () => showScreen("menu-screen"));

// ---------- Debug (?debug=1) — verificación de F1 (PLAN §12) ----------
const debugEnabled = new URLSearchParams(window.location.search).get("debug") === "1";
if (debugEnabled) {
  const panel = el<HTMLDivElement>("debug-panel");
  panel.classList.remove("hidden");

  const addBtn = (label: string, fn: () => void) => {
    const b = document.createElement("button");
    b.textContent = label;
    b.addEventListener("click", fn);
    panel.appendChild(b);
  };

  const cmaj7 = CHORD_BY_ID["MAJOR_7"];
  addBtn("▶ Cmaj7 · Piano", () => void player.playChord(chordNotes("C4", cmaj7), "Piano"));
  addBtn("▶ Cmaj7 · Coro", () => void player.playChord(chordNotes("C4", cmaj7), "Coro"));
  addBtn("▶ F#3 Mayor · Fagot", () =>
    void player.playChord(chordNotes("F#3", CHORD_BY_ID["MAJOR"]), "Fagot"),
  );
  addBtn("✔ acierto.mp3", () => player.playCorrect());
  addBtn("✘ error.mp3", () => player.playIncorrect());

  if (import.meta.env.DEV) {
    addBtn("Ver barco hundido", () => {
      const ship = game.environment.shipwreckPosition;
      if (!ship) return;
      // Desde el centro del pozo, a 42 u del barco, mirándolo de frente.
      const out = new THREE.Vector3(ship.x, 0, ship.z).normalize();
      const eye = ship.clone().addScaledVector(out, -42);
      game.player.setPose(eye.x, ship.y + 7, eye.z, Math.atan2(-out.x, -out.z), -0.12);
    });
    let archView = 0;
    addBtn("Ver arcos de roca", () => {
      const passages = game.environment.archPassages;
      if (!passages.length) return;
      const target = passages[archView++ % passages.length];
      // Los arcos están en la zona 2: la inspección salta la termoclina cerrada.
      debugFreeDepth = true;
      game.player.depthLimit = null;
      // Desde el centro del pozo, a 40 u del ojo del arco, mirándolo de frente.
      const out = new THREE.Vector3(target.x, 0, target.z).normalize();
      const eye = target.clone().addScaledVector(out, -40);
      game.player.setPose(eye.x, target.y + 4, eye.z, Math.atan2(-out.x, -out.z), -0.08);
    });
    addBtn("Ver osamenta de ballena", () => {
      const target = game.environment.whaleFallPosition;
      if (!target) return;
      debugFreeDepth = true;
      game.player.depthLimit = null;
      // Desde el centro del pozo, a 34 u de la osamenta.
      const out = new THREE.Vector3(target.x, 0, target.z).normalize();
      const eye = target.clone().addScaledVector(out, -34);
      game.player.setPose(eye.x, target.y + 6, eye.z, Math.atan2(-out.x, -out.z), -0.1);
    });
    let beaconView = 0;
    addBtn("Ver baliza", () => {
      const beacons = game.environment.beaconPositions;
      if (!beacons.length) return;
      const target = beacons[beaconView++ % beacons.length];
      debugFreeDepth = true;
      game.player.depthLimit = null;
      // A 7 u de la baliza, a la altura de su lámpara.
      const out = new THREE.Vector3(target.x, 0, target.z).normalize();
      const eye = target.clone().addScaledVector(out, -7);
      game.player.setPose(eye.x, target.y + 1.8, eye.z, Math.atan2(-out.x, -out.z), -0.05);
    });
    addBtn("Ver chimeneas", () => {
      // Fondo de la fosa (zona 5): la chimenea alta de (14, 8) con los pináculos detrás.
      debugFreeDepth = true;
      game.player.depthLimit = null;
      const target = new THREE.Vector3(14, WORLD.bottomY + 9, 8);
      const eye = new THREE.Vector3(-8, WORLD.bottomY + 12, -10);
      const look = target.clone().sub(eye).setY(0).normalize();
      game.player.setPose(eye.x, eye.y, eye.z, Math.atan2(-look.x, -look.z), -0.08);
    });
    let coralView = 0;
    addBtn("Ver jardín de corales", () => {
      const patches = game.environment.coralPatches;
      if (!patches.length) return;
      const target = patches[coralView++ % patches.length];
      debugFreeDepth = true;
      game.player.depthLimit = null;
      // Desde el centro del pozo, a 22 u del manchón: los corales son piezas chicas.
      const out = new THREE.Vector3(target.x, 0, target.z).normalize();
      const eye = target.clone().addScaledVector(out, -22);
      game.player.setPose(eye.x, target.y + 3, eye.z, Math.atan2(-out.x, -out.z), -0.05);
    });
    addBtn("Acercar Cardumen Prisma", () => {
      const school = game.creatures.all.find((c) => c.speciesId === "school" && c.state === "IDLE");
      if (!school) { showToast("Espera a que aparezca un cardumen durante la inmersión."); return; }
      const position = game.player.position.clone().set(0, 0, -9);
      game.player.yawObject.localToWorld(position);
      school.setHome(position);
    });
    addBtn("Acercar Calamar Vela", () => {
      const squid = game.creatures.all.find((c) => c.speciesId === "squid" && c.state === "IDLE");
      if (!squid) {
        showToast("Espera a que aparezca un calamar (zonas 2–3) durante la inmersión.");
        return;
      }
      const position = game.player.position.clone().set(0, 0, -10);
      game.player.yawObject.localToWorld(position);
      squid.setHome(position);
    });
    addBtn("Acercar Rape Abisal", () => {
      const angler = game.creatures.all.find((c) => c.speciesId === "angler" && c.state === "IDLE");
      if (!angler) {
        showToast("Espera a que aparezca un rape (zonas 3–4) durante la inmersión.");
        return;
      }
      const position = game.player.position.clone().set(0, 0, -9);
      game.player.yawObject.localToWorld(position);
      angler.setHome(position);
    });
    addBtn("Acercar Pulpo Dumbo", () => {
      const dumbo = game.creatures.all.find((c) => c.speciesId === "dumbo" && c.state === "IDLE");
      if (!dumbo) {
        showToast("Espera a que aparezca un pulpo dumbo (zonas 4–5) durante la inmersión.");
        return;
      }
      const position = game.player.position.clone().set(0, 0, -8);
      game.player.yawObject.localToWorld(position);
      dumbo.setHome(position);
    });
    addBtn("Acercar Sifonóforo", () => {
      const colony = game.creatures.all.find((c) => c.speciesId === "siphonophore" && c.state === "IDLE");
      if (!colony) {
        showToast("Espera a que aparezca un sifonóforo (zonas 3–5) durante la inmersión.");
        return;
      }
      const position = game.player.position.clone().set(0, 0, -14);
      game.player.yawObject.localToWorld(position);
      colony.setHome(position);
    });
    addBtn("Acercar Leviatán", () => {
      const leviathan = game.creatures.all.find((c) => c.isLeviathan && c.state === "IDLE");
      if (!leviathan) {
        game.creatures.forceLeviathan = true;
        showToast("El próximo spawn en la Fosa (zona 5) será el Leviatán; vuelve a pulsar cuando aparezca.");
        return;
      }
      // Dentro del alcance de activación (30 u) para probar placas por nota, captura y huida.
      const position = game.player.position.clone().set(0, 0, -26);
      game.player.yawObject.localToWorld(position);
      leviathan.setHome(position);
    });
    addBtn("Acercar Medusa Luna", () => {
      const medusa = game.creatures.all.find((c) => c.speciesId === "jellyfish" && c.state === "IDLE");
      if (!medusa) {
        showToast("Espera a que aparezca una medusa durante la inmersión.");
        return;
      }
      const position = game.player.position.clone().set(0, 0, -8);
      game.player.yawObject.localToWorld(position);
      medusa.setHome(position);
    });
  }

  // Lectura de profundidad en vivo (verificación F2) — encadena sin robar el callback del HUD.
  const depthReadout = document.createElement("div");
  depthReadout.style.cssText = "color:#7dd3fc;font-family:monospace";
  panel.appendChild(depthReadout);
  const prevOnDepth = game.onDepth;
  game.onDepth = (meters, y) => {
    prevOnDepth?.(meters, y);
    depthReadout.textContent = `${meters} m (y=${y.toFixed(1)})`;
  };
}

// Expuesto para verificación en consola del navegador (criterios de aceptación F1).
declare global {
  interface Window {
    __batisfera: Record<string, unknown>;
  }
}
window.__batisfera = {
  lang: getLang(),
  noteToMidi,
  midiToNote,
  chordNotes,
  hasSamplesFor,
  CHORD_TYPES,
  CHORD_BY_ID,
  chordName,
  depthMeters,
  zoneAtY,
  player,
  resolveInstrument,
  game,
  hud,
  getDive: () => dive,
  /** Inspección: coloca la cámara en cualquier punto del pozo. */
  view: (x: number, y: number, z: number, yaw = 0, pitch = 0) => {
    debugFreeDepth = true;
    game.player.depthLimit = null;
    game.player.setPose(x, y, z, yaw, pitch);
  },
  answerCurrent,
  showToast,
};

console.log(
  `%cBATISFERA%c F0/F1 · lang=${getLang()} · ${CHORD_TYPES.length} acordes cargados`,
  "font-weight:bold;color:#7dd3fc",
  "color:inherit",
);
