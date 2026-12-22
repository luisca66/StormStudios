import "@fontsource/forum/latin-400.css";
import "@fontsource/alegreya-sans/latin-400.css";
import "@fontsource/alegreya-sans/latin-500.css";
import "@fontsource/alegreya-sans/latin-700.css";
import "./style.css";
import { ALL_DEGREES_OPTIONS, DEGREE_GLOSSARY, SCALES, TIMBRES, degreeOfPitchClass, minorChordFileName, sortDegrees, triadFiles, type Degree, type Scale, type Timbre } from "./degrees";
import { supportTimbreDir, type QuestionSample } from "./selector";
import { DEGREES, roman, suffix } from "./music";
import { drawFigure, drawSeal } from "./field";
import { Sound } from "./audio";
import { Game, GOAL, SPEEDS, TONICS, type Final, type Result, type SpeedId } from "./game";
import { World } from "./world";
import { lang, t } from "./i18n";

type Phase = "menu" | "loading" | "cadence" | "question" | "resolve" | "final" | "seals";
interface Seal { path: Degree[]; scale: Scale; points: number; medal: Final["medal"]; date: number }
const GRAINS: Record<number, string> = { 512: "262 144", 768: "589 824", 1024: "1 048 576" };

const read = <T,>(k: string, d: T): T => { try { return JSON.parse(localStorage.getItem(k) ?? "") as T; } catch { return d; } };
const store = (k: string, v: unknown): void => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };
const saved = read<Partial<{ scale: Scale; timbre: Timbre; speed: SpeedId; degrees: Degree[]; volume: number; side: number }>>("cimatica.ajustes.3", {});
const cfg = {
  scale: SCALES.includes(saved.scale!) ? saved.scale! : ("Am" as Scale), timbre: TIMBRES.includes(saved.timbre!) ? saved.timbre! : ("Piano" as Timbre),
  speed: saved.speed && saved.speed in SPEEDS ? saved.speed : ("NORMAL" as SpeedId),
  degrees: new Set<Degree>((saved.degrees ?? []).filter((d) => ALL_DEGREES_OPTIONS.includes(d))),
  volume: saved.volume ?? 80, side: saved.side && saved.side in GRAINS ? saved.side : 512,
};
/** El sello usa los últimos aciertos: con más anillos los pétalos dejan de leerse. */
const SEAL_RINGS = 7;
/** Segundos entre acordes de la cadencia. */
const CHORD_GAP = 2.3;
const persist = (): void => store("cimatica.ajustes.3", { ...cfg, degrees: [...cfg.degrees] });

const ui = document.getElementById("ui")!;
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = "", text = ""): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const btn = (text: string, cls: string, fn: () => void): HTMLButtonElement => { const b = el("button", cls, text); b.type = "button"; b.onclick = fn; return b; };

let world: World;
try {
  world = new World(document.getElementById("stage") as HTMLCanvasElement, cfg.side);
  if (!world.gl.getContext().getExtension("EXT_color_buffer_float")) throw new Error("float");
} catch (e) { ui.append(el("p", "fatal", t("noGpu"))); throw e; }

let sound: Sound | null = null;
let phase: Phase = "menu", paused = false, run = 0;
let game: Game | null = null, next: QuestionSample | null = null;
const levers = new Map<Degree, HTMLButtonElement>();
document.documentElement.lang = lang; document.title = `${t("title")} · Storm Studios`;

// Reloj propio: la pausa congela todo lo programado.
let queue: { at: number; fn: () => void }[] = [], clock = 0;
const after = (s: number, fn: () => void): void => { queue.push({ at: clock + s, fn }); };

