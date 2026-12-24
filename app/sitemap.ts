import type { MetadataRoute } from "next";
import { APPS } from "@/data/apps/apps-catalog";
import { CLASSES_UPDATED_AT } from "@/data/classes/classes-content";
import { BLOG_POST_TRANSLATIONS } from "@/data/seo/blog-post-translations";
import { getMasteryPieceUrls, MASTERY_TRANSLATIONS } from "@/data/seo/mastery-translations";
import { getAllResources, getResourceUrls } from "@/data/resources/resources-catalog";
import { getBlogPosts, getLessonContent, getMasteryPiece, getMasteryPieces, getPageContent, getBlogPost } from "@/lib/mdx";
import { getAllLessons, getLessonRouteParams, getLessonStatus } from "@/lib/course";
import {
  getLocalizedRouteUrls,
  getLocalizedRouteUrlsByLocaleParams,
  BASE_URL,
} from "@/lib/seo/page-alternates";
import { routing, type Locale } from "@/i18n/routing";

const LOCALES = routing.locales;

const STATIC_ROUTES = [
  { route: "/", priority: 1.0, changeFrequency: "weekly" },
  { route: "/empieza-aqui", priority: 0.92, changeFrequency: "monthly" },
  { route: "/blog", priority: 0.9, changeFrequency: "weekly" },
  { route: "/maestria", priority: 0.85, changeFrequency: "weekly" },
  { route: "/resources", priority: 0.88, changeFrequency: "weekly" },
  { route: "/curso-armonia", priority: 0.9, changeFrequency: "monthly" },
  { route: "/herramientas/lectura-musical", priority: 0.78, changeFrequency: "monthly" },
  { route: "/herramientas/lectura-ritmica", priority: 0.78, changeFrequency: "monthly" },
  { route: "/apps", priority: 0.8, changeFrequency: "monthly" },
  { route: "/maestro-virtual", priority: 0.7, changeFrequency: "monthly" },
  { route: "/el-libro", priority: 0.8, changeFrequency: "monthly" },
  { route: "/quien-soy", priority: 0.7, changeFrequency: "monthly" },
  { route: "/mi-metodo", priority: 0.7, changeFrequency: "monthly" },
  { route: "/clases-taller", priority: 0.7, changeFrequency: "monthly" },
  { route: "/contacto", priority: 0.6, changeFrequency: "yearly" },
] as const;

type KnownStaticRoute = (typeof STATIC_ROUTES)[number]["route"];
const CONTENT_PAGE_SLUGS: Partial<Record<KnownStaticRoute, Record<Locale, string>>> = {
  "/quien-soy": { es: "quien-soy", en: "about-me" },
  "/mi-metodo": { es: "mi-metodo", en: "my-method" },
  "/el-libro": { es: "el-libro", en: "the-book" },
};

function buildLanguageAlternates(urls: Record<Locale, string>) {
  return {
    "es-MX": `${BASE_URL}${urls.es}`,
    "en-US": `${BASE_URL}${urls.en}`,
  };
}

function getMostRecentDate(dates: Array<Date | undefined>) {
  const validDates = dates.filter((date): date is Date => Boolean(date && Number.isFinite(date.getTime())));
  if (validDates.length === 0) {
    return undefined;
  }

  return new Date(Math.max(...validDates.map((date) => date.getTime())));
}

