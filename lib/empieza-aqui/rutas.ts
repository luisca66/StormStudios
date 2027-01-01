import type { Locale, Pathnames } from "@/i18n/routing";
import type { BilingualText } from "@/types/course";
import { LESSON_URL_SLUGS } from "@/data/seo/localized-slugs";

export type StudyPathId =
  | "desde-cero"
  | "entrenar-oido"
  | "ya-se-algo"
  | "examen-admision";

export type ReadsSheetAnswer = "no" | "little" | "yes";
export type PlaysOrSingsAnswer = "no" | "yes";
export type GoalAnswer = "scratch" | "ear" | "exam";

export type QuizAnswers = {
  readsSheet: ReadsSheetAnswer;
  playsOrSings: PlaysOrSingsAnswer;
  goal: GoalAnswer;
};

/**
 * Destino real dentro del sitio.
 * - `route`: ruta estática registrada en `i18n/routing.ts`.
 * - `lesson`: slug interno de una lección publicada (se traduce con `LESSON_URL_SLUGS`).
 */
export type StudyStepTarget =
  | { type: "route"; pathname: Exclude<Pathnames, `${string}[${string}`> }
  | { type: "lesson"; lessonSlug: keyof typeof LESSON_URL_SLUGS };

export type StudyStepNote = {
  text: BilingualText;
  target: StudyStepTarget;
};

export type StudyStep = {
  id: string;
  title: BilingualText;
  purpose: BilingualText;
  duration: BilingualText;
  target: StudyStepTarget;
  note?: StudyStepNote;
};

export type StudyPath = {
  id: StudyPathId;
  title: BilingualText;
  shortLabel: BilingualText;
  summary: BilingualText;
  forWho: BilingualText;
  accent: "violet" | "cyan" | "blue" | "green";
  steps: StudyStep[];
};

/**
 * Rutas de estudio de «Empieza aquí».
 *
 * Para Luis: puedes cambiar el orden de los pasos, ajustar duraciones o
 * reemplazar enlaces editando solo este arreglo. Cada `target` apunta a una
 * ruta o lección real del sitio (verificado por `rutas.test.ts`).
 */
