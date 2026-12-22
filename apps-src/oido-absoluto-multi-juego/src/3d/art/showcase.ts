// showcase.ts — La toma de cada mundo que se ve detrás de los menús.
// `angle` es el azimut de la cámara alrededor del personaje (0 = +Z).

export interface Shot {
  at: [number, number, number];
  yaw: number;
  angle: number;
  sway: number;
  distance: number;
  height: number;
  look: number;
}

export const SHOWCASE: Record<number, Shot> = {
  1: { at: [2, 0, 3], yaw: 0.35, angle: 0.12, sway: 0.22, distance: 7.6, height: 1.7, look: 2.1 },
  2: { at: [16, -40, 74], yaw: 0.5, angle: 0.1, sway: 0.25, distance: 4.4, height: 0.9, look: 0.5 },
  3: { at: [0, 0, 0], yaw: 2.6, angle: 3.3, sway: 0.3, distance: 8.5, height: 1.6, look: 0.4 },
  4: { at: [0, 0, 0], yaw: 2.75, angle: 2.45, sway: 0.2, distance: 7.2, height: 1.9, look: 1.2 },
  5: { at: [0, 6, 0], yaw: 0.9, angle: 0.25, sway: 0.25, distance: 9, height: 1.4, look: 1.3 },
};
