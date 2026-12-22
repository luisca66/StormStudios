import type { LessonConfig } from "@/types/course";

export const lesson: LessonConfig = {
  id: "p02-ritmica",
  slug: "p02-ritmica",
  order: 1.2,
  module: "propedeutico",

  title: {
    es: "P02 – Escritura de la Rítmica Musical",
    en: "P02 – Writing Musical Rhythm",
  },
  description: {
    es: "Aprende a leer, tocar y escribir ritmo: figuras, silencios, compases y punto, con ejemplos que suenan y ejercicios por etapas que te dicen en qué fallaste.",
    en: "Learn to read, play and write rhythm: note values, rests, time signatures and dots, with playable examples and staged exercises that show what you missed.",
  },
  estimatedMinutes: 40,

  prerequisites: ["p01-notas"],

  videosByLocale: {
    es: [
      {
        youtubeId: "eSh6LBMKT4M",
        embedUrl: "https://www.youtube.com/embed/eSh6LBMKT4M?si=CdHYXW8CnLrm7-27",
      },
    ],
    en: [
      {
        youtubeId: "NQB4oav_5iQ",
        embedUrl: "https://www.youtube.com/embed/NQB4oav_5iQ?si=gwpEexKtjGtW_H1v",
      },
    ],
  },

  toolsByLocale: {
    es: [
      {
        kind: "app",
        title: {
          es: "Juego de Lectura Rítmica",
          en: "Rhythm Reading Game",
        },
        description: {
          es: "Doce etapas: escucha, repite de oído, lee a primera vista, completa el compás y escribe dictados.",
          en: "Twelve stages: listen, echo by ear, read at first sight, complete the measure, and write dictations.",
        },
        url: "/herramientas/lectura-ritmica",
        icon: "🎵",
      },
      {
        kind: "app",
        title: {
          es: "Lecto-escritura de Batería",
          en: "Drum Reading and Writing",
        },
        description: {
          es: "Cierre creativo: escribe tu propio ritmo de batería con las figuras que aprendiste y escúchalo.",
          en: "Creative wrap-up: write your own drum rhythm with the figures you learned and hear it.",
        },
        url: "/apps/storm-bateria-v9.6.html",
        icon: "🥁",
      },
    ],
    en: [
      {
        kind: "app",
        title: {
          es: "Juego de Lectura Rítmica",
          en: "Rhythm Reading Game",
        },
        description: {
          es: "Doce etapas: escucha, repite de oído, lee a primera vista, completa el compás y escribe dictados.",
          en: "Twelve stages: listen, echo by ear, read at first sight, complete the measure, and write dictations.",
        },
        url: "/herramientas/lectura-ritmica",
        icon: "🎵",
      },
      {
        kind: "app",
        title: {
          es: "Lecto-escritura de Batería",
          en: "Drum Reading and Writing",
        },
        description: {
          es: "Cierre creativo: escribe tu propio ritmo de batería con las figuras que aprendiste y escúchalo.",
          en: "Creative wrap-up: write your own drum rhythm with the figures you learned and hear it.",
        },
        url: "/apps/storm-bateria-v9.6-en.html",
        icon: "🥁",
      },
    ],
  },

  activeRules: [],

  tags: ["rítmica", "figuras", "compás", "propedéutico"],
};
