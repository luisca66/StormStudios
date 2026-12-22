import type { Pathnames } from "@/i18n/routing";
import type { BilingualText } from "@/types/course";

/**
 * Guía del oído — Storm Studios Learning
 *
 * Para reordenar apps o mover una app de nivel, edita el arreglo GUIA_OIDO_APPS
 * (el campo `nivel` decide a qué bloque pertenece y el orden del arreglo define
 * el orden en que aparece dentro de su nivel y en la lista completa).
 */

export type GuiaOidoNivelId =
  | "primeros-pasos"
  | "grados-tonales"
  | "acordes"
  | "escucha-profunda"
  | "oido-absoluto";

export type GuiaOidoNivel = {
  id: GuiaOidoNivelId;
  numero: 1 | 2 | 3 | 4 | 5;
  titulo: BilingualText;
  subtitulo: BilingualText;
  /** Color de acento del nivel (violeta, azul, esmeralda, cian o ámbar). */
  accent: "violet" | "blue" | "emerald" | "cyan" | "amber";
};

export type StaticPathname = Exclude<Pathnames, `${string}[${string}`>;

export type GuiaOidoJuego = {
  nombre: BilingualText;
  href: StaticPathname;
  cuandoUsar: BilingualText;
};

export type GuiaOidoApp = {
  /** Debe coincidir con `AppEntry.slug` en `data/apps/apps-catalog.ts`. */
  slug: string;
  nivel: GuiaOidoNivelId;
  nombre: BilingualText;
  /** Enlace directo al modo práctica de la app. */
  href: StaticPathname;
  /** Ícono opcional del catálogo (/images/...). */
  icon: string;
  /** Si la práctica usa micrófono ("no" | "opcional" | "si"). */
  microfono: "no" | "opcional" | "si";
  /** Una frase clara, sin tecnicismos, de qué entrena. */
  queEntrena: BilingualText;
  /** Para quién conviene esta app. */
  paraQuien: BilingualText;
  /** Qué conviene dominar antes (orientación, no candado). */
  antesConviene: BilingualText;
  /** Cuánto practicar al día. */
  cuantoPracticar: BilingualText;
  /** Señal orientativa de cuándo pasar a la siguiente app. */
  cuandoAvanzar: BilingualText;
  /** Modo juego de la app, si existe. */
  juego?: GuiaOidoJuego;
};

export const GUIA_OIDO_NIVELES: readonly GuiaOidoNivel[] = [
  {
    id: "primeros-pasos",
    numero: 1,
    titulo: {
      es: "Primeros pasos: distancias entre notas",
      en: "First steps: distances between notes",
    },
    subtitulo: {
      es: "Empieza por escuchar y cantar saltos pequeños entre dos notas. Aquí despiertas tu oído relativo sin prisa.",
      en: "Start by hearing and singing small leaps between two notes. This wakes up your relative pitch without rushing.",
    },
    accent: "violet",
  },
  {
    id: "grados-tonales",
    numero: 2,
    titulo: {
      es: "Grados y sentido tonal",
      en: "Scale degrees and tonal pull",
    },
    subtitulo: {
      es: "Aprende a sentir qué papel juega cada nota dentro de una tonalidad: cuáles descansan y cuáles piden moverse.",
      en: "Learn to feel each note's role inside a key: which notes feel at home and which ones pull toward another.",
    },
    accent: "blue",
  },
  {
    id: "acordes",
    numero: 3,
    titulo: {
      es: "Acordes: escuchar y cantar armonía",
      en: "Chords: hearing and singing harmony",
    },
    subtitulo: {
      es: "Pasa de notas sueltas a grupos de notas que suenan juntas, primero reconociéndolas y luego cantándolas.",
      en: "Move from single notes to groups of notes sounding together, first by ear and then with your voice.",
    },
    accent: "emerald",
  },
  {
    id: "escucha-profunda",
    numero: 4,
    titulo: {
      es: "Escucha profunda",
      en: "Deep listening",
    },
    subtitulo: {
      es: "Separa notas escondidas dentro de acordes densos y entrena tu oído para seguir varias voces a la vez.",
      en: "Pick out individual notes hidden inside dense chords and train your ear to follow multiple voices at once.",
    },
    accent: "cyan",
  },
  {
    id: "oido-absoluto",
    numero: 5,
    titulo: {
      es: "Para avanzados: oído absoluto",
      en: "For advanced students: absolute pitch",
    },
    subtitulo: {
      es: "Para estudiantes avanzados que ya dominan los niveles anteriores y quieren entrenar el reconocimiento directo de cada nota.",
      en: "For advanced students who have already mastered the previous levels and want to train direct note recognition.",
    },
    accent: "amber",
  },
];

