import { readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { appDestination, dataPoint, normalizeEvent, publicPath } from "./events";
import { campaignLabel, referrerDomain } from "./privacy";

const base = { name: "page_view", path: "/es", language: "es" };

describe("anonymous measurement", () => {
  it("accepts only published paths, not query strings or arbitrary identifiers", () => {
    expect(publicPath("/es/")).toBe("/es");
    for (const path of ["/es?email=luis@example.com", "/es#personal", "/es/blog/persona-nueva", "/es/contacto/123", "//evil.com", "/api/contact"]) {
      expect(normalizeEvent({ ...base, path })).toBeNull();
    }
    expect(normalizeEvent({ ...base, language: "en" })).toBeNull();
    expect(normalizeEvent({ ...base, ip: "198.51.100.1" })).toBeNull();
    expect(normalizeEvent({ ...base, userId: "person" })).toBeNull();
  });

  it("stores only a domain and campaign slugs, with a stable column order", () => {
    const event = normalizeEvent({ ...base, destination: "ignored", referrer: "https://google.com/search?q=private#secret",
      utm_source: "newsletter", utm_campaign: "book_nov-2026" })!;
    expect(dataPoint(event)).toEqual({ indexes: ["page_view"], doubles: [1],
      blobs: ["page_view", "/es", "es", "", "google.com", "newsletter", "book_nov-2026"] });
    expect(referrerDomain("https://198.51.100.1/private")).toBe("");
    expect(referrerDomain("http://[::1]/")).toBe("");
    expect(referrerDomain("https://name:password@example.com/path")).toBe("");
    expect(referrerDomain("mailto:luis@example.com")).toBe("");
    for (const label of ["luis@example.com", "https://site.com", "person%40example.com", "x123456789", "f47ac10b-58cc-4372-a567-0e02b2c3d479", "a".repeat(65)]) {
      expect(campaignLabel(label)).toBe("");
    }
  });

  it("validates Amazon formats and stores, and contact placements", () => {
    for (const format of ["kindle", "paperback", "hardcover"]) {
      for (const store of ["amazon.com", "amazon.com.mx"]) {
        expect(normalizeEvent({ ...base, name: "amazon_click", destination: `${format}:${store}` })).not.toBeNull();
      }
    }
    expect(normalizeEvent({ ...base, name: "amazon_click", destination: "kindle:evil.com" })).toBeNull();
    expect(normalizeEvent({ ...base, name: "contact_click", destination: "home" })).not.toBeNull();
    expect(normalizeEvent({ ...base, name: "contact_click", destination: "lesson" })).toBeNull();
    expect(normalizeEvent({ ...base, name: "contact_click", destination: "classes" })).toBeNull();
    expect(normalizeEvent({ ...base, path: "/es/clases-taller", name: "contact_click", destination: "classes" })).not.toBeNull();
    expect(normalizeEvent({ ...base, path: "/es/curso-armonia/02-leccion-1", name: "contact_click", destination: "lesson" })).not.toBeNull();
    expect(normalizeEvent({ ...base, name: "contact_success" })).toBeNull();
    expect(normalizeEvent({ ...base, path: "/es/contacto", name: "contact_success" })?.destination).toBe("form");
  });

  it("counts the internal address of an English game as its public one", () => {
    for (const [path, published] of [["/en/apps/cosmic-ear/jugar", "/en/apps/cosmic-ear/play"], ["/en/apps/intervalos-cantados/juego", "/en/apps/intervalos-cantados/game"], ["/en/apps/acordes/jugar/", "/en/apps/acordes/play"]]) {
      expect(normalizeEvent({ ...base, path, language: "en" })?.path, path).toBe(published);
      expect(appDestination(published), published).toBe(published);
    }
    expect(publicPath("/es/apps/cosmic-ear/jugar")).toBe("/es/apps/cosmic-ear/jugar");
    expect(publicPath("/es/apps/cosmic-ear/play")).toBeNull();
  });

  it("distinguishes listings from actual launches, including English URLs and HTML apps", () => {
    expect(appDestination("/es/apps/acordes")).toBeUndefined();
    for (const path of ["/es/apps/acordes/jugar", "/en/apps/acordes/play", "/en/apps/acordes/game", "/es/memoria", "/es/herramientas/lectura-musical", "/apps/acordes/index.html", "/apps/acordes", "/apps/storm-bateria-v9.6.html"]) {
      expect(appDestination(path), path).toBeTruthy();
    }
  });
});

describe("store and notification measurement", () => {
  it("accepts only known store destinations, without personal fields", () => {
    for (const destination of [
      "play:apsuper",
      "appstore:apsuper",
      "play:desglose",
      "appstore:desglose",
      "appstore:grados-mayores",
      "appstore:grados-menores",
      "appstore:acordes",
      "appstore:intervalos",
      "appstore:intervalos-cantados",
      "appstore:cantar-acordes",
      "appstore:synth-rilla",
      "appstore:intervalos-cantados-3d",
      "appstore:walking-ap",
      "appstore:expreso-tonal",
      "appstore:batisfera",
      "appstore:aerostato",
      "appstore:resonancia",
      "appstore:cimatica",
      "appstore:cosmic-ear",
    ]) {
      expect(normalizeEvent({ ...base, name: "store_click", destination })).not.toBeNull();
    }
    for (const destination of ["", "play:other", "reader@example.com", "https://play.google.com"]) {
      expect(normalizeEvent({ ...base, name: "store_click", destination })).toBeNull();
    }
    expect(normalizeEvent({ ...base, name: "store_click", destination: "play:apsuper", email: "x@example.com" })).toBeNull();
  });
  it("validates notification placement in both languages", () => {
    for (const [language, paths] of [["es", ["/es/el-libro", "/es/apps", "/es/curso-armonia/02-leccion-1"]],
      ["en", ["/en/the-book", "/en/apps", "/en/harmony-course/02-lesson-1-major-scales"]]] as const) {
      for (const [i, destination] of ["libro", "catalogo", "leccion"].entries()) {
        expect(normalizeEvent({ name: "notify_success", language, path: paths[i], destination })).not.toBeNull();
        expect(normalizeEvent({ name: "notify_success", language, path: paths[i], destination: "reader@example.com" })).toBeNull();
      }
    }
    expect(normalizeEvent({ ...base, name: "notify_success", destination: "libro" })).toBeNull();
    expect(normalizeEvent({ ...base, path: "/es/apps", name: "notify_success", destination: "libro" })).toBeNull();
  });

  it("keeps public-paths.json synchronized with every published blog and mastery article", () => {
    for (const locale of ["es", "en"] as const) {
      for (const [folder, route] of [["blog", "blog"], ["maestria", locale === "es" ? "maestria" : "mastery"]] as const) {
        const files = readdirSync(path.join(process.cwd(), "content", folder, locale)).filter((f) => /\.mdx?$/.test(f));
        for (const file of files) {
          const expected = `/${locale}/${route}/${file.replace(/\.mdx?$/, "")}`;
          expect(publicPath(expected), `Missing in public-paths.json (run npm run analytics:catalog): ${expected}`).toBe(expected);
        }
      }
    }
  });
});
