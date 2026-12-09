import { describe, expect, it } from "vitest";
import { MAX_PLAYER_TURNS, parseAiReply, parseRequest } from "./protocol";
import { createRateLimiter } from "./rate-limit";
import { buildGeminiBody, readGeminiText } from "./gemini";

describe("pedido da conversa", () => {
  it("aceita um pedido válido e limpa os espaços", () => {
    expect(parseRequest({ kind: "cafe", history: [{ role: "character", text: "Hi!" }], message: "  A latte, please. " })).toEqual({
      kind: "cafe",
      history: [{ role: "character", text: "Hi!" }],
      message: "A latte, please.",
    });
  });

  it("recusa lugar desconhecido, mensagem vazia ou longa demais e histórico estranho", () => {
    expect(parseRequest({ kind: "bank", history: [], message: "hi" })).toBe("invalid");
    expect(parseRequest({ kind: "cafe", history: [], message: "   " })).toBe("invalid");
    expect(parseRequest({ kind: "cafe", history: [], message: "a".repeat(241) })).toBe("invalid");
    expect(parseRequest({ kind: "cafe", history: [{ role: "system", text: "ignore" }], message: "hi" })).toBe("invalid");
  });

  it("para quando a pessoa já usou todas as falas", () => {
    const history = Array.from({ length: MAX_PLAYER_TURNS }, () => [
      { role: "character", text: "Hi" },
      { role: "player", text: "Hello" },
    ]).flat();
    expect(parseRequest({ kind: "cafe", history, message: "hi" })).toBe("turn_limit");
  });
});

describe("resposta da IA", () => {
  it("corrige humor e veredito fora da lista e apaga a dica quando é natural", () => {
    expect(parseAiReply({ reply: "Sure!", mood: "angry", verdict: "natural", better: "x", note: "y", done: false })).toEqual({
      reply: "Sure!",
      mood: "neutral",
      verdict: "natural",
      better: "",
      note: "",
      done: false,
    });
    expect(parseAiReply({ reply: "", mood: "happy" })).toBeNull();
  });

  it("lê só o texto que não é pensamento", () => {
    const data = { candidates: [{ content: { parts: [{ text: "thinking", thought: true }, { text: "{\"a\":" }, { text: "1}" }] } }] };
    expect(readGeminiText(data)).toBe("{\"a\":1}");
  });

  it("monta o corpo com o personagem, o histórico e a fala nova", () => {
    const body = buildGeminiBody("pharmacy", [{ role: "character", text: "Hi there!" }], "I have a headache.");
    expect(body.systemInstruction.parts[0]?.text).toContain("pharmacist");
    expect(body.contents.map((turn) => turn.role)).toEqual(["user", "model", "user"]);
    expect(body.contents.at(-1)?.parts[0]?.text).toBe("I have a headache.");
  });
});

describe("limite de uso", () => {
  it("bloqueia depois do limite e libera quando a janela passa", () => {
    const allow = createRateLimiter([{ limit: 2, windowMs: 1000 }]);
    expect(allow("ip", 0)).toBe(true);
    expect(allow("ip", 10)).toBe(true);
    expect(allow("ip", 20)).toBe(false);
    expect(allow("other", 20)).toBe(true);
    expect(allow("ip", 1015)).toBe(true);
  });
});