/**
 * Lista ordenada de todas las apps de entrenamiento auditivo del catálogo.
 * Exportada también para que otras rutas (como «Entrenar el oído» en /empieza-aqui)
 * puedan alinearse exactamente con este orden.
 */
export const GUIA_OIDO_APPS: readonly GuiaOidoApp[] = [
  // ── Nivel 1: Primeros pasos ────────────────────────────────────────────────
  {
    slug: "intervalos-reconocimiento",
    nivel: "primeros-pasos",
    nombre: {
      es: "Intervalos – Reconocimiento",
      en: "Intervals – Recognition",
    },
    href: "/apps/intervalos-reconocimiento/jugar",
    icon: "/images/app-intervals-listening.webp",
    microfono: "no",
    queEntrena: {
      es: "Reconocer de oído qué tan cerca o lejos están dos notas entre sí.",
      en: "Recognizing by ear how close or far apart two notes sound.",
    },
    paraQuien: {
      es: "Quien empieza desde cero en entrenamiento auditivo o quiere afianzar la base sin usar micrófono.",
      en: "Anyone starting ear training from scratch or building a solid base without a microphone.",
    },
    antesConviene: {
      es: "Nada previo. Empieza con pocas distancias (segundas, terceras, quinta y octava) y notas una tras otra.",
      en: "Nothing required. Start with a few distances (2nds, 3rds, 5th, and octave) played one note after the other.",
    },
    cuantoPracticar: {
      es: "10 min al día",
      en: "10 min a day",
    },
    cuandoAvanzar: {
      es: "Cuando aciertes 8 de 10 varias veces seguidas con las distancias básicas, pasa a cantarlas.",
      en: "When you get 8 out of 10 several times in a row on basic intervals, move on to singing them.",
    },
    juego: {
      nombre: { es: "Synth-Kong", en: "Synth-Kong" },
      href: "/apps/intervalos-reconocimiento/juego",
      cuandoUsar: {
        es: "Úsalo cuando ya reconozcas los intervalos básicos sin dudar en modo clásico, para ganar rapidez.",
        en: "Use it once you recognize basic intervals calmly in classic mode, to build speed.",
      },
    },
  },
  {
    slug: "intervalos-cantados",
    nivel: "primeros-pasos",
    nombre: {
      es: "Intervalos – Cantados",
      en: "Intervals – Sung",
    },
    href: "/apps/intervalos-cantados/jugar",
    icon: "/images/app-intervalos-cantados.webp",
    microfono: "opcional",
    queEntrena: {
      es: "Imaginar y cantar una distancia a partir de una nota dada, afinando con tu propia voz.",
      en: "Hearing a distance in your head and singing it from a starting note with accurate pitch.",
    },
    paraQuien: {
      es: "Quien ya distingue algunas distancias al escucharlas y quiere llevarlas a su oído interno y su voz.",
      en: "Anyone who already recognizes a few distances by ear and wants to bring them into inner hearing and voice.",
    },
    antesConviene: {
      es: "Haber practicado Intervalos – Reconocimiento. Si no tienes micrófono a la mano, empieza en modo solo nombre de nota.",
      en: "Some practice with Intervals – Recognition. If you don't have a mic handy, start in note-naming mode.",
    },
    cuantoPracticar: {
      es: "10 min al día",
      en: "10 min a day",
    },
    cuandoAvanzar: {
      es: "Cuando cantes 8 de 10 intervalos básicos afinados en dos o tres sesiones distintas.",
      en: "When you sing 8 out of 10 basic intervals in tune across two or three separate sessions.",
    },
    juego: {
      nombre: { es: "Videojuego arcade", en: "Arcade video game" },
      href: "/apps/intervalos-cantados/juego",
      cuandoUsar: {
        es: "Úsalo cuando ya puedas cantar los intervalos con calma en práctica, para entrenar reflejos y afinación ágil.",
        en: "Use it once you can sing the intervals calmly in practice mode, to build quick reflexes and steady pitch.",
      },
    },
  },

  // ── Nivel 2: Grados y sentido tonal ────────────────────────────────────────
  {
    slug: "grados-mayores",
    nivel: "grados-tonales",
    nombre: {
      es: "Grados Escala Mayor",
      en: "Major Scale Degrees",
    },
    href: "/apps/grados-mayores/jugar",
    icon: "/images/app-grados-mayores.webp",
    microfono: "no",
    queEntrena: {
      es: "Sentir qué lugar ocupa cada nota dentro de una canción en tono mayor, respecto a su nota de reposo.",
      en: "Feeling where each note sits inside a major key relative to its home note.",
    },
    paraQuien: {
      es: "Quien quiere sacar melodías de oído y entender por qué unas notas suenan estables y otras con tensión.",
      en: "Anyone who wants to pick out melodies by ear and feel why some notes rest while others pull.",
    },
    antesConviene: {
      es: "Distinguir si una nota sube o baja y haber probado Intervalos – Reconocimiento. Empieza solo con los 7 grados naturales.",
      en: "Telling whether a pitch goes up or down and trying Intervals – Recognition. Start with the 7 natural degrees only.",
    },
    cuantoPracticar: {
      es: "10 a 15 min al día",
      en: "10–15 min a day",
    },
    cuandoAvanzar: {
      es: "Cuando identifiques 8 de 10 grados naturales en distintas tonalidades mayores sin adivinar.",
      en: "When you identify 8 out of 10 natural degrees across several major keys without guessing.",
    },
    juego: {
      nombre: { es: "Expreso Tonal", en: "Tonal Express" },
      href: "/apps/grados-mayores/juego",
      cuandoUsar: {
        es: "Úsalo cuando ya distingas los 7 grados naturales en práctica, para volver la respuesta automática.",
        en: "Use it once you recognize the 7 natural degrees in practice mode, to make your response automatic.",
      },
    },
  },
  {
    slug: "grados-menores",
    nivel: "grados-tonales",
    nombre: {
      es: "Grados Escala Menor",
      en: "Minor Scale Degrees",
    },
    href: "/apps/grados-menores/jugar",
    icon: "/images/app-grados-menores.webp",
    microfono: "no",
    queEntrena: {
      es: "Reconocer el papel de cada nota dentro de tonalidades menores, con sus matices más oscuros y expresivos.",
      en: "Recognizing each note's role inside minor keys, with their darker and more expressive shades.",
    },
    paraQuien: {
      es: "Quien ya se orienta en el modo mayor y quiere la misma claridad al escuchar música en modo menor.",
      en: "Anyone comfortable in major keys who wants the same clarity when listening to music in minor keys.",
    },
    antesConviene: {
      es: "Sentirte cómodo con los 7 grados naturales de Grados Escala Mayor.",
      en: "Feeling comfortable with the 7 natural degrees in Major Scale Degrees.",
    },
    cuantoPracticar: {
      es: "10 a 15 min al día",
      en: "10–15 min a day",
    },
    cuandoAvanzar: {
      es: "Cuando aciertes 8 de 10 grados naturales en modo menor en varias tonalidades seguidas.",
      en: "When you get 8 out of 10 natural minor degrees right across several keys in a row.",
    },
    juego: {
      nombre: { es: "Cimática", en: "Cymatics" },
      href: "/apps/grados-menores/juego",
      cuandoUsar: {
        es: "Úsalo desde el principio: elige solo I y II, sin límite de tiempo, y agrega grados a tu ritmo.",
        en: "Use it from the start: choose only I and II, with no time limit, and add degrees at your own pace.",
      },
    },
  },

  // ── Nivel 3: Acordes ───────────────────────────────────────────────────────
  {
    slug: "acordes",
    nivel: "acordes",
    nombre: {
      es: "Reconocimiento de Acordes",
      en: "Chord Recognition",
    },
    href: "/apps/acordes/jugar",
    icon: "/images/app-acordes.webp",
    microfono: "no",
    queEntrena: {
      es: "Distinguir el color de cada acorde al vuelo, desde tríadas sencillas hasta acordes con séptima y tensiones.",
      en: "Telling chord colors apart by ear, from simple triads up to seventh chords and rich extensions.",
    },
    paraQuien: {
      es: "Quien ya reconoce intervalos o grados y quiere identificar acordes al escuchar canciones o estudiar armonía.",
      en: "Anyone who already hears intervals or scale degrees and wants to recognize chords in songs or harmony study.",
    },
    antesConviene: {
      es: "Haber practicado intervalos básicos y grados. Empieza solo con acordes mayores y menores antes de añadir más familias.",
      en: "Basic intervals and scale degrees. Start with major and minor triads only before adding more chord families.",
    },
    cuantoPracticar: {
      es: "10 a 15 min al día",
      en: "10–15 min a day",
    },
    cuandoAvanzar: {
      es: "Cuando aciertes 8 de 10 con tríadas mayores, menores, disminuidas y aumentadas; luego suma séptimas poco a poco.",
      en: "When you score 8 out of 10 on major, minor, diminished, and augmented triads; then add sevenths gradually.",
    },
    juego: {
      nombre: { es: "Batisfera", en: "Bathysphere" },
      href: "/apps/acordes/juego",
      cuandoUsar: {
        es: "Úsalo cuando ya distingas bien las tríadas en modo clásico, para poner a prueba tu oído con más ritmo.",
        en: "Use it once triads feel solid in classic mode, to test your ear at a livelier pace.",
      },
    },
  },
  {
    slug: "acordes-cantar",
    nivel: "acordes",
    nombre: {
      es: "Cantar Acordes",
      en: "Sing Chords",
    },
    href: "/apps/acordes-cantar/jugar",
    icon: "/images/app-acordes-cantar.webp",
    microfono: "si",
    queEntrena: {
      es: "Cantar una por una las notas que forman un acorde, afinando con ayuda del micrófono.",
      en: "Singing each note of a chord one by one while the microphone checks your pitch.",
    },
    paraQuien: {
      es: "Quien quiere pasar de «me suena mayor o menor» a escuchar por dentro cada nota del acorde.",
      en: "Anyone who wants to go from guessing chord color to hearing every note inside the chord.",
    },
    antesConviene: {
      es: "Haber practicado Intervalos – Cantados y reconocer tríadas en Reconocimiento de Acordes.",
      en: "Some practice with Intervals – Sung and recognizing triads in Chord Recognition.",
    },
    cuantoPracticar: {
      es: "10 min al día",
      en: "10 min a day",
    },
    cuandoAvanzar: {
      es: "Cuando cantes 8 de 10 tríadas completas afinadas en tu registro cómodo sin perder la referencia.",
      en: "When you sing 8 out of 10 full triads in tune in your comfortable range without losing your pitch center.",
    },
    juego: {
      nombre: { es: "Aerostato", en: "Aerostat" },
      href: "/apps/acordes-cantar/juego",
      cuandoUsar: {
        es: "Úsalo cuando ya arpegies tríadas básicas afinadas en práctica, para sostener tu afinación sin tensión.",
        en: "Use it once you can arpeggiate basic triads in tune in practice mode, to keep your voice steady.",
      },
    },
  },

  // ── Nivel 4: Escucha profunda ──────────────────────────────────────────────
  {
    slug: "desglose-auditivo",
    nivel: "escucha-profunda",
    nombre: {
      es: "Desglose",
      en: "Unlocking",
    },
    href: "/apps/desglose/jugar",
    icon: "/images/app-unlocking.webp",
    microfono: "si",
    queEntrena: {
      es: "Escuchar varias notas sonando al mismo tiempo y aislar cada una con tu voz, de 2 hasta 6 notas.",
      en: "Hearing several notes sounding together and isolating each one with your voice, from 2 up to 6 notes.",
    },
    paraQuien: {
      es: "Quien quiere oír con claridad voces internas en acordes, arreglos, coros o música orquestal.",
      en: "Anyone who wants to clearly hear inner voices inside chords, arrangements, choirs, or orchestral music.",
    },
    antesConviene: {
      es: "Sentirte cómodo cantando intervalos y tríadas. Empieza siempre con 2 notas simultáneas y sube a 3 solo cuando sea cómodo.",
      en: "Feeling comfortable singing intervals and triads. Always start with 2 simultaneous notes and move to 3 only when it feels easy.",
    },
    cuantoPracticar: {
      es: "10 min al día (con descansos cortos para el oído)",
      en: "10 min a day (with short breaks for your ears)",
    },
    cuandoAvanzar: {
      es: "Cuando separes y cantes 8 de 10 ejercicios de 2 notas varias veces, sube a 3 notas — y así paso a paso.",
      en: "When you separate and sing 8 out of 10 two-note exercises several times, step up to 3 notes — and keep building gradually.",
    },
    juego: {
      nombre: { es: "Cosmic Ear", en: "Cosmic Ear" },
      href: "/apps/cosmic-ear/jugar",
      cuandoUsar: {
        es: "Úsalo cuando ya separes 2 o 3 notas con calma en Desglose, para convertir la práctica en una misión divertida.",
        en: "Use it once you can isolate 2 or 3 notes calmly in Unlocking, to turn practice into a fun mission.",
      },
    },
  },
  // ── Nivel 5: Para avanzados: oído absoluto ─────────────────────────────────
  {
    slug: "oido-absoluto-multi",
    nivel: "oido-absoluto",
    nombre: {
      es: "Oído Absoluto Multi-tímbrico",
      en: "Perfect Pitch Multi-timbral",
    },
    href: "/apps/oido-absoluto-multi/jugar",
    icon: "/images/app-ap-multi.webp",
    microfono: "no",
    queEntrena: {
      es: "Reconocer el nombre exacto de cada nota sin nota de referencia, entrenando con 6 timbres distintos.",
      en: "Recognizing the exact name of a note without a reference pitch, across 6 different instrument timbres.",
    },
    paraQuien: {
      es: "Estudiantes avanzados que ya dominan los niveles anteriores y buscan un entrenamiento diario y paciente a largo plazo.",
      en: "Advanced students who have already mastered the previous levels and are ready for a patient, long-term daily habit.",
    },
    antesConviene: {
      es: "Dominar los niveles anteriores, conocer los nombres de las notas y tener paciencia para sesiones cortas y constantes. Usa siempre el calentamiento primero.",
      en: "Mastering the previous levels, knowing note names, and having patience for short, steady sessions. Always start with the warm-up.",
    },
    cuantoPracticar: {
      es: "5 a 10 min al día, mejor todos los días que mucho un solo día",
      en: "5–10 min a day; daily short sessions beat occasional long ones",
    },
    cuandoAvanzar: {
      es: "La propia app avanza por 147 niveles: pasa al siguiente cuando superes tu nivel actual con seguridad y sin fatigarte.",
      en: "The app itself guides you through 147 levels: move up once your current level feels steady without ear fatigue.",
    },
    juego: {
      nombre: { es: "Walking AP Multi", en: "Walking AP Multi" },
      href: "/apps/oido-absoluto-multi/juego",
      cuandoUsar: {
        es: "Úsalo después del calentamiento y de superar tus primeros niveles, para repasar las notas que ya conoces jugando.",
        en: "Use it after warming up and clearing your first levels, to reinforce the notes you already know through play.",
      },
    },
  },
  {
    slug: "oido-absoluto-guitarra",
    nivel: "oido-absoluto",
    nombre: {
      es: "Oído Absoluto Guitarra Clásica",
      en: "Perfect Pitch Classical Guitar",
    },
    href: "/apps/oido-absoluto-guitarra/jugar",
    icon: "/images/app-ap-guitar.webp",
    microfono: "no",
    queEntrena: {
      es: "Reconocer notas por su nombre usando grabaciones reales de guitarra clásica, cuerda por cuerda.",
      en: "Recognizing notes by name using real classical-guitar recordings, string by string.",
    },
    paraQuien: {
      es: "Guitarristas que quieren entrenar oído absoluto directamente con el sonido real de su instrumento.",
      en: "Guitarists who want to train absolute pitch directly with the real sound of their instrument.",
    },
    antesConviene: {
      es: "Conocer las notas básicas del mástil o haber probado Oído Absoluto Multi-tímbrico. Empieza seleccionando solo 3 o 4 notas.",
      en: "Knowing basic fretboard notes or trying Perfect Pitch Multi-timbral. Start by selecting just 3 or 4 notes.",
    },
    cuantoPracticar: {
      es: "5 a 10 min al día",
      en: "5–10 min a day",
    },
    cuandoAvanzar: {
      es: "Cuando aciertes 8 de 10 con tu grupo pequeño de notas en varias sesiones, añade una nota nueva a la vez.",
      en: "When you score 8 out of 10 on your small group of notes across several sessions, add one new note at a time.",
    },
    juego: {
      nombre: { es: "Resonancia", en: "Resonance" },
      href: "/apps/oido-absoluto-guitarra/juego",
      cuandoUsar: {
        es: "Úsalo cuando ya reconozcas un pequeño grupo de notas en práctica, para conectar oído y diapasón con más fluidez.",
        en: "Use it once you recognize a small set of notes in practice mode, to connect ear and fretboard more smoothly.",
      },
    },
  },
];

