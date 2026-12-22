// Rasgos visuales de cada grado. La teoría vive en degrees.ts (copia literal de la del sitio).
import { ALL_DEGREES_OPTIONS, type Degree } from "./degrees";
export type { Degree } from "./degrees";

/** n = simetría de la figura = número del grado. `altered` dobla su línea en el sello. */
interface DegreeInfo { row: number; n: number; key: string; altered: boolean; color: string }
const info = (d: Degree, n: number, key: string, color: string, altered = false): DegreeInfo => ({ row: ALL_DEGREES_OPTIONS.indexOf(d), n, key, altered, color });
export const DEGREES: Record<Degree, DegreeInfo> = {
  I: info("I", 0, "1", "#ffe9c4"),
  II: info("II", 2, "2", "#ffb27a"),
  IIfr: info("IIfr", 2, "Q", "#ff7a5c", true),
  III: info("III", 3, "3", "#ffd45e"),
  IIImaj: info("IIImaj", 3, "A", "#dff26a", true),
  IV: info("IV", 4, "4", "#a8e07a"),
  IVly: info("IVly", 4, "W", "#5fe0a4", true),
  V: info("V", 5, "5", "#6fd8ff"),
  VI: info("VI", 6, "6", "#8fa8ff"),
  VImel: info("VImel", 6, "E", "#b48cff", true),
  VIIST: info("VIIST", 7, "7", "#e79aff"),
  VIIsen: info("VIIsen", 7, "R", "#ff8fc6", true),
};
export const FIELD_ROWS = ALL_DEGREES_OPTIONS.length;
export const roman = (d: Degree): string => /^[IV]+/.exec(d)![0];
/** Apellido del grado según el curso: IIfr, IIImaj (picardía), IVly, VImel, VIIst (subtónica), VIIsen (sensible). */
export const suffix = (d: Degree): string => d.slice(roman(d).length).toLowerCase();
