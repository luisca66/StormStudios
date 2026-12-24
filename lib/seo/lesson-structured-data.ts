import type { Locale } from "@/i18n/routing";
import type { LessonConfig } from "@/types/course";
import { VIDEO_METADATA } from "@/data/course/video-metadata";
import { getCourseConfig, getLessonUrlSlug } from "@/lib/course";
import { BASE_URL, getAbsoluteUrl, getLanguageCode, getLocalizedPathname } from "@/lib/seo/page-alternates";

/** Videos que la lección muestra en ese idioma, con la misma prioridad que LessonLayout. */
export function getLessonVideoIds(lesson: LessonConfig, locale: Locale) {
  const videos = lesson.videosByLocale?.[locale] ?? lesson.videos ?? [];
  return videos.map((video) => ({
    id: locale === "en" ? video.youtubeIdEn ?? video.youtubeId : video.youtubeId,
    name: video.title?.[locale] ?? lesson.title[locale],
    description: video.description?.[locale] ?? lesson.description[locale],
  }));
}

/** Datos de Schema.org de una lección: recurso didáctico, ruta de navegación y videos. */
export function buildLessonStructuredData(lesson: LessonConfig, locale: Locale) {
  const course = getCourseConfig();
  const inLanguage = getLanguageCode(locale);
  const homeUrl = getAbsoluteUrl(getLocalizedPathname("/", locale));
  const courseUrl = getAbsoluteUrl(getLocalizedPathname("/curso-armonia", locale));
  const url = getAbsoluteUrl(
    getLocalizedPathname("/curso-armonia/[slug]", locale, { slug: getLessonUrlSlug(lesson, locale) })
  );

  // Sin fecha de publicación Google descarta el video, así que no se anuncia.
  const videos = getLessonVideoIds(lesson, locale).flatMap(({ id, name, description }) => {
    const metadata = VIDEO_METADATA[id];
    if (!metadata) return [];
    return [{
      "@type": "VideoObject",
      name,
      description,
      thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      uploadDate: metadata.uploadDate,
      duration: metadata.duration,
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
      inLanguage,
    }];
  });

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LearningResource",
        "@id": `${url}#lesson`,
        name: lesson.title[locale],
        description: lesson.description[locale],
        url,
        inLanguage,
        learningResourceType: locale === "es" ? "Lección" : "Lesson",
        isAccessibleForFree: true,
        ...(lesson.estimatedMinutes ? { timeRequired: `PT${lesson.estimatedMinutes}M` } : {}),
        author: { "@type": "Person", "@id": `${BASE_URL}/#luis-cardenas`, name: "Luis Cárdenas" },
        isPartOf: { "@type": "Course", name: course.title[locale], description: course.description[locale], url: courseUrl },
        ...(videos.length ? { video: videos } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: locale === "es" ? "Inicio" : "Home", item: homeUrl },
          { name: course.title[locale], item: courseUrl },
          { name: lesson.title[locale], item: url },
        ].map((entry, index) => ({ "@type": "ListItem", position: index + 1, ...entry })),
      },
    ],
  };
}
