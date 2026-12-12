import type { SituationKind } from "./types/dialogue";
import { LIVE_URL } from "./conversation/live";
import { PERSONAS, liveOpening } from "./conversation/personas";

export type LiveError = "mic" | "rate_limited" | "unavailable" | "failed";
export type LiveState = "connecting" | "listening" | "speaking" | "closed";

export interface LiveHandlers {
  onState: (state: LiveState) => void;
  onUserText: (text: string) => void;
  onCharacterText: (text: string) => void;
  onTurn: (user: string, character: string) => void;
  onError: (error: LiveError) => void;
}

export interface LiveSession {
  stop: () => void;
  sendText: (text: string) => void;
  setMuted: (muted: boolean) => void;
}

const OUTPUT_RATE = 24000;

const CAPTURE_WORKLET = `
class LiveCapture extends AudioWorkletProcessor {
  constructor() {
    super();
    this.ratio = sampleRate / 16000;
    this.pos = 0;
    this.sum = 0;
    this.count = 0;
    this.buffer = new Int16Array(640);
    this.filled = 0;
  }
  process(inputs) {
    const channel = inputs[0] && inputs[0][0];
    if (!channel) return true;
    for (let i = 0; i < channel.length; i++) {
      this.sum += channel[i];
      this.count++;
      this.pos += 1;
      if (this.pos < this.ratio) continue;
      this.pos -= this.ratio;
      const value = Math.max(-1, Math.min(1, this.sum / this.count));
      this.sum = 0;
      this.count = 0;
      this.buffer[this.filled++] = value < 0 ? value * 32768 : value * 32767;
      if (this.filled === this.buffer.length) {
        this.port.postMessage(this.buffer.buffer, [this.buffer.buffer]);
        this.buffer = new Int16Array(640);
        this.filled = 0;
      }
    }
    return true;
  }
}
registerProcessor("live-capture", LiveCapture);
`;

let analyser: AnalyserNode | null = null;
let levels: Float32Array<ArrayBuffer> | null = null;
let speaking = false;

export function canUseLive(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof WebSocket !== "undefined" &&
    typeof AudioWorkletNode !== "undefined" &&
    Boolean(navigator.mediaDevices?.getUserMedia)
  );
}

export function liveVoiceLevel(): number {
  if (!analyser || !levels || !speaking) return -1;
  analyser.getFloatTimeDomainData(levels);
  let sum = 0;
  for (const value of levels) sum += value * value;
  return Math.min(1, Math.sqrt(sum / levels.length) * 6);
}

function toBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

