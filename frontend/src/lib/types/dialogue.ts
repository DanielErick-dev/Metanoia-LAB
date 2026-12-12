export type SituationKind = "cafe" | "checkin" | "pharmacy" | "supermarket" | "interview";

export const SITUATION_KINDS: SituationKind[] = ["cafe", "checkin", "pharmacy", "supermarket", "interview"];

export type DialogueTone = "natural" | "formal" | "odd";
export type DialogueState = Record<string, string>;
export type DialogueText = string | ((state: DialogueState) => string);

export type DialogueLines = string | string[];

export interface DialogueOption<K extends string = string> {
  text: string;
  tone: DialogueTone;
  note: string;
  reaction?: DialogueLines;
  set?: DialogueState;
  next?: K;
}

export interface DialogueNode<K extends string = string> {
  line: DialogueText | DialogueText[];
  options: DialogueOption<K>[];
}

export interface Dialogue<K extends string = string> {
  character: string;
  characterIntro: string;
  enterLabel: string;
  goal: string;
  start: K;
  nodes: Record<K, DialogueNode<K>>;
  ticket: (state: DialogueState) => string[];
  ticketTitle?: string;
}

export type DialogueMood = "neutral" | "happy" | "confused" | "thinking" | "surprised";

export const DIALOGUE_MOODS: DialogueMood[] = ["neutral", "happy", "confused", "thinking", "surprised"];

export interface DialogueSceneProps {
  talking: boolean;
  mood: DialogueMood;
  served: boolean;
  state: DialogueState;
}

export function dialogueNode(dialogue: Dialogue, id: string): DialogueNode {
  const node = dialogue.nodes[id];
  if (!node) throw new Error(`Unknown dialogue step: ${id}`);
  return node;
}

export function defineDialogue<const K extends string>(dialogue: Dialogue<K>): Dialogue {
  return dialogue as Dialogue;
}

function pickOne<T>(items: T | T[]): T {
  if (!Array.isArray(items)) return items;
  return items[Math.floor(Math.random() * items.length)] ?? items[0]!;
}

export function pickLine(line: DialogueText | DialogueText[], state: DialogueState): string {
  const chosen = pickOne(line);
  return typeof chosen === "function" ? chosen(state) : chosen;
}

export function pickReaction(reaction: DialogueLines | undefined): string | undefined {
  return reaction === undefined ? undefined : pickOne(reaction);
}
