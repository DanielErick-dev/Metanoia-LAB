import { describe, expect, it } from "vitest";
import { matchSentence } from "./english-speech";
import { sentenceBank } from "./sentences";

const { scopes, sentences } = sentenceBank;

describe("frases para praticar", () => {
  it("não repete frase e toda frase tem tradução e assunto", () => {
    expect(new Set(sentences.map((s) => s.id)).size).toBe(sentences.length);
    expect(sentences.filter((s) => !s.id || !s.pt.trim() || s.scopes.length === 0)).toEqual([]);
  });

  it("todo assunto tem frase", () => {
    const empty = scopes.filter((_, i) => !sentences.some((s) => s.scopes.includes(i)));
    expect(empty).toEqual([]);
  });

  it("toda frase lida em voz alta é aceita", () => {
    const refused = sentences.filter((s) => matchSentence([s.en], s.en).verdict !== "correct");
    expect(refused.map((s) => s.en)).toEqual([]);
  });
});
