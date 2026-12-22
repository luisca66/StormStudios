import { Entrenador } from "./_components/Entrenador";
import type { Locale } from "./_lib/tipos";

const COPY = {
  es: { eyebrow: "Módulo Propedéutico · P02", title: "Lectura Rítmica", subtitle: "Doce etapas para escuchar, tocar, leer y escribir ritmo. Una sola novedad a la vez." },
  en: { eyebrow: "Preparatory Module · P02", title: "Rhythm Reading", subtitle: "Twelve stages to hear, tap, read and write rhythm. One new idea at a time." },
};

export function RhythmReadingApp({ locale = "es" }: { locale?: Locale }) {
  const copy = COPY[locale];
  return (
    <div className="relative min-h-screen" style={{ background: "var(--ss-bg)", color: "var(--ss-text)" }}>
      <div className="ss-orb ss-orb-a" aria-hidden />
      <div className="ss-orb ss-orb-b" aria-hidden />
      <div className="relative z-10 mx-auto px-3 sm:px-6 pt-24 pb-12" style={{ maxWidth: 860 }}>
        <div className="mb-8 text-center">
          <p className="ss-mono mb-3 text-xs uppercase tracking-widest" style={{ color: "#c4b5fd" }}>{copy.eyebrow}</p>
          <h1 className="ss-serif ss-text-gradient" style={{ fontSize: "clamp(2rem,5vw,3rem)", lineHeight: 1.15 }}>{copy.title}</h1>
          <p className="mt-2 text-sm" style={{ color: "rgba(240,238,255,0.8)" }}>{copy.subtitle}</p>
        </div>
        <Entrenador locale={locale} />
      </div>
    </div>
  );
}
