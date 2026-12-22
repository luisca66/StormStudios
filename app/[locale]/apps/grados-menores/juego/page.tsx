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
    urls: getLocalizedRouteUrls("/apps/grados-menores/juego"),
    title:
      locale === "es"
        ? "Cimática — Modo juego de Grados Escala Menor"
        : "Cymatics — Minor Scale Degrees game mode",
    description:
      locale === "es"
        ? "Reconoce de oído los grados de la escala menor y mira cómo la arena dibuja la figura de cada uno. Elige tus grados y juega con o sin límite de tiempo."
        : "Recognize minor-scale degrees by ear and watch the sand draw each one's figure. Choose your degrees and play with or without a time limit.",
    noIndex: true,
  });
}

export default async function GradosMenoresJuegoPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const es = locale === "es";

  return (
    <GameShell
      locale={locale}
      background="#06141a"
      backHref={`/${locale}/apps/grados-menores`}
      backLabel={es ? "Volver" : "Back"}
      title={es ? "Cimática" : "Cymatics"}
      badge={{
        label: es ? "Modo juego 3D" : "3D game mode",
        bg: "rgba(159,216,232,0.14)",
        border: "rgba(159,216,232,0.35)",
        color: "#9fd8e8",
      }}
      tagline={es ? "Escucha · Reconoce · Dibuja" : "Listen · Recognize · Draw"}
      taglineHiddenOnMobile
    >
      <iframe
        src={`/apps/cimatica-juego/index.html?lang=${locale}`}
        title={es ? "Cimática" : "Cymatics"}
        allow="autoplay"
        style={{ flex: 1, width: "100%", border: "none", display: "block" }}
      />
    </GameShell>
  );
}
