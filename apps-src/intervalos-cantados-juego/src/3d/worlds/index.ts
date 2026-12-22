import type { Builder } from "./types";
import { castle, neonCity, openSea, orbit } from "./one";
import { fjord, giza, jungle, storm } from "./two";
import { abyss, caldera, moon, temple, vortex } from "./three";

export const WORLDS: Record<number, Builder> = {
  1: neonCity, 2: openSea, 3: castle, 4: orbit, 5: giza, 6: fjord, 7: jungle,
  8: storm, 9: abyss, 10: caldera, 11: temple, 12: moon, 13: vortex,
};

/** Color de cada mundo, para pintar el menú sin tener que construirlos. */
export const ACCENTS: Record<number, string> = {
  1: "#00ffcc", 2: "#4fc3ff", 3: "#ffb02e", 4: "#ff6a4d", 5: "#ffc53d", 6: "#5fe3ff", 7: "#d4ff4a",
  8: "#c08bff", 9: "#3df2e0", 10: "#ff7033", 11: "#ffd98a", 12: "#ffe2ae", 13: "#ff80df",
};
