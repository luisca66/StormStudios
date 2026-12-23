import type { Metadata } from "next";
import { Jost } from "next/font/google";
import type { Locale } from "@/i18n/routing";
import { setRequestLocale } from "next-intl/server";
import { createPageMetadata, getLocalizedRouteUrls } from "@/lib/seo/page-alternates";
import MemoriaApp from "@/components/apps/memoria/MemoriaApp";
import GameShell from "@/components/apps/GameShell";

const jost = Jost({ subsets: ["latin"], variable: "--font-jost", display: "swap" });

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return createPageMetadata({
    locale: locale as Locale,
    urls: getLocalizedRouteUrls("/memoria"),
    title: locale === "es" ? "App Memoria – Nemotecnia" : "Memory App – Mnemonics",
    description:
      locale === "es"
        ? "Herramienta interactiva de memoria y nemotecnia para práctica musical y cognitiva."
        : "Interactive memory and mnemonic tool for musical and cognitive practice.",
    noIndex: true,
  });
}

export default async function MemoriaPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const es = locale === "es";

  return (
    <GameShell
      locale={locale}
      background="#2a1a33"
      borderColor="rgba(247,241,238,0.14)"
      dividerColor="rgba(247,241,238,0.3)"
      backColor="rgba(247,241,238,0.8)"
      taglineColor="rgba(247,241,238,0.75)"
      backHref={`/${locale}/apps`}
      backLabel="Apps"
      title={es ? "App Memoria – Nemotecnia" : "Memory App – Mnemonics"}
      titleColor="#f7f1ee"
      badge={{
        label: "Web App",
        bg: "rgba(226,160,28,0.16)",
        border: "rgba(226,160,28,0.45)",
        color: "#f0c060",
      }}
      taglineHiddenOnMobile
      tagline={es ? "Memoriza · Practica · Domina" : "Memorize · Practice · Master"}
    >
      <div className={`${jost.variable} flex min-h-0 flex-1`}>
        <MemoriaApp locale={locale} />
      </div>
    </GameShell>
  );
}
