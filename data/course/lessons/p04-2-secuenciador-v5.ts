import type { LessonConfig } from "@/types/course";

// Cada versión nueva del secuenciador entra como su propio renglón debajo de P04 (P04.1, P04.2…).
// P04 y P04.1 se quedan con las versiones v3 y v4 para acompañar sus videos.
export const lesson: LessonConfig = {
  id: "p04-2-secuenciador-v5",
  slug: "p04-2-secuenciador-v5",
  order: 1.46,
  module: "propedeutico",

  title: {
    es: "P04.2 – Uso del Secuenciador v5",
    en: "P04.2 – Using the Sequencer v5",
  },
  description: {
    es: "La versión más reciente del secuenciador: todo en una sola pantalla, con mouse, teclado, MIDI, micrófono y editor de teclas.",
    en: "The latest version of the sequencer: everything on a single screen, with mouse, keyboard, MIDI, microphone and key editor.",
  },
  estimatedMinutes: 9,

  prerequisites: ["p04-1-secuenciador-v4"],

  videosByLocale: {
    es: [{ youtubeId: "wI8C3Kld5sk", embedUrl: "https://www.youtube.com/embed/wI8C3Kld5sk?si=lqz9s_1zxQIaqAFw" }],
    en: [{ youtubeId: "GZ_tJi1U5DQ", embedUrl: "https://www.youtube.com/embed/GZ_tJi1U5DQ?si=ocwI3Z2YkHQlAUtO" }],
  },

  tools: [
    {
      kind: "sequencer",
      title: {
        es: "Storm Sequencer v5.0",
        en: "Storm Sequencer v5.0",
      },
      description: {
        es: "La versión más reciente del secuenciador: todo en una sola pantalla, entrada con mouse, teclado, MIDI y micrófono, editor de teclas y pista de acordes.",
        en: "The latest version of the sequencer: everything on a single screen, input with mouse, keyboard, MIDI and microphone, key editor and chord track.",
      },
      url: "/sequencer/v5",
      icon: "🎹",
    },
  ],

  activeRules: [],

  tags: ["secuenciador", "herramienta", "propedéutico"],
};
