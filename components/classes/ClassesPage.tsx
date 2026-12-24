import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { CLASSES_COPY, CLASSES_DETAILS } from "@/data/classes/classes-content";

const heading = { fontSize: "clamp(1.6rem,3.5vw,2.2rem)", color: "#f0eeff", lineHeight: 1.15 } as const;
const muted = { color: "var(--ss-muted)", lineHeight: 1.75 } as const;

function ContactActions({ locale, className = "" }: { locale: Locale; className?: string }) {
  const copy = CLASSES_COPY[locale];
  const { whatsapp } = CLASSES_DETAILS;
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      <Link
        href="/contacto"
        data-measure="contact_click"
        data-destination="classes"
        className="inline-block px-6 py-3 rounded-xl ss-mono text-sm font-medium"
        style={{ background: "linear-gradient(135deg,#7c3aed,#2563eb)", color: "#fff" }}
      >
        {copy.write} →
      </Link>
      <a
        href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(copy.whatsappMessage)}`}
        target="_blank"
        rel="noopener noreferrer"
        data-measure="contact_click"
        data-destination="classes"
        className="inline-block px-6 py-3 rounded-xl ss-mono text-sm font-medium"
        style={{ background: "rgba(16,185,129,0.15)", border: "1px solid rgba(16,185,129,0.45)", color: "var(--ss-green-text)" }}
      >
        {copy.whatsapp}
      </a>
    </div>
  );
}

export default function ClassesPage({ locale }: { locale: Locale }) {
  const copy = CLASSES_COPY[locale];
  const { photo } = CLASSES_DETAILS;

  return (
    <div className="flex flex-col gap-16 md:gap-20">
      <section className="grid gap-10 items-center md:grid-cols-2">
        <div style={{ maxWidth: "640px" }}>
          <p className="ss-mono text-xs uppercase tracking-widest mb-4" style={{ color: "var(--ss-violet-text)" }}>{copy.kicker}</p>
          <h1 className="ss-serif mb-5" style={{ fontSize: "clamp(2.3rem,6vw,3.8rem)", color: "#f0eeff", lineHeight: 1.08 }}>{copy.title}</h1>
          <p className="ss-mono mb-8" style={{ ...muted, fontSize: "1.02rem" }}>{copy.intro}</p>
          <ContactActions locale={locale} />
        </div>
        <Image
          src={photo.src}
          alt={photo.alt[locale]}
          width={photo.width}
          height={photo.height}
          priority
          sizes="(min-width: 768px) 500px, 100vw"
          className="rounded-2xl w-full h-auto"
          style={{ border: "1px solid rgba(255,255,255,0.1)" }}
        />
      </section>

      <section className="grid gap-5 md:grid-cols-[3fr_2fr]">
        <div className="ss-glass rounded-2xl p-7 md:p-8" style={{ border: "1px solid rgba(139,92,246,0.35)" }}>
          <h2 className="ss-serif mb-5" style={heading}>{copy.fitTitle}</h2>
          <ul className="flex flex-col gap-4">
            {copy.fit.map((item) => (
              <li key={item} className="ss-mono text-sm flex gap-3" style={{ color: "#f0eeff", lineHeight: 1.65 }}>
                <span aria-hidden style={{ color: "var(--ss-violet-text)" }}>✓</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl p-7 md:p-8" style={{ border: "1px solid rgba(255,255,255,0.1)" }}>
          <h2 className="ss-serif mb-4" style={{ fontSize: "1.4rem", color: "#f0eeff", lineHeight: 1.2 }}>{copy.freeTitle}</h2>
          <p className="ss-mono text-sm mb-5" style={muted}>{copy.freeText}</p>
          <div className="flex flex-col items-start gap-2 ss-mono text-sm">
            <Link href="/curso-armonia" className="underline underline-offset-4 py-1" style={{ color: "#93c5fd" }}>{copy.freeCourse} →</Link>
            <Link href="/apps" className="underline underline-offset-4 py-1" style={{ color: "#93c5fd" }}>{copy.freeApps} →</Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="programas">
        <h2 id="programas" className="ss-serif mb-6" style={heading}>{copy.programsTitle}</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {copy.programs.map((program) => (
            <div key={program.title} className="ss-glass rounded-2xl p-6">
              <h3 className="ss-serif mb-3" style={{ fontSize: "1.4rem", color: "#f0eeff" }}>{program.title}</h3>
              <p className="ss-mono text-sm" style={muted}>{program.text}</p>
              {program.items && (
                <ul className="flex flex-wrap gap-2 mt-4">
                  {program.items.map((item) => (
                    <li key={item} className="ss-mono text-xs px-3 py-1.5 rounded-full"
                      style={{ background: "rgba(139,92,246,0.14)", border: "1px solid rgba(139,92,246,0.3)", color: "var(--ss-violet-text)" }}>
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="maestro">
        <h2 id="maestro" className="ss-serif mb-6" style={heading}>{copy.aboutTitle}</h2>
        <div className="grid gap-8 md:grid-cols-3">
          {copy.about.map((fact) => (
            <div key={fact.title} className="pt-4" style={{ borderTop: "2px solid rgba(139,92,246,0.5)" }}>
              <h3 className="ss-mono font-semibold mb-2" style={{ color: "#f0eeff", fontSize: "0.98rem" }}>{fact.title}</h3>
              <p className="ss-mono text-sm" style={muted}>{fact.text}</p>
            </div>
          ))}
        </div>
        <Link href="/quien-soy" className="ss-mono text-sm inline-block mt-7 underline underline-offset-4" style={{ color: "#93c5fd" }}>
          {copy.aboutLink} →
        </Link>
      </section>

      <section className="grid gap-12 md:grid-cols-2">
        <div>
          <h2 className="ss-serif mb-6" style={heading}>{copy.formatTitle}</h2>
          <dl>
            {copy.format.map((row) => (
              <div key={row.label} className="py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
                <dt className="ss-mono text-xs uppercase tracking-widest mb-1" style={{ color: "var(--ss-violet-text)" }}>{row.label}</dt>
                <dd className="ss-mono text-sm" style={{ color: "#f0eeff", lineHeight: 1.6 }}>{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h2 className="ss-serif mb-6" style={heading}>{copy.stepsTitle}</h2>
          <ol className="flex flex-col gap-6">
            {copy.steps.map((step, index) => (
              <li key={step.title} className="flex gap-4">
                <span aria-hidden className="ss-mono text-sm font-bold w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: "rgba(139,92,246,0.2)", border: "1px solid rgba(139,92,246,0.4)", color: "var(--ss-violet-text)" }}>
                  {index + 1}
                </span>
                <div>
                  <h3 className="ss-mono font-semibold mb-1" style={{ color: "#f0eeff", fontSize: "0.98rem" }}>{step.title}</h3>
                  <p className="ss-mono text-sm" style={muted}>{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="ss-glass rounded-2xl p-8 md:p-10 text-center" style={{ border: "1px solid rgba(139,92,246,0.3)" }}>
        <h2 className="ss-serif mb-3" style={heading}>{copy.closingTitle}</h2>
        <p className="ss-mono text-sm mb-6" style={muted}>{copy.closingText}</p>
        <ContactActions locale={locale} className="justify-center" />
        <a href="mailto:info@stormstudios.com.mx" className="ss-mono text-sm inline-block mt-5 underline underline-offset-4" style={{ color: "#93c5fd" }}>
          info@stormstudios.com.mx
        </a>
      </section>
    </div>
  );
}
