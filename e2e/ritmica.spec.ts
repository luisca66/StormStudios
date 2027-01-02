import { expect, test, type Page } from "@playwright/test";

const JUEGO = "/es/herramientas/lectura-ritmica";
const CLAVE = "storm-lectura-ritmica-v2";

const enEtapa = (page: Page, etapa: number) =>
  page.addInitScript(([k, n]) => { if (!localStorage.getItem(k as string)) localStorage.setItem(k as string, JSON.stringify({ etapa: n })); }, [CLAVE, etapa] as const);

/** Lee la partitura por su texto accesible y toca con la barra; o aporrea sin leer. */
async function tocar(page: Page, modo: "leer" | "aporrear", bpm: number, retraso = 0) {
  await page.evaluate(async ({ modo, bpm, retraso }) => {
    const zona = document.querySelector<HTMLElement>('[data-testid="zona"]')!;
    const tecla = (tipo: string) => window.dispatchEvent(new KeyboardEvent(tipo, { code: "Space", bubbles: true, cancelable: true }));
    const cuadro = () => new Promise((r) => requestAnimationFrame(r));
    const texto = document.querySelector('[data-testid="partitura"]')!.getAttribute("aria-label")!;
    [...document.querySelectorAll("button")].find((b) => b.textContent === "▶ Empezar")!.click();
    while (zona.dataset.fase !== "suena") await cuadro();
    const t0 = performance.now() + retraso;
    if (modo === "aporrear") {
      while (zona.dataset.fase === "suena") { tecla("keydown"); tecla("keyup"); await new Promise((r) => setTimeout(r, 110)); }
      return;
    }
    const tiempos: Record<string, number> = { entera: 4, "mitad con punto": 3, mitad: 2, cuarto: 1 };
    let t = 0;
    for (const f of texto.replace(/^\S+: /, "").split(/, | \| /)) {
      const silencio = f.startsWith("silencio de ");
      const d = tiempos[f.replace("silencio de ", "")] * (60000 / bpm);
      if (!silencio) {
        while (performance.now() < t0 + t) await cuadro();
        tecla("keydown");
        while (performance.now() < t0 + t + d * 0.85) await cuadro();
        tecla("keyup");
      }
      t += d;
    }
  }, { modo, bpm, retraso });
}

test("lectura rítmica: leer bien suma y guarda; aporrear no aprueba", async ({ page }) => {
  await enEtapa(page, 2);
  await page.goto(JUEGO);
  await page.getByRole("button", { name: "Lee", exact: true }).click();
  await expect(page.getByTestId("partitura").locator("svg")).toBeVisible();

  await tocar(page, "aporrear", 66);
  await expect(page.getByTestId("informe")).toHaveAttribute("data-aprobado", "false");
  await expect(page.getByTestId("informe")).toContainText("de más");
  await page.getByRole("button", { name: "Patrón nuevo" }).click();

  await tocar(page, "leer", 66);
  await expect(page.getByTestId("informe")).toHaveAttribute("data-aprobado", "true");
  await expect(page.getByTestId("avance")).toContainText("1/3");
  await page.reload();
  await expect(page.getByRole("heading", { name: "Cuarto, mitad y entera" })).toBeVisible();
});

test("salida Bluetooth: avisa del retraso y no lo cobra, aunque el navegador lo reporte tarde", async ({ page }) => {
  await enEtapa(page, 2);
  await page.addInitScript(() => Object.defineProperty(AudioContext.prototype, "outputLatency", { get(this: AudioContext) { return this.currentTime > 0.5 ? 0.28 : 0; } }));
  await page.goto(JUEGO);
  await page.getByRole("button", { name: "Lee", exact: true }).click();
  await expect(page.getByTestId("aviso-bluetooth")).toBeVisible();
  await expect(page.getByTestId("retraso")).toHaveCount(0);
  await expect(page.getByTestId("partitura").locator("svg")).toBeVisible();
  await tocar(page, "leer", 66, 280);
  await expect(page.getByTestId("retraso")).toContainText("segundos tarde");
  await expect(page.getByTestId("informe")).toHaveAttribute("data-aprobado", "true");
});

test("completa el compás y dictado se resuelven sin audio previo", async ({ page }) => {
  await enEtapa(page, 5);
  await page.goto(JUEGO);
  await page.getByRole("button", { name: "Completa", exact: true }).click();
  const tiempos: Record<string, number> = { entera: 4, "mitad con punto": 3, mitad: 2, cuarto: 1, octavo: 0.5 };
  const valor = (f: string) => tiempos[f.replace("silencio de ", "")];
  for (let i = 1; i <= 4; i++) {
    const texto = (await page.getByTestId("partitura").first().getAttribute("aria-label"))!;
    const total = Number(texto[0]);
    const suma = texto.replace(/^\S+: /, "").split(", ").filter((f) => f !== "?").reduce((s, f) => s + valor(f), 0);
    const fichas = page.locator("[data-ficha]");
    const nombres = await fichas.evaluateAll((l) => l.map((b) => b.getAttribute("aria-label")!));
    await expect(page.getByTestId("suma")).toContainText(`= ${total}/4`);
    await fichas.nth(nombres.findIndex((n) => valor(n) === total - suma)).click();
    await expect(page.getByTestId("avance")).toContainText(`${i}/4`);
    await page.getByRole("button", { name: "Siguiente →" }).click();
  }
  await expect(page.getByRole("button", { name: "✓ Completa" })).toBeVisible();
  expect(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).pasos[5], CLAVE)).toEqual(["completa"]);

  await page.getByRole("button", { name: "Dictado", exact: true }).click();
  await expect(page.getByRole("button", { name: "Revisar" })).toBeDisabled();
  for (let i = 0; i < 4 && await page.getByRole("button", { name: "Revisar" }).isDisabled(); i++) await page.locator('[data-ficha="q"]').click();
  await page.getByRole("button", { name: "Revisar" }).click();
  await expect(page.getByText("Todavía no suena igual.")).toBeVisible();
});

for (const [locale, ruta, capitulo] of [["es", "/es/curso-armonia/p02-ritmica", "7:23 El punto"], ["en", "/en/harmony-course/p02-writing-musical-rhythm", "7:08 The dot"]] as const) {
  test(`lección P02 (${locale}): ejemplos, capítulos y etapas sin errores ni desborde en móvil`, async ({ page }) => {
    const errores: string[] = [];
    page.on("pageerror", (e) => errores.push(e.message));
    page.on("console", (m) => { if (m.type() === "error" && /Partitura|hydrat/i.test(m.text())) errores.push(m.text()); });
    await page.route(/youtube-nocookie\.com/, (r) => r.fulfill({ contentType: "text/html", body: "" }));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(ruta);
    await expect(page.locator('[data-testid="partitura"] svg')).toHaveCount(8);
    await expect(page.getByTestId("entrenador")).toHaveAttribute("data-listo", "true");
    await page.getByRole("button", { name: locale === "es" ? "16 dieciseisavos" : "16 sixteenth notes" }).click();
    await page.getByRole("button", { name: capitulo }).click();
    await expect(page.locator("iframe[src*='youtube-nocookie']")).toHaveAttribute("src", locale === "es" ? /start=443/ : /start=428/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    expect(errores).toEqual([]);
  });
}
