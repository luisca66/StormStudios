import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/components/rhythm-reading/_lib/tipos";

const TEXTO = {
  es: {
    alt: "Telar de madera con la seda del nivel 1 casi terminada: dos pavorreales frente a un árbol",
    etiqueta: "Práctica a fondo · Juego 3D",
    titulo: "El Telar",
    dicho: "Lee el ritmo y teje una seda: cada nota que tocas a tiempo deja su hilo en la tela.",
    nivel: "El nivel 1 usa las figuras de esta lección, de la entera al cuarto, con sus silencios. No necesitas terminarlo para pasar a P03: teje un rato y vuelve cuando quieras, tu tela te espera.",
    boton: "Sentarse a tejer",
    movil: "Está hecho para computadora. Ábrelo cuando tengas una a la mano.",
  },
  en: {
    alt: "Wooden loom with the level 1 silk almost finished: two peacocks facing a tree",
    etiqueta: "Deeper practice · 3D game",
    titulo: "The Loom",
    dicho: "Read the rhythm and weave a silk: every note you play in time leaves its thread in the cloth.",
    nivel: "Level 1 uses the note values from this lesson, from the whole note to the quarter note, with their rests. You don't need to finish it to move on to P03: weave for a while and come back whenever you like, your cloth will be waiting.",
    boton: "Sit down and weave",
    movil: "It is made for a computer. Open it when you have one at hand.",
  },
};

/** Invita a El Telar después de las etapas. Es práctica, no requisito; en pantallas chicas avisa que es para computadora. */
export function TarjetaTelar({ locale }: { locale: Locale }) {
  const t = TEXTO[locale];
  return (
    <aside aria-label={t.titulo} data-testid="tarjeta-telar" className="not-prose my-8 rounded-xl overflow-hidden grid md:grid-cols-2" style={{ background: "#1f120e", border: "1px solid rgba(224,172,76,0.4)" }}>
      <div className="relative" style={{ minHeight: 230 }}>
        <Image src="/images/telar-p02.webp" alt={t.alt} fill sizes="(min-width: 768px) 420px, 100vw" style={{ objectFit: "cover", objectPosition: "60% 40%" }} />
      </div>
      <div className="p-5 flex flex-col gap-3 justify-center">
        <p className="ss-mono text-xs" style={{ color: "#e6bd72" }}>{t.etiqueta}</p>
        <h3 className="text-3xl" style={{ color: "#f2e6cb", fontWeight: 400 }}>{t.titulo}</h3>
        <p style={{ color: "#f2e6cb" }}>{t.dicho}</p>
        <p className="text-sm" style={{ color: "#d3c3ab" }}>{t.nivel}</p>
        <Link href="/apps/lectura-ritmica/juego" className="hidden md:inline-flex items-center self-start rounded-lg px-5 font-bold" style={{ minHeight: 44, background: "#f2e6cb", color: "#160d0b", textDecoration: "none" }}>{t.boton}</Link>
        <p className="md:hidden text-sm font-bold" style={{ color: "#e6bd72" }}>{t.movil}</p>
      </div>
    </aside>
  );
}
