import { describe, expect, it } from "vitest";
import { acceptedAnswers, checkAnswer } from "./answer-match";

describe("acceptedAnswers", () => {
  it("separa as traduções por vírgula, barra e 'ou'", () => {
    expect(acceptedAnswers("panela, caçarola / tacho ou caldeirão")).toEqual(
      expect.arrayContaining(["panela", "cacarola", "tacho", "caldeirao"]),
    );
  });
});

describe("checkAnswer", () => {
  it("aceita resposta igual sem acento e sem artigo", () => {
    expect(checkAnswer("a panela", "panela")).toBe("correct");
    expect(checkAnswer("caldeirao", "caldeirão")).toBe("correct");
  });

  it("marca como quase quando há um erro de digitação", () => {
    expect(checkAnswer("panala", "panela")).toBe("close");
  });

  it("recusa resposta vazia ou diferente", () => {
    expect(checkAnswer("", "panela")).toBe("wrong");
    expect(checkAnswer("garfo", "panela")).toBe("wrong");
  });
});
