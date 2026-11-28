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
        if (step.note) {
          expect(step.note.text.es.trim().length).toBeGreaterThan(0);
          expect(step.note.text.en.trim().length).toBeGreaterThan(0);
        }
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
        if (step.note) {
          expect(step.note.text.es).not.toMatch(FORBIDDEN_NOTE_NAMES);
        }
      }
    }
  });

  it("links every step (and optional note) to a real route or published bilingual lesson", () => {
    const lessonsBySlug = new Map(getAllLessons().map((lesson) => [lesson.slug, lesson]));

    const verifyTarget = (target: (typeof STUDY_PATHS)[number]["steps"][number]["target"]) => {
      if (target.type === "route") {
        expect(Object.hasOwn(routing.pathnames, target.pathname)).toBe(true);
        expect(resolveStepLinkHref(target, "es")).toBe(target.pathname);
        expect(resolveStepLinkHref(target, "en")).toBe(target.pathname);
      } else {
        const lesson = lessonsBySlug.get(target.lessonSlug);
        expect(lesson).toBeDefined();
        expect(getLessonStatus(lesson!, "es")).toBe("published");
        expect(getLessonStatus(lesson!, "en")).toBe("published");

        const esHref = resolveStepLinkHref(target, "es");
        const enHref = resolveStepLinkHref(target, "en");
        expect(esHref).toMatchObject({ pathname: "/curso-armonia/[slug]" });
        expect(enHref).toMatchObject({ pathname: "/curso-armonia/[slug]" });
      }
    };

    for (const path of STUDY_PATHS) {
      for (const step of path.steps) {
        verifyTarget(step.target);
        if (step.note) {
          verifyTarget(step.note.target);
        }
      }
    }
  });

  it("keeps P04 as the sequencer step and attaches the P04.2 note where expected", () => {
    const desdeCero = getStudyPathById("desde-cero");
    const dcSeq = desdeCero.steps.find((s) => s.id === "dc-secuenciador");
    const dcLast = desdeCero.steps[desdeCero.steps.length - 1];
    expect(dcSeq?.target).toEqual({ type: "lesson", lessonSlug: "p04-secuenciador" });
    expect(dcLast?.id).toBe("dc-armonia-1");
    expect(dcLast?.note?.target).toEqual({ type: "lesson", lessonSlug: "p04-2-secuenciador-v5" });

    const yaSeAlgo = getStudyPathById("ya-se-algo");
    const ysSeq = yaSeAlgo.steps.find((s) => s.id === "ys-secuenciador");
    expect(ysSeq?.target).toEqual({ type: "lesson", lessonSlug: "p04-secuenciador" });
    expect(ysSeq?.note?.target).toEqual({ type: "lesson", lessonSlug: "p04-2-secuenciador-v5" });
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

  it("recommends desde-cero when readsSheet is no or little (regardless of playing/singing)", () => {
    expect(recommendStudyPath({ readsSheet: "no", playsOrSings: "no", goal: "scratch" })).toBe("desde-cero");
    expect(recommendStudyPath({ readsSheet: "no", playsOrSings: "yes", goal: "scratch" })).toBe("desde-cero");
    expect(recommendStudyPath({ readsSheet: "little", playsOrSings: "no", goal: "scratch" })).toBe("desde-cero");
    expect(recommendStudyPath({ readsSheet: "little", playsOrSings: "yes", goal: "scratch" })).toBe("desde-cero");
  });

  it("recommends ya-se-algo only when readsSheet is yes with goal scratch", () => {
    expect(recommendStudyPath({ readsSheet: "yes", playsOrSings: "no", goal: "scratch" })).toBe("ya-se-algo");
    expect(recommendStudyPath({ readsSheet: "yes", playsOrSings: "yes", goal: "scratch" })).toBe("ya-se-algo");
  });
});
