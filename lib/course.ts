/**
 * lib/course.ts
 *
 * Utilidades del servidor para cargar lecciones, calcular navegación
 * y exponer la configuración del curso. Todo corre en el servidor
 * (Next.js Server Components / generateStaticParams).
 */

import type { Locale } from "@/i18n/routing";
import type { LessonConfig } from "@/types/course";
import { COURSE_CONFIG } from "@/data/course/course-config";
import { LESSON_URL_SLUGS } from "@/data/seo/localized-slugs";

// ─── Importaciones de lecciones ───────────────────────────────────────────────
// Se importan estáticamente para que Next.js pueda hacer tree-shaking
// y generateStaticParams funcione en build time.

import { lesson as l00 } from "@/data/course/lessons/00-introduccion";
import { lesson as lP01 } from "@/data/course/lessons/p01-notas";
import { lesson as lP02 } from "@/data/course/lessons/p02-ritmica";
import { lesson as lP03 } from "@/data/course/lessons/p03-intervalos";
import { lesson as lP04 } from "@/data/course/lessons/p04-secuenciador";
import { lesson as lP041 } from "@/data/course/lessons/p04-1-secuenciador-v4";
import { lesson as lP042 } from "@/data/course/lessons/p04-2-secuenciador-v5";
import { lesson as l02 } from "@/data/course/lessons/02-leccion-1";
import { lesson as l03 } from "@/data/course/lessons/03-leccion-2";
import { lesson as l04 } from "@/data/course/lessons/04-leccion-3";
import { lesson as l05 } from "@/data/course/lessons/05-leccion-4";
import { lesson as l06 } from "@/data/course/lessons/06-leccion-5";
import { lesson as l07 } from "@/data/course/lessons/07-leccion-6";
import { lesson as l08 } from "@/data/course/lessons/08-leccion-7";
import { lesson as l09 } from "@/data/course/lessons/09-leccion-8";
import { lesson as l10 } from "@/data/course/lessons/10-leccion-9";

// ─── Registro maestro ─────────────────────────────────────────────────────────

/**
 * Todas las lecciones publicadas, ordenadas por `order`.
 * Para agregar una lección nueva: importarla arriba y añadirla aquí.
 */
const ALL_LESSONS: LessonConfig[] = [
  l00, lP01, lP02, lP03, lP04, lP041, lP042, l02, l03, l04, l05, l06, l07, l08, l09, l10,
]
  .filter((l) => l.status !== "hidden") // las ocultas no se publican ni se enlazan
  .sort((a, b) => a.order - b.order);


// ─── API pública ──────────────────────────────────────────────────────────────

/**
 * Retorna todas las lecciones publicadas.
 */
export function getAllLessons(): LessonConfig[] {
  return ALL_LESSONS;
}

/** Publication can differ while a translation is being prepared. */
export function getLessonStatus(lesson: LessonConfig, locale: string) {
  return lesson.statusByLocale?.[locale as Locale] ?? lesson.status ?? "published";
}

/**
 * Busca una lección por slug. Retorna `undefined` si no existe.
 */
export function getLessonBySlug(slug: string): LessonConfig | undefined {
  return ALL_LESSONS.find((l) => l.slug === slug);
}

/**
 * Retorna el slug público para un idioma, conservando `lesson.slug` como ID interno.
 */
export function getLessonUrlSlug(lessonOrSlug: LessonConfig | string, locale: Locale): string {
  const slug = typeof lessonOrSlug === "string" ? lessonOrSlug : lessonOrSlug.slug;
  return LESSON_URL_SLUGS[slug]?.[locale] ?? slug;
}

/**
 * Busca una lección por su slug público localizado.
 * También acepta el slug interno legacy para mantener compatibilidad con links viejos.
 */
export function getLessonByLocalizedSlug(
  locale: Locale,
  localizedSlug: string
): LessonConfig | undefined {
  return ALL_LESSONS.find(
    (lesson) =>
      lesson.slug === localizedSlug ||
      getLessonUrlSlug(lesson, locale) === localizedSlug
  );
}

/**
 * Params localizados para rutas de lección.
 */
export function getLessonRouteParams(lessonOrSlug: LessonConfig | string): Record<Locale, { slug: string }> {
  return {
    es: { slug: getLessonUrlSlug(lessonOrSlug, "es") },
    en: { slug: getLessonUrlSlug(lessonOrSlug, "en") },
  };
}

/**
 * Retorna la lección anterior y la siguiente para navegación.
 */
export function getLessonNav(
  slug: string
): { prev: LessonConfig | null; next: LessonConfig | null } {
  const idx = ALL_LESSONS.findIndex((l) => l.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? ALL_LESSONS[idx - 1] : null,
    next: idx < ALL_LESSONS.length - 1 ? ALL_LESSONS[idx + 1] : null,
  };
}

/**
 * Lecciones publicadas en un idioma donde el Maestro Virtual revisa el MIDI
 * (tienen ejercicio y número de lección). Fuente única para los textos que
 * describen su alcance, para que no se queden atrás al publicar lecciones.
 */
export function getVirtualTeacherLessons(locale: Locale): LessonConfig[] {
  return ALL_LESSONS.filter(
    (lesson) =>
      lesson.exercise &&
      lesson.lessonNumber !== undefined &&
      getLessonStatus(lesson, locale) === "published"
  );
}

/**
 * Retorna las lecciones de un módulo dado.
 */
export function getLessonsByModule(moduleId: string): LessonConfig[] {
  return ALL_LESSONS.filter((l) => l.module === moduleId);
}

/**
 * Retorna la configuración global del curso.
 */
export function getCourseConfig() {
  return COURSE_CONFIG;
}

/**
 * Calcula el progreso del módulo (para ProgressTracker).
 * Recibe los slugs de lecciones completadas desde localStorage.
 */
export function getModuleProgress(
  moduleId: string,
  completedSlugs: string[]
): { total: number; completed: number; percentage: number } {
  const lessons = getLessonsByModule(moduleId);
  const completed = lessons.filter((l) =>
    completedSlugs.includes(l.slug)
  ).length;
  return {
    total: lessons.length,
    completed,
    percentage: lessons.length > 0 ? Math.round((completed / lessons.length) * 100) : 0,
  };
}
