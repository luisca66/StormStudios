import { describe, expect, it } from "vitest";
import { GAME_DATA_EN, GAME_DATA_ES, PRACTICE_DATA_EN, PRACTICE_DATA_ES } from "@/data/apps/memoria-data";
import { decodeWord } from "./decode";

const coded = (word: string, number: string, locale: string) =>
  decodeWord(word, number, locale)?.filter((s) => s.digit).map((s) => `${s.text}=${s.digit}`);

describe("decodeWord", () => {
  it.each([
    ["es", GAME_DATA_ES], ["es", PRACTICE_DATA_ES], ["en", GAME_DATA_EN], ["en", PRACTICE_DATA_EN],
  ] as const)("explains every default word (%s)", (locale, data) => {
    const failures = Object.entries(data)
      .filter(([range]) => range !== "Código" && range !== "Code")
      .flatMap(([, words]) => Object.entries(words))
      .filter(([number, word]) => {
        const segments = decodeWord(word, number, locale);
        return !segments || segments.map((s) => s.text).join("") !== word ||
          segments.map((s) => s.digit ?? "").join("") !== number;
      });
    expect(failures).toEqual([]);
  });

  it("marks the letters that carry the number", () => {
    expect(coded("TaZa", "10", "es")).toEqual(["T=1", "Z=0"]);
    expect(coded("heRReRo", "44", "es")).toEqual(["RR=4", "R=4"]);
    expect(coded("TeCHo", "16", "es")).toEqual(["T=1", "CH=6"]);
    expect(coded("Knife", "28", "en")).toEqual(["n=2", "f=8"]);
  });

  it("does not invent an explanation for a word outside the code", () => {
    expect(decodeWord("Avión", "10", "es")).toBeNull();
    expect(decodeWord("", "10", "es")).toBeNull();
  });
});