// ── Consultas sobre el catálogo de la guía ───────────────────────────────────

export type GuiaOidoGrupoNivel = {
  nivel: GuiaOidoNivel;
  apps: GuiaOidoApp[];
};

export function getGuiaOidoPorNiveles(): GuiaOidoGrupoNivel[] {
  return GUIA_OIDO_NIVELES.map((nivel) => ({
    nivel,
    apps: GUIA_OIDO_APPS.filter((app) => app.nivel === nivel.id),
  })).filter((grupo) => grupo.apps.length > 0);
}

export function getGuiaOidoAppBySlug(slug: string): GuiaOidoApp | undefined {
  return GUIA_OIDO_APPS.find((app) => app.slug === slug);
}

// ── Progreso local (localStorage, sin cuenta ni servidor) ────────────────────

export const GUIA_OIDO_STORAGE_PREFIX = "ss-guia-oido:";
export const GUIA_OIDO_PROGRESS_KEY = `${GUIA_OIDO_STORAGE_PREFIX}progreso-v1`;
export const GUIA_OIDO_PROGRESS_EVENT = "ss-guia-oido:change";

export type GuiaOidoProgreso = {
  completed: Record<string, boolean>;
};

const VALID_SLUGS = new Set(GUIA_OIDO_APPS.map((app) => app.slug));

