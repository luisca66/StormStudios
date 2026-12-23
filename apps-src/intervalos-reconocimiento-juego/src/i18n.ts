const TRANSLATIONS = {
  es: {
    'meta.title': 'Synth-Kong',
    'app.subtitle': 'Escucha. Reconoce. Dispara.',
    'config.intervals': 'Intervalos',
    'config.timbre': 'Instrumento',
    'config.playMode': 'Cómo suenan',
    'timbre.Piano': 'Piano',
    'timbre.Coro': 'Coro',
    'timbre.Corno': 'Corno',
    'timbre.Cello': 'Cello',
    'timbre.Fagot': 'Fagot',
    'timbre.Random': 'Aleatorio',
    'playMode.harmonic': 'Armónico',
    'playMode.melodic': 'Melódico',
    'playMode.random': 'Aleatorio',
    'action.start': 'Iniciar partida',
    'action.loading': 'Cargando…',
    'action.menu': 'Menú',
    'action.again': 'Jugar otra vez',
    'action.replay': 'Repetir',
    'action.fullscreen': 'Pantalla completa',
    'action.music': 'Música del menú',
    'key.space': 'Espacio',
    'hud.sector': 'Sector',
    'hud.errors': 'Errores',
    'hud.streak': 'Racha',
    'hud.volume': 'Volumen',
    'hud.answers': 'Respuestas',
    'zone.0': 'Ciudad Neón',
    'zone.1': 'Mar de Cristal',
    'zone.2': 'Cinturón de Rocas',
    'zone.3': 'Nebulosa Fuzz',
    'zone.4': 'Selva Orbital',
    'say.right': '¡Correcto!',
    'say.wrong': 'Era',
    'say.nosound': 'No se pudo cargar el sonido. Pulsa Repetir para intentarlo de nuevo.',
    'menu.pick': 'Elige al menos un grupo de intervalos.',
    'menu.help': 'Flechas y Enter para responder. Espacio para repetir.',
    'credit': 'Desarrollado por Luis Cárdenas para Storm Studios Learning',
    'win.title': '¡Llegaste al planeta!',
    'win.perfect': 'Aterrizaje perfecto',
    'win.errors': 'Errores',
    'win.streak': 'Mejor racha',
    'win.record': 'Tu récord',
    'win.newRecord': '¡Nuevo récord!',
    'win.trouble': 'Para repasar',
  },
  en: {
    'meta.title': 'Synth-Kong',
    'app.subtitle': 'Listen. Recognize. Fire.',
    'config.intervals': 'Intervals',
    'config.timbre': 'Instrument',
    'config.playMode': 'How they sound',
    'timbre.Piano': 'Piano',
    'timbre.Coro': 'Choir',
    'timbre.Corno': 'Horn',
    'timbre.Cello': 'Cello',
    'timbre.Fagot': 'Bassoon',
    'timbre.Random': 'Random',
    'playMode.harmonic': 'Harmonic',
    'playMode.melodic': 'Melodic',
    'playMode.random': 'Random',
    'action.start': 'Start game',
    'action.loading': 'Loading…',
    'action.menu': 'Menu',
    'action.again': 'Play again',
    'action.replay': 'Replay',
    'action.fullscreen': 'Fullscreen',
    'action.music': 'Menu music',
    'key.space': 'Space',
    'hud.sector': 'Sector',
    'hud.errors': 'Errors',
    'hud.streak': 'Streak',
    'hud.volume': 'Volume',
    'hud.answers': 'Answers',
    'zone.0': 'Neon City',
    'zone.1': 'Crystal Sea',
    'zone.2': 'Rock Belt',
    'zone.3': 'Fuzz Nebula',
    'zone.4': 'Jungle Orbit',
    'say.right': 'Correct!',
    'say.wrong': 'It was',
    'say.nosound': 'The sound could not load. Press Replay to try again.',
    'menu.pick': 'Choose at least one interval group.',
    'menu.help': 'Arrows and Enter to answer. Space to replay.',
    'credit': 'Developed by Luis Cárdenas for Storm Studios Learning',
    'win.title': 'You reached the planet!',
    'win.perfect': 'Perfect landing',
    'win.errors': 'Errors',
    'win.streak': 'Best streak',
    'win.record': 'Your record',
    'win.newRecord': 'New record!',
    'win.trouble': 'To review',
  },
} as const;

const ENGLISH_LABELS: Record<string, string> = {
  '2m': 'm2', '2M': 'M2', '3m': 'm3', '3M': 'M3', '4J': 'P4', '5dis': 'd5', '5J': 'P5',
  '6m': 'm6', '6M': 'M6', '7m': 'm7', '7M': 'M7', '8J': 'P8', '9m': 'm9', '9M': 'M9',
};

export type Lang = keyof typeof TRANSLATIONS;
export type TranslationKey = keyof typeof TRANSLATIONS.es;

export const lang: Lang = new URL(window.location.href).searchParams.get('lang') === 'en' ? 'en' : 'es';

export const t = (key: TranslationKey): string => TRANSLATIONS[lang][key];

export const intervalLabel = (id: string): string => (lang === 'en' ? ENGLISH_LABELS[id] ?? id : id);

export function applyStaticTranslations(): void {
  document.documentElement.lang = lang;
  document.title = t('meta.title');
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n as TranslationKey);
  });
  document.querySelectorAll<HTMLElement>('[data-i18n-label]').forEach((el) => {
    const text = t(el.dataset.i18nLabel as TranslationKey);
    el.setAttribute('aria-label', text);
    el.title = text;
  });
}
