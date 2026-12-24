import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import Measurement from "@/components/Measurement";
import { notFound } from "next/navigation";
import { DM_Mono, DM_Serif_Display, Inter } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { BASE_URL, SITE_NAME, TITLE_SUFFIX } from "@/lib/seo/page-alternates";
import "../globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const dmSerif = DM_Serif_Display({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-dm-serif",
  display: "swap",
});

const dmMono = DM_Mono({
  weight: ["300", "400", "500"],
  subsets: ["latin"],
  variable: "--font-dm-mono",
  display: "swap",
});

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await params;

  return {
    metadataBase: new URL(BASE_URL),
    title: { default: SITE_NAME, template: `%s | ${TITLE_SUFFIX}` },
    authors: [{ name: "Luis Cárdenas", url: BASE_URL }],
    creator: "Storm Studios Learning",
    publisher: "Storm Studios Learning",
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#050508",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as "es" | "en")) {
    notFound();
  }

  // Habilita el render estático (next-intl): debe llamarse antes de usar
  // cualquier API de next-intl como getMessages().
  setRequestLocale(locale);

  const messages = await getMessages();
  // Los componentes cliente solo usan estos namespaces; el resto se queda en el servidor.
  const clientMessages = { nav: messages.nav, language: messages.language };

  return (
    <html lang={locale} className={`${inter.variable} ${dmSerif.variable} ${dmMono.variable}`}>
      <body className="font-sans antialiased bg-white text-gray-900 flex flex-col min-h-screen">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:text-blue-700 focus:px-4 focus:py-2 focus:rounded-lg focus:shadow-lg focus:outline focus:outline-2 focus:outline-blue-600"
        >
          {locale === "es" ? "Saltar al contenido" : "Skip to content"}
        </a>
        <NextIntlClientProvider messages={clientMessages}>
          <Suspense fallback={null}><Measurement /></Suspense>
          <Header />
          <main id="contenido" className="flex-1">{children}</main>
          <Footer />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