// ------------------------------------------------------------------ Inicio
function chips<T extends string>(label: string, items: readonly T[], on: (x: T) => boolean, pick: (x: T) => void, text: (x: T) => string = (x) => t(x)): HTMLElement {
  const f = el("fieldset"); f.append(el("legend", "", label));
  const row = el("div", "chips");
  for (const x of items) { const b = btn(text(x), "chip", () => { pick(x); persist(); menu(); }); b.setAttribute("aria-pressed", String(on(x))); row.append(b); }
  f.append(row); return f;
}
function menu(): void {
  const top = ui.querySelector(".menu")?.scrollTop ?? 0;
  phase = "menu"; world.setView("menu"); ui.replaceChildren(); ui.className = "in-menu";
  const m = el("section", "menu");
  m.append(el("h1", "", t("title")), el("p", "lead", t("tagline")));
  const f = el("fieldset"); f.append(el("legend", "", t("degrees")));
  const figs = el("div", "figs");
  for (const d of ALL_DEGREES_OPTIONS) {
    const b = figure(d, 72, () => { if (cfg.degrees.has(d)) cfg.degrees.delete(d); else cfg.degrees.add(d); persist(); menu(); show(d); });
    b.setAttribute("aria-pressed", String(cfg.degrees.has(d))); b.onmouseenter = () => show(d); figs.append(b);
  }
  f.append(figs);
  const usable = [...cfg.degrees].filter((d) => !(cfg.scale === "A#m" && d === "IVly")).length;
  if (usable < 2) f.append(el("p", "warn", t("min2")));
  else if (usable < cfg.degrees.size) f.append(el("p", "warn", t("noIVly")));
  m.append(f);

  m.append(chips(t("key"), SCALES, (s) => s === cfg.scale, (s) => { cfg.scale = s; }, (s) => s));
  m.append(chips(t("timbre"), TIMBRES, (x) => x === cfg.timbre, (x) => { cfg.timbre = x; }));
  m.append(chips(t("speed"), Object.keys(SPEEDS) as SpeedId[], (x) => x === cfg.speed, (x) => { cfg.speed = x; }, (x) => Number.isFinite(SPEEDS[x].window) ? `${t(x)} ${SPEEDS[x].window.toFixed(1).replace(".0", "")} s` : t(x)));

  m.append(chips(t("grains"), Object.keys(GRAINS), (s) => +s === cfg.side, (s) => { cfg.side = +s; world.setGrains(cfg.side); }, (s) => GRAINS[+s]));
  const v = el("fieldset"), r = el("input"); v.append(el("legend", "", t("volume"))); r.type = "range"; r.min = "0"; r.max = "100"; r.value = String(cfg.volume); r.setAttribute("aria-label", t("volume"));
  r.oninput = () => { cfg.volume = +r.value; sound?.volume(cfg.volume / 100); persist(); }; v.append(r); m.append(v);

  const go = btn(t("start"), "primary", () => void begin()); go.disabled = usable < 2;
  const a = el("div", "actions"); a.append(go, btn(t("seals"), "quiet", gallery)); m.append(a, el("p", "credit", t("credit")));
  ui.append(m); m.scrollTop = top;
}
/** En el inicio, pasar por un grado muestra su figura: aprender el código sin examen. */
function show(d: Degree): void { world.sand.strike(d); world.color(DEGREES[d].color, 0.8); }

function figure(d: Degree, size: number, fn: () => void): HTMLButtonElement {
  const b = btn("", "fig", fn), c = el("canvas"), n = el("span", "rn", roman(d)), sfx = suffix(d);
  c.width = c.height = size * 2; drawFigure(c, d, DEGREES[d].color);
  if (sfx) n.append(el("sup", "", sfx));
  b.append(c, n); b.title = name(d); b.setAttribute("aria-label", name(d)); b.style.setProperty("--c", DEGREES[d].color);
  return b;
}

// ------------------------------------------------------------------ Partida
let hud: { line: HTMLElement; bar: HTMLElement; points: HTMLElement; streak: HTMLElement; tonic: HTMLButtonElement; path: HTMLElement } | null = null;

