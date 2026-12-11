import { KokoroTTS } from "kokoro-js";

type Incoming = { type: "load"; model: string } | { type: "speak"; id: number; text: string; voice: string } | { type: "stop"; id: number };

const scope = self as unknown as {
  postMessage: (message: unknown, transfer?: Transferable[]) => void;
  onmessage: ((event: MessageEvent<Incoming>) => void) | null;
};

let tts: Promise<KokoroTTS> | null = null;
let active = 0;
let queue: Promise<void> = Promise.resolve();

function load(model: string): Promise<KokoroTTS> {
  if (tts) return tts;
  let progress = 0;
  tts = KokoroTTS.from_pretrained(model, {
    dtype: "q8",
    device: "wasm",
    progress_callback: (event: { status?: string; progress?: number }) => {
      if (event.status !== "progress" || typeof event.progress !== "number") return;
      const next = Math.round(event.progress);
      if (next <= progress) return;
      progress = next;
      scope.postMessage({ type: "progress", progress });
    },
  });
  tts.then(
    () => scope.postMessage({ type: "ready" }),
    (error: unknown) => {
      tts = null;
      scope.postMessage({ type: "failed", message: String(error) });
    },
  );
  return tts;
}

async function speak(id: number, text: string, voice: string) {
  if (active !== id) return;
  try {
    const model = await tts;
    if (!model) throw new Error("model not loaded");
    for await (const chunk of model.stream(text, { voice: voice as never })) {
      if (active !== id) return;
      const samples = new Float32Array(chunk.audio.audio);
      scope.postMessage({ type: "chunk", id, samples, rate: chunk.audio.sampling_rate }, [samples.buffer]);
    }
    if (active === id) scope.postMessage({ type: "done", id });
  } catch (error) {
    if (active === id) scope.postMessage({ type: "error", id, message: String(error) });
  }
}

scope.onmessage = (event) => {
  const data = event.data;
  if (data.type === "load") load(data.model).catch(() => {});
  else if (data.type === "speak") {
    active = data.id;
    queue = queue.then(() => speak(data.id, data.text, data.voice));
  } else if (data.type === "stop" && active === data.id) active = 0;
};
