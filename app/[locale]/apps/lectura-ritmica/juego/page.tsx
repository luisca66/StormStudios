import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { createPageMetadata, getLocalizedRouteUrls } from "@/lib/seo/page-alternates";
import GameShell from "@/components/apps/GameShell";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return createPageMetadata({
    locale: locale as Locale,
    urls: getLocalizedRouteUrls("/apps/lectura-ritmica/juego"),
    title:
      locale === "es"
        ? "El Telar — Modo juego de Lectura Rítmica"
        : "The Loom — Rhythm Reading game mode",
    description:
      locale === "es"
        ? "Siéntate ante un telar Jacquard y teje sedas de la Ruta de la Seda leyendo ritmo: cada nota tocada a tiempo deja su hilo en la tela."
        : "Sit at a Jacquard loom and weave Silk Road silks by reading rhythm: every note played in time leaves its thread in the cloth.",
    noIndex: true,
  });
}

export default async function TelarPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const es = locale === "es";

  return (
    <GameShell
      locale={locale}
      background="#1c0f0c"
      backHref={`/${locale}/apps/lectura-ritmica`}
      backLabel={es ? "Volver" : "Back"}
      backAsksGame
      immersive
      title={es ? "El Telar" : "The Loom"}
      badge={{
        label: es ? "Modo juego 3D" : "3D game mode",
        bg: "rgba(214,163,74,0.14)",
        border: "rgba(214,163,74,0.38)",
        color: "#e6bd72",
      }}
      tagline={es ? "Lee. Toca. Teje." : "Read. Play. Weave."}
      taglineHiddenOnMobile
    >
      <iframe
        src={`/apps/telar-juego/index.html?lang=${locale}`}
        title={es ? "El Telar" : "The Loom"}
        allow="autoplay; fullscreen"
        style={{ flex: 1, width: "100%", border: "none", display: "block" }}
      />
    </GameShell>
  );
}
