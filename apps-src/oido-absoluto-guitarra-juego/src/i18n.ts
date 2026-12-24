// El sitio abre el juego con ?lang=es|en; sin parámetro, español.
export const LANG: "es" | "en" = new URLSearchParams(window.location.search).get("lang") === "en" ? "en" : "es";

export const t = (es: string, en: string) => (LANG === "en" ? en : es);
