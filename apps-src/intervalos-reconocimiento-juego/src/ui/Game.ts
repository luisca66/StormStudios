import { AudioEngine, type PlayMode, type Question } from '../audio/AudioEngine';
import { MenuMusic } from '../audio/MenuMusic';
import { Sfx } from '../audio/Sfx';
import { drawPortrait, type Mood } from '../art/kong';
import { COLUMNS, colorOf, INTERVAL_GROUPS, PLAY_MODES, TIMBRES } from '../game/catalog';
import { GameState, GOAL } from '../game/GameState';
import { IntervalLogic } from '../game/IntervalLogic';
import { applyStaticTranslations, intervalLabel, lang, t, type TranslationKey } from '../i18n';
import { DIVE_MS, IRIS_MS, SHOT_MS, World } from '../scene/World';
import { fullscreenSupported, toggleFullscreen } from './fullscreen';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

type Screen = 'menu' | 'game' | 'win';
/** Pausa entre la respuesta y la siguiente pregunta. */
const ROUND_MS = 1700;
const STORE = 'synth-kong:v2';
/** Volumen inicial de antes del margen contra saturación: quien no lo movió recibe el nuevo. */
const OLD_VOLUME = 0.72;

interface Saved {
  groups: string[];
  timbre: string;
  mode: string;
  volume: number;
  music: boolean;
  records: Record<string, number>;
}

function loadSaved(): Saved {
  const base: Saved = { groups: INTERVAL_GROUPS.filter((g) => g.active).map((g) => g.id), timbre: 'Piano', mode: 'harmonic', volume: 1, music: true, records: {} };
  try {
    const raw = JSON.parse(localStorage.getItem(STORE) ?? '{}') as Partial<Saved>;
    if (Array.isArray(raw.groups)) {
      const known = raw.groups.filter((id) => INTERVAL_GROUPS.some((g) => g.id === id));
      if (known.length) base.groups = known;
    }
    if ([...TIMBRES, 'Random'].includes(raw.timbre as never)) base.timbre = raw.timbre!;
    if (PLAY_MODES.includes(raw.mode as never)) base.mode = raw.mode!;
    if (typeof raw.volume === 'number' && raw.volume >= 0 && raw.volume <= 1 && raw.volume !== OLD_VOLUME) base.volume = raw.volume;
    if (typeof raw.music === 'boolean') base.music = raw.music;
    if (raw.records && typeof raw.records === 'object') base.records = raw.records;
  } catch {
    // Almacenamiento bloqueado o dañado: se juega con los valores iniciales.
  }
  return base;
}

const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

export class Game {
  private readonly world = new World($<HTMLCanvasElement>('screen'));
  private readonly saved = loadSaved();
  private audio: AudioEngine | null = null;
  private sfx: Sfx | null = null;
  private music: MenuMusic | null = null;
  private screen: Screen = 'menu';
  private state: GameState | null = null;
  private intervals: string[] = [];
  private question: Question | null = null;
  private upcoming: Question | null = null;
  private busy = false;
  private selected = 0;
  private timers = new Set<number>();
  private mood: Mood = 'idle';
  private moodUntil = 0;

  constructor() {
    applyStaticTranslations();
    this.buildMenu();
    this.buildTrack();
    this.bind();
    try {
      // El navegador puede dejarlo en pausa hasta el primer toque; ver bind().
      this.ensureAudio();
    } catch (error) {
      console.warn('[Synth-Kong] Audio no disponible:', error);
    }
    this.world.onGate = () => this.sfx?.gate();
    this.world.musicBeat = () => this.music?.beat() ?? null;
    this.show('menu');
    new ResizeObserver(() => this.layout()).observe($('app'));
    new ResizeObserver(() => this.layout()).observe(document.querySelector('.console')!);
    window.setInterval(() => this.drawPortrait(), 110);
    requestAnimationFrame(() => this.drawScope());
  }

  private ensureAudio(): AudioEngine {
    if (!this.audio) {
      this.audio = new AudioEngine(this.saved.volume);
      this.sfx = new Sfx(this.audio);
      this.music = new MenuMusic(this.audio);
    }
    return this.audio;
  }

  /** La música vive solo en la portada: nunca acompaña a los intervalos. */
  private updateMusic() {
    if (this.screen === 'menu' && this.saved.music) void this.music?.play();
    else this.music?.stop();
    $('music-button').setAttribute('aria-pressed', String(this.saved.music));
  }