function buildHud(): void {
  ui.replaceChildren(); ui.className = "in-play"; levers.clear();
  const top = el("header", "top"), score = el("div", "score"), points = el("strong"), streak = el("strong");
  const p = el("span", "", t("points")), s = el("span", "", t("streak")); p.append(points); s.append(streak); score.append(el("span", "keyname", cfg.scale), p, s);
  const path = el("ol", "path"); for (let i = 0; i < GOAL; i++) path.append(el("li"));
  top.append(score, path, btn(t("exit"), "quiet", () => pause(true)));
  const dock = el("div", "dock"), line = el("p", "line"), bar = el("div", "bar"), row = el("div", "levers"), tools = el("div", "tools");
  line.setAttribute("aria-live", "polite"); bar.append(el("i")); bar.hidden = cfg.speed === "FREE";
  for (const d of sortDegrees(cfg.degrees)) { const b = figure(d, 76, () => answer(d)); b.append(el("kbd", "", DEGREES[d].key)); levers.set(d, b); row.append(b); }
  const rep = btn(t("repeat"), "quiet", repeat); rep.append(el("kbd", "", t("space")));
  const tonic = btn("", "quiet", tonicHelp); tools.append(rep, tonic);
  dock.append(line, bar, row, tools); ui.append(top, dock);
  hud = { line, bar, points, streak, tonic, path }; paint();
}
function paint(): void {
  if (!hud || !game) return;
  hud.points.textContent = String(game.points); hud.streak.textContent = String(game.streak);
  hud.tonic.replaceChildren(`${t("tonic")} ${game.tonics}/${TONICS}`, el("kbd", "", "T")); hud.tonic.disabled = game.tonics <= 0;
  [...hud.path.children].forEach((li, i) => { const d = game!.path[i]; (li as HTMLElement).style.background = d ? DEGREES[d].color : ""; li.classList.toggle("on", !!d); });
  for (const b of levers.values()) b.disabled = phase !== "question";
}
const say = (s: string): void => { if (hud) hud.line.textContent = s; };
const short = (d: Degree): string => roman(d) + suffix(d);
const name = (d: Degree): string => `${short(d)}, ${DEGREE_GLOSSARY[d][lang].replace(/^(II|IV|VI|VII) /, "").replace(/ \(.*\)/, "").toLowerCase()}`;

async function begin(): Promise<void> {
  sound ??= new Sound(); void sound.ctx.resume(); sound.volume(cfg.volume / 100); sound.hush();
  const id = ++run; queue = []; paused = false;
  game = new Game({ ...cfg, degrees: new Set(cfg.degrees) }); phase = "loading";
  buildHud(); say(t("loading")); world.setView("play"); world.color("#ffe9c4", 0.5);
  if (world.sand.level < 1) { world.sand.level = 1; sound.pour(); }
  world.sand.tremble = 1;
  next = game.draw();
  const dir = supportTimbreDir(cfg.timbre, next), chords = (["i", "iv", "V", "i"] as const).map((x) => triadFiles(cfg.scale, x, dir));
  try { await Promise.all([...chords.flat(), next.filePath, tonicPath(dir)].map((x) => sound!.load(x))); } catch (e) {
    console.warn(e); if (id !== run) return;
    say(t("loadError")); phase = "resolve"; after(3.5, menu); return;
  }
  if (id !== run) return;
  phase = "cadence"; say(t("cadence"));
  // Lenta y sin encimarse: cada acorde se apaga antes de que entre el siguiente.
  chords.forEach((c, i) => after(0.4 + i * CHORD_GAP, () => { void sound!.play(c, 1, i === 3 ? CHORD_GAP * 1.25 : CHORD_GAP * 0.93); world.sand.tremble = 0.9; world.glow = 0.5; }));
  after(0.4 + CHORD_GAP * 4.4, ask);
}
const tonicPath = (dir: string): string => `${dir}/Minor Chords/${minorChordFileName(cfg.scale)}`;

function ask(): void {
  if (!game || !next) return;
  const id = run, q = next;
  void sound!.load(q.filePath).then(() => {
    if (id !== run || !game) return;
    sound!.hush(); for (const b of levers.values()) b.classList.remove("yes", "no");
    // La placa se borra y tiembla sin forma: la figura nunca delata la respuesta.
    world.sand.amp = 0; world.sand.wipe = 1; world.sand.tremble = 0.6; world.color("#f2e6cf", 0.35);
    phase = "question"; game.ask(q); void sound!.play([q.filePath]);
    say(t("listen")); paint();
    next = game.draw(); void sound!.load(next.filePath).catch(() => undefined);
  }).catch((e) => { console.warn(e); if (id !== run || !game) return; next = game.draw(); after(0.5, ask); });
}
function repeat(): void { if (phase === "question" && !paused && game?.question) { sound!.hush(); void sound!.play([game.question.sample.filePath]); world.sand.tremble = 1; } }
function tonicHelp(): void {
  if (phase !== "question" || paused || !game?.question) return;
  const q = game.question.sample; if (!game.useTonic()) return;
  sound!.hush(); void sound!.play([tonicPath(supportTimbreDir(cfg.timbre, q))]); paint();
}
function answer(d: Degree): void { if (phase === "question" && !paused && game && cfg.degrees.has(d)) { const r = game.answer(d); if (r) resolve(r); } }

