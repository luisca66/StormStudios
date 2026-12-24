import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

// Las pruebas no dependen de la red: fuentes, audio y analítica externos se
// bloquean, así que sus "Failed to load resource" no cuentan como error.
async function blockExternalRequests(page: Page) {
  await page.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());
  await page.route("**/_vercel/**", (route) => route.abort());
}

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" && !message.text().startsWith("Failed to load resource")) {
      errors.push(message.text());
    }
  });
  return errors;
}

test.beforeEach(async ({ page }) => {
  await blockExternalRequests(page);
});

for (const locale of ["es", "en"] as const) {
  test(`home loads in ${locale}`, async ({ page }) => {
    const errors = collectErrors(page);
    const response = await page.goto(`/${locale}`);
    expect(response?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test("language switch keeps the lesson", async ({ page }) => {
  await page.goto("/es/curso-armonia/p01-notas");
  const switchLanguage = page.getByRole("button", { name: "Cambiar idioma a English" });
  await expect(switchLanguage).toBeEnabled({ timeout: 15_000 });
  await switchLanguage.click();
  await expect(page).toHaveURL(/\/en\/harmony-course\/p01-writing-musical-notes$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("the next-lesson link stays on screen on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/es/curso-armonia/02-leccion-1");
  const next = page.getByRole("navigation", { name: "Lección anterior y siguiente" }).getByRole("link", { name: /Siguiente/ });
  await next.scrollIntoViewIfNeeded();
  const box = await next.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(375);
});

for (const locale of ["es", "en"] as const) {
  for (const width of [1280, 1366]) {
    test(`header fits a ${width}px laptop in ${locale}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`/${locale}`);
      await page.evaluate(() => document.fonts.ready);
      const language = page.locator("header .ss-header-language button");
      await expect(language).toBeVisible();
      const box = await language.boundingBox();
      // Headless Chromium hides the ~17px scrollbar that laptops show.
      expect(box!.x + box!.width).toBeLessThanOrEqual(width - 17);
      const overflow = await page.locator("header > div > div").evaluate((row) => row.scrollWidth - row.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
}

test("a standalone app loads the measurement script and reports its visit", async ({ page }) => {
  const script = page.waitForResponse("**/site-measurement.js");
  const event = page.waitForRequest("**/api/events");
  await page.goto("/apps/metronomo/index.html");
  const response = await script;
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("javascript");
  expect((await event).postDataJSON()).toMatchObject({ name: "page_view", path: "/apps/metronomo/index.html" });
});

test("blog call to action keeps the reader's language", async ({ page }) => {
  await page.goto("/en/blog/2026-05-21-welcome");
  await expect(page.getByRole("link", { name: /Go to Course/ })).toHaveAttribute("href", "/en/harmony-course");
});

test("unknown slug renders the full 404 page", async ({ page }) => {
  const response = await page.goto("/es/apps/no-existe");
  expect(response?.status()).toBe(404);
  await expect(page).toHaveTitle(/404/);
  await expect(page.getByRole("heading", { name: "Página no encontrada" })).toBeVisible();
});

test("contact form submits to the API", async ({ page }) => {
  let body: Record<string, unknown> | undefined;
  await page.route("**/api/contact", async (route) => {
    body = route.request().postDataJSON();
    await route.fulfill({ status: 200, json: { success: true } });
  });

  // Ventana baja: al cambiar el formulario por el aviso, este quedaba fuera de la vista.
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto("/es/contacto");
  await page.getByLabel("Nombre").fill("Prueba E2E");
  await page.getByLabel("Correo electrónico").fill("prueba@example.com");
  await page.getByLabel("Mensaje").fill("Mensaje de prueba automática.");
  await page.getByRole("button", { name: "Enviar mensaje" }).click();

  await expect(page.getByRole("status")).toContainText("Mensaje enviado");
  await expect(page.getByRole("status")).toBeInViewport({ ratio: 1 });
  expect(body).toMatchObject({ name: "Prueba E2E", email: "prueba@example.com", website: "" });
});

test("Virtual Teacher checks the sample MIDI", async ({ page }) => {
  await page.goto("/es/curso-armonia/04-leccion-3");
  await page
    .locator('input[type="file"][accept=".mid,.midi"]')
    .setInputFiles(path.join(__dirname, "../lib/maestro-virtual/__fixtures__/leccion3-correcta.mid"));
  await expect(page.getByText("¡Excelente! Tu ejercicio está correcto.")).toBeVisible();
});

test("an embedded app loads without errors", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/es/apps/acordes/jugar");
  const frame = page.frameLocator('iframe[src^="/apps/acordes/"]');
  await expect(frame.locator("#app")).not.toBeEmpty();
  expect(errors).toEqual([]);
});

test("security headers restrict microphone/midi to self and .well-known is served directly", async ({ page, request }) => {
  const home = await page.goto("/es");
  expect(home?.status()).toBe(200);
  const policy = home?.headers()["permissions-policy"] ?? "";
  expect(policy).toContain("microphone=(self)");
  expect(policy).toContain("midi=(self)");

  const securityTxt = await request.get("/.well-known/security.txt", { maxRedirects: 0 });
  expect(securityTxt.status()).toBe(200);
  expect(await securityTxt.text()).toContain("mailto:info@stormstudios.com.mx");
});

test("English Sequencer v5 links back to the English harmony course", async ({ page }) => {
  await page.goto("/en/sequencer/v5");
  await expect(page.getByRole("link", { name: "Back to the harmony course" })).toHaveAttribute("href", "/en/harmony-course");
});