export function createEmptyGuiaOidoProgress(): GuiaOidoProgreso {
  return { completed: {} };
}

/**
 * Parsea el JSON guardado en localStorage de forma defensiva.
 * Ignora slugs desconocidos o valores no booleanos y rechaza formas corruptas.
 */
export function parseGuiaOidoProgress(raw: string): GuiaOidoProgreso {
  const value: unknown = JSON.parse(raw);
  if (
    !value ||
    typeof value !== "object" ||
    !("completed" in value) ||
    !value.completed ||
    typeof value.completed !== "object" ||
    Array.isArray(value.completed)
  ) {
    throw new Error("Invalid guia-oido progress");
  }

  const completed: Record<string, boolean> = {};
  for (const [slug, done] of Object.entries(value.completed)) {
    if (VALID_SLUGS.has(slug) && done === true) {
      Object.defineProperty(completed, slug, {
        value: true,
        enumerable: true,
        writable: true,
        configurable: true,
      });
    }
  }
  return { completed };
}

export function serializeGuiaOidoProgress(progress: GuiaOidoProgreso): string {
  const clean: Record<string, boolean> = {};
  for (const app of GUIA_OIDO_APPS) {
    if (progress.completed[app.slug] === true) {
      clean[app.slug] = true;
    }
  }
  return JSON.stringify({ completed: clean });
}

