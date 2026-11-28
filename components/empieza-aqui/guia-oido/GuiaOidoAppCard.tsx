"use client";

import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { GuiaOidoApp, GuiaOidoNivel } from "@/lib/empieza-aqui/guia-oido";

const ACCENT_STYLES: Record<
  GuiaOidoNivel["accent"],
  {
    badgeBg: string;
    badgeBorder: string;
    badgeColor: string;
    ctaBg: string;
    ctaBorder: string;
    ctaColor: string;
  }
> = {
  violet: {
    badgeBg: "rgba(139,92,246,0.16)",
    badgeBorder: "rgba(139,92,246,0.35)",
    badgeColor: "#ddd6fe",
    ctaBg: "rgba(139,92,246,0.18)",
    ctaBorder: "rgba(139,92,246,0.38)",
    ctaColor: "#ddd6fe",
  },
  blue: {
    badgeBg: "rgba(59,130,246,0.16)",
    badgeBorder: "rgba(59,130,246,0.35)",
    badgeColor: "#bfdbfe",
    ctaBg: "rgba(59,130,246,0.18)",
    ctaBorder: "rgba(59,130,246,0.38)",
    ctaColor: "#bfdbfe",
  },
  emerald: {
    badgeBg: "rgba(16,185,129,0.16)",
    badgeBorder: "rgba(16,185,129,0.35)",
    badgeColor: "#a7f3d0",
    ctaBg: "rgba(16,185,129,0.18)",
    ctaBorder: "rgba(16,185,129,0.38)",
    ctaColor: "#a7f3d0",
  },
  cyan: {
    badgeBg: "rgba(6,182,212,0.16)",
    badgeBorder: "rgba(6,182,212,0.35)",
    badgeColor: "#a5f3fc",
    ctaBg: "rgba(6,182,212,0.18)",
    ctaBorder: "rgba(6,182,212,0.38)",
    ctaColor: "#a5f3fc",
  },
  amber: {
    badgeBg: "rgba(245,158,11,0.16)",
    badgeBorder: "rgba(245,158,11,0.35)",
    badgeColor: "#fde68a",
    ctaBg: "rgba(245,158,11,0.18)",
    ctaBorder: "rgba(245,158,11,0.38)",
    ctaColor: "#fde68a",
  },
};

type Props = {
  app: GuiaOidoApp;
  stepNumber: number;
  accent: GuiaOidoNivel["accent"];
  locale: Locale;
  completed: boolean;
  onToggle: (slug: string) => void;
};

