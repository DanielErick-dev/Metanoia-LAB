import { describe, expect, it } from "vitest";
import { acceptedAnswers, checkAnswer, checkSpokenAnswer } from "./answer-match";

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

describe("checkSpokenAnswer", () => {
  it("aceita uma das traduções, mesmo dentro de uma frase maior", () => {
    expect(checkSpokenAnswer(["Desculpa"], "desculpa, me perdoe")).toBe("correct");
    expect(checkSpokenAnswer(["desculpa me perdoe"], "desculpa, me perdoe")).toBe("correct");
    expect(checkSpokenAnswer(["boa noite"], "boa noite (ao chegar)")).toBe("correct");
    expect(checkSpokenAnswer(["eu tenho vinte e dois anos"], "tenho 22 anos")).toBe("correct");
  });

  it("aceita qualquer nome, mas exige um nome", () => {
    const translation = "eu sou [nome], me chamo [nome]";
    expect(checkSpokenAnswer(["eu sou o Daniel"], translation)).toBe("correct");
    expect(checkSpokenAnswer(["meu nome é Maria"], translation, ["meu nome é [nome]"])).toBe("correct");
    expect(checkSpokenAnswer(["eu sou"], translation)).toBe("wrong");
  });

  it("marca como quase quando falta pouco", () => {
    expect(checkSpokenAnswer(["prazer em conhecer"], "prazer em te conhecer")).toBe("close");
  });

  it("recusa outra frase ou silêncio", () => {
    expect(checkSpokenAnswer(["boa tarde"], "boa noite (ao chegar)")).toBe("wrong");
    expect(checkSpokenAnswer([""], "mãe")).toBe("wrong");
  });
});
