export type DialogueTone = "natural" | "formal" | "odd";
export type DialogueState = Record<string, string>;
export type DialogueText = string | ((state: DialogueState) => string);

export interface DialogueOption<K extends string = string> {
  text: string;
  tone: DialogueTone;
  note: string;
  reaction?: string;
  set?: DialogueState;
  next?: K;
}

export interface DialogueNode<K extends string = string> {
  line: DialogueText;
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
}

export type DialogueMood = "neutral" | "happy" | "confused";

export interface DialogueSceneProps {
  talking: boolean;
  mood: DialogueMood;
  served: boolean;
  state: DialogueState;
}

export function defineDialogue<const K extends string>(dialogue: Dialogue<K>): Dialogue {
  return dialogue as Dialogue;
}
