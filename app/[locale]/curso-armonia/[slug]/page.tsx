import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import {
  getAllLessons,
  getLessonByLocalizedSlug,
  getLessonNav,
  getLessonStatus,
  getLessonRouteParams,
  getLessonUrlSlug,
} from "@/lib/course";
import { getLessonContent } from "@/lib/mdx";
import LessonLayout from "@/components/course/LessonLayout";
import { JsonLd } from "@/components/JsonLd";
import { buildLessonStructuredData } from "@/lib/seo/lesson-structured-data";
import { MDXRemote } from "next-mdx-remote/rsc";
import { componentesRitmica } from "@/components/course/ritmica/mdx";
import { setRequestLocale } from "next-intl/server";
import {
  createPageMetadata,
  getLocalizedPathname,
  getLocalizedRouteUrlsByLocaleParams,
} from "@/lib/seo/page-alternates";
import type { Locale } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string; slug: string }> };

// Slugs fuera de generateStaticParams caen en el 404 raíz prerenderizado. Con
// dynamicParams activo, notFound() en runtime devolvía un HTML vacío (auditoría P2-08).
export const dynamicParams = false;

export async function generateStaticParams() {
  const locales = ["es", "en"];
  // Incluye el slug interno antiguo cuando difiere del localizado: la página lo
  // redirige con 308 y, sin dynamicParams, debe existir aquí para no dar 404.
  return locales.flatMap((locale) =>
    getAllLessons().flatMap((lesson) => {
      const slug = getLessonUrlSlug(lesson, locale as Locale);
      return [slug, lesson.slug]
        .filter((value, index, all) => all.indexOf(value) === index)
        .map((value) => ({ locale, slug: value }));
    })
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const currentLocale = locale as Locale;
  const lesson = getLessonByLocalizedSlug(currentLocale, slug);
  if (!lesson) return {};
  const content = await getLessonContent(locale, lesson.slug);

  return createPageMetadata({
    locale: currentLocale,
    urls: getLocalizedRouteUrlsByLocaleParams(
      "/curso-armonia/[slug]",
      getLessonRouteParams(lesson)
    ),
    noIndex: getLessonStatus(lesson, locale) === "construction" || Boolean(content?.isFallback),
    title: lesson.title[currentLocale],
    description: lesson.description[currentLocale],
    keywords: lesson.tags,
    image: locale === "es" ? "/og/course-es.jpg" : "/og/course-en.jpg",
  });
}

export default async function LessonPage({ params }: Props) {
  const { locale, slug } = await params;
  const currentLocale = locale as Locale;
  setRequestLocale(locale);
  const lesson = getLessonByLocalizedSlug(currentLocale, slug);
  if (!lesson) notFound();

  const canonicalSlug = getLessonUrlSlug(lesson, currentLocale);
  if (slug !== canonicalSlug) {
    permanentRedirect(
      getLocalizedPathname("/curso-armonia/[slug]", currentLocale, { slug: canonicalSlug })
    );
  }

  const { prev, next } = getLessonNav(lesson.slug);
  const mdxContent = await getLessonContent(locale, lesson.slug);

  return (
    <LessonLayout lesson={lesson} prev={prev} next={next} locale={locale}>
      {getLessonStatus(lesson, locale) === "published" && !mdxContent?.isFallback && (
        <JsonLd data={buildLessonStructuredData(lesson, currentLocale)} />
      )}
      {mdxContent
        ? <MDXRemote source={mdxContent.content} components={lesson.id === "p02-ritmica" ? componentesRitmica(locale === "en" ? "en" : "es") : undefined} />
        : <LessonPlaceholder locale={locale} />}
    </LessonLayout>
  );
}

function LessonPlaceholder({ locale }: { locale: string }) {
  const es = locale === "es";
  return (
    <div className="ss-glass rounded-2xl p-8 text-center"
      style={{ border: "1px solid rgba(245,158,11,0.2)", background: "rgba(245,158,11,0.05)" }}>
      <div className="text-4xl mb-4">📝</div>
      <h2 className="ss-serif mb-3" style={{ fontSize: "1.2rem", color: "#f0eeff" }}>
        {es ? "Contenido próximamente" : "Content coming soon"}
      </h2>
      <p className="ss-mono text-sm" style={{ color: "var(--ss-muted)", lineHeight: 1.6 }}>
        {es
          ? "El contenido detallado estará disponible pronto. Mientras tanto, revisa el ejercicio y las reglas activas."
          : "Detailed content will be available soon. In the meantime, review the exercise and active rules below."}
      </p>
    </div>
  );
}