export default function GuiaOidoAppCard({
  app,
  stepNumber,
  accent,
  locale,
  completed,
  onToggle,
}: Props) {
  const es = locale === "es";
  const styles = ACCENT_STYLES[accent];
  const appName = app.nombre[locale];

  return (
    <article
      className="ss-glass rounded-2xl p-5 sm:p-6 transition-colors"
      style={{
        border: completed
          ? "1px solid rgba(16,185,129,0.38)"
          : "1px solid rgba(255,255,255,0.09)",
      }}
    >
      {/* Encabezado: número + ícono + nombre + palomita */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="relative flex-shrink-0">
            <div
              className="w-12 h-12 rounded-xl overflow-hidden flex items-center justify-center"
              style={{
                background: styles.badgeBg,
                border: `1px solid ${styles.badgeBorder}`,
              }}
            >
              <Image
                src={app.icon}
                alt=""
                width={48}
                height={48}
                className="object-cover w-full h-full"
              />
            </div>
            <span
              className="ss-mono text-[11px] font-medium w-5 h-5 rounded-full flex items-center justify-center absolute -top-1.5 -left-1.5"
              style={{
                background: "#0d0d16",
                border: `1px solid ${styles.badgeBorder}`,
                color: styles.badgeColor,
              }}
              aria-hidden="true"
            >
              {stepNumber}
            </span>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h4
                className="ss-serif text-lg sm:text-xl leading-snug"
                style={{ color: "#f0eeff" }}
              >
                {appName}
              </h4>
              {app.microfono === "si" && (
                <span
                  className="ss-mono text-[11px] px-2 py-0.5 rounded-full"
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.14)",
                    color: "var(--ss-muted)",
                  }}
                >
                  {es ? "Usa micrófono" : "Uses mic"}
                </span>
              )}
              {app.microfono === "opcional" && (
                <span
                  className="ss-mono text-[11px] px-2 py-0.5 rounded-full"
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.14)",
                    color: "var(--ss-muted)",
                  }}
                >
                  {es ? "Micrófono opcional" : "Optional mic"}
                </span>
              )}
            </div>
            <p
              className="ss-mono text-sm leading-relaxed"
              style={{ color: "#e5e3f5" }}
            >
              {app.queEntrena[locale]}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onToggle(app.slug)}
          aria-pressed={completed}
          aria-label={
            completed
              ? es
                ? `Desmarcar ${appName} como practicada`
                : `Unmark ${appName} as practiced`
              : es
              ? `Marcar ${appName} como practicada`
              : `Mark ${appName} as practiced`
          }
          className="ss-mono text-xs px-3 py-1.5 rounded-xl flex items-center gap-1.5 flex-shrink-0 transition-colors cursor-pointer"
          style={
            completed
              ? {
                  background: "rgba(16,185,129,0.18)",
                  border: "1px solid rgba(16,185,129,0.45)",
                  color: "var(--ss-green-text)",
                }
              : {
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.16)",
                  color: "var(--ss-muted)",
                }
          }
        >
          <span aria-hidden="true">{completed ? "✓" : "○"}</span>
          <span>{completed ? (es ? "Hecho" : "Done") : es ? "Marcar" : "Check"}</span>
        </button>
      </div>

      {/* Detalles pedagógicos */}
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 pt-4 border-t border-white/8">
        <div>
          <dt
            className="ss-mono text-[11px] uppercase tracking-wider mb-0.5"
            style={{ color: styles.badgeColor }}
          >
            {es ? "Para quién" : "Who it's for"}
          </dt>
          <dd className="ss-mono text-xs leading-relaxed" style={{ color: "var(--ss-muted)" }}>
            {app.paraQuien[locale]}
          </dd>
        </div>

        <div>
          <dt
            className="ss-mono text-[11px] uppercase tracking-wider mb-0.5"
            style={{ color: styles.badgeColor }}
          >
            {es ? "Antes conviene" : "Helpful before"}
          </dt>
          <dd className="ss-mono text-xs leading-relaxed" style={{ color: "var(--ss-muted)" }}>
            {app.antesConviene[locale]}
          </dd>
        </div>

        <div>
          <dt
            className="ss-mono text-[11px] uppercase tracking-wider mb-0.5"
            style={{ color: styles.badgeColor }}
          >
            {es ? "Cuánto practicar" : "Daily practice"}
          </dt>
          <dd className="ss-mono text-xs leading-relaxed" style={{ color: "#f0eeff" }}>
            {app.cuantoPracticar[locale]}
          </dd>
        </div>

        <div>
          <dt
            className="ss-mono text-[11px] uppercase tracking-wider mb-0.5"
            style={{ color: "var(--ss-green-text)" }}
          >
            {es ? "¿Cuándo pasar a la siguiente?" : "When to move on?"}
          </dt>
          <dd className="ss-mono text-xs leading-relaxed" style={{ color: "var(--ss-muted)" }}>
            {app.cuandoAvanzar[locale]}
          </dd>
        </div>
      </dl>

      {/* Modo juego (si existe) */}
      {app.juego && (
        <div
          className="mt-4 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
          style={{
            background: "rgba(139,92,246,0.07)",
            border: "1px solid rgba(139,92,246,0.2)",
          }}
        >
          <p className="ss-mono text-xs leading-relaxed" style={{ color: "var(--ss-muted)" }}>
            <span className="font-medium" style={{ color: "#ddd6fe" }}>
              {es ? "Modo juego" : "Game mode"} ({app.juego.nombre[locale]}):
            </span>{" "}
            {app.juego.cuandoUsar[locale]}
          </p>
          <Link
            href={app.juego.href}
            className="ss-mono text-xs px-3 py-1.5 rounded-lg flex-shrink-0 text-center transition-colors"
            style={{
              background: "rgba(139,92,246,0.18)",
              border: "1px solid rgba(103,232,249,0.32)",
              color: "#f0eeff",
            }}
          >
            {es ? "Ir al juego →" : "Play game →"}
          </Link>
        </div>
      )}

      {/* Acciones */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Link
          href={app.href}
          className="ss-mono text-xs sm:text-sm px-4 py-2 rounded-xl transition-colors"
          style={{
            background: styles.ctaBg,
            border: `1px solid ${styles.ctaBorder}`,
            color: styles.ctaColor,
          }}
        >
          {es ? "Abrir práctica →" : "Open practice →"}
        </Link>
        <Link
          href={{ pathname: "/apps/[slug]", params: { slug: app.slug } }}
          className="ss-mono text-xs px-3 py-2 rounded-xl transition-colors"
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.1)",
            color: "var(--ss-muted)",
          }}
        >
          {es ? "Ver ficha de la app" : "App details"}
        </Link>
      </div>
    </article>
  );
}