  // ─── Construcción ──────────────────────────────────────────────────────

  private chip(kind: 'checkbox' | 'radio', name: string, value: string, text: string, checked: boolean, color?: string) {
    const label = document.createElement('label');
    label.className = 'chip';
    if (color) label.style.setProperty('--c', color);
    const input = document.createElement('input');
    input.type = kind;
    input.name = name;
    input.value = value;
    input.checked = checked;
    const span = document.createElement('span');
    span.textContent = text;
    label.append(input, span);
    return label;
  }

  private buildMenu() {
    $('interval-options').append(...INTERVAL_GROUPS.map((g) => this.chip('checkbox', 'groups', g.id, g.name[lang], this.saved.groups.includes(g.id), colorOf(g.intervals[0]))));
    $('timbre-options').append(...[...TIMBRES, 'Random'].map((v) => this.chip('radio', 'timbre', v, t(`timbre.${v}` as TranslationKey), this.saved.timbre === v)));
    $('mode-options').append(...PLAY_MODES.map((v) => this.chip('radio', 'mode', v, t(`playMode.${v}` as TranslationKey), this.saved.mode === v)));
    this.volumeInputs().forEach((input) => { input.value = String(this.saved.volume); });
    this.menuMessage();
  }

  private buildTrack() {
    $('route-track').append(...Array.from({ length: GOAL }, () => document.createElement('i')));
  }

  private bind() {
    $('config').addEventListener('submit', (e) => {
      e.preventDefault();
      void this.start();
    });
    $('config').addEventListener('change', () => {
      this.readConfig();
      this.menuMessage();
      this.sfx?.select();
    });
    $('replay-button').addEventListener('click', () => this.replay());
    $('menu-button').addEventListener('click', () => this.toMenu());
    $('win-menu-button').addEventListener('click', () => this.toMenu());
    $('again-button').addEventListener('click', () => void this.start());
    // Un mismo volumen con dos controles: menú y partida.
    for (const input of this.volumeInputs()) {
      input.addEventListener('input', () => {
        this.saved.volume = Number(input.value);
        this.volumeInputs().forEach((other) => { other.value = input.value; });
        this.audio?.setVolume(this.saved.volume);
        this.save();
      });
    }
    // Tras mover el volumen, las flechas vuelven a las respuestas.
    $('volume').addEventListener('change', (e) => (e.target as HTMLElement).blur());
    $('fullscreen-button').hidden = !fullscreenSupported();
    $('fullscreen-button').addEventListener('click', (e) => {
      (e.currentTarget as HTMLElement).blur();
      void toggleFullscreen();
    });
    $('music-button').addEventListener('click', (e) => {
      if (e.detail) (e.currentTarget as HTMLElement).blur(); // con teclado conserva el foco
      this.saved.music = !this.saved.music;
      this.save();
      this.updateMusic();
      void this.audio?.resume().catch(() => undefined);
    });
    window.addEventListener('keydown', (e) => this.onKey(e));
    // Primer toque: despierta la música si el navegador la tenía en pausa.
    for (const type of ['pointerup', 'keydown'] as const) {
      window.addEventListener(type, (e) => {
        const skip = e.target instanceof Element && e.target.closest('#start-button, #music-button');
        if (this.screen !== 'menu' || skip) return;
        void this.audio?.resume().catch(() => undefined);
      });
    }
    document.addEventListener('visibilitychange', () => {
      if (!this.audio) return;
      if (document.hidden) void this.audio.context.suspend();
      else void this.audio.resume();
    });
    // El «← Volver» de la barra del sitio pregunta antes de salir de una partida.
    window.addEventListener('message', (e) => {
      if (e.origin !== window.location.origin || (e.data as { type?: string } | null)?.type !== 'storm:back') return;
      if (this.screen === 'menu') window.parent.postMessage({ type: 'storm:back-exit' }, window.location.origin);
      else this.toMenu();
    });
  }

  private volumeInputs() {
    return [$<HTMLInputElement>('volume'), $<HTMLInputElement>('menu-volume')];
  }

  private readConfig() {
    const data = new FormData($<HTMLFormElement>('config'));
    this.saved.groups = data.getAll('groups').map(String);
    this.saved.timbre = String(data.get('timbre'));
    this.saved.mode = String(data.get('mode'));
    this.save();
  }

  private save() {
    try {
      localStorage.setItem(STORE, JSON.stringify(this.saved));
    } catch {
      // Sin almacenamiento solo se pierden el récord y las preferencias.
    }
  }

