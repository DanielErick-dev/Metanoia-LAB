import { describe, expect, it } from "vitest";
import { pickSession, practiceScopes, Progress, summarize } from "./flashcard-session";
import { Flashcard } from "./flashcards";
import { inglesVocabularioGeral } from "./topics/ingles/vocabulario/vocabulario-geral";

const NOW = Date.UTC(2026, 11, 19);
const DAY = 86400000;

function card(id: string, extra: Partial<Flashcard> = {}): Flashcard {
  return { id, front: id, translation: id, ...extra };
}

function state(box: number, days: number) {
  return { box, due: new Date(NOW + days * DAY).toISOString() };
}

const cards = Array.from({ length: 50 }, (_, i) => card(`c${i}`));
const progress: Progress = { c1: state(1, -2), c2: state(0, -5), c3: state(2, 3), c4: state(4, 10) };

describe("sessão de flashcards", () => {
  it("respeita o tamanho e coloca primeiro o que está na hora de revisar", () => {
    const ids = pickSession(cards, progress, 10, NOW).map((c) => c.id);
    expect(ids).toHaveLength(10);
    expect(ids).toEqual(expect.arrayContaining(["c1", "c2"]));
    expect(ids).not.toContain("c3");
    expect(pickSession(cards, progress, 1, NOW).map((c) => c.id)).toEqual(["c2"]);
  });

  it("sem limite traz todos os pendentes", () => {
    expect(pickSession(cards, progress, 0, NOW)).toHaveLength(48);
  });

  it("só repete o que está em dia quando a pessoa pede", () => {
    const upToDate = cards.slice(3, 5);
    expect(pickSession(upToDate, progress, 10, NOW)).toEqual([]);
    expect(pickSession(upToDate, progress, 1, NOW, true).map((c) => c.id)).toEqual(["c3"]);
  });

  it("conta revisão, novas, aprendendo e dominadas", () => {
    expect(summarize(cards, progress, NOW)).toEqual({ review: 2, fresh: 46, learning: 1, mastered: 1 });
  });
});

describe("recortes de prática", () => {
  it("separa por seção e por variante regional", () => {
    const scopes = practiceScopes([
      card("a", { group: "Pia", british: true }),
      card("b", { group: "Pia", american: true }),
      card("c", { group: "Forno" }),
    ]);
    expect(scopes.map((s) => `${s.label}:${s.cards.length}`)).toEqual(["Tudo:3", "Pia:2", "Forno:1", "Britânico:1", "Americano:1"]);
  });

  it("separa verbos irregulares e regulares só quando a maioria é verbo", () => {
    const go = card("go", { verb: true, irregular: true });
    const cook = card("cook", { verb: true });
    expect(practiceScopes([go, cook]).map((s) => s.label)).toEqual(["Tudo", "Irregulares", "Regulares"]);
    expect(practiceScopes([go, cook, card("fork")]).map((s) => `${s.label}:${s.cards.length}`)).toEqual(["Tudo:3", "Irregulares:1", "Regulares:1"]);
    expect(practiceScopes([go, card("fork"), card("spoon")]).map((s) => s.label)).toEqual(["Tudo"]);
  });
});

describe("temas do Vocabulário geral", () => {
  it("toda palavra tem um tema", () => {
    const entries = inglesVocabularioGeral.sections.flatMap((section) => section.vocabList ?? []);
    expect(entries.filter((entry) => !entry.theme).map((entry) => entry.term)).toEqual([]);
  });
});
