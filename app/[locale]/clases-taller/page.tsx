import type { Metadata } from "next";
import ClassesPage from "@/components/classes/ClassesPage";
import { DarkPageLayout } from "@/components/layout/DarkPageLayout";
import { CLASSES_COPY } from "@/data/classes/classes-content";
import { type Locale } from "@/i18n/routing";
import { setRequestLocale } from "next-intl/server";
import { createPageMetadata, getLocalizedRouteUrls } from "@/lib/seo/page-alternates";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const copy = CLASSES_COPY[locale];
  return createPageMetadata({
    locale,
    urls: getLocalizedRouteUrls("/clases-taller"),
    title: copy.seoTitle,
    description: copy.seoDescription,
    keywords: copy.keywords,
  });
}

export default async function ClasesTallerPage({ params }: Props) {
  const locale = (await params).locale as Locale;
  setRequestLocale(locale);

  return (
    <DarkPageLayout maxWidth="1080px">
      <ClassesPage locale={locale} />
    </DarkPageLayout>
  );
}
