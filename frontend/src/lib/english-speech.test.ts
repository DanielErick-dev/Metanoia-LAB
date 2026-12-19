import { describe, expect, it } from "vitest";
import { checkSpokenEnglish, matchSentence } from "./english-speech";
import { getFlashcardsForTopic } from "./flashcards";
import { topics } from "./topics";

const fronts = topics
  .filter((topic) => topic.categorySlug !== "japones")
  .flatMap((topic) => getFlashcardsForTopic(topic).map((card) => card.front));

describe("fala em inglês", () => {
  it("aceita cada palavra do site dita do jeito que está escrita", () => {
    const refused = fronts.filter((front) => checkSpokenEnglish([front.split(" / ")[0] ?? front], [front]) === "wrong");
    expect(refused).toEqual([]);
  });

  it("aceita palavras de mesmo som", () => {
    expect(checkSpokenEnglish(["right"], ["write"])).toBe("correct");
    expect(checkSpokenEnglish(["flower"], ["flour"])).toBe("correct");
  });

  it("aceita a palavra dentro de uma frase e contrações", () => {
    expect(checkSpokenEnglish(["to the kitchen"], ["kitchen"])).toBe("correct");
    expect(checkSpokenEnglish(["you have got this"], ["You’ve got this!"])).toBe("correct");
    expect(checkSpokenEnglish(["dish washer"], ["dishwasher"])).toBe("correct");
  });

  it("aceita qualquer uma das formas", () => {
    expect(checkSpokenEnglish(["a bit"], ["a little / a bit"])).toBe("correct");
    expect(checkSpokenEnglish(["pleased with herself"], ["pleased with himself/herself/itself"])).toBe("correct");
  });

  it("marca como quase quando falta uma palavra da frase", () => {
    expect(checkSpokenEnglish(["turn off faucet please"], ["Turn off the faucet please"])).toBe("close");
  });

  it("recusa outra palavra, mesmo parecida, e silêncio", () => {
    expect(checkSpokenEnglish(["book"], ["cook"])).toBe("wrong");
    expect(checkSpokenEnglish(["ship"], ["sheep"])).toBe("wrong");
    expect(checkSpokenEnglish([""], ["cook"])).toBe("wrong");
  });
});

describe("comparação palavra por palavra", () => {
  const missing = (heard: string, sentence: string) =>
    matchSentence([heard], sentence)
      .words.filter((word) => !word.ok)
      .map((word) => word.text);

  it("mostra só o que faltou", () => {
    expect(missing("turn off stove", "Turn off the stove.")).toEqual(["the"]);
    expect(missing("i have a cat", "I have a dog.")).toEqual(["dog."]);
    expect(matchSentence(["turn off stove"], "Turn off the stove.").verdict).toBe("close");
  });

  it("trata contração, número e horário como a mesma coisa", () => {
    expect(matchSentence(["it is two o'clock"], "It's 2 o'clock.").verdict).toBe("correct");
    expect(matchSentence(["i get up at 6 a.m. every day"], "I get up at 6am every day.").verdict).toBe("correct");
    expect(matchSentence(["I do not know"], "I don’t know.").verdict).toBe("correct");
  });

  it("usa a melhor alternativa ouvida e recusa outra frase", () => {
    expect(matchSentence(["I half a dog", "I have a dog"], "I have a dog.").verdict).toBe("correct");
    expect(matchSentence(["good morning"], "I have a dog.").verdict).toBe("wrong");
  });

  it("não aceita frase com o sentido invertido", () => {
    expect(missing("i know him", "I don't know him.")).toEqual(["don't"]);
    expect(matchSentence(["I really do want to go there today"], "I really don't want to go there today.").verdict).toBe("wrong");
  });
});
