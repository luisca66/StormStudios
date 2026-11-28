import { describe, expect, it } from "vitest";
import { routing } from "@/i18n/routing";
import { getAllLessons, getLessonStatus } from "@/lib/course";
import {
  STUDY_PATHS,
  getStudyPathById,
  isStudyPathId,
  recommendStudyPath,
  resolveStepLinkHref,
} from "./rutas";

const FORBIDDEN_NOTE_NAMES = /\b(redondas?|blancas?|negras?|corcheas?|semicorcheas?)\b/i;

describe("STUDY_PATHS data integrity", () => {
  it("defines 4 study paths with 5 to 7 steps each and unique step IDs", () => {
    expect(STUDY_PATHS).toHaveLength(4);

    const seenStepIds = new Set<string>();
    for (const path of STUDY_PATHS) {
      expect(path.steps.length).toBeGreaterThanOrEqual(5);
      expect(path.steps.length).toBeLessThanOrEqual(7);

      for (const step of path.steps) {
        expect(seenStepIds.has(step.id)).toBe(false);
        seenStepIds.add(step.id);
        expect(step.title.es.trim().length).toBeGreaterThan(0);
        expect(step.title.en.trim().length).toBeGreaterThan(0);
        expect(step.purpose.es.trim().length).toBeGreaterThan(0);
        expect(step.purpose.en.trim().length).toBeGreaterThan(0);
        expect(step.duration.es.trim().length).toBeGreaterThan(0);
        expect(step.duration.en.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("uses only approved Spanish rhythm figure names (no redonda/blanca/negra)", () => {
    for (const path of STUDY_PATHS) {
      expect(path.title.es).not.toMatch(FORBIDDEN_NOTE_NAMES);
      expect(path.summary.es).not.toMatch(FORBIDDEN_NOTE_NAMES);
      expect(path.forWho.es).not.toMatch(FORBIDDEN_NOTE_NAMES);
      for (const step of path.steps) {
        expect(step.title.es).not.toMatch(FORBIDDEN_NOTE_NAMES);
        expect(step.purpose.es).not.toMatch(FORBIDDEN_NOTE_NAMES);
      }
    }
  });

  it("links every step to a real route or published bilingual lesson", () => {
    const lessonsBySlug = new Map(getAllLessons().map((lesson) => [lesson.slug, lesson]));

    for (const path of STUDY_PATHS) {
      for (const step of path.steps) {
        if (step.target.type === "route") {
          expect(Object.hasOwn(routing.pathnames, step.target.pathname)).toBe(true);
          expect(resolveStepLinkHref(step.target, "es")).toBe(step.target.pathname);
          expect(resolveStepLinkHref(step.target, "en")).toBe(step.target.pathname);
        } else {
          const lesson = lessonsBySlug.get(step.target.lessonSlug);
          expect(lesson).toBeDefined();
          expect(getLessonStatus(lesson!, "es")).toBe("published");
          expect(getLessonStatus(lesson!, "en")).toBe("published");

          const esHref = resolveStepLinkHref(step.target, "es");
          const enHref = resolveStepLinkHref(step.target, "en");
          expect(esHref).toMatchObject({ pathname: "/curso-armonia/[slug]" });
          expect(enHref).toMatchObject({ pathname: "/curso-armonia/[slug]" });
        }
      }
    }
  });

  it("validates path IDs and falls back safely", () => {
    expect(isStudyPathId("desde-cero")).toBe(true);
    expect(isStudyPathId("ya-se-algo")).toBe(true);
    expect(isStudyPathId("no-existe")).toBe(false);
    expect(isStudyPathId(null)).toBe(false);
    expect(getStudyPathById("entrenar-oido").id).toBe("entrenar-oido");
  });
});

describe("recommendStudyPath", () => {
  it("recommends examen-admision whenever the goal is exam", () => {
    expect(recommendStudyPath({ readsSheet: "no", playsOrSings: "no", goal: "exam" })).toBe("examen-admision");
    expect(recommendStudyPath({ readsSheet: "little", playsOrSings: "yes", goal: "exam" })).toBe("examen-admision");
    expect(recommendStudyPath({ readsSheet: "yes", playsOrSings: "yes", goal: "exam" })).toBe("examen-admision");
  });

  it("recommends entrenar-oido whenever the goal is ear training", () => {
    expect(recommendStudyPath({ readsSheet: "no", playsOrSings: "no", goal: "ear" })).toBe("entrenar-oido");
    expect(recommendStudyPath({ readsSheet: "yes", playsOrSings: "yes", goal: "ear" })).toBe("entrenar-oido");
  });

  it("recommends desde-cero for beginners starting from scratch", () => {
    expect(recommendStudyPath({ readsSheet: "no", playsOrSings: "no", goal: "scratch" })).toBe("desde-cero");
    expect(recommendStudyPath({ readsSheet: "no", playsOrSings: "yes", goal: "scratch" })).toBe("desde-cero");
    expect(recommendStudyPath({ readsSheet: "little", playsOrSings: "no", goal: "scratch" })).toBe("desde-cero");
  });

  it("recommends ya-se-algo when the learner already reads music or reads a little and plays/sings", () => {
    expect(recommendStudyPath({ readsSheet: "yes", playsOrSings: "no", goal: "scratch" })).toBe("ya-se-algo");
    expect(recommendStudyPath({ readsSheet: "yes", playsOrSings: "yes", goal: "scratch" })).toBe("ya-se-algo");
    expect(recommendStudyPath({ readsSheet: "little", playsOrSings: "yes", goal: "scratch" })).toBe("ya-se-algo");
  });
});
