import { describe, expect, it } from "vitest";
import { closestMatch } from "./speech-recognition";

const OPTIONS = ["To go, please.", "For here, thanks.", "I intend to drink it inside the establishment.", "For go."];

describe("closestMatch", () => {
  it("encontra a frase mesmo sem pontuação e com maiúsculas diferentes", () => {
    expect(closestMatch(["to go please"], OPTIONS)).toEqual({ index: 0, score: 1 });
  });

  it("usa a melhor entre as alternativas do reconhecimento", () => {
    expect(closestMatch(["for hair thanks", "for here thanks"], OPTIONS).index).toBe(1);
  });

  it("dá nota baixa quando nada parece com as opções", () => {
    expect(closestMatch(["banana split"], OPTIONS).score).toBe(0);
  });

  it("não quebra com fala vazia", () => {
    expect(closestMatch([""], OPTIONS)).toEqual({ index: -1, score: 0 });
  });
});
