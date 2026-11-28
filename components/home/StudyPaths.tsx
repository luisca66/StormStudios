import { Link } from "@/i18n/navigation";
import { getLocale } from "next-intl/server";

export async function StudyPaths() {
  const es = (await getLocale()) === "es";
  const paths = [
    { href: "/curso-armonia" as const, title: es ? "Estoy empezando" : "I am starting out", text: es ? "Empieza por el propedéutico: notas, ritmo, intervalos y secuenciador. Después continúa con armonía." : "Start with the preparatory units: notes, rhythm, intervals and sequencer. Then continue with harmony." },
    { href: "/apps" as const, title: es ? "Quiero entrenar el oído" : "I want to train my ear", text: es ? "Elige una habilidad auditiva, practica con su app y prueba el modo juego cuando quieras aplicar lo trabajado." : "Choose a listening skill, practice with its app and try game mode to apply what you have practiced." },
    { href: "/resources" as const, title: es ? "Busco profundizar" : "I want to go deeper", text: es ? "Consulta las guías de armonía, teoría musical y entrenamiento auditivo para conectar conceptos con la práctica." : "Explore harmony, music theory and ear training guides to connect concepts with practice." },
  ];
  return <section className="relative z-10 max-w-6xl mx-auto px-6 py-10">
    <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 mb-7">
      <div>
        <h2 className="ss-serif text-3xl mb-2">{es ? "Encuentra tu punto de partida" : "Find your starting point"}</h2>
        <p className="ss-mono text-sm" style={{ color: "var(--ss-muted)", lineHeight: 1.6 }}>
          {es
            ? "¿No sabes por dónde empezar? Elige una ruta guiada paso a paso."
            : "Not sure where to begin? Pick a guided step-by-step path."}
        </p>
      </div>
      <div className="flex flex-wrap gap-3 shrink-0">
        <Link
          href="/empieza-aqui"
          className="ss-mono text-sm font-medium px-5 py-3 rounded-xl transition-opacity hover:opacity-95"
          style={{
            background: "linear-gradient(135deg,#8b5cf6,#3b82f6)",
            color: "#ffffff",
            boxShadow: "0 8px 24px rgba(139,92,246,0.35)",
          }}
        >
          {es ? "Empieza desde cero →" : "Start from scratch →"}
        </Link>
        <Link
          href={{ pathname: "/empieza-aqui", query: { ruta: "ya-se-algo" } }}
          className="ss-glass ss-mono text-sm px-5 py-3 rounded-xl transition-colors hover:bg-white/10"
          style={{ color: "var(--ss-text)", border: "1px solid rgba(255,255,255,0.14)" }}
        >
          {es ? "Ya sé algo de música →" : "I already know some music →"}
        </Link>
      </div>
    </div>
    <div className="grid md:grid-cols-3 gap-5">{paths.map((path) => <Link key={path.href} href={path.href} className="ss-glass rounded-xl p-6">
      <h3 className="text-lg mb-3" style={{ color: "var(--ss-violet-text)" }}>{path.title} →</h3>
      <p style={{ color: "var(--ss-muted)", lineHeight: 1.7 }}>{path.text}</p>
    </Link>)}</div>
  </section>;
}