export const STUDY_PATHS: StudyPath[] = [
  {
    id: "desde-cero",
    title: {
      es: "Desde cero",
      en: "From scratch",
    },
    shortLabel: {
      es: "Desde cero",
      en: "From scratch",
    },
    summary: {
      es: "Un camino tranquilo para leer tus primeras notas, sentir el ritmo, despertar el oído y llegar listo a tu primera lección de armonía.",
      en: "A calm path to read your first notes, feel rhythm, wake up your ear, and arrive ready for your first harmony lesson.",
    },
    forWho: {
      es: "Ideal si nunca has estudiado música o quieres ordenar las bases sin saltarte pasos.",
      en: "Ideal if you have never studied music or want to build solid foundations step by step.",
    },
    accent: "violet",
    steps: [
      {
        id: "dc-notas",
        title: {
          es: "Conoce las notas en el pentagrama",
          en: "Meet the notes on the staff",
        },
        purpose: {
          es: "Para ubicar los sonidos en el papel y empezar a leer sin prisa.",
          en: "To locate sounds on the page and start reading at your own pace.",
        },
        duration: { es: "15 min", en: "15 min" },
        target: { type: "lesson", lessonSlug: "p01-notas" },
      },
      {
        id: "dc-ritmo",
        title: {
          es: "Entiende el ritmo y las duraciones",
          en: "Understand rhythm and durations",
        },
        purpose: {
          es: "Para sentir el pulso y leer enteras, mitades, cuartos y sus silencios.",
          en: "To feel the beat and read whole, half, and quarter notes and their rests.",
        },
        duration: { es: "40 min", en: "40 min" },
        target: { type: "lesson", lessonSlug: "p02-ritmica" },
      },
      {
        id: "dc-intervalos",
        title: {
          es: "Mide distancias entre notas",
          en: "Measure distances between notes",
        },
        purpose: {
          es: "Para entender cómo se relacionan dos sonidos y preparar tu oído.",
          en: "To understand how two notes relate and prepare your ear.",
        },
        duration: { es: "20 min", en: "20 min" },
        target: { type: "lesson", lessonSlug: "p03-intervalos" },
      },
      {
        id: "dc-secuenciador",
        title: {
          es: "Aprende a usar el secuenciador",
          en: "Learn to use the sequencer",
        },
        purpose: {
          es: "Para escribir tus ejercicios en el navegador y escucharlos al momento.",
          en: "To write your exercises in the browser and hear them right away.",
        },
        duration: { es: "15 min", en: "15 min" },
        target: { type: "lesson", lessonSlug: "p04-secuenciador" },
      },
      {
        id: "dc-oido-intervalos",
        title: {
          es: "Entrena tu oído con intervalos",
          en: "Train your ear with intervals",
        },
        purpose: {
          es: "Para empezar a reconocer distancias musicales solo escuchando.",
          en: "To start recognizing musical distances by ear alone.",
        },
        duration: { es: "10 min", en: "10 min" },
        target: { type: "route", pathname: "/apps/intervalos-reconocimiento/jugar" },
      },
      {
        id: "dc-juego-synth-kong",
        title: {
          es: "Aplica lo oído jugando Synth-Kong",
          en: "Apply your ear in Synth-Kong",
        },
        purpose: {
          es: "Para afianzar intervalos en una partida corta y sin presión.",
          en: "To reinforce intervals in a short, low-pressure game.",
        },
        duration: { es: "10 min", en: "10 min" },
        target: { type: "route", pathname: "/apps/intervalos-reconocimiento/juego" },
      },
      {
        id: "dc-armonia-1",
        title: {
          es: "Arranca Armonía: Escalas Mayores",
          en: "Start Harmony: Major Scales",
        },
        purpose: {
          es: "Para dar tu primer paso formal en el Curso de Armonía Tradicional.",
          en: "To take your first formal step in the Traditional Harmony Course.",
        },
        duration: { es: "45 min", en: "45 min" },
        target: { type: "lesson", lessonSlug: "02-leccion-1" },
        note: {
          text: {
            es: "Cuando quieras más herramientas, conoce el secuenciador v5 (P04.2)",
            en: "When you want more tools, try Sequencer v5 (P04.2)",
          },
          target: { type: "lesson", lessonSlug: "p04-2-secuenciador-v5" },
        },
      },
    ],
  },
  {
    id: "entrenar-oido",
    title: {
      es: "Entrenar el oído",
      en: "Train your ear",
    },
    shortLabel: {
      es: "Entrenar el oído",
      en: "Train your ear",
    },
    summary: {
      es: "Una rutina progresiva de escucha y canto: de intervalos simples a grados tonales, acordes y escucha de varias voces a la vez.",
      en: "A progressive routine of listening and singing: from simple intervals to scale degrees, chords, and hearing multiple voices at once.",
    },
    forWho: {
      es: "Ideal si ya disfrutas la música y quieres reconocer lo que escuchas, cantar afinado o sacar piezas de oído.",
      en: "Ideal if you want to recognize what you hear, sing in tune, or pick up music by ear.",
    },
    accent: "cyan",
    steps: [
      {
        id: "eo-intervalos",
        title: {
          es: "Reconoce intervalos de oído",
          en: "Recognize intervals by ear",
        },
        purpose: {
          es: "Para identificar la distancia entre dos notas con distintos instrumentos.",
          en: "To identify the distance between two notes across different instruments.",
        },
        duration: { es: "15 min", en: "15 min" },
        target: { type: "route", pathname: "/apps/intervalos-reconocimiento/jugar" },
      },
      {
        id: "eo-intervalos-cantados",
        title: {
          es: "Canta los intervalos",
          en: "Sing the intervals",
        },
        purpose: {
          es: "Para unir lo que oyes con tu voz y practicar afinación con micrófono.",
          en: "To connect what you hear with your voice and practice pitch with a microphone.",
        },
        duration: { es: "15 min", en: "15 min" },
        target: { type: "route", pathname: "/apps/intervalos-cantados/jugar" },
      },
      {
        id: "eo-grados-mayores",
        title: {
          es: "Siente los grados en escala mayor",
          en: "Feel major scale degrees",
        },
        purpose: {
          es: "Para reconocer el color de cada nota dentro de una tonalidad mayor.",
          en: "To recognize the character of each note inside a major key.",
        },
        duration: { es: "15 min", en: "15 min" },
        target: { type: "route", pathname: "/apps/grados-mayores/jugar" },
      },
      {
        id: "eo-juego-expreso",
        title: {
          es: "Ponlo a prueba en Expreso Tonal",
          en: "Test yourself in Tonal Express",
        },
        purpose: {
          es: "Para reaccionar más rápido reconociendo grados mientras juegas.",
          en: "To react faster recognizing scale degrees while playing.",
        },
        duration: { es: "10 min", en: "10 min" },
        target: { type: "route", pathname: "/apps/grados-mayores/juego" },
      },
      {
        id: "eo-acordes",
        title: {
          es: "Distingue cualidades de acordes",
          en: "Distinguish chord qualities",
        },
        purpose: {
          es: "Para reconocer de oído acordes mayores, menores y sus variantes.",
          en: "To recognize major, minor, and extended chords by ear.",
        },
        duration: { es: "15 min", en: "15 min" },
        target: { type: "route", pathname: "/apps/acordes/jugar" },
      },
      {
        id: "eo-desglose",
        title: {
          es: "Aísla notas dentro de un acorde",
          en: "Isolate notes inside a chord",
        },
        purpose: {
          es: "Para escuchar y cantar por separado cada nota que suena a la vez.",
          en: "To hear and sing each individual note sounding at the same time.",
        },
        duration: { es: "15 min", en: "15 min" },
        target: { type: "route", pathname: "/apps/desglose/jugar" },
      },
    ],
  },
  {
    id: "ya-se-algo",
    title: {
      es: "Ya sé algo de música",
      en: "I already know some music",
    },
    shortLabel: {
      es: "Ya sé algo",
      en: "Know some music",
    },
    summary: {
      es: "Si ya lees un poco o tocas un instrumento, afina tus herramientas y entra directo a escalas, acordes y ejercicios con revisión automática.",
      en: "If you already read a bit or play an instrument, sharpen your tools and jump straight into scales, chords, and auto-checked exercises.",
    },
    forWho: {
      es: "Ideal si ya tienes nociones básicas y quieres avanzar con orden hacia la armonía.",
      en: "Ideal if you already have the basics and want a clear path into harmony.",
    },
    accent: "blue",
    steps: [
      {
        id: "ys-lectura",
        title: {
          es: "Refuerza lectura en clave de sol y fa",
          en: "Sharpen treble and bass clef reading",
        },
        purpose: {
          es: "Para ganar soltura en ambas claves antes de escribir a cuatro voces.",
          en: "To read both clefs comfortably before writing four-part harmony.",
        },
        duration: { es: "10 min", en: "10 min" },
        target: { type: "route", pathname: "/herramientas/lectura-musical" },
      },
      {
        id: "ys-secuenciador",
        title: {
          es: "Domina el secuenciador del curso",
          en: "Master the course sequencer",
        },
        purpose: {
          es: "Para escribir y exportar tus ejercicios en MIDI desde el navegador.",
          en: "To write and export your exercises as MIDI right in the browser.",
        },
        duration: { es: "15 min", en: "15 min" },
        target: { type: "lesson", lessonSlug: "p04-secuenciador" },
        note: {
          text: {
            es: "Cuando quieras más herramientas, conoce el secuenciador v5 (P04.2)",
            en: "When you want more tools, try Sequencer v5 (P04.2)",
          },
          target: { type: "lesson", lessonSlug: "p04-2-secuenciador-v5" },
        },
      },
      {
        id: "ys-escalas-mayores",
        title: {
          es: "Lección 1: Escalas Mayores",
          en: "Lesson 1: Major Scales",
        },
        purpose: {
          es: "Para dominar las 15 tonalidades mayores siguiendo el círculo de quintas.",
          en: "To master all 15 major keys following the circle of fifths.",
        },
        duration: { es: "45 min", en: "45 min" },
        target: { type: "lesson", lessonSlug: "02-leccion-1" },
      },
      {
        id: "ys-escalas-menores",
        title: {
          es: "Lección 3: Escalas Menores",
          en: "Lesson 3: Minor Scales",
        },
        purpose: {
          es: "Para manejar con claridad las escalas menores natural, armónica y melódica.",
          en: "To handle natural, harmonic, and melodic minor scales with clarity.",
        },
        duration: { es: "60 min", en: "60 min" },
        target: { type: "lesson", lessonSlug: "04-leccion-3" },
      },
      {
        id: "ys-acordes",
        title: {
          es: "Lección 4: Acordes de 5ª (tríadas)",
          en: "Lesson 4: Triads (Fifth Chords)",
        },
        purpose: {
          es: "Para construir acordes mayores, menores, disminuidos y aumentados sobre cada grado.",
          en: "To build major, minor, diminished, and augmented triads on every degree.",
        },
        duration: { es: "75 min", en: "75 min" },
        target: { type: "lesson", lessonSlug: "05-leccion-4" },
      },
      {
        id: "ys-maestro-virtual",
        title: {
          es: "Revisa tus ejercicios en el Maestro Virtual",
          en: "Check your exercises with the Virtual Teacher",
        },
        purpose: {
          es: "Para subir tus archivos MIDI y saber al instante qué corregir.",
          en: "To upload your MIDI files and see right away what to improve.",
        },
        duration: { es: "15 min", en: "15 min" },
        target: { type: "route", pathname: "/maestro-virtual" },
      },
    ],
  },
  {
    id: "examen-admision",
    title: {
      es: "Examen de admisión",
      en: "Entrance exam prep",
    },
    shortLabel: {
      es: "Examen de admisión",
      en: "Entrance exam",
    },
    summary: {
      es: "Práctica enfocada en lo que suelen pedir en admisión musical: lectura ágil, ritmo preciso, oído, solfeo cantado y bases de armonía.",
      en: "Focused practice on what music entrance exams usually test: fluent reading, steady rhythm, ear training, sight-singing, and harmony basics.",
    },
    forWho: {
      es: "Ideal si te preparas para entrar a una escuela, licenciatura o conservatorio de música.",
      en: "Ideal if you are preparing for a music school, degree program, or conservatory audition.",
    },
    accent: "green",
    steps: [
      {
        id: "ex-lectura-notas",
        title: {
          es: "Agiliza tu lectura de notas",
          en: "Speed up your note reading",
        },
        purpose: {
          es: "Para leer con soltura en clave de sol y clave de fa sin dudar.",
          en: "To read treble and bass clef smoothly without hesitation.",
        },
        duration: { es: "15 min", en: "15 min" },
        target: { type: "route", pathname: "/herramientas/lectura-musical" },
      },
      {
        id: "ex-lectura-ritmica",
        title: {
          es: "Afina tu precisión rítmica",
          en: "Tighten your rhythmic accuracy",
        },
        purpose: {
          es: "Para marcar patrones con metrónomo usando entera, mitad, cuarto, octavo y dieciseisavo.",
          en: "To tap patterns with a metronome using whole, half, quarter, eighth, and sixteenth notes.",
        },
        duration: { es: "15 min", en: "15 min" },
        target: { type: "route", pathname: "/herramientas/lectura-ritmica" },
        note: {
          text: {
            es: "Para practicar más a fondo en computadora: El Telar, su modo juego 3D",
            en: "For deeper practice on a computer: The Loom, its 3D game mode",
          },
          target: { type: "route", pathname: "/apps/lectura-ritmica/juego" },
        },
      },
      {
        id: "ex-intervalos-oido",
        title: {
          es: "Reconoce intervalos al vuelo",
          en: "Recognize intervals on the spot",
        },
        purpose: {
          es: "Para responder pruebas de intervalos melódicos y armónicos con seguridad.",
          en: "To answer melodic and harmonic interval tests with confidence.",
        },
        duration: { es: "15 min", en: "15 min" },
        target: { type: "route", pathname: "/apps/intervalos-reconocimiento/jugar" },
      },
      {
        id: "ex-intervalos-cantados",
        title: {
          es: "Canta intervalos afinados",
          en: "Sing intervals in tune",
        },
        purpose: {
          es: "Para entrenar el solfeo cantado con evaluación de afinación en tiempo real.",
          en: "To train vocal sight-singing with real-time pitch feedback.",
        },
        duration: { es: "15 min", en: "15 min" },
        target: { type: "route", pathname: "/apps/intervalos-cantados/jugar" },
      },
      {
        id: "ex-acordes-oido",
        title: {
          es: "Identifica acordes de oído",
          en: "Identify chords by ear",
        },
        purpose: {
          es: "Para distinguir tríadas y cualidades armónicas en dictados auditivos.",
          en: "To distinguish triads and harmonic qualities in ear-training exams.",
        },
        duration: { es: "15 min", en: "15 min" },
        target: { type: "route", pathname: "/apps/acordes/jugar" },
      },
      {
        id: "ex-grados-tonalidad",
        title: {
          es: "Repasa grados, acordes y tonalidad",
          en: "Review degrees, chords, and tonality",
        },
        purpose: {
          es: "Para tener claras las funciones tonales y la teoría esencial del examen.",
          en: "To keep tonal functions and core theory clear for the written exam.",
        },
        duration: { es: "30 min", en: "30 min" },
        target: { type: "lesson", lessonSlug: "06-leccion-5" },
      },
      {
        id: "ex-cuarteto",
        title: {
          es: "Da el paso al cuarteto vocal",
          en: "Step into the vocal quartet",
        },
        purpose: {
          es: "Para conocer tesituras, duplicaciones y disposición de acordes a cuatro voces.",
          en: "To understand voice ranges, doublings, and four-part chord voicing.",
        },
        duration: { es: "45 min", en: "45 min" },
        target: { type: "lesson", lessonSlug: "07-leccion-6" },
      },
    ],
  },
];

