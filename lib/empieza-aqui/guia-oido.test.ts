import { describe, expect, it } from "vitest";
import { APPS, UTILITY_APPS } from "@/data/apps/apps-catalog";
import { routing } from "@/i18n/routing";
import {
  GUIA_OIDO_APPS,
  GUIA_OIDO_NIVELES,
  GUIA_OIDO_PROGRESS_KEY,
  GUIA_OIDO_STORAGE_PREFIX,
  clearGuiaOidoProgress,
  createEmptyGuiaOidoProgress,
  getGuiaOidoAppBySlug,
  getGuiaOidoPorNiveles,
  getGuiaOidoProgressSummary,
  parseGuiaOidoProgress,
  readGuiaOidoProgress,
  serializeGuiaOidoProgress,
  toggleGuiaOidoApp,
  writeGuiaOidoProgress,
} from "./guia-oido";

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
  };
}

describe("guia-oido catalog integrity", () => {
  it("includes every ear-training app from APPS and excludes utilities and non-ear apps", () => {
    const expectedSlugs = APPS.filter((a) => a.category === "ear-training")
      .map((a) => a.slug)
      .sort();
    const guideSlugs = GUIA_OIDO_APPS.map((a) => a.slug);

    expect(new Set(guideSlugs).size).toBe(guideSlugs.length);
    expect([...guideSlugs].sort()).toEqual(expectedSlugs);

    const utilitySlugs = new Set(UTILITY_APPS.map((a) => a.slug));
    for (const slug of guideSlugs) {
      expect(utilitySlugs.has(slug)).toBe(false);
    }
  });

  it("uses real hrefs and game hrefs matching apps-catalog and i18n/routing", () => {
    const catalogBySlug = new Map(APPS.map((a) => [a.slug, a]));
    const validPathnames = new Set(Object.keys(routing.pathnames));

    for (const app of GUIA_OIDO_APPS) {
      const catalogApp = catalogBySlug.get(app.slug);
      expect(catalogApp, `missing catalog entry for ${app.slug}`).toBeDefined();
      expect(app.href).toBe(catalogApp?.webUrl);
      expect(validPathnames.has(app.href)).toBe(true);

      if (catalogApp?.gameUrl) {
        expect(app.juego, `missing juego info for ${app.slug}`).toBeDefined();
        expect(app.juego?.href).toBe(catalogApp.gameUrl);
        expect(validPathnames.has(app.juego!.href)).toBe(true);
      }
    }
  });

  it("has complete bilingual copy and avoids forbidden note-value terms", () => {
    const forbidden = /\b(redonda|blanca|negra|corchea|semicorchea)s?\b/i;

    for (const nivel of GUIA_OIDO_NIVELES) {
      expect(nivel.titulo.es.trim().length).toBeGreaterThan(0);
      expect(nivel.titulo.en.trim().length).toBeGreaterThan(0);
      expect(nivel.subtitulo.es.trim().length).toBeGreaterThan(0);
      expect(nivel.subtitulo.en.trim().length).toBeGreaterThan(0);
      expect(nivel.titulo.es).not.toMatch(forbidden);
      expect(nivel.subtitulo.es).not.toMatch(forbidden);
    }

    for (const app of GUIA_OIDO_APPS) {
      const fields = [
        app.nombre,
        app.queEntrena,
        app.paraQuien,
        app.antesConviene,
        app.cuantoPracticar,
        app.cuandoAvanzar,
        ...(app.juego ? [app.juego.nombre, app.juego.cuandoUsar] : []),
      ];
      for (const field of fields) {
        expect(field.es.trim().length).toBeGreaterThan(0);
        expect(field.en.trim().length).toBeGreaterThan(0);
        expect(field.es).not.toMatch(forbidden);
      }
    }
  });

  it("groups all apps across 5 levels with Desglose alone in level 4 and absolute pitch in level 5", () => {
    const grupos = getGuiaOidoPorNiveles();
    expect(GUIA_OIDO_NIVELES).toHaveLength(5);
    expect(grupos.length).toBe(5);
    const flattened = grupos.flatMap((g) => g.apps.map((a) => a.slug));
    expect(flattened).toEqual(GUIA_OIDO_APPS.map((a) => a.slug));
    expect(getGuiaOidoAppBySlug("intervalos-reconocimiento")?.nivel).toBe("primeros-pasos");
    expect(getGuiaOidoAppBySlug("no-existe")).toBeUndefined();

    const level4 = grupos[3];
    expect(level4.nivel.numero).toBe(4);
    expect(level4.apps.map((a) => a.slug)).toEqual(["desglose-auditivo"]);

    const level5 = grupos[4];
    expect(level5.nivel.numero).toBe(5);
    expect(level5.nivel.titulo.es).toBe("Para avanzados: oído absoluto");
    expect(level5.nivel.titulo.en).toBe("For advanced students: absolute pitch");
    expect(level5.apps.map((a) => a.slug)).toEqual([
      "oido-absoluto-multi",
      "oido-absoluto-guitarra",
    ]);
  });

  it("does not suggest practicing absolute pitch in parallel, earlier on, or from day 1", () => {
    const forbiddenParallel = /\b(en paralelo|in parallel|desde antes|earlier on|d[ií]a 1|day 1)\b/i;

    for (const nivel of GUIA_OIDO_NIVELES) {
      expect(nivel.titulo.es).not.toMatch(forbiddenParallel);
      expect(nivel.titulo.en).not.toMatch(forbiddenParallel);
      expect(nivel.subtitulo.es).not.toMatch(forbiddenParallel);
      expect(nivel.subtitulo.en).not.toMatch(forbiddenParallel);
    }

    for (const app of GUIA_OIDO_APPS) {
      const fields = [
        app.nombre,
        app.queEntrena,
        app.paraQuien,
        app.antesConviene,
        app.cuantoPracticar,
        app.cuandoAvanzar,
        ...(app.juego ? [app.juego.nombre, app.juego.cuandoUsar] : []),
      ];
      for (const field of fields) {
        expect(field.es).not.toMatch(forbiddenParallel);
        expect(field.en).not.toMatch(forbiddenParallel);
      }
    }
  });
});