async function getStaticRouteLastModified(route: KnownStaticRoute) {
  if (route === "/blog") {
    const posts = await Promise.all(LOCALES.map((locale) => getBlogPosts(locale)));
    return getMostRecentDate(posts.flat().map((post) => post.lastModified));
  }

  if (route === "/maestria") {
    const pieces = await Promise.all(LOCALES.map((locale) => getMasteryPieces(locale)));
    return getMostRecentDate(pieces.flat().map((piece) => piece.lastModified));
  }

  if (route === "/curso-armonia") {
    const lessons = await Promise.all(
      getAllLessons().flatMap((lesson) => LOCALES.map((locale) => getLessonContent(locale, lesson.slug)))
    );
    return getMostRecentDate(lessons.map((lesson) => lesson?.lastModified));
  }

  if (route === "/clases-taller") return new Date(CLASSES_UPDATED_AT);

  const slugMap = CONTENT_PAGE_SLUGS[route];
  if (slugMap) {
    const pages = await Promise.all(
      LOCALES.map((locale) => getPageContent(locale, slugMap[locale]))
    );
    return getMostRecentDate(pages.map((page) => page?.lastModified));
  }

  return undefined;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];

  // 1. Rutas estáticas por locale usando pathnames localizados
  for (const route of STATIC_ROUTES) {
    const urls = getLocalizedRouteUrls(route.route);
    const lastModified = await getStaticRouteLastModified(route.route);

    for (const locale of LOCALES) {
      entries.push({
        url: `${BASE_URL}${urls[locale]}`,
        lastModified,
        changeFrequency: route.changeFrequency as MetadataRoute.Sitemap[number]["changeFrequency"],
        priority: route.priority,
        alternates: {
          languages: buildLanguageAlternates(urls),
        },
      });
    }
  }

  // 2. Lecciones del curso con ruta localizada
  for (const lesson of getAllLessons().filter(lesson => lesson.status !== "construction")) {
    const urls = getLocalizedRouteUrlsByLocaleParams(
      "/curso-armonia/[slug]",
      getLessonRouteParams(lesson)
    );
    const lessonVariants = await Promise.all(LOCALES.map((locale) => getLessonContent(locale, lesson.slug)));
    const lastModified = getMostRecentDate(lessonVariants.map((lesson) => lesson?.lastModified));
    const publishedLocales = LOCALES.filter((locale) => getLessonStatus(lesson, locale) === "published");

    for (const locale of publishedLocales) {
      entries.push({
        url: `${BASE_URL}${urls[locale]}`,
        lastModified,
        changeFrequency: "monthly",
        priority: 0.7,
        alternates: {
          languages: Object.fromEntries(publishedLocales.map((language) => [
            language === "es" ? "es-MX" : "en-US", `${BASE_URL}${urls[language]}`,
          ])),
        },
      });
    }
  }

  // 3. Detalles de apps indexables
  for (const app of APPS) {
    const urls = getLocalizedRouteUrls("/apps/[slug]", { slug: app.slug });

    for (const locale of LOCALES) {
      entries.push({
        url: `${BASE_URL}${urls[locale]}`,
        lastModified: undefined,
        changeFrequency: "monthly",
        priority: 0.72,
        alternates: {
          languages: buildLanguageAlternates(urls),
        },
      });
    }
  }

  // 4. Posts del blog con slugs traducidos reales
  for (const translation of BLOG_POST_TRANSLATIONS) {
    const postEs = await getBlogPost("es", translation.slugs.es);
    const postEn = await getBlogPost("en", translation.slugs.en);
    const lastModified = getMostRecentDate([
      postEs?.lastModified,
      postEn?.lastModified,
      postEs?.frontmatter.date ? new Date(postEs.frontmatter.date) : undefined,
      postEn?.frontmatter.date ? new Date(postEn.frontmatter.date) : undefined,
    ]);

    const urls = {
      es: `/es/blog/${translation.slugs.es}`,
      en: `/en/blog/${translation.slugs.en}`,
    };

    for (const locale of LOCALES) {
      entries.push({
        url: `${BASE_URL}${urls[locale]}`,
        lastModified,
        changeFrequency: "monthly",
        priority: 0.76,
        alternates: {
          languages: buildLanguageAlternates(urls),
        },
      });
    }
  }

  // 5. Piezas de Maestría con slugs traducidos
  for (const translation of MASTERY_TRANSLATIONS) {
    const urls = getMasteryPieceUrls("es", translation.slugs.es) as Record<Locale, string>;
    const pieces = await Promise.all(LOCALES.map((locale) => getMasteryPiece(locale, translation.slugs[locale])));
    const lastModified = getMostRecentDate(pieces.map((piece) => piece?.lastModified));

    for (const locale of LOCALES) {
      entries.push({
        url: `${BASE_URL}${urls[locale]}`,
        lastModified,
        changeFrequency: "monthly",
        priority: 0.76,
        alternates: {
          languages: buildLanguageAlternates(urls),
        },
      });
    }
  }

  // 6. Guías temáticas indexables
  for (const resource of getAllResources()) {
    const urls = getResourceUrls(resource);

    for (const locale of LOCALES) {
      entries.push({
        url: `${BASE_URL}${urls[locale]}`,
        lastModified: undefined,
        changeFrequency: "monthly",
        priority: 0.74,
        alternates: {
          languages: buildLanguageAlternates(urls),
        },
      });
    }
  }

  return entries;
}
