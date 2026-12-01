import { mkdtempSync, writeFileSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { alignStreams, buildAudioMap } from "./mapa-audio.mjs";

const board = (...narrations: string[]) => ({ lesson: "t", stills: narrations.map((narration, i) => ({ id: "s" + (i + 1), narration })) });

describe("mapa-audio: still -> voice clip map", () => {
  it("maps whole paragraphs and splits a paragraph shared by several stills", () => {
    const stills = buildAudioMap(board("Hola a todos.", "Empiezo sobre Do.", "Una tercera arriba tenemos Mi.", "Fin."),
      ["Hola a todos.", "Empiezo sobre Do. Una tercera arriba tenemos Mi.", "Fin."]);
    expect(stills.map((s: { start: { clip: number; at: number }; end: { clip: number; at: number } }) => [s.start, s.end])).toEqual([
      [{ clip: 1, at: 0 }, { clip: 1, at: 1 }],
      [{ clip: 2, at: 0 }, { clip: 2, at: 0.359 }],
      [{ clip: 2, at: 0.359 }, { clip: 2, at: 1 }],
      [{ clip: 3, at: 0 }, { clip: 3, at: 1 }],
    ]);
  });

  it("tolerates a small typo recorded in the audio (\"al su grado\")", () => {
    const stills = buildAudioMap(board("Cada acorde es el acorde respectivo a su grado.", "Sigue la escala mayor natural."),
      ["Cada acorde es el acorde respectivo al su grado.", "Sigue la escala mayor natural."]);
    expect(stills[1].start).toEqual({ clip: 2, at: 0 });
  });

  it("stops with the still id when narration and script really diverge", () => {
    expect(() => buildAudioMap(board("Hola a todos.", "Un texto que el guion no tiene en ninguna parte del todo."), ["Hola a todos.", "Fin de la lección y despedida cordial."]))
      .toThrow(/s2/);
  });

  it("aligns identical streams one to one", () => {
    const { map } = alignStreams("abcdef", "abcdef");
    expect(Array.from(map!)).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });
  it("preserves exact partial subtitle text when clip numbers change", () => {
    const entries = buildAudioMap(board("Empiezo sobre Do.", "Una tercera arriba tenemos Mi,", "y una tercera arriba de Mi tenemos Sol. Fin."),
      ["Empiezo sobre Do. Una tercera arriba tenemos Mi, y una tercera arriba de Mi tenemos Sol.", "Fin."]);
    expect(entries.map((e: { partialText: Record<string, string> }) => e.partialText[1])).toEqual([
      "Empiezo sobre Do.", "Una tercera arriba tenemos Mi,", "y una tercera arriba de Mi tenemos Sol.",
    ]);
  });

  it("accepts a TXT script and MP3 directory and rejects missing clips", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "mapa-audio-"));
    try {
      const input = path.join(dir, "board.json"), script = path.join(dir, "script.txt"), clips = path.join(dir, "clips");
      writeFileSync(input, JSON.stringify(board("Hola.", "Adiós.")));
      writeFileSync(script, "\ufeffHola.\r\n\r\nAdiós.\r\n");
      mkdirSync(clips);
      writeFileSync(path.join(clips, "1_Chapter_1.mp3"), "");
      const args = ["scripts/sequencer/mapa-audio.mjs", input, "--script", script, "--clips", clips];
      expect(spawnSync(process.execPath, args, { encoding: "utf8" }).stderr).toContain("Carpeta MP3 incompleta");
      writeFileSync(path.join(clips, "2_Chapter_1.mp3"), "");
      const result = spawnSync(process.execPath, args, { encoding: "utf8" });
      expect(result.status, result.stderr).toBe(0);
      const map = JSON.parse(readFileSync(input.replace(".json", ".audio.json"), "utf8"));
      expect(map.source).toMatchObject({ directory: clips, clips: 2 });
      expect(map.stills[1].end).toEqual({ clip: 2, at: 1 });
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });

});
