"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import {
  GUIA_OIDO_APPS,
  GUIA_OIDO_PROGRESS_EVENT,
  GUIA_OIDO_PROGRESS_KEY,
  clearGuiaOidoProgress,
  createEmptyGuiaOidoProgress,
  getGuiaOidoPorNiveles,
  getGuiaOidoProgressSummary,
  parseGuiaOidoProgress,
  toggleGuiaOidoApp,
  writeGuiaOidoProgress,
  type GuiaOidoNivelId,
  type GuiaOidoProgreso,
} from "@/lib/empieza-aqui/guia-oido";
import GuiaOidoAppCard from "./guia-oido/GuiaOidoAppCard";

function subscribeProgress(callback: () => void) {
  if (typeof window === "undefined") {
    return () => undefined;
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === GUIA_OIDO_PROGRESS_KEY) {
      callback();
    }
  };
  const onCustom = () => callback();

  window.addEventListener("storage", onStorage);
  window.addEventListener(GUIA_OIDO_PROGRESS_EVENT, onCustom);

  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(GUIA_OIDO_PROGRESS_EVENT, onCustom);
  };
}

function getRawProgressSnapshot(): string {
  try {
    return window.localStorage.getItem(GUIA_OIDO_PROGRESS_KEY) ?? "";
  } catch {
    return "";
  }
}

function getServerProgressSnapshot(): string {
  return "";
}

function safeParseRaw(raw: string): GuiaOidoProgreso {
  if (!raw) return createEmptyGuiaOidoProgress();
  try {
    return parseGuiaOidoProgress(raw);
  } catch {
    return createEmptyGuiaOidoProgress();
  }
}

type Props = {
  locale: string;
};

