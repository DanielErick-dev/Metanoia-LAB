import { describe, expect, it } from "vitest";
import { checkSpokenJapanese, toHiragana, toRomaji } from "./japanese-speech";
import { japonesPrimeirasPalavras } from "./topics/japones/primeiras-palavras";

const natives = japonesPrimeirasPalavras.sections.flatMap((s) => s.expressions ?? []).map((e) => e.native ?? "");

describe("fala em japonês", () => {
  it.each(natives)("%s tem leitura só em hiragana e é aceita", (native) => {
    expect(toHiragana(native.replace(/\[.*?\]/, "ダニエル"))).toMatch(/^[ぁ-んー]+$/);
    const said = (native.split(" / ")[0] ?? "").replace(/\[.*?\]/, "ダニエル");
    expect(checkSpokenJapanese([said], native)).toBe("correct");
  });

  it("aceita a mesma fala escrita em kanji ou em kana", () => {
    expect(checkSpokenJapanese(["おかあさん"], "お母さん")).toBe("correct");
    expect(checkSpokenJapanese(["初めまして。"], "はじめまして")).toBe("correct");
    expect(checkSpokenJapanese(["二十二歳です"], "22歳です / にじゅうにさいです")).toBe("correct");
  });

  it("usa qualquer alternativa do reconhecimento", () => {
    expect(checkSpokenJapanese(["但馬", "ただいま"], "ただいま")).toBe("correct");
  });

  it("aceita qualquer nome e a forma sem watashi wa", () => {
    expect(checkSpokenJapanese(["私はマリアです"], "私は[nome]です")).toBe("correct");
    expect(checkSpokenJapanese(["ダニエルです"], "私は[nome]です")).toBe("close");
    expect(checkSpokenJapanese(["私はです"], "私は[nome]です")).not.toBe("correct");
  });

  it("não confunde as frases entre si", () => {
    for (const a of natives) {
      for (const b of natives) {
        if (a === b || a.includes("[") || b.includes("[")) continue;
        expect(checkSpokenJapanese(a.split(" / "), b), `${a} x ${b}`).toBe("wrong");
      }
    }
    expect(checkSpokenJapanese([""], "ただいま")).toBe("wrong");
  });

  it("mostra em romaji o que foi ouvido", () => {
    expect(toRomaji("お疲れ様です")).toBe("otsukaresamadesu");
    expect(toRomaji("やった！")).toBe("yatta");
    expect(toRomaji("22歳です")).toBe("nijuunisaidesu");
    expect(toRomaji("こんにちは")).toBe("konnichiwa");
  });
});
