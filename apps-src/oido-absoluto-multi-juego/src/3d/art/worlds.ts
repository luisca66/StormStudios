// worlds.ts — La dirección de fotografía de cada mundo, en una tabla.
//
// 1 Pradera: media mañana dorada · 2 Océano: arrecife soleado · 3 Cosmos: nebulosa de color ·
// 4 Pantano: noche húmeda con luna y luces propias · 5 Nubes: amanecer rosa sobre un mar de nubes.

import type { Look } from "./post";

export type SkyMode = "earth" | "water" | "space" | "night" | "cloudsea";

export interface World {
  sky: SkyMode;
  /** Dirección hacia el sol: azimut (rad, 0 = +Z) y altura (grados). */
  azimuth: number;
  elevation: number;
  zenith: [string, number];
  horizon: [string, number];
  glow: [string, number];
  sun: [string, number];
  ground: string;
  ambient: number;
  /** densidad · caída con la altura · altura base · halo */
  fog: [number, number, number, number];
  cloudShade: number;
  /** cobertura · escala · brillo · cirros */
  clouds: [number, number, number, number];
  disc: [number, number, number, number];
  ridge: [number, number, number, number];
  wind: number;
  look: Look;
  rays: number;
  rayFloor: number;
  /** Medio lado de la caja de sombras, en metros. */
  shadow: number;
  far: number;
}

export const WORLDS: Record<number, World> = {
  1: {
    sky: "earth", azimuth: -0.67, elevation: 33,
    zenith: ["#1a5cc4", 0.62], horizon: ["#a3cdeb", 0.62], glow: ["#ffdf9e", 0.32], sun: ["#ffe7bf", 4.7],
    ground: "#66763a", ambient: 1.05, fog: [0.0013, 0.012, 0, 1], cloudShade: 0.42,
    clouds: [0.44, 0.05, 0.86, 0.22], disc: [0.99955, 26, 0, 0], ridge: [0.17, 0.9, 0.25, 0], wind: 1,
    look: { exposure: 0.92, contrast: 1.1, saturation: 1.26, shadow: "rgb(95%,99%,107%)", light: "rgb(103%,100%,96%)", bloom: 0.32 },
    rays: 0.18, rayFloor: 0.75, shadow: 52, far: 1200,
  },
  2: {
    sky: "water", azimuth: -0.35, elevation: 62,
    zenith: ["#46c4f0", 0.7], horizon: ["#1180c2", 0.46], glow: ["#d6f6ff", 0.36], sun: ["#ffe9c4", 5.4],
    ground: "#d8b67c", ambient: 0.92, fog: [0.001, 0, 0, 1], cloudShade: 0,
    clouds: [0, 0, 0, 0], disc: [1, 0, 0, 0], ridge: [0, 0, 0, 0], wind: 1,
    look: { exposure: 0.95, contrast: 1.12, saturation: 1.28, shadow: "rgb(96%,99%,108%)", light: "rgb(104%,100%,96%)", bloom: 0.38 },
    rays: 0.36, rayFloor: 0.6, shadow: 60, far: 700,
  },
  3: {
    sky: "space", azimuth: 2.1, elevation: 24,
    zenith: ["#2a2f86", 0.3], horizon: ["#7a4fae", 0.3], glow: ["#ffc48a", 0.1], sun: ["#fff0dc", 6.4],
    ground: "#2b2466", ambient: 1.5, fog: [0.000001, 0, 0, 0], cloudShade: 0,
    clouds: [0, 0, 0, 0], disc: [1, 0, 0, 0], ridge: [0, 0, 0, 0], wind: 0,
    look: { exposure: 1.15, contrast: 1.16, saturation: 1.22, shadow: "rgb(96%,97%,110%)", light: "rgb(103%,100%,98%)", bloom: 0.8 },
    rays: 0, rayFloor: 1, shadow: 30, far: 3000,
  },
  4: {
    sky: "night", azimuth: 0.35, elevation: 27,
    zenith: ["#0b2430", 0.34], horizon: ["#2f5c5c", 0.28], glow: ["#b0e6da", 0.17], sun: ["#c6e6ea", 1.4],
    ground: "#16231a", ambient: 0.8, fog: [0.0125, 0.035, 0, 1], cloudShade: 0,
    clouds: [0.46, 0.05, 0.7, 0.3], disc: [0.9993, 10, 1, 0.25], ridge: [0, 0, 0, 0], wind: 0.5,
    look: { exposure: 1.6, contrast: 1.2, saturation: 1.06, shadow: "rgb(92%,100%,109%)", light: "rgb(100%,102%,98%)", bloom: 0.95 },
    rays: 0.3, rayFloor: 0.3, shadow: 46, far: 500,
  },
  5: {
    sky: "cloudsea", azimuth: 0.62, elevation: 15,
    zenith: ["#2f6fe0", 0.62], horizon: ["#ffb09c", 0.66], glow: ["#ff8a3c", 0.55], sun: ["#ffc48c", 5.2],
    ground: "#b58ac4", ambient: 1.0, fog: [0.0007, 0.004, -40, 1], cloudShade: 0,
    clouds: [0.3, 0.05, 1, 0.35], disc: [0.9994, 30, 0, 0], ridge: [0, 0, 0, 0], wind: 1,
    look: { exposure: 0.9, contrast: 1.2, saturation: 1.34, shadow: "rgb(96%,96%,110%)", light: "rgb(104%,100%,95%)", bloom: 0.42 },
    rays: 0.22, rayFloor: 0.9, shadow: 40, far: 1400,
  },
};