export default function GuiaOido({ locale }: Props) {
  const safeLocale: Locale = locale === "en" ? "en" : "es";
  const es = safeLocale === "es";

  const rawSnapshot = useSyncExternalStore(
    subscribeProgress,
    getRawProgressSnapshot,
    getServerProgressSnapshot
  );

  const progress = useMemo(() => safeParseRaw(rawSnapshot), [rawSnapshot]);
  const summary = useMemo(() => getGuiaOidoProgressSummary(progress), [progress]);
  const grupos = useMemo(() => getGuiaOidoPorNiveles(), []);

  const [selectedLevel, setSelectedLevel] = useState<GuiaOidoNivelId | "all">("all");
  const [saveError, setSaveError] = useState(false);

  const stepIndexBySlug = useMemo(() => {
    const map = new Map<string, number>();
    GUIA_OIDO_APPS.forEach((app, idx) => map.set(app.slug, idx + 1));
    return map;
  }, []);

  function handleToggle(slug: string) {
    const next = toggleGuiaOidoApp(progress, slug);
    try {
      writeGuiaOidoProgress(next);
      setSaveError(false);
    } catch {
      setSaveError(true);
    }
  }

  function handleReset() {
    try {
      clearGuiaOidoProgress();
      setSaveError(false);
    } catch {
      setSaveError(true);
    }
  }

  const visibleGrupos =
    selectedLevel === "all"
      ? grupos
      : grupos.filter((g) => g.nivel.id === selectedLevel);

  return (
    <section id="guia-oido" className="scroll-mt-24">
      {/* Encabezado */}
      <div className="mb-8">
        <span
          className="ss-mono text-xs uppercase tracking-widest px-3 py-1 rounded-full inline-block mb-4"
          style={{
            background: "rgba(139,92,246,0.14)",
            border: "1px solid rgba(139,92,246,0.3)",
            color: "var(--ss-violet-text)",
          }}
        >
          {es ? "Guía del oído" : "Ear training guide"}
        </span>
        <h2
          className="ss-serif mb-3"
          style={{ fontSize: "clamp(1.85rem, 4vw, 2.75rem)", lineHeight: 1.12, color: "#f0eeff" }}
        >
          {es ? (
            <>
              En qué orden usar las{" "}
              <span className="ss-text-gradient">apps de oído</span>
            </>
          ) : (
            <>
              What order to use the{" "}
              <span className="ss-text-gradient">ear training apps</span>
            </>
          )}
        </h2>
        <p
          className="ss-mono text-sm sm:text-base max-w-2xl leading-relaxed"
          style={{ color: "var(--ss-muted)" }}
        >
          {es
            ? "Un mapa sencillo por niveles para no perderte entre tantas herramientas. Es una orientación, no un candado: marca las que ya practicas y avanza a tu ritmo. Tus marcas se guardan solo en este navegador."
            : "A simple level-by-level map so you don't get lost among so many tools. It's guidance, not a lock: check off the apps you've practiced and go at your own pace. Your checkmarks stay only in this browser."}
        </p>
      </div>

      {/* Barra de progreso + siguiente sugerida */}
      <div
        className="ss-glass rounded-2xl p-5 mb-8"
        style={{ border: "1px solid rgba(139,92,246,0.22)" }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-3 mb-2">
              <p className="ss-mono text-xs sm:text-sm" style={{ color: "#f0eeff" }}>
                {summary.completedCount === 0
                  ? es
                    ? `Tu recorrido del oído · 0 de ${summary.totalCount} marcadas`
                    : `Your ear journey · 0 of ${summary.totalCount} checked`
                  : summary.completedCount === summary.totalCount
                  ? es
                    ? `¡Recorriste las ${summary.totalCount} apps de oído!`
                    : `You've covered all ${summary.totalCount} ear training apps!`
                  : es
                  ? `Llevas ${summary.completedCount} de ${summary.totalCount} apps marcadas`
                  : `You've checked ${summary.completedCount} of ${summary.totalCount} apps`}
              </p>
              <span className="ss-mono text-xs" style={{ color: "var(--ss-violet-text)" }}>
                {summary.percent}%
              </span>
            </div>

            <div
              className="w-full h-2 rounded-full overflow-hidden"
              style={{ background: "rgba(255,255,255,0.08)" }}
              role="progressbar"
              aria-valuenow={summary.completedCount}
              aria-valuemin={0}
              aria-valuemax={summary.totalCount}
              aria-label={es ? "Progreso en la guía del oído" : "Ear training guide progress"}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${summary.percent}%`,
                  background: "linear-gradient(90deg, #8b5cf6, #3b82f6, #10b981)",
                }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
            {summary.nextApp && (
              <Link
                href={summary.nextApp.href}
                className="ss-mono text-xs px-3.5 py-2 rounded-xl transition-colors"
                style={{
                  background: "rgba(16,185,129,0.16)",
                  border: "1px solid rgba(16,185,129,0.35)",
                  color: "var(--ss-green-text)",
                }}
              >
                {summary.completedCount === 0
                  ? es
                    ? `Empezar: ${summary.nextApp.nombre.es} →`
                    : `Start: ${summary.nextApp.nombre.en} →`
                  : es
                  ? `Siguiente: ${summary.nextApp.nombre.es} →`
                  : `Next: ${summary.nextApp.nombre.en} →`}
              </Link>
            )}

            {summary.completedCount > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="ss-mono text-xs px-3 py-2 rounded-xl transition-colors cursor-pointer"
                style={{
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  color: "var(--ss-muted)",
                }}
              >
                {es ? "Reiniciar" : "Reset"}
              </button>
            )}
          </div>
        </div>

        {saveError && (
          <p role="alert" className="ss-mono text-xs mt-3" style={{ color: "#fca5a5" }}>
            {es
              ? "No se pudo guardar en este navegador. Revisa si el almacenamiento local está permitido."
              : "Could not save in this browser. Check whether local storage is allowed."}
          </p>
        )}
      </div>

      {/* Filtro rápido por nivel */}
      <div
        className="flex flex-wrap gap-2 mb-8"
        role="tablist"
        aria-label={es ? "Filtrar por nivel" : "Filter by level"}
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedLevel === "all"}
          onClick={() => setSelectedLevel("all")}
          className="ss-mono text-xs px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
          style={
            selectedLevel === "all"
              ? {
                  background: "rgba(139,92,246,0.22)",
                  border: "1px solid rgba(139,92,246,0.45)",
                  color: "#f0eeff",
                }
              : {
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  color: "var(--ss-muted)",
                }
          }
        >
          {es ? `Todos (${summary.totalCount})` : `All (${summary.totalCount})`}
        </button>

        {grupos.map(({ nivel }) => {
          const stats = summary.byLevel[nivel.id];
          const active = selectedLevel === nivel.id;
          return (
            <button
              key={nivel.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedLevel(nivel.id)}
              className="ss-mono text-xs px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
              style={
                active
                  ? {
                      background: "rgba(139,92,246,0.22)",
                      border: "1px solid rgba(139,92,246,0.45)",
                      color: "#f0eeff",
                    }
                  : {
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      color: "var(--ss-muted)",
                    }
              }
            >
              {es ? `Nivel ${nivel.numero}` : `Level ${nivel.numero}`} · {stats.completed}/{stats.total}
            </button>
          );
        })}
      </div>

      {/* Niveles y tarjetas */}
      <div className="space-y-10">
        {visibleGrupos.map(({ nivel, apps }) => {
          const stats = summary.byLevel[nivel.id];
          return (
            <div key={nivel.id}>
              <div className="mb-4">
                <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                  <span
                    className="ss-mono text-xs uppercase tracking-wider px-2.5 py-0.5 rounded-full"
                    style={{
                      background: "rgba(255,255,255,0.06)",
                      border: "1px solid rgba(255,255,255,0.14)",
                      color: "var(--ss-violet-text)",
                    }}
                  >
                    {es ? `Nivel ${nivel.numero}` : `Level ${nivel.numero}`}
                  </span>
                  <h3 className="ss-serif text-xl sm:text-2xl" style={{ color: "#f0eeff" }}>
                    {nivel.titulo[safeLocale]}
                  </h3>
                  <span className="ss-mono text-xs" style={{ color: "var(--ss-muted)" }}>
                    ({stats.completed}/{stats.total})
                  </span>
                </div>
                <p
                  className="ss-mono text-xs sm:text-sm leading-relaxed max-w-2xl"
                  style={{ color: "var(--ss-muted)" }}
                >
                  {nivel.subtitulo[safeLocale]}
                </p>
              </div>

              <div className="space-y-4">
                {apps.map((app) => (
                  <GuiaOidoAppCard
                    key={app.slug}
                    app={app}
                    stepNumber={stepIndexBySlug.get(app.slug) ?? 1}
                    accent={nivel.accent}
                    locale={safeLocale}
                    completed={Boolean(progress.completed[app.slug])}
                    onToggle={handleToggle}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
