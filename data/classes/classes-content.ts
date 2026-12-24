import type { Locale } from "@/i18n/routing";

/** Fecha editorial de la página; alimenta el sitemap. */
export const CLASSES_UPDATED_AT = "2026-12-24";

/**
 * La página filtra: busca a quien quiere ser músico profesional y manda a los
 * demás a lo gratuito. Por decisión de Luis no se publica el costo.
 */
export const CLASSES_DETAILS: {
  photo: { src: string; width: number; height: number; alt: Record<Locale, string> };
  /** Número con lada de país y sin signos. */
  whatsapp: string;
} = {
  photo: {
    src: "/images/luis-cardenas-guitarra.webp",
    width: 1200,
    height: 964,
    alt: {
      es: "Luis Cárdenas tocando la guitarra clásica",
      en: "Luis Cárdenas playing classical guitar",
    },
  },
  whatsapp: "525551031758",
};

type ClassesCopy = {
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  kicker: string;
  title: string;
  intro: string;
  write: string;
  whatsapp: string;
  whatsappMessage: string;
  fitTitle: string;
  fit: string[];
  freeTitle: string;
  freeText: string;
  freeCourse: string;
  freeApps: string;
  programsTitle: string;
  programs: { title: string; text: string; items?: string[] }[];
  aboutTitle: string;
  about: { title: string; text: string }[];
  aboutLink: string;
  formatTitle: string;
  format: { label: string; value: string }[];
  stepsTitle: string;
  steps: { title: string; text: string }[];
  closingTitle: string;
  closingText: string;
};