  private menuMessage() {
    const empty = this.saved.groups.length === 0;
    $('menu-message').textContent = t(empty ? 'menu.pick' : 'menu.help');
    $('menu-message').classList.toggle('warn', empty);
  }

  // ─── Pantallas ─────────────────────────────────────────────────────────

  private show(screen: Screen) {
    this.screen = screen;
    document.body.dataset.screen = screen;
    for (const id of ['menu', 'game', 'win'] as const) $(id).hidden = id !== screen;
    this.world.setMode(screen === 'menu' ? 'title' : screen === 'game' ? 'play' : 'win');
    this.layout();
    this.updateMusic();
  }

  private layout() {
    const app = $('app').getBoundingClientRect();
    if (this.screen === 'game') {
      const bar = document.querySelector('.console')!.getBoundingClientRect();
      this.world.setLayout(app.bottom - bar.top, null);
    } else {
      const box = $(this.screen).querySelector('.stage')!.getBoundingClientRect();
      this.world.setLayout(0, { x: box.left - app.left, y: box.top - app.top, w: box.width, h: box.height });
    }
  }

  private later(ms: number, action: () => void) {
    const id = window.setTimeout(() => {
      this.timers.delete(id);
      action();
    }, ms);
    this.timers.add(id);
  }

  private clearTimers() {
    for (const id of this.timers) clearTimeout(id);
    this.timers.clear();
  }

  private transition(action: () => void) {
    this.clearTimers();
    this.world.closeIris();
    this.later(IRIS_MS, () => {
      action();
      this.world.openIris();
    });
  }

  private async start() {
    const starting = this.screen;
    this.readConfig();
    this.menuMessage();
    if (!this.saved.groups.length) return;
    const button = $<HTMLButtonElement>('start-button');
    if (button.disabled) return;
    button.disabled = true;
    button.textContent = t('action.loading');
    try {
      const audio = this.ensureAudio();
      this.music?.stop();
      await audio.resume();
    } catch (error) {
      console.warn('[Synth-Kong] No se pudo iniciar el audio:', error);
    }
    button.disabled = false;
    button.textContent = t('action.start');
    if (this.screen !== starting) return;

    // Un Set: si dos grupos comparten 4J y 5J, no deben salir el doble.
    this.intervals = [...new Set(INTERVAL_GROUPS.filter((g) => this.saved.groups.includes(g.id)).flatMap((g) => g.intervals))];
    this.upcoming = this.newQuestion();
    this.audio?.preload(this.upcoming);
    this.sfx?.start();
    this.transition(() => {
      this.state = new GameState();
      this.buildAnswers();
      this.show('game');
      this.updateHud();
      this.callout('');
      (document.activeElement as HTMLElement | null)?.blur?.();
      this.sfx?.cruise(true);
      this.busy = true;
      this.later(IRIS_MS, () => this.nextRound());
    });
  }

  private toMenu() {
    if (this.screen === 'menu') return;
    this.busy = true;
    this.audio?.stop();
    this.sfx?.cruise(false);
    this.sfx?.select();
    this.transition(() => {
      this.state = null;
      this.question = null;
      this.show('menu');
      $('start-button').focus({ preventScroll: true });
    });
  }

  // ─── Rondas ────────────────────────────────────────────────────────────

  private newQuestion(): Question {
    const timbre = this.saved.timbre === 'Random' ? pick(TIMBRES) : this.saved.timbre;
    const family = this.saved.mode === 'random' ? pick(['harmonic', 'melodic']) : this.saved.mode;
    const mode: PlayMode = family === 'harmonic' ? 'harmonic' : pick(['melodic-asc', 'melodic-desc'] as const);
    return { ...IntervalLogic.generate(this.intervals), timbre, mode };
  }

