import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { AppEntry } from "@/data/apps/apps-catalog";

type Props = {
  app: AppEntry;
  locale: string;
};

const CATEGORY_LABELS: Record<string, Record<string, string>> = {
  "ear-training": { es: "Entrenamiento Auditivo", en: "Ear Training" },
  cognitive: { es: "Cognitivo", en: "Cognitive" },
  theory: { es: "Teoría Musical", en: "Music Theory" },
  sequencer: { es: "Secuenciador", en: "Sequencer" },
  utility: { es: "Utilidad", en: "Utility" },
  other: { es: "Otro", en: "Other" },
};

export default function AppCard({ app, locale }: Props) {
  const name = app.name[locale as "es" | "en"] || app.name.es;
  const description = app.description[locale as "es" | "en"] || app.description.es;
  const categoryLabel = CATEGORY_LABELS[app.category]?.[locale] || app.category;
  const hasAndroidDownload = Boolean(app.apkUrl || app.apkUrls?.[locale as "es" | "en"]);
  const hasAppStore = Boolean(
    app.appStoreUrl ||
      app.appStoreUrls?.[locale as "es" | "en"] ||
      app.gameAppStoreUrls?.[locale as "es" | "en"]
  );
  const hasGooglePlay = Boolean(app.playStoreUrl || app.gamePlayStoreUrl);

  return (
    <Link
      href={{ pathname: "/apps/[slug]", params: { slug: app.slug } }}
      className="group block ss-glass ss-card rounded-2xl overflow-hidden"
      style={{ border: "1px solid rgba(255,255,255,0.07)" }}
    >
      {/* Ícono + info */}
      <div className="p-6 pb-4 flex items-start gap-4">
        <div className="w-16 h-16 flex-shrink-0 rounded-xl overflow-hidden flex items-center justify-center"
          style={{ background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.2)" }}>
          {app.icon ? (
            <Image src={app.icon} alt="" width={64} height={64} className="object-cover w-full h-full" />
          ) : (
            <span className="text-2xl">🎵</span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap gap-1.5 mb-1.5">
            <span className="ss-mono text-xs px-2 py-0.5 rounded-full"
              style={{ background: "rgba(59,130,246,0.15)", color: "rgba(147,197,253,0.9)", border: "1px solid rgba(59,130,246,0.2)" }}>
              {categoryLabel}
            </span>
            {app.webUrl && (
              <span className="ss-mono text-xs px-2 py-0.5 rounded-full"
                style={{ background: "rgba(16,185,129,0.12)", color: "var(--ss-green-text)", border: "1px solid rgba(16,185,129,0.2)" }}>
                Web
              </span>
            )}
            {app.gameUrl && (
              <span
                className="ss-mono text-xs px-2 py-0.5 rounded-full text-white bg-gradient-to-r from-purple-800 to-blue-800"
                style={{
                  border: "1px solid rgba(103,232,249,0.35)",
                  boxShadow: "0 0 12px rgba(139,92,246,0.2)",
                }}
              >
                {locale === "es" ? "Juego" : "Game"}
              </span>
            )}
            {hasAppStore && (
              <span
                className="ss-mono text-xs px-2 py-0.5 rounded-full inline-flex items-center gap-1 text-white bg-slate-800"
                style={{
                  border: "1px solid rgba(255,255,255,0.28)",
                }}
              >
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
                </svg>
                App Store
              </span>
            )}
            {hasGooglePlay && (
              <span
                className="ss-mono text-xs px-2 py-0.5 rounded-full inline-flex items-center gap-1 text-white bg-slate-800"
                style={{
                  border: "1px solid rgba(255,255,255,0.28)",
                }}
              >
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M3 20.5v-17c0-.83 1-.98 1.4-.38l14.6 8.5c.4.23.4.87 0 1.1L4.4 20.88C4 21.48 3 21.33 3 20.5z" />
                </svg>
                Google Play
              </span>
            )}
          </div>
          <h3 className="ss-mono text-sm font-medium leading-tight transition-colors duration-200"
            style={{ color: "#f0eeff" }}>
            {name}
          </h3>
        </div>
      </div>

      {/* Descripción */}
      <div className="px-6 pb-4">
        <p className="ss-mono text-xs leading-relaxed line-clamp-2"
          style={{ color: "var(--ss-muted)" }}>
          {description}
        </p>
      </div>

      {/* Footer */}
      <div className="px-6 pb-5 flex gap-2 flex-wrap items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {hasAndroidDownload && (
            <span className="ss-mono text-xs px-2 py-1 rounded-md"
              style={{ border: "1px solid rgba(255,255,255,0.08)", color: "var(--ss-muted)" }}>
              Android
            </span>
          )}
          {app.kindleManualUrl && (
            <span className="ss-mono text-xs px-2 py-1 rounded-md"
              style={{ border: "1px solid rgba(255,255,255,0.08)", color: "var(--ss-muted)" }}>
              📖 Kindle
            </span>
          )}
        </div>
        <span className="ss-mono text-xs" style={{ color: "var(--ss-violet-text)" }}>→</span>
      </div>
    </Link>
  );
}
