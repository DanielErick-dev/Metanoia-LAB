import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { japaneseAudios } from "./japanese-audio";

describe("áudio em japonês", () => {
  const audios = [...japaneseAudios.values()];

  it("não repete arquivo entre frases diferentes", () => {
    expect(new Set(audios.map((audio) => audio.url)).size).toBe(audios.length);
  });

  it.each(audios)("$url existe", ({ url }) => {
    expect(existsSync(`public${url}`)).toBe(true);
  });
});
