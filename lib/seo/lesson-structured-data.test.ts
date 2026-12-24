import { describe, expect, it } from "vitest";
import { VIDEO_METADATA } from "@/data/course/video-metadata";
import { getAllLessons, getLessonStatus } from "@/lib/course";
import { buildLessonStructuredData, getLessonVideoIds } from "./lesson-structured-data";

const cases = (["es", "en"] as const).flatMap((locale) =>
  getAllLessons()
    .filter((lesson) => getLessonStatus(lesson, locale) === "published")
    .map((lesson) => ({ locale, lesson, id: lesson.id }))
);

describe("datos estructurados de las lecciones", () => {
  it.each(cases)("$locale $id anuncia todos sus videos con fecha y duración", ({ lesson, locale }) => {
    const ids = getLessonVideoIds(lesson, locale).map((video) => video.id);
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) {
      expect(VIDEO_METADATA[id], `Falta ${id} en data/course/video-metadata.ts`).toBeDefined();
      expect(Number.isNaN(Date.parse(VIDEO_METADATA[id].uploadDate))).toBe(false);
      expect(VIDEO_METADATA[id].duration).toMatch(/^PT(\d+H)?(\d+M)?(\d+S)?$/);
    }
    const [resource, breadcrumb] = buildLessonStructuredData(lesson, locale)["@graph"];
    expect(resource).toMatchObject({ "@type": "LearningResource", name: lesson.title[locale] });
    expect((resource as { video: unknown[] }).video).toHaveLength(ids.length);
    expect(breadcrumb).toMatchObject({ "@type": "BreadcrumbList" });
  });

  it("usa la dirección y el video propios de cada idioma", () => {
    const lesson = getAllLessons().find((item) => item.id === "05-leccion-4")!;
    const es = JSON.stringify(buildLessonStructuredData(lesson, "es"));
    const en = JSON.stringify(buildLessonStructuredData(lesson, "en"));
    expect(es).toContain("/es/curso-armonia/05-leccion-4");
    expect(es).toContain("uoDf2GlLoHA");
    expect(en).toContain("/en/harmony-course/05-lesson-4-triads-fifth-chords");
    expect(en).toContain("ck91N4tdGSs");
  });
});
