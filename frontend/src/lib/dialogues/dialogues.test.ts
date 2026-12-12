import { describe, expect, it } from "vitest";
import { Dialogue, DialogueState, DialogueText } from "@/lib/types/dialogue";
import { cafeDialogue } from "./cafe";
import { checkinDialogue } from "./airport-checkin";
import { pharmacyDialogue } from "./pharmacy";
import { supermarketDialogue } from "./supermarket";
import { interviewDialogue } from "./interview";
import { PLACES, START, TREES, blocked, doorstep, move, nearestPlace } from "@/components/features/games/city/world";

function allLines(line: DialogueText | DialogueText[] | undefined, state: DialogueState): string[] {
  const list = line === undefined ? [] : Array.isArray(line) ? line : [line];
  return list.map((item) => (typeof item === "function" ? item(state) : item));
}

const DIALOGUES: Record<string, Dialogue> = {
  cafe: cafeDialogue,
  checkin: checkinDialogue,
  pharmacy: pharmacyDialogue,
  supermarket: supermarketDialogue,
  interview: interviewDialogue,
};

function reachable(dialogue: Dialogue): Set<string> {
  const seen = new Set<string>();
  const queue = [dialogue.start];
  while (queue.length > 0) {
    const id = queue.shift()!;
    if (seen.has(id)) continue;
    seen.add(id);
    for (const option of dialogue.nodes[id]?.options ?? []) if (option.next) queue.push(option.next);
  }
  return seen;
}

describe.each(Object.entries(DIALOGUES))("diálogo %s", (_, dialogue) => {
  it("todas as etapas podem ser alcançadas e existe um fim", () => {
    const seen = reachable(dialogue);
    expect([...seen].sort()).toEqual(Object.keys(dialogue.nodes).sort());
    expect([...seen].some((id) => dialogue.nodes[id]?.options.length === 0)).toBe(true);
  });

  it("cada etapa com opções tem ao menos uma resposta natural", () => {
    for (const node of Object.values(dialogue.nodes)) {
      if (node.options.length > 0) expect(node.options.some((option) => option.tone === "natural")).toBe(true);
    }
  });

  it("resposta estranha não avança e tem reação; as outras avançam", () => {
    for (const node of Object.values(dialogue.nodes)) {
      for (const option of node.options) {
        if (option.tone === "odd") {
          expect(option.next).toBeUndefined();
          expect(option.reaction).toBeTruthy();
        } else {
          expect(option.next).toBeTruthy();
        }
      }
    }
  });

  it("não repete o texto de uma opção na mesma etapa", () => {
    for (const node of Object.values(dialogue.nodes)) {
      const texts = node.options.map((option) => option.text);
      expect(new Set(texts).size).toBe(texts.length);
    }
  });
});

describe("cafeteria", () => {
  it("cobra o total certo pelo pedido", () => {
    const state = { drink: "latte", size: "large", milk: "oat", extra: "muffin" };
    for (const text of allLines(cafeDialogue.nodes.pay?.line, state)) expect(text).toContain("$9.25");
  });

  it("monta a comanda com o que foi pedido", () => {
    expect(cafeDialogue.ticket({ drink: "cappuccino", size: "medium", milk: "whole", place: "to go", name: "Alex" })).toEqual([
      "Medium cappuccino",
      "To go",
      "Name: Alex",
    ]);
  });
});

describe("check-in do aeroporto", () => {
  it("usa o portão e o horário do voo escolhido", () => {
    const state = { dest: "chicago", bags: "1", seat: "14C" };
    const [text] = allLines(checkinDialogue.nodes.pass?.line, state);
    expect(text).toContain("gate B7");
    expect(text).toContain("10:05");
    expect(text).toContain("checked all the way to Chicago");
  });

  it("monta o cartão de embarque", () => {
    expect(checkinDialogue.ticket({ dest: "new-york", bags: "0", seat: "14A" })).toEqual([
      "ML 204 to New York",
      "Carry-on only",
      "Seat 14A",
      "Gate B12 · Boarding 9:40",
    ]);
  });
});

describe("farmácia e supermercado", () => {
  it("a farmácia cobra o remédio do sintoma escolhido", () => {
    for (const text of allLines(pharmacyDialogue.nodes.pay?.line, { symptom: "cold" })) expect(text).toContain("$11.49");
  });

  it("o supermercado soma a pasta de amendoim quando ela entra", () => {
    for (const text of allLines(supermarketDialogue.nodes.pay?.line, {})) expect(text).toContain("$22.14");
    for (const text of allLines(supermarketDialogue.nodes.pay?.line, { extra: "peanut-butter" })) expect(text).toContain("$26.13");
  });
});

describe("entrevista de emprego", () => {
  it("responde a pergunta que a pessoa fez no final", () => {
    for (const text of allLines(interviewDialogue.nodes.answer?.line, { ask: "salary" })) expect(text).toContain("eighty-five thousand");
    for (const text of allLines(interviewDialogue.nodes.answer?.line, {})) expect(text).toContain("technical interview");
  });

  it("monta as anotações com a vaga e a data de início", () => {
    expect(interviewDialogue.ticket({ role: "backend", start: "Right away" })).toEqual([
      "Junior Back-End Developer · Brightloop",
      "Interviewer: Mark, Engineering Manager",
      "Start: Right away",
      "Next step: technical interview",
    ]);
  });
});

describe("cidade", () => {
  it("o ponto de partida e a calçada de cada porta estão livres", () => {
    expect(blocked(START)).toBe(false);
    for (const place of PLACES) expect(blocked(doorstep(place, 24))).toBe(false);
  });

  it("parado na frente da porta, o lugar certo fica disponível para entrar", () => {
    for (const place of PLACES) expect(nearestPlace(doorstep(place, 20))?.id).toBe(place.id);
    expect(nearestPlace(START)).toBeNull();
  });

  it("não atravessa a parede de um prédio", () => {
    const cafe = PLACES.find((place) => place.id === "cafe")!;
    const outside = doorstep(cafe, 24);
    const after = move(outside, 0, -60);
    expect(after.y).toBe(outside.y);
  });

  it("não atravessa árvore", () => {
    expect(TREES.length).toBeGreaterThan(5);
    for (const tree of TREES) expect(blocked(tree)).toBe(true);
  });

  it("as lojas da cidade ficam perto do ponto de partida", () => {
    for (const place of PLACES.filter((item) => item.kind !== "checkin" && item.kind !== "interview")) {
      const door = doorstep(place);
      expect(Math.hypot(door.x - START.x, door.y - START.y)).toBeLessThan(450);
    }
  });
});
