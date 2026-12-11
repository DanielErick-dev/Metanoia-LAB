import { describe, expect, it } from "vitest";
import { voiceKey, scriptedVoiceUrl } from "./scripted-voice";

describe("scripted voice", () => {
  it("hashes text the same way the generator does", () => {
    expect(voiceKey("Hi there! What can I get for you today?")).toBe("2de35440");
  });

  it("finds generated files and skips dynamic lines", () => {
    expect(scriptedVoiceUrl("cafe", "Of course!")).toBe(`/voices/cafe/${voiceKey("Of course!")}.mp3`);
    expect(scriptedVoiceUrl("cafe", "That'll be $9.25.")).toBeNull();
  });
});

describe("generated voice files", () => {
  it("cover every fixed line of every scripted dialogue", async () => {
    const { GAMES } = await import("@/components/features/games/games");
    const { VOICE_FILES } = await import("./voice-files");
    for (const [kind, game] of Object.entries(GAMES)) {
      if (VOICE_FILES[kind as keyof typeof VOICE_FILES].length === 0) continue;
      for (const node of Object.values(game.dialogue.nodes)) {
        const lines = (Array.isArray(node.line) ? node.line : [node.line]).filter((line) => typeof line === "string");
        const reactions = node.options.flatMap((option) => (option.reaction === undefined ? [] : [option.reaction].flat()));
        for (const text of [...lines, ...reactions]) expect(scriptedVoiceUrl(kind as never, text), `${kind}: ${text}`).not.toBeNull();
      }
    }
  });
});