describe("guia-oido progress storage & summary", () => {
  it("uses the ss-guia-oido: localStorage prefix", () => {
    expect(GUIA_OIDO_STORAGE_PREFIX).toBe("ss-guia-oido:");
    expect(GUIA_OIDO_PROGRESS_KEY.startsWith("ss-guia-oido:")).toBe(true);
  });

  it("parses valid progress and ignores unknown slugs or false entries", () => {
    const parsed = parseGuiaOidoProgress(
      JSON.stringify({
        completed: {
          "intervalos-reconocimiento": true,
          "grados-mayores": false,
          "inventada": true,
          "__proto__": true,
        },
      })
    );
    expect(parsed).toEqual({ completed: { "intervalos-reconocimiento": true } });
    expect(Object.prototype.hasOwnProperty.call(parsed.completed, "__proto__")).toBe(false);
  });

  it.each(["null", "[]", "{}", '{"completed":null}', '{"completed":[]}', "not-json"])(
    "rejects invalid storage payload: %s",
    (raw) => {
      expect(() => parseGuiaOidoProgress(raw)).toThrow();
    }
  );

  it("toggles apps, writes, reads and clears storage safely", () => {
    const storage = createMemoryStorage();
    let progress = readGuiaOidoProgress(storage);
    expect(progress).toEqual(createEmptyGuiaOidoProgress());

    progress = toggleGuiaOidoApp(progress, "intervalos-reconocimiento");
    progress = toggleGuiaOidoApp(progress, "slug-inexistente");
    writeGuiaOidoProgress(progress, storage);

    expect(storage.getItem(GUIA_OIDO_PROGRESS_KEY)).toBe(
      serializeGuiaOidoProgress({ completed: { "intervalos-reconocimiento": true } })
    );
    expect(readGuiaOidoProgress(storage)).toEqual({
      completed: { "intervalos-reconocimiento": true },
    });

    progress = toggleGuiaOidoApp(progress, "intervalos-reconocimiento");
    expect(progress.completed).toEqual({});

    clearGuiaOidoProgress(storage);
    expect(storage.getItem(GUIA_OIDO_PROGRESS_KEY)).toBeNull();
  });

  it("falls back to empty progress when storage contains corrupted JSON", () => {
    const storage = createMemoryStorage();
    storage.setItem(GUIA_OIDO_PROGRESS_KEY, "{broken");
    expect(readGuiaOidoProgress(storage)).toEqual(createEmptyGuiaOidoProgress());
  });

  it("computes progress summary, next suggested app, and per-level counts", () => {
    const empty = getGuiaOidoProgressSummary(createEmptyGuiaOidoProgress());
    expect(empty.completedCount).toBe(0);
    expect(empty.totalCount).toBe(GUIA_OIDO_APPS.length);
    expect(empty.percent).toBe(0);
    expect(empty.nextApp?.slug).toBe(GUIA_OIDO_APPS[0].slug);
    expect(empty.byLevel["escucha-profunda"]).toEqual({ completed: 0, total: 1 });
    expect(empty.byLevel["oido-absoluto"]).toEqual({ completed: 0, total: 2 });

    const afterFirst = getGuiaOidoProgressSummary({
      completed: {
        [GUIA_OIDO_APPS[0].slug]: true,
        "desglose-auditivo": true,
        "oido-absoluto-multi": true,
      },
    });
    expect(afterFirst.completedCount).toBe(3);
    expect(afterFirst.nextApp?.slug).toBe(GUIA_OIDO_APPS[1].slug);
    expect(afterFirst.byLevel["primeros-pasos"].completed).toBe(1);
    expect(afterFirst.byLevel["escucha-profunda"]).toEqual({ completed: 1, total: 1 });
    expect(afterFirst.byLevel["oido-absoluto"]).toEqual({ completed: 1, total: 2 });

    const allCompleted: Record<string, boolean> = {};
    for (const app of GUIA_OIDO_APPS) allCompleted[app.slug] = true;
    const full = getGuiaOidoProgressSummary({ completed: allCompleted });
    expect(full.completedCount).toBe(GUIA_OIDO_APPS.length);
    expect(full.percent).toBe(100);
    expect(full.nextApp).toBeNull();
  });
});
