import { expect, it } from "vitest";
import sitemap from "./sitemap";

it("lists the Mastery section and its pieces with translated URLs", async () => {
  const entries = await sitemap();
  expect(entries.some((entry) => entry.url.endsWith("/es/maestria"))).toBe(true);
  expect(entries.some((entry) => entry.url.endsWith("/en/mastery"))).toBe(true);
  const piece = entries.find((entry) => entry.url.endsWith("/es/maestria/del-sol-a-la-fuerza"));
  expect(piece?.alternates?.languages).toEqual({
    "es-MX": "https://www.stormstudios.com.mx/es/maestria/del-sol-a-la-fuerza",
    "en-US": "https://www.stormstudios.com.mx/en/mastery/from-sunlight-to-strength",
  });
});

it("lists the published lessons in both languages and excludes Lesson 9 in construction", async () => {
  const entries = await sitemap();
  const spanish = entries.find((entry) => entry.url.endsWith("/es/curso-armonia/05-leccion-4"));
  expect(spanish).toBeDefined();
  expect(spanish?.alternates?.languages).toEqual({
    "es-MX": "https://www.stormstudios.com.mx/es/curso-armonia/05-leccion-4",
    "en-US": "https://www.stormstudios.com.mx/en/harmony-course/05-lesson-4-triads-fifth-chords",
  });
  const english = entries.find((entry) => entry.url.endsWith("/en/harmony-course/05-lesson-4-triads-fifth-chords"));
  expect(english?.alternates?.languages).toEqual(spanish?.alternates?.languages);
  expect(entries.some((entry) => entry.url.endsWith("/es/curso-armonia/06-leccion-5"))).toBe(true);
  expect(entries.some((entry) => entry.url.endsWith("/en/harmony-course/06-lesson-5-degrees-chords-tonality"))).toBe(true);
  expect(entries.some((entry) => entry.url.endsWith("/es/curso-armonia/07-leccion-6"))).toBe(true);
  expect(entries.some((entry) => entry.url.endsWith("/en/harmony-course/07-lesson-6-harmonic-vocal-quartet"))).toBe(true);
  expect(entries.some((entry) => entry.url.endsWith("/es/curso-armonia/08-leccion-7"))).toBe(true);
  expect(entries.some((entry) => entry.url.endsWith("/en/harmony-course/08-lesson-7-melodic-harmonic-motion"))).toBe(true);
  expect(entries.some((entry) => entry.url.endsWith("/es/curso-armonia/09-leccion-8"))).toBe(true);
  expect(entries.some((entry) => entry.url.endsWith("/en/harmony-course/09-lesson-8-harmonic-material-connections"))).toBe(true);
  expect(entries.some((entry) => /10-(leccion|lesson)-9/.test(entry.url))).toBe(false);
});

it("lists the Start Here page in both Spanish and English", async () => {
  const entries = await sitemap();
  const spanish = entries.find((entry) => entry.url.endsWith("/es/empieza-aqui"));
  const english = entries.find((entry) => entry.url.endsWith("/en/start-here"));
  expect(spanish).toBeDefined();
  expect(english).toBeDefined();
  expect(spanish?.alternates?.languages).toEqual({
    "es-MX": "https://www.stormstudios.com.mx/es/empieza-aqui",
    "en-US": "https://www.stormstudios.com.mx/en/start-here",
  });
});