  private buildAnswers() {
    const box = $('answers');
    box.replaceChildren();
    const columns = COLUMNS.map((c) => ({ ...c, ids: c.ids.filter((id) => this.intervals.includes(id)) })).filter((c) => c.ids.length);
    box.style.setProperty('--cols', String(columns.length));
    // En pantallas angostas, muchas columnas se reparten en dos filas.
    box.style.setProperty('--cols-narrow', String(columns.length > 6 ? Math.ceil(columns.length / 2) : columns.length));
    for (const column of columns) {
      const col = document.createElement('div');
      col.className = 'column';
      col.style.setProperty('--c', column.color);
      for (const id of column.ids) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'answer';
        button.dataset.id = id;
        button.textContent = intervalLabel(id);
        button.addEventListener('click', () => this.answer(id));
        col.append(button);
      }
      box.append(col);
    }
    this.select(0);
  }

  private answerButtons() {
    return [...document.querySelectorAll<HTMLButtonElement>('.answer')];
  }

  private select(index: number) {
    this.selected = index;
    this.answerButtons().forEach((b, i) => b.classList.toggle('selected', i === index));
  }

  private nextRound() {
    if (!this.state) return;
    this.answerButtons().forEach((b) => b.classList.remove('correct', 'wrong'));
    this.callout('');
    this.busy = false;
    this.question = this.upcoming ?? this.newQuestion();
    this.upcoming = this.newQuestion();
    this.audio?.preload(this.upcoming);
    this.world.spawnFoe(this.state.getSector());
    this.replay();
  }

  private replay() {
    const question = this.question;
    if (!question || !this.audio || this.busy) return;
    this.sfx?.duck();
    this.setMood('listen', 1900);
    void this.audio.play(question).then((ok) => {
      if (this.question !== question || this.busy) return;
      if (!ok) this.callout(t('say.nosound'), 'warn');
      else if ($('callout').classList.contains('warn')) this.callout('');
    });
  }

  private answer(id: string) {
    const { state, question } = this;
    if (!state || !question || this.busy) return;
    this.busy = true;
    const right = id === question.intervalId;
    const buttons = this.answerButtons();
    const chosen = buttons.findIndex((b) => b.dataset.id === id);
    this.select(chosen);
    buttons[chosen].classList.add(right ? 'correct' : 'wrong');
    buttons[chosen].blur();
    const color = colorOf(question.intervalId);
    if (right) {
      const streak = state.getStreak() + 1;
      this.callout(`${t('say.right')} ${intervalLabel(id)}`, 'right');
      this.sfx?.correct();
      this.sfx?.shoot();
      this.world.fire(color, streak);
      this.later(SHOT_MS, () => {
        state.submitAnswer(true, question.intervalId);
        this.world.foeHit(color, streak);
        this.world.advance(state.getSector(), streak);
        this.sfx?.explosion();
        this.sfx?.boost(streak);
        this.setMood(streak >= 3 ? 'cool' : 'happy', 1300);
        this.updateHud();
      });
    } else {
      buttons.find((b) => b.dataset.id === question.intervalId)?.classList.add('correct');
      this.callout(`${t('say.wrong')} ${intervalLabel(question.intervalId)}`, 'wrong');
      this.sfx?.wrong();
      this.world.dive();
      this.later(DIVE_MS, () => {
        state.submitAnswer(false, question.intervalId);
        this.world.shipHit(state.getSector());
        this.sfx?.explosion(true);
        this.setMood('hurt', 1100);
        this.updateHud();
      });
    }
    this.later(ROUND_MS, () => (state.hasWon() ? this.victory() : this.nextRound()));
  }

  private victory() {
    const { state } = this;
    if (!state) return;
    this.audio?.stop();
    this.sfx?.cruise(false);
    const errors = state.getErrors();
    // El récord es por combinación: no se compara una partida fácil con una difícil.
    const key = [[...this.saved.groups].sort().join('+'), this.saved.timbre, this.saved.mode].join('|');
    const previous = this.saved.records[key];
    const isRecord = previous === undefined || errors < previous;
    if (isRecord) this.saved.records[key] = errors;
    this.save();
    $('win-errors').textContent = String(errors);
    $('win-streak').textContent = String(state.getBestStreak());
    $('win-record').textContent = String(this.saved.records[key]);
    $('win-record-label').textContent = t(isRecord && previous !== undefined ? 'win.newRecord' : 'win.record');
    $('win-perfect').hidden = errors > 0;
    const trouble = state.getTrouble();
    $('win-trouble').hidden = trouble.length === 0;
    $('win-trouble-list').replaceChildren(...trouble.map(([id, n]) => {
      const li = document.createElement('li');
      li.style.setProperty('--c', colorOf(id));
      li.textContent = `${intervalLabel(id)} ×${n}`;
      return li;
    }));
    this.transition(() => {
      this.question = null;
      this.show('win');
      this.sfx?.win();
      $('win-panel').focus({ preventScroll: true });
    });
  }

  // ─── Marcadores ────────────────────────────────────────────────────────

  private updateHud() {
    if (!this.state) return;
    const sector = this.state.getSector();
    $('sector').textContent = String(sector);
    $('errors').textContent = String(this.state.getErrors());
    $('streak').textContent = String(this.state.getStreak());
    $('zone-name').textContent = t(`zone.${Math.min(4, Math.floor(sector / 4))}` as TranslationKey);
    document.querySelector('.stat-streak')!.classList.toggle('hot', this.state.getStreak() >= 3);
    [...$('route-track').children].forEach((pip, i) => {
      pip.classList.toggle('on', i < sector);
      pip.classList.toggle('here', i === sector);
    });
  }

  private callout(text: string, tone = '') {
    const el = $('callout');
    el.textContent = text;
    el.className = `callout ${tone}`;
  }

  private setMood(mood: Mood, ms: number) {
    this.mood = mood;
    this.moodUntil = performance.now() + ms;
  }

  private drawPortrait() {
    if (this.screen !== 'game') return;
    const now = performance.now();
    const frame = Math.floor(now / 110);
    if (now > this.moodUntil) this.mood = frame % 34 === 0 ? 'blink' : 'idle';
    const g = $<HTMLCanvasElement>('portrait').getContext('2d')!;
    g.fillStyle = '#2a1457';
    g.fillRect(0, 0, 64, 60);
    g.fillStyle = '#48248a';
    for (let y = frame % 6; y < 60; y += 6) g.fillRect(0, y, 64, 1);
    g.drawImage(drawPortrait(this.mood, frame), 0, 0);
  }

  /** El botón de repetir es un osciloscopio con la onda real del intervalo. */
  private readonly wave = new Uint8Array(1024);
  private drawScope() {
    requestAnimationFrame(() => this.drawScope());
    if (this.screen !== 'game') return;
    const canvas = $<HTMLCanvasElement>('scope');
    const g = canvas.getContext('2d')!;
    const { width: w, height: h } = canvas;
    g.fillStyle = '#06201f';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#0e4358';
    for (let x = 9; x < w; x += 10) g.fillRect(x, 0, 1, h);
    for (let y = 7; y < h; y += 8) g.fillRect(0, y, w, 1);
    if (this.audio) this.audio.analyser.getByteTimeDomainData(this.wave);
    else this.wave.fill(128);
    let previous = h / 2;
    for (let x = 0; x < w; x++) {
      const v = (this.wave[Math.floor((x / w) * 900)] - 128) / 128;
      const y = Math.max(1, Math.min(h - 2, Math.round(h / 2 + v * h * 0.95)));
      g.fillStyle = '#b6f7dd';
      g.fillRect(x, Math.min(y, previous), 1, Math.max(1, Math.abs(y - previous)));
      g.fillStyle = '#4fd9bd';
      g.fillRect(x, Math.max(y, previous) + 1, 1, 1);
      previous = y;
    }
  }

  // ─── Teclado ───────────────────────────────────────────────────────────

  private onKey(e: KeyboardEvent) {
    if (this.screen !== 'game' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Space') {
      // Espacio siempre repite, aunque haya otro botón con el foco.
      e.preventDefault();
      if (!e.repeat) this.replay();
      return;
    }
    const focused = document.activeElement;
    if (e.code === 'Enter' || e.code === 'NumpadEnter') {
      if (focused instanceof HTMLButtonElement) return; // el botón enfocado con Tab responde solo
      e.preventDefault();
      if (!e.repeat) this.answerButtons()[this.selected]?.click();
      return;
    }
    if (focused === $('volume')) return;
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.code];
    if (!step) return;
    e.preventDefault();
    if (!this.busy) this.moveSelection(step[0], step[1]);
  }

  private moveSelection(dx: number, dy: number) {
    const buttons = this.answerButtons();
    const columns = [...$('answers').children].map((c) => [...c.children] as HTMLButtonElement[]);
    const current = buttons[this.selected];
    const col = columns.findIndex((c) => c.includes(current));
    const row = columns[col].indexOf(current);
    if (dx) this.row = columns[col].length > 1 ? row : this.row;
    const target = dx
      ? columns[(col + dx + columns.length) % columns.length]
      : columns[col];
    const next = dx ? target[Math.min(this.row, target.length - 1)] : target[(row + dy + target.length) % target.length];
    if (dy) this.row = target.indexOf(next);
    this.select(buttons.indexOf(next));
  }
  /** Fila recordada al cruzar columnas de un solo botón. */
  private row = 0;
}