export function readGuiaOidoProgress(
  storage?: Pick<Storage, "getItem">
): GuiaOidoProgreso {
  try {
    const target =
      storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
    if (!target) return createEmptyGuiaOidoProgress();
    const raw = target.getItem(GUIA_OIDO_PROGRESS_KEY);
    if (!raw) return createEmptyGuiaOidoProgress();
    return parseGuiaOidoProgress(raw);
  } catch {
    return createEmptyGuiaOidoProgress();
  }
}

export function writeGuiaOidoProgress(
  progress: GuiaOidoProgreso,
  storage?: Pick<Storage, "setItem">
): void {
  const target =
    storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
  if (!target) return;
  target.setItem(GUIA_OIDO_PROGRESS_KEY, serializeGuiaOidoProgress(progress));
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(GUIA_OIDO_PROGRESS_EVENT));
  }
}

export function clearGuiaOidoProgress(
  storage?: Pick<Storage, "removeItem">
): void {
  const target =
    storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
  if (!target) return;
  target.removeItem(GUIA_OIDO_PROGRESS_KEY);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(GUIA_OIDO_PROGRESS_EVENT));
  }
}

export function toggleGuiaOidoApp(
  progress: GuiaOidoProgreso,
  slug: string
): GuiaOidoProgreso {
  if (!VALID_SLUGS.has(slug)) return progress;
  const nextCompleted: Record<string, boolean> = { ...progress.completed };
  if (nextCompleted[slug]) {
    delete nextCompleted[slug];
  } else {
    nextCompleted[slug] = true;
  }
  return { completed: nextCompleted };
}

export type GuiaOidoResumenProgreso = {
  completedCount: number;
  totalCount: number;
  percent: number;
  nextApp: GuiaOidoApp | null;
  byLevel: Record<GuiaOidoNivelId, { completed: number; total: number }>;
};

export function getGuiaOidoProgressSummary(
  progress: GuiaOidoProgreso
): GuiaOidoResumenProgreso {
  const byLevel: Record<GuiaOidoNivelId, { completed: number; total: number }> = {
    "primeros-pasos": { completed: 0, total: 0 },
    "grados-tonales": { completed: 0, total: 0 },
    acordes: { completed: 0, total: 0 },
    "escucha-profunda": { completed: 0, total: 0 },
    "oido-absoluto": { completed: 0, total: 0 },
  };

  let completedCount = 0;
  let nextApp: GuiaOidoApp | null = null;

  for (const app of GUIA_OIDO_APPS) {
    byLevel[app.nivel].total += 1;
    if (progress.completed[app.slug] === true) {
      completedCount += 1;
      byLevel[app.nivel].completed += 1;
    } else if (!nextApp) {
      nextApp = app;
    }
  }

  const totalCount = GUIA_OIDO_APPS.length;
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return { completedCount, totalCount, percent, nextApp, byLevel };
}
