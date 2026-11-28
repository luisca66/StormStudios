"use client";

import { useState, useSyncExternalStore } from "react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import {
  STUDY_PATHS,
  getStudyPathById,
  recommendStudyPath,
  resolveStepLinkHref,
  type GoalAnswer,
  type PlaysOrSingsAnswer,
  type QuizAnswers,
  type ReadsSheetAnswer,
  type StudyPath,
  type StudyPathId,
} from "@/lib/empieza-aqui/rutas";
import {
  getPathProgressSummary,
  getStartHereProgressServerSnapshot,
  getStartHereProgressSnapshot,
  resetPathProgress,
  subscribeStartHereProgress,
  toggleStepCompletion,
  writeStartHereProgress,
} from "@/lib/empieza-aqui/progreso";

type StartHereGuideProps = {
  locale: Locale;
  initialPathId?: StudyPathId;
};

const ACCENT_STYLES: Record<
  StudyPath["accent"],
  { border: string; bg: string; text: string; pillBg: string }
> = {
  violet: {
    border: "rgba(139,92,246,0.45)",
    bg: "rgba(139,92,246,0.12)",
    text: "#ddd6fe",
    pillBg: "rgba(139,92,246,0.18)",
  },
  cyan: {
    border: "rgba(6,182,212,0.45)",
    bg: "rgba(6,182,212,0.10)",
    text: "#a5f3fc",
    pillBg: "rgba(6,182,212,0.18)",
  },
  blue: {
    border: "rgba(59,130,246,0.45)",
    bg: "rgba(59,130,246,0.12)",
    text: "#bfdbfe",
    pillBg: "rgba(59,130,246,0.18)",
  },
  green: {
    border: "rgba(16,185,129,0.45)",
    bg: "rgba(16,185,129,0.10)",
    text: "#86efac",
    pillBg: "rgba(16,185,129,0.18)",
  },
};

