export type DialogueTone = "natural" | "formal" | "odd";
export type DialogueState = Record<string, string>;
export type DialogueText = string | ((state: DialogueState) => string);

export interface DialogueOption {
  text: string;
  tone: DialogueTone;
  note: string;
  reaction?: string;
  set?: DialogueState;
  next?: string;
}

export interface DialogueNode {
  line: DialogueText;
  options: DialogueOption[];
}

export interface Dialogue {
  character: string;
  characterIntro: string;
  enterLabel: string;
  goal: string;
  start: string;
  nodes: Record<string, DialogueNode>;
  ticket: (state: DialogueState) => string[];
}

export type DialogueMood = "neutral" | "happy" | "confused";

export interface DialogueSceneProps {
  talking: boolean;
  mood: DialogueMood;
  served: boolean;
  state: DialogueState;
}
