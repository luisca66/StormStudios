import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { DarkPageLayout } from "@/components/layout/DarkPageLayout";
import { StartHereGuide } from "@/components/empieza-aqui/StartHereGuide";
import GuiaOido from "@/components/empieza-aqui/GuiaOido";
import type { Locale } from "@/i18n/routing";
import { isStudyPathId } from "@/lib/empieza-aqui/rutas";
import { createPageMetadata, getLocalizedRouteUrls } from "@/lib/seo/page-alternates";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ ruta?: string | string[]; path?: string | string[] }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const es = locale === "es";

  return createPageMetadata({
    locale: locale as Locale,
    urls: getLocalizedRouteUrls("/empieza-aqui"),
    title: es ? "Empieza aquí · Tu ruta paso a paso" : "Start Here · Your Step-by-Step Path",
    description: es
      ? "Responde tres preguntas rápidas y descubre por dónde empezar en Storm Studios: desde cero, entrenamiento auditivo, nivel intermedio o examen de admisión."
      : "Answer three quick questions and find where to begin at Storm Studios: from scratch, ear training, intermediate harmony, or entrance exam prep.",
    keywords: es
      ? [
          "empezar a estudiar música",
          "aprender música desde cero",
          "ruta de estudio musical",
          "entrenamiento auditivo principiantes",
          "examen de admisión música",
        ]
      : [
          "learn music from scratch",
          "music study path",
          "ear training for beginners",
          "music entrance exam prep",
          "start harmony course",
        ],
  });
}

export default async function EmpiezaAquiPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const resolvedSearch = await searchParams;
  setRequestLocale(locale);

  const es = locale === "es";
  const currentLocale = locale as Locale;
  const rawRouteParam = resolvedSearch.ruta ?? resolvedSearch.path;
  const candidate = Array.isArray(rawRouteParam) ? rawRouteParam[0] : rawRouteParam;
  const initialPathId = isStudyPathId(candidate) ? candidate : undefined;

  return (
    <DarkPageLayout maxWidth="900px">
      {/* Badge */}
      <div className="flex justify-center mb-6 ss-reveal">
        <span
          className="ss-mono text-xs uppercase tracking-widest px-4 py-1.5 rounded-full"
          style={{
            background: "rgba(139,92,246,0.14)",
            border: "1px solid rgba(139,92,246,0.3)",
            color: "var(--ss-violet-text)",
          }}
        >
          {es ? "• Tu punto de partida" : "• Your starting point"}
        </span>
      </div>

      {/* Hero */}
      <h1
        className="ss-serif ss-reveal text-center mb-4"
        style={{ fontSize: "clamp(2.2rem,6vw,3.8rem)", lineHeight: 1.05, color: "var(--ss-text)" }}
      >
        {es ? (
          <>
            Empieza <span className="ss-text-gradient">aquí</span>
          </>
        ) : (
          <>
            Start <span className="ss-text-gradient">here</span>
          </>
        )}
      </h1>

      <p
        className="ss-mono ss-reveal text-center mb-10"
        style={{
          fontSize: "0.98rem",
          color: "var(--ss-muted)",
          maxWidth: "600px",
          margin: "0 auto 2.75rem",
          lineHeight: 1.7,
          animationDelay: "0.08s",
        }}
      >
        {es
          ? "No hace falta recorrer todo el sitio de golpe. Responde tres preguntas cortas y te mostramos una ruta clara, paso a paso, con lo que ya está listo para practicar hoy."
          : "You don't need to explore the whole site at once. Answer three short questions and we'll give you one clear, step-by-step path using what's ready to practice today."}
      </p>

      <StartHereGuide locale={currentLocale} initialPathId={initialPathId} />

      <div className="ss-divider my-14" />
      <GuiaOido locale={currentLocale} />
    </DarkPageLayout>
  );
}