export function StartHereGuide({ locale, initialPathId }: StartHereGuideProps) {
  const es = locale === "es";
  const progress = useSyncExternalStore(
    subscribeStartHereProgress,
    getStartHereProgressSnapshot,
    getStartHereProgressServerSnapshot
  );

  // Estado local de interacción en esta visita (si el usuario hace clic o responde)
  const [draftAnswers, setDraftAnswers] = useState<Partial<QuizAnswers> | null>(null);
  const [manualPathId, setManualPathId] = useState<StudyPathId | null>(initialPathId ?? null);
  const [showAllPaths, setShowAllPaths] = useState(false);

  const answers: Partial<QuizAnswers> = draftAnswers ?? progress.answers ?? {};
  const hasAllAnswers = Boolean(answers.readsSheet && answers.playsOrSings && answers.goal);
  const recommendedPathId: StudyPathId | null = hasAllAnswers
    ? recommendStudyPath(answers as QuizAnswers)
    : null;

  const activePathId: StudyPathId | null =
    manualPathId ?? recommendedPathId ?? progress.selectedPathId ?? null;
  const activePath = activePathId ? getStudyPathById(activePathId) : null;
  const activeSummary = activePath
    ? getPathProgressSummary(activePath, progress.completedSteps)
    : null;

  const updateAnswer = <K extends keyof QuizAnswers>(key: K, value: QuizAnswers[K]) => {
    const nextAnswers: Partial<QuizAnswers> = { ...answers, [key]: value };
    setDraftAnswers(nextAnswers);

    const nextComplete = Boolean(
      nextAnswers.readsSheet && nextAnswers.playsOrSings && nextAnswers.goal
    );
    const nextSelected = nextComplete
      ? recommendStudyPath(nextAnswers as QuizAnswers)
      : progress.selectedPathId;

    if (nextComplete && nextSelected) {
      setManualPathId(null);
      setShowAllPaths(false);
    }

    writeStartHereProgress({
      ...progress,
      answers: nextAnswers,
      selectedPathId: nextSelected,
    });
  };

  const selectPathManually = (pathId: StudyPathId) => {
    setManualPathId(pathId);
    setShowAllPaths(false);
    writeStartHereProgress({
      ...progress,
      selectedPathId: pathId,
    });
  };

  const handleToggleStep = (stepId: string) => {
    const next = toggleStepCompletion(progress, stepId);
    writeStartHereProgress({
      ...next,
      selectedPathId: activePathId ?? next.selectedPathId,
    });
  };

  const handleResetActivePath = () => {
    if (!activePathId) return;
    const next = resetPathProgress(progress, activePathId);
    writeStartHereProgress(next);
  };

  const readsOptions: Array<{ value: ReadsSheetAnswer; label: string }> = [
    { value: "no", label: es ? "No" : "No" },
    { value: "little", label: es ? "Un poco" : "A little" },
    { value: "yes", label: es ? "Sí" : "Yes" },
  ];

  const playsOptions: Array<{ value: PlaysOrSingsAnswer; label: string }> = [
    { value: "no", label: es ? "No" : "No" },
    { value: "yes", label: es ? "Sí" : "Yes" },
  ];

  const goalOptions: Array<{ value: GoalAnswer; label: string }> = [
    {
      value: "scratch",
      label: es ? "Entender la música desde cero" : "Understand music from scratch",
    },
    {
      value: "ear",
      label: es ? "Entrenar el oído" : "Train my ear",
    },
    {
      value: "exam",
      label: es ? "Prepararme para un examen de admisión" : "Prepare for an entrance exam",
    },
  ];

  const optionButtonClass = (selected: boolean) =>
    [
      "ss-mono text-sm px-4 py-2.5 rounded-xl transition-all cursor-pointer text-left",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400",
      selected ? "font-medium" : "hover:bg-white/10",
    ].join(" ");

  const optionButtonStyle = (selected: boolean) =>
    selected
      ? {
          background: "linear-gradient(135deg, rgba(139,92,246,0.35), rgba(59,130,246,0.35))",
          border: "1px solid rgba(167,139,250,0.7)",
          color: "#f5f3ff",
          boxShadow: "0 4px 18px rgba(139,92,246,0.22)",
        }
      : {
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.12)",
          color: "var(--ss-muted)",
        };

  return (
    <div className="flex flex-col gap-10">
      {/* Bloque de 3 preguntas rápidas */}
      <section
        aria-labelledby="start-here-quiz-heading"
        className="ss-glass rounded-2xl p-6 sm:p-8"
        style={{ border: "1px solid rgba(139,92,246,0.22)" }}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
          <h2
            id="start-here-quiz-heading"
            className="ss-serif text-2xl"
            style={{ color: "var(--ss-text)" }}
          >
            {es ? "Tres preguntas para elegir tu ruta" : "Three quick questions to pick your path"}
          </h2>
          <span className="ss-mono text-xs" style={{ color: "var(--ss-muted)" }}>
            {es ? "Sin registro · todo se queda en tu navegador" : "No account · stays in your browser"}
          </span>
        </div>

        <div className="flex flex-col gap-6">
          {/* Pregunta 1 */}
          <div>
            <p className="ss-mono text-sm mb-3" style={{ color: "var(--ss-text)" }}>
              {es ? "1. ¿Lees partitura?" : "1. Do you read sheet music?"}
            </p>
            <div className="flex flex-wrap gap-2.5" role="group" aria-label={es ? "¿Lees partitura?" : "Do you read sheet music?"}>
              {readsOptions.map((option) => {
                const selected = answers.readsSheet === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => updateAnswer("readsSheet", option.value)}
                    className={optionButtonClass(selected)}
                    style={optionButtonStyle(selected)}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pregunta 2 */}
          <div>
            <p className="ss-mono text-sm mb-3" style={{ color: "var(--ss-text)" }}>
              {es ? "2. ¿Tocas o cantas?" : "2. Do you play an instrument or sing?"}
            </p>
            <div className="flex flex-wrap gap-2.5" role="group" aria-label={es ? "¿Tocas o cantas?" : "Do you play an instrument or sing?"}>
              {playsOptions.map((option) => {
                const selected = answers.playsOrSings === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => updateAnswer("playsOrSings", option.value)}
                    className={optionButtonClass(selected)}
                    style={optionButtonStyle(selected)}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pregunta 3 */}
          <div>
            <p className="ss-mono text-sm mb-3" style={{ color: "var(--ss-text)" }}>
              {es ? "3. ¿Qué buscas?" : "3. What are you looking for?"}
            </p>
            <div className="flex flex-wrap gap-2.5" role="group" aria-label={es ? "¿Qué buscas?" : "What are you looking for?"}>
              {goalOptions.map((option) => {
                const selected = answers.goal === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => updateAnswer("goal", option.value)}
                    className={optionButtonClass(selected)}
                    style={optionButtonStyle(selected)}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Enlace discreto para ver todas las rutas sin contestar */}
        <div className="mt-7 pt-5 flex flex-wrap items-center justify-between gap-3" style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <p className="ss-mono text-xs" style={{ color: "var(--ss-muted)" }}>
            {hasAllAnswers
              ? es
                ? "Listo: abajo tienes la ruta que mejor encaja contigo."
                : "All set: below is the path that fits you best."
              : es
                ? "¿Prefieres elegir tú mismo?"
                : "Prefer to choose on your own?"}
          </p>
          <button
            type="button"
            onClick={() => setShowAllPaths((open) => !open)}
            className="ss-mono text-xs px-3.5 py-2 rounded-lg transition-colors cursor-pointer hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            style={{
              border: "1px solid rgba(255,255,255,0.14)",
              color: "var(--ss-violet-text)",
            }}
          >
            {showAllPaths
              ? es
                ? "Ocultar lista de rutas"
                : "Hide list of paths"
              : es
                ? "Ver las 4 rutas sin contestar ↓"
                : "See all 4 paths without answering ↓"}
          </button>
        </div>
      </section>

      {/* Lista de las 4 rutas (visible al pedirla o si aún no hay ruta elegida) */}
      {(showAllPaths || !activePath) && (
        <section aria-labelledby="all-paths-heading">
          <div className="flex items-baseline justify-between gap-2 mb-4">
            <h2
              id="all-paths-heading"
              className="ss-serif text-2xl"
              style={{ color: "var(--ss-text)" }}
            >
              {es ? "Todas las rutas disponibles" : "All available paths"}
            </h2>
            <span className="ss-mono text-xs" style={{ color: "var(--ss-muted)" }}>
              {es ? "Elige una para ver sus pasos" : "Pick one to see its steps"}
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {STUDY_PATHS.map((path) => {
              const summary = getPathProgressSummary(path, progress.completedSteps);
              const isSelected = activePath?.id === path.id;
              const accent = ACCENT_STYLES[path.accent];
              return (
                <button
                  key={path.id}
                  type="button"
                  onClick={() => selectPathManually(path.id)}
                  className="ss-glass ss-card rounded-xl p-5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                  style={{
                    border: isSelected
                      ? `1px solid ${accent.border}`
                      : "1px solid rgba(255,255,255,0.08)",
                    background: isSelected ? accent.bg : undefined,
                  }}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="ss-serif text-xl" style={{ color: "var(--ss-text)" }}>
                      {path.title[locale]}
                    </span>
                    <span
                      className="ss-mono text-xs px-2.5 py-0.5 rounded-full shrink-0"
                      style={{ background: accent.pillBg, color: accent.text }}
                    >
                      {path.steps.length} {es ? "pasos" : "steps"}
                    </span>
                  </div>
                  <p className="ss-mono text-xs leading-relaxed mb-3" style={{ color: "var(--ss-muted)" }}>
                    {path.forWho[locale]}
                  </p>
                  <div className="flex items-center justify-between ss-mono text-xs">
                    <span style={{ color: accent.text }}>
                      {isSelected
                        ? es
                          ? "Ruta abierta"
                          : "Currently open"
                        : es
                          ? "Ver esta ruta →"
                          : "Open this path →"}
                    </span>
                    {summary.hasProgress && (
                      <span style={{ color: "var(--ss-green-text)" }}>
                        {summary.completedCount}/{summary.totalSteps} {es ? "hechos" : "done"}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Ruta activa (UNA sola ruta con sus pasos en orden) */}
      {activePath && activeSummary && (
        <section
          aria-labelledby="active-path-heading"
          className="flex flex-col gap-6"
        >
          {/* Encabezado de la ruta elegida */}
          <div
            className="ss-glass rounded-2xl p-6 sm:p-8"
            style={{
              border: `1px solid ${ACCENT_STYLES[activePath.accent].border}`,
              background: ACCENT_STYLES[activePath.accent].bg,
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <span
                className="ss-mono text-xs uppercase tracking-wider px-3 py-1 rounded-full"
                style={{
                  background: ACCENT_STYLES[activePath.accent].pillBg,
                  color: ACCENT_STYLES[activePath.accent].text,
                }}
              >
                {recommendedPathId === activePath.id && !manualPathId
                  ? es
                    ? "Tu ruta recomendada"
                    : "Your recommended path"
                  : es
                    ? "Ruta seleccionada"
                    : "Selected path"}
              </span>

              <button
                type="button"
                onClick={() => setShowAllPaths((open) => !open)}
                className="ss-mono text-xs underline underline-offset-4 cursor-pointer"
                style={{ color: "var(--ss-muted)" }}
              >
                {es ? "Ver otras rutas" : "See other paths"}
              </button>
            </div>

            <h2
              id="active-path-heading"
              className="ss-serif text-3xl sm:text-4xl mb-3"
              style={{ color: "var(--ss-text)" }}
            >
              {activePath.title[locale]}
            </h2>
            <p
              className="ss-mono text-sm leading-relaxed max-w-2xl"
              style={{ color: "var(--ss-muted)" }}
            >
              {activePath.summary[locale]}
            </p>

            {/* Barra de progreso (solo si ya marcó algún paso) */}
            {activeSummary.hasProgress && (
              <div
                className="mt-6 pt-5 flex flex-wrap items-center justify-between gap-4"
                style={{ borderTop: "1px solid rgba(255,255,255,0.12)" }}
              >
                <div>
                  <p className="ss-mono text-sm font-medium" style={{ color: "var(--ss-text)" }}>
                    {activeSummary.isComplete
                      ? es
                        ? `¡Completaste los ${activeSummary.totalSteps} pasos de esta ruta!`
                        : `You completed all ${activeSummary.totalSteps} steps of this path!`
                      : es
                        ? `Vas en el paso ${activeSummary.currentStepNumber} de ${activeSummary.totalSteps}`
                        : `You're on step ${activeSummary.currentStepNumber} of ${activeSummary.totalSteps}`}
                  </p>
                  <p className="ss-mono text-xs mt-0.5" style={{ color: "var(--ss-muted)" }}>
                    {es
                      ? `${activeSummary.completedCount} de ${activeSummary.totalSteps} marcados como hechos`
                      : `${activeSummary.completedCount} of ${activeSummary.totalSteps} marked as done`}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {activeSummary.nextStep && (
                    <Link
                      href={resolveStepLinkHref(activeSummary.nextStep.target, locale)}
                      className="ss-mono text-sm px-5 py-2.5 rounded-xl font-medium transition-opacity hover:opacity-95"
                      style={{
                        background: "linear-gradient(135deg,#8b5cf6,#3b82f6)",
                        color: "#ffffff",
                        boxShadow: "0 6px 20px rgba(139,92,246,0.35)",
                      }}
                    >
                      {es ? "Continuar →" : "Continue →"}
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleResetActivePath}
                    className="ss-mono text-xs px-3 py-2 rounded-lg cursor-pointer transition-colors hover:bg-white/10"
                    style={{
                      color: "var(--ss-muted)",
                      border: "1px solid rgba(255,255,255,0.14)",
                    }}
                  >
                    {es ? "Reiniciar" : "Reset"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Lista ordenada de pasos */}
          <ol className="flex flex-col gap-4">
            {activePath.steps.map((step, index) => {
              const done = Boolean(progress.completedSteps[step.id]);
              const isCurrent =
                activeSummary.hasProgress &&
                !activeSummary.isComplete &&
                activeSummary.nextStep?.id === step.id;
              const href = resolveStepLinkHref(step.target, locale);

              return (
                <li
                  key={step.id}
                  className="ss-glass rounded-xl p-5 transition-colors"
                  style={{
                    border: done
                      ? "1px solid rgba(16,185,129,0.38)"
                      : isCurrent
                        ? "1px solid rgba(139,92,246,0.5)"
                        : "1px solid rgba(255,255,255,0.08)",
                    background: done ? "rgba(16,185,129,0.05)" : undefined,
                  }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    {/* Número / palomita */}
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center ss-mono text-sm font-bold shrink-0"
                      style={
                        done
                          ? {
                              background: "rgba(16,185,129,0.2)",
                              color: "var(--ss-green-text)",
                              border: "1px solid rgba(16,185,129,0.45)",
                            }
                          : {
                              background: "rgba(139,92,246,0.16)",
                              color: "var(--ss-violet-text)",
                              border: "1px solid rgba(139,92,246,0.32)",
                            }
                      }
                      aria-hidden="true"
                    >
                      {done ? "✓" : index + 1}
                    </div>

                    {/* Texto del paso */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5 mb-1">
                        <h3
                          className="ss-serif text-xl"
                          style={{
                            color: done ? "var(--ss-green-text)" : "var(--ss-text)",
                          }}
                        >
                          {step.title[locale]}
                        </h3>
                        <span
                          className="ss-mono text-xs px-2.5 py-0.5 rounded-full"
                          style={{
                            background: "rgba(255,255,255,0.06)",
                            color: "var(--ss-muted)",
                            border: "1px solid rgba(255,255,255,0.1)",
                          }}
                        >
                          {step.duration[locale]}
                        </span>
                      </div>
                      <p
                        className="ss-mono text-xs sm:text-sm leading-relaxed"
                        style={{ color: "var(--ss-muted)" }}
                      >
                        {step.purpose[locale]}
                      </p>
                      {step.note && (
                        <p className="ss-mono text-xs leading-relaxed mt-2">
                          <Link
                            href={resolveStepLinkHref(step.note.target, locale)}
                            className="underline underline-offset-4 transition-colors hover:opacity-90"
                            style={{ color: "var(--ss-violet-text)" }}
                          >
                            {step.note.text[locale]} →
                          </Link>
                        </p>
                      )}
                    </div>

                    {/* Acciones: abrir paso + palomita Hecho */}
                    <div className="flex flex-wrap items-center gap-2.5 sm:shrink-0">
                      <Link
                        href={href}
                        className="ss-mono text-xs sm:text-sm px-4 py-2 rounded-lg transition-colors"
                        style={{
                          background: isCurrent
                            ? "linear-gradient(135deg,#8b5cf6,#3b82f6)"
                            : "rgba(139,92,246,0.16)",
                          border: isCurrent
                            ? "1px solid rgba(167,139,250,0.6)"
                            : "1px solid rgba(139,92,246,0.32)",
                          color: isCurrent ? "#ffffff" : "var(--ss-violet-text)",
                        }}
                      >
                        {es ? "Ir al paso →" : "Open step →"}
                      </Link>

                      <button
                        type="button"
                        aria-pressed={done}
                        onClick={() => handleToggleStep(step.id)}
                        className="ss-mono text-xs sm:text-sm px-3.5 py-2 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                        style={
                          done
                            ? {
                                background: "rgba(16,185,129,0.2)",
                                border: "1px solid rgba(16,185,129,0.5)",
                                color: "var(--ss-green-text)",
                              }
                            : {
                                background: "rgba(255,255,255,0.04)",
                                border: "1px solid rgba(255,255,255,0.14)",
                                color: "var(--ss-muted)",
                              }
                        }
                      >
                        {done
                          ? es
                            ? "✓ Hecho"
                            : "✓ Done"
                          : es
                            ? "Marcar hecho"
                            : "Mark done"}
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      )}
    </div>
  );
}