function resolve(r: Result): void {
  phase = "resolve"; world.plateWindow = 0; paint();
  levers.get(r.degree)?.classList.add("yes"); if (r.answered && !r.correct) levers.get(r.answered)?.classList.add("no");
  const vals = { n: r.pitchClass, d: name(r.degree) }, reveal = (d: Degree): void => { world.sand.strike(d); world.color(DEGREES[d].color, 1); };
  if (r.correct) {
    say(t("right", vals)); reveal(r.degree); world.sand.level = Math.min(1, world.sand.level + 0.03);
    if (game!.done) { after(2.4, finish); return; }
    after(game!.path.length % 5 === 0 ? 2.6 : 2.1, ask);
    if (game!.path.length % 5 === 0) after(1.5, () => say(t("gate", { n: game!.path.length })));
    return;
  }
  say(t(r.timedOut ? "timeout" : "wrong", vals));
  sound!.hush(); sound!.shatter(); world.sand.shatter(1); world.color("#ff5a3c", 1.1); world.sand.level = Math.max(0.55, world.sand.level - 0.06);
  const dir = supportTimbreDir(cfg.timbre, r.sample);
  after(1.0, () => void sound!.play([tonicPath(dir)]));
  if (r.sisters) {
    // III/IIImaj, VI/VImel y VIIST/VIIsen: se oyen y se ven las dos seguidas.
    const heard = r.answered!, other = game!.set.filter((s) => s.filePath.startsWith(`${dir}/`) && degreeOf(s) === heard);
    const oct = (p: string): string => p.slice(-5, -4), twin = other.find((s) => oct(s.filePath) === oct(r.sample.filePath)) ?? other[0];
    after(2.4, () => { sound!.hush(); void sound!.play([twin.filePath]); reveal(heard); say(t("sisters", { a: short(heard), b: short(r.degree) })); });
    after(4.2, () => { sound!.hush(); void sound!.play([r.sample.filePath]); reveal(r.degree); });
    after(6.6, ask);
  } else {
    after(2.4, () => { sound!.hush(); void sound!.play([r.sample.filePath]); reveal(r.degree); });
    after(4.8, ask);
  }
}
const degreeOf = (s: QuestionSample): Degree | undefined => degreeOfPitchClass(cfg.scale, s.pitchClass);

