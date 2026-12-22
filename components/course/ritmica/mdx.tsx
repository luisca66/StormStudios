import type { ComponentProps } from "react";
import { Entrenador } from "@/components/rhythm-reading/_components/Entrenador";
import type { Locale } from "@/components/rhythm-reading/_lib/tipos";
import { Capitulos } from "./Capitulos";
import { Ejemplo } from "./Ejemplo";
import { EnteraDivisible } from "./EnteraDivisible";

/** Piezas interactivas que usa el MDX de P02. */
export const componentesRitmica = (locale: Locale) => ({
  Capitulos,
  EnteraDivisible: () => <EnteraDivisible locale={locale} />,
  Ejemplo: (p: Omit<ComponentProps<typeof Ejemplo>, "locale">) => <Ejemplo {...p} locale={locale} />,
  Etapas: () => <Entrenador locale={locale} bloque="A" />,
});