function fromBase64(data: string): Int16Array {
  const binary = atob(data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Int16Array(bytes.buffer, 0, Math.floor(bytes.length / 2));
}

interface ServerMessage {
  setupComplete?: object;
  goAway?: object;
  serverContent?: {
    modelTurn?: { parts?: { inlineData?: { data?: string } }[] };
    inputTranscription?: { text?: string };
    outputTranscription?: { text?: string };
    interrupted?: boolean;
    turnComplete?: boolean;
  };
}

export async function startLive(kind: SituationKind, handlers: LiveHandlers): Promise<LiveSession | null> {
  let closed = false;
  let stream: MediaStream | null = null;
  let context: AudioContext | null = null;
  let socket: WebSocket | null = null;
  let muted = false;
  let ready = false;
  let userText = "";
  let characterText = "";
  let typed = "";
  let nextTime = 0;
  let turns = 0;
  const sources = new Set<AudioBufferSourceNode>();

  function setSpeaking(value: boolean) {
    if (speaking === value) return;
    speaking = value;
    if (!closed) handlers.onState(value ? "speaking" : "listening");
  }

  function silence() {
    for (const source of sources) {
      source.onended = null;
      try {
        source.stop();
      } catch {}
    }
    sources.clear();
    nextTime = 0;
    setSpeaking(false);
  }

  function stop() {
    if (closed) return;
    closed = true;
    silence();
    speaking = false;
    stream?.getTracks().forEach((track) => track.stop());
    if (socket && socket.readyState <= WebSocket.OPEN) socket.close(1000);
    context?.close().catch(() => {});
    analyser = null;
    levels = null;
    handlers.onState("closed");
  }

  function fail(error: LiveError) {
    if (closed) return;
    stop();
    handlers.onError(error);
  }

  function play(samples: Int16Array) {
    if (!context || !analyser) return;
    const buffer = context.createBuffer(1, samples.length, OUTPUT_RATE);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) channel[i] = samples[i]! / 32768;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(analyser);
    const at = Math.max(context.currentTime + 0.03, nextTime);
    nextTime = at + buffer.duration;
    sources.add(source);
    source.onended = () => {
      sources.delete(source);
      if (sources.size === 0) setSpeaking(false);
    };
    source.start(at);
    setSpeaking(true);
  }

  function finishTurn() {
    const user = (typed || userText).trim();
    const character = characterText.trim();
    userText = "";
    characterText = "";
    typed = "";
    if (!user && !character) return;
    turns++;
    handlers.onTurn(user, character);
  }

  function receive(message: ServerMessage) {
    if (message.setupComplete) {
      ready = true;
      handlers.onState("listening");
      socket?.send(JSON.stringify({ realtimeInput: { text: liveOpening(PERSONAS[kind]) } }));
      return;
    }
    if (message.goAway && turns === 0) {
      fail("failed");
      return;
    }
    const content = message.serverContent;
    if (!content) return;
    if (content.interrupted) silence();
    if (content.inputTranscription?.text) {
      userText += content.inputTranscription.text;
      handlers.onUserText(userText.trim());
    }
    if (content.outputTranscription?.text) {
      characterText += content.outputTranscription.text;
      handlers.onCharacterText(characterText.trim());
    }
    for (const part of content.modelTurn?.parts ?? []) if (part.inlineData?.data) play(fromBase64(part.inlineData.data));
    if (content.turnComplete) finishTurn();
  }

  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 },
    });
  } catch {
    handlers.onError("mic");
    return null;
  }

  handlers.onState("connecting");
  let token: string;
  let setup: object;
  try {
    const response = await fetch("/api/live-token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind }),
    });
    const data = (await response.json().catch(() => ({}))) as { token?: string; setup?: object; error?: LiveError };
    if (!response.ok || !data.token || !data.setup) {
      stream.getTracks().forEach((track) => track.stop());
      handlers.onError(data.error === "rate_limited" || data.error === "unavailable" ? data.error : "failed");
      return null;
    }
    token = data.token;
    setup = data.setup;
  } catch {
    stream.getTracks().forEach((track) => track.stop());
    handlers.onError("failed");
    return null;
  }

  try {
    context = new AudioContext();
    if (context.state === "suspended") await context.resume().catch(() => {});
    analyser = context.createAnalyser();
    analyser.fftSize = 512;
    levels = new Float32Array(analyser.fftSize);
    analyser.connect(context.destination);
    const url = URL.createObjectURL(new Blob([CAPTURE_WORKLET], { type: "application/javascript" }));
    await context.audioWorklet.addModule(url);
    URL.revokeObjectURL(url);
    const capture = new AudioWorkletNode(context, "live-capture");
    const mute = context.createGain();
    mute.gain.value = 0;
    context.createMediaStreamSource(stream).connect(capture);
    capture.connect(mute);
    mute.connect(context.destination);
    capture.port.onmessage = (event: MessageEvent<ArrayBuffer>) => {
      if (!ready || muted || closed || socket?.readyState !== WebSocket.OPEN) return;
      socket.send(JSON.stringify({ realtimeInput: { audio: { data: toBase64(event.data), mimeType: "audio/pcm;rate=16000" } } }));
    };
  } catch (error) {
    console.error("[live]", error);
    fail("failed");
    return null;
  }

  socket = new WebSocket(`${LIVE_URL}?access_token=${encodeURIComponent(token)}`);
  socket.onopen = () => socket?.send(JSON.stringify({ setup }));
  socket.onmessage = async (event: MessageEvent<string | Blob>) => {
    try {
      const text = typeof event.data === "string" ? event.data : await event.data.text();
      receive(JSON.parse(text) as ServerMessage);
    } catch (error) {
      console.error("[live]", error);
    }
  };
  socket.onerror = () => fail("failed");
  socket.onclose = (event) => {
    if (closed) return;
    console.error("[live] closed", event.code, event.reason);
    if (turns === 0 || event.code !== 1000) fail(event.code === 1011 && /quota|exhaust/i.test(event.reason) ? "rate_limited" : "failed");
    else stop();
  };

  return {
    stop,
    sendText(text: string) {
      if (!ready || closed || socket?.readyState !== WebSocket.OPEN) return;
      typed = text;
      handlers.onUserText(text);
      socket.send(JSON.stringify({ realtimeInput: { text } }));
    },
    setMuted(value: boolean) {
      muted = value;
      if (value && ready && socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify({ realtimeInput: { audioStreamEnd: true } }));
    },
  };
}