export function isStudyPathId(value: string | null | undefined): value is StudyPathId {
  return STUDY_PATHS.some((path) => path.id === value);
}

export function getStudyPathById(id: StudyPathId): StudyPath {
  const found = STUDY_PATHS.find((path) => path.id === id);
  return found ?? STUDY_PATHS[0];
}

/**
 * Elige UNA ruta recomendada según las 3 respuestas del alumno.
 */
export function recommendStudyPath(answers: QuizAnswers): StudyPathId {
  if (answers.goal === "exam") {
    return "examen-admision";
  }

  if (answers.goal === "ear") {
    return "entrenar-oido";
  }

  // goal === "scratch"
  if (answers.readsSheet === "yes") {
    return "ya-se-algo";
  }

  return "desde-cero";
}

/**
 * Convierte el destino de un paso al formato `href` que espera `<Link>` de `next-intl`.
 */
export function resolveStepLinkHref(
  target: StudyStepTarget,
  locale: Locale
):
  | Exclude<Pathnames, `${string}[${string}`>
  | { pathname: "/curso-armonia/[slug]"; params: { slug: string } } {
  if (target.type === "route") {
    return target.pathname;
  }

  const slug = LESSON_URL_SLUGS[target.lessonSlug]?.[locale] ?? target.lessonSlug;
  return {
    pathname: "/curso-armonia/[slug]",
    params: { slug },
  };
}