export const CLASSES_COPY: Record<Locale, ClassesCopy> = {
  es: {
    seoTitle: "Formación musical profesional con Luis Cárdenas",
    seoDescription:
      "Formación individual para quien quiere ser músico profesional: oído, armonía, composición, film scoring e instrumento. Luis Cárdenas acepta muy pocos alumnos.",
    keywords: ["formación musical profesional", "ser músico profesional", "maestro de composición", "maestro de armonía", "entrenamiento auditivo"],
    kicker: "Formación individual · Muy pocos alumnos",
    title: "Para quien quiere ser músico profesional",
    intro:
      "Soy Luis Cárdenas, compositor, guitarrista y maestro. Acepto muy pocos alumnos y trabajo a fondo con cada uno. Busco a quien ya decidió dedicar su vida a la música.",
    write: "Preséntate",
    whatsapp: "WhatsApp",
    whatsappMessage: "Hola, Luis. Quiero ser músico profesional y me interesa estudiar contigo.",
    fitTitle: "Es para ti si…",
    fit: [
      "Quieres vivir de la música, o ya empezaste a hacerlo.",
      "Puedes estudiar todos los días y sostenerlo durante años.",
      "Buscas una formación completa: oído, teoría, composición e instrumento.",
      "Estás en condiciones de hacer una inversión seria de tiempo y dinero.",
    ],
    freeTitle: "Si quieres aprender por gusto",
    freeText:
      "Tienes gratis mi curso de armonía y las apps para entrenar el oído. Puedes avanzar a tu ritmo, sin tomar clases conmigo.",
    freeCourse: "Curso de Armonía",
    freeApps: "Apps para el oído",
    programsTitle: "Qué vas a estudiar",
    programs: [
      {
        title: "Entrenamiento auditivo",
        text: "El centro de la formación. Reconocer de oído lo que escuchas y usarlo cuando tocas y compones.",
      },
      {
        title: "Composición",
        text: "De la idea a su realización sonora.",
        items: ["Armonía y análisis", "Contrapunto y orquestación", "Producción de audio", "Música con inteligencia artificial"],
      },
      {
        title: "Film scoring",
        text: "Composición musical para cine.",
      },
      {
        title: "Instrumento",
        text: "Técnica y repertorio en:",
        items: ["Guitarra clásica", "Guitarra eléctrica", "Bajo eléctrico", "Batería", "Piano"],
      },
    ],
    aboutTitle: "Con quién vas a estudiar",
    about: [
      {
        title: "Una tradición directa",
        text: "Estudié armonía, contrapunto, análisis y composición con Humberto Hernández Medrano, alumno de Dmitri Shostakovich.",
      },
      {
        title: "Experiencia profesional",
        text: "He compuesto y producido música para Televisa, TV Azteca y marcas como Honda y HSBC, y participé en series del productor Pedro Torres.",
      },
      {
        title: "Un método propio",
        text: "Llevo más de 15 años desarrollando una metodología que une técnica, escucha y disciplina de estudio.",
      },
    ],
    aboutLink: "Conoce mi historia",
    formatTitle: "Cómo trabajamos",
    format: [
      { label: "Sesiones", value: "Individuales, de una a tres horas" },
      { label: "Plan de estudio", value: "Hecho para ti, según tu nivel y tu meta" },
      { label: "Modalidad", value: "Presencial y en línea, según el programa" },
    ],
    stepsTitle: "Si te reconoces aquí",
    steps: [
      { title: "Preséntate", text: "Cuéntame qué tocas, desde cuándo, a dónde quieres llegar y cuánto estudias al día." },
      { title: "Nos conocemos", text: "Platicamos para saber si soy el maestro que necesitas y si podemos trabajar juntos." },
      { title: "Comenzamos", text: "Definimos tu plan de estudio y las condiciones, y empezamos." },
    ],
    closingTitle: "¿Vas en serio?",
    closingText: "Cuéntame quién eres y qué quieres lograr en la música.",
  },
  en: {
    seoTitle: "Professional Music Training with Luis Cárdenas",
    seoDescription:
      "One-to-one training for aspiring professional musicians: ear, harmony, composition, film scoring and instrument. Luis Cárdenas accepts very few students.",
    keywords: ["professional music training", "become a professional musician", "composition teacher", "harmony teacher", "ear training"],
    kicker: "One-to-one training · Very few students",
    title: "For those who want to be professional musicians",
    intro:
      "I'm Luis Cárdenas, a composer, guitarist and teacher. I accept very few students and work in depth with each one. I'm looking for people who have already decided to devote their lives to music.",
    write: "Introduce yourself",
    whatsapp: "WhatsApp",
    whatsappMessage: "Hi Luis, I want to be a professional musician and I'm interested in studying with you.",
    fitTitle: "This is for you if…",
    fit: [
      "You want to make a living from music, or have already started to.",
      "You can study every day and keep it up for years.",
      "You want complete training: ear, theory, composition and instrument.",
      "You are in a position to make a serious investment of time and money.",
    ],
    freeTitle: "If you want to learn for pleasure",
    freeText:
      "My harmony course and ear training web apps are free. You can move at your own pace without taking lessons with me.",
    freeCourse: "Harmony Course",
    freeApps: "Ear training apps",
    programsTitle: "What you'll study",
    programs: [
      {
        title: "Ear training",
        text: "The core of the training. Recognize what you hear and use it when you play and compose.",
      },
      {
        title: "Composition",
        text: "From the idea to its realization in sound.",
        items: ["Harmony and analysis", "Counterpoint and orchestration", "Audio production", "Music with artificial intelligence"],
      },
      {
        title: "Film scoring",
        text: "Musical composition for film.",
      },
      {
        title: "Instrument",
        text: "Technique and repertoire on:",
        items: ["Classical guitar", "Electric guitar", "Electric bass", "Drums", "Piano"],
      },
    ],
    aboutTitle: "Who you'll study with",
    about: [
      {
        title: "A direct tradition",
        text: "I studied harmony, counterpoint, analysis and composition with Humberto Hernández Medrano, a student of Dmitri Shostakovich.",
      },
      {
        title: "Professional experience",
        text: "I have composed and produced music for Televisa, TV Azteca and brands such as Honda and HSBC, and worked on series by producer Pedro Torres.",
      },
      {
        title: "A method of my own",
        text: "I have spent more than 15 years developing a methodology that brings together technique, listening and disciplined study.",
      },
    ],
    aboutLink: "Read my story",
    formatTitle: "How we work",
    format: [
      { label: "Sessions", value: "One-to-one, one to three hours" },
      { label: "Study plan", value: "Made for you, based on your level and your goal" },
      { label: "Format", value: "In person and online, depending on the program" },
    ],
    stepsTitle: "If this sounds like you",
    steps: [
      { title: "Introduce yourself", text: "Tell me what you play, how long you've played, where you want to go and how much you study each day." },
      { title: "We meet", text: "We talk to find out whether I'm the teacher you need and whether we can work together." },
      { title: "We begin", text: "We settle your study plan and the terms, and get to work." },
    ],
    closingTitle: "Are you serious about music?",
    closingText: "Tell me who you are and what you want to achieve in music.",
  },
};
