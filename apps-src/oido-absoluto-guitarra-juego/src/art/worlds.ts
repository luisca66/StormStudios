// worlds.ts — La dirección de fotografía de cada paisaje, en una tabla.
//
// Guitarra: hora azul en un patio con luna · Corno: amanecer de otoño en la montaña · Piano: noche
// polar con aurora · Fagot: atardecer en el cañaveral · Coro: alba sobre un mar de nubes ·
// Cello: tarde en un cañón de arenisca.
// Luis prefiere luz contenida: exposición por debajo de 1 de día y resplandor bajo.

import type { EnvironmentId } from "../environments";
import type { Look } from "./post";

export type SkyMode = "earth" | "night" | "aurora" | "cloudsea";

export interface World {
  sky: SkyMode;
  /** Hacia el sol o la luna: azimut (rad, 0 = +Z, π = al frente del laberinto) y altura del disco (grados). */
  azimuth: number;
  elevation: number;
  /** Altura de la luz que da sombra (grados). */
  lightElevation: number;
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
  /** altura · aspereza · nieve */
  ridge: [number, number, number, number];
  wind: number;
  look: Look;
  rays: number;
  rayFloor: number;
  /** Medio lado de la caja de sombras, en metros. */
  shadow: number;
  far: number;
}

export const WORLDS: Record<EnvironmentId, World> = {
  guitarra: {
    sky: "night", azimuth: 2.86, elevation: 9.5, lightElevation: 44,
    zenith: ["#15306e", 0.42], horizon: ["#5b6fa8", 0.36], glow: ["#ffd9a8", 0.2], sun: ["#b9ccff", 2.5],
    ground: "#5a3c30", ambient: 1.05, fog: [0.0035, 0.03, 0, 1], cloudShade: 0,
    clouds: [0.36, 0.05, 0.6, 0.3], disc: [0.99925, 9, 1, 0], ridge: [0.12, 0.6, 0, 0], wind: 0.4,
    look: { exposure: 1.18, contrast: 1.12, saturation: 1.2, shadow: "rgb(95%,98%,109%)", light: "rgb(104%,100%,95%)", bloom: 0.6 },
    rays: 0, rayFloor: 1, shadow: 38, far: 600,
  },
  corno: {
    sky: "earth", azimuth: 2.62, elevation: 9, lightElevation: 33,
    zenith: ["#3f7cc4", 0.56], horizon: ["#cfd2cf", 0.5], glow: ["#ffb46a", 0.3], sun: ["#ffdcae", 4.2],
    ground: "#6d5230", ambient: 0.95, fog: [0.0036, 0.04, 0, 1], cloudShade: 0,
    clouds: [0.4, 0.05, 0.9, 0.35], disc: [0.9995, 20, 0, 0], ridge: [0.24, 1, 0.55, 0], wind: 0.8,
    look: { exposure: 0.82, contrast: 1.14, saturation: 1.12, shadow: "rgb(96%,98%,108%)", light: "rgb(104%,100%,95%)", bloom: 0.3 },
    rays: 0.2, rayFloor: 0.8, shadow: 38, far: 700,
  },
  piano: {
    sky: "aurora", azimuth: 2.3, elevation: 30, lightElevation: 40,
    zenith: ["#0c1c40", 0.34], horizon: ["#3a5678", 0.28], glow: ["#a8d8ff", 0.1], sun: ["#d6e4f8", 2.3],
    ground: "#7d95b8", ambient: 1.1, fog: [0.0035, 0.03, 0, 1], cloudShade: 0,
    clouds: [0.12, 0.05, 0.5, 0.1], disc: [0.9995, 8, 1, 0], ridge: [0.16, 1, 0.9, 0], wind: 0.5,
    look: { exposure: 1.12, contrast: 1.14, saturation: 1.05, shadow: "rgb(94%,99%,110%)", light: "rgb(100%,101%,101%)", bloom: 0.55 },
    rays: 0, rayFloor: 1, shadow: 38, far: 600,
  },
  fagot: {
    sky: "earth", azimuth: 3.3, elevation: 5.5, lightElevation: 30,
    zenith: ["#2f5f9c", 0.5], horizon: ["#d9a98c", 0.44], glow: ["#ff8a3c", 0.36], sun: ["#ffc48a", 3.6],
    ground: "#5a4a24", ambient: 0.92, fog: [0.0038, 0.04, 0, 1], cloudShade: 0,
    clouds: [0.42, 0.05, 0.8, 0.6], disc: [0.9989, 9, 0, 0], ridge: [0.05, 0.4, 0, 0], wind: 1,
    look: { exposure: 0.86, contrast: 1.14, saturation: 1.1, shadow: "rgb(95%,99%,108%)", light: "rgb(104%,100%,94%)", bloom: 0.34 },
    rays: 0.16, rayFloor: 0.9, shadow: 38, far: 700,
  },
  coro: {
    sky: "cloudsea", azimuth: 2.75, elevation: 10, lightElevation: 38,
    zenith: ["#2f6ad0", 0.56], horizon: ["#efcdbd", 0.44], glow: ["#ffb06a", 0.24], sun: ["#ffe6c6", 3.5],
    ground: "#b7a0b4", ambient: 0.95, fog: [0.0016, 0.004, 0, 1], cloudShade: 0,
    clouds: [0.3, 0.05, 0.95, 0.35], disc: [0.9994, 20, 0, 0], ridge: [0, 0, 0, 0], wind: 0.6,
    look: { exposure: 0.74, contrast: 1.18, saturation: 1.14, shadow: "rgb(96%,97%,109%)", light: "rgb(104%,100%,95%)", bloom: 0.26 },
    rays: 0.16, rayFloor: 0.9, shadow: 40, far: 1200,
  },
  cello: {
    sky: "earth", azimuth: 2.2, elevation: 30, lightElevation: 47,
    zenith: ["#1c6fa8", 0.56], horizon: ["#9fd0d2", 0.52], glow: ["#ffd79a", 0.22], sun: ["#ffe0b0", 4.3],
    ground: "#b0643a", ambient: 0.95, fog: [0.0028, 0.02, 0, 1], cloudShade: 0,
    clouds: [0.34, 0.05, 0.9, 0.3], disc: [0.9996, 20, 0, 0], ridge: [0, 0, 0, 0], wind: 0.5,
    look: { exposure: 0.84, contrast: 1.14, saturation: 1.1, shadow: "rgb(98%,97%,107%)", light: "rgb(103%,100%,96%)", bloom: 0.26 },
    rays: 0.1, rayFloor: 0.9, shadow: 38, far: 600,
  },
};
