import { describe, expect, it } from "vitest";
import { Dialogue } from "@/lib/types/dialogue";
import { cafeDialogue } from "./cafe";

const DIALOGUES: Record<string, Dialogue> = { cafe: cafeDialogue };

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
    const line = cafeDialogue.nodes.pay?.line;
    const state = { drink: "latte", size: "large", milk: "oat", extra: "muffin" };
    expect(typeof line === "function" ? line(state) : line).toContain("$9.25");
  });

  it("monta a comanda com o que foi pedido", () => {
    expect(cafeDialogue.ticket({ drink: "cappuccino", size: "medium", milk: "whole", place: "to go", name: "Alex" })).toEqual([
      "Medium cappuccino",
      "To go",
      "Name: Alex",
    ]);
  });
});