function finish(): void {
  const g = game!, f = g.finish(), id = run; phase = "final"; sound!.hush();
  const rings = g.path.slice(-SEAL_RINGS);
  const seals = read<Seal[]>("cimatica.sellos", []); seals.unshift({ path: rings, scale: cfg.scale, points: f.points, medal: f.medal, date: Date.now() }); store("cimatica.sellos", seals.slice(0, 60));
  ui.replaceChildren(); ui.className = "in-final"; hud = null; world.setView("seal"); world.sand.level = 1;
  world.sand.amp = 0; world.sand.wipe = 1;
  rings.forEach((d, i) => after(1.5 + i * 0.5, () => { world.sand.wipe = 0; world.sand.seal(rings, i + 1); world.sand.amp = 1; world.color(DEGREES[d].color, 0.55); }));
  after(5.2, () => { if (id === run) void sound!.play([tonicPath(supportTimbreDir(cfg.timbre, null))]); world.sand.amp = 1; });
  after(5.6, () => {
    const c = el("aside", "card"); c.append(el("h2", "", t("finalT")), el("p", "", t("finalP")), el("p", "medal " + f.medal, t(f.medal) + (f.perfect ? `, ${t("perfect")}` : "")));
    const dl = el("dl"); for (const [k, v] of [["points", f.points], ["accuracy", `${Math.round(f.accuracy * 100)} %`], ["best", f.bestStreak], ["errors", f.errors]] as const) dl.append(el("dt", "", t(k)), el("dd", "", String(v)));
    const a = el("div", "actions"); a.append(btn(t("again"), "primary", () => void begin()), btn(t("save"), "quiet", () => download(rings, cfg.scale)), btn(t("home"), "quiet", home));
    c.append(dl, a); ui.append(c);
  });
}
function download(path: Degree[], scale: Scale): void {
  const c = el("canvas"); c.width = c.height = 2000; drawSeal(c, path, { bg: "#06141a", grains: 420000 });
  c.toBlob((b) => { if (!b) return; const a = el("a"); a.href = URL.createObjectURL(b); a.download = `cimatica-${scale.replace("#", "s").replace("♭", "b")}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); });
}
function gallery(): void {
  phase = "seals"; ui.replaceChildren(); ui.className = "in-seals";
  const g = el("section", "gallery"), list = read<Seal[]>("cimatica.sellos", []), h = el("div", "head"); h.append(el("h2", "", t("seals")), btn(t("home"), "quiet", menu)); g.append(h);
  if (!list.length) g.append(el("p", "lead", t("empty")));
  const grid = el("div", "grid");
  for (const s of list) { const c = el("canvas"); c.width = c.height = 440; drawSeal(c, s.path); const b = btn("", "seal", () => download(s.path, s.scale)); b.title = t("save"); b.append(c, el("strong", "", s.scale), el("span", "", `${t(s.medal)} · ${s.points}`)); grid.append(b); }
  g.append(grid); ui.append(g);
}
function home(): void { run++; queue = []; paused = false; void sound?.ctx.resume(); sound?.hush(); game = null; hud = null; world.plateWindow = 0; menu(); }

function pause(on: boolean): void {
  if (on === paused || !game || !["cadence", "question", "resolve"].includes(phase)) return;
  paused = on; ui.querySelector(".veil")?.remove();
  if (!on) { void sound!.ctx.resume(); return; }
  void sound!.ctx.suspend();
  const v = el("div", "veil"), c = el("div", "card"), a = el("div", "actions"), r = btn(t("resume"), "primary", () => pause(false));
  a.append(r, btn(t("quit"), "quiet", home)); c.append(el("h2", "", t("paused")), a); v.append(c); ui.append(v); r.focus();
}
addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
  if (e.key === "Escape") { if (phase === "seals") menu(); else pause(!paused); return; }
  if (phase !== "question" || paused) return;
  const k = e.key.toUpperCase();
  if (e.code === "Space") { e.preventDefault(); repeat(); } else if (k === "T") tonicHelp();
  else for (const d of cfg.degrees) if (DEGREES[d].key === k) { e.preventDefault(); answer(d); return; }
});
document.addEventListener("visibilitychange", () => { if (document.hidden) pause(true); });

// ------------------------------------------------------------------ Reloj
function advance(dt: number, steps?: number, draw = true): void {
  if (!paused) {
    clock += dt;
    const due = queue.filter((q) => q.at <= clock).sort((a, b) => a.at - b.at); queue = queue.filter((q) => q.at > clock);
    const id = run; for (const q of due) if (id === run) q.fn();
    if (phase === "question" && game) { const r = game.tick(dt); if (r) resolve(r); }
  }
  const timed = !!game && Number.isFinite(game.window), w = timed && phase === "question" && game?.left ? game.left / game.window : 0;
  world.plateWindow = w;
  if (hud) { (hud.bar.firstElementChild as HTMLElement).style.transform = `scaleX(${w})`; hud.bar.classList.toggle("urgent", w > 0 && w < 0.3); }
  sound?.sand(phase === "question" ? 0 : Math.min(1, world.sand.amp));
  world.frame(paused ? 0 : dt, paused ? 0 : steps, draw);
}
let last = performance.now(), manual = false;
function loop(now: number): void { requestAnimationFrame(loop); if (manual) return; const dt = Math.min(1, Math.max(0, now - last) / 1000); // tiempo real aunque la gráfica se atrase
  last = now; advance(dt); }

menu(); world.sand.level = 1;
after(3.2, () => { if (phase === "menu") show("III"); });
requestAnimationFrame(loop);
if (import.meta.env.DEV) Object.assign(window, { cim: { get game() { return game; }, get phase() { return phase; }, get sound() { return sound; }, get paused() { return paused; }, world, cfg, answer, show, menu, begin,
  /** Adelanta n pasos de 1/60 s sin esperar al reloj. */
  step(n: number, draw = true) { manual = true; for (let i = 0; i < n; i++) advance(1 / 60, 1, draw || i === n - 1); }, auto() { manual = false; last = performance.now(); } } });
