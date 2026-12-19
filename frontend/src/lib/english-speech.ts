import { AnswerVerdict } from "./answer-match";
import { normalize } from "./text-match";

const HOMOPHONES = [
  "right write rite",
  "know no",
  "knew new",
  "see sea",
  "buy by bye",
  "hear here",
  "meet meat",
  "wait weight",
  "wear where ware",
  "break brake",
  "peace piece",
  "flour flower",
  "pair pear",
  "sail sale",
  "son sun",
  "week weak",
  "whole hole",
  "knight night",
  "plane plain",
  "steel steal",
  "tail tale",
  "mail male",
  "hair hare",
  "heal heel",
  "knead need",
  "aisle isle",
  "check cheque",
  "sew so sow",
  "threw through",
  "waist waste",
  "weather whether",
  "would wood",
  "one won 1",
  "two to too 2",
  "four for 4",
  "eight ate 8",
  "three 3",
  "five 5",
  "six 6",
  "seven 7",
  "nine 9",
  "ten 10",
  "twenty 20",
  "thirty 30",
  "allowed aloud",
  "bare bear",
  "board bored",
  "cell sell",
  "dear deer",
  "die dye",
  "fair fare",
  "great grate",
  "our hour",
  "knot not",
  "lead led",
  "pray prey",
  "rain reign rein",
  "role roll",
  "root route",
  "sight site",
  "sole soul",
  "stair stare",
  "stake steak",
  "tire tyre",
  "toe tow",
  "which witch",
  "altar alter",
  "mousse moose",
  "leak leek",
  "peel peal",
  "pour pore",
  "past passed",
  "guest guessed",
  "there their",
].map((row) => row.split(" "));

const CANONICAL = new Map(HOMOPHONES.flatMap((words) => words.map((word): [string, string] => [word, words[0] ?? word])));

const CONTRACTIONS: [RegExp, string][] = [
  [/\bcan't\b|\bcannot\b/g, "can not"],
  [/\bwon't\b/g, "will not"],
  [/n't\b/g, " not"],
  [/'re\b/g, " are"],
  [/'ve\b/g, " have"],
  [/'ll\b/g, " will"],
  [/\bi'm\b/g, "i am"],
  [/\b(it|that|what|he|she|there|where|who|how|here)'s\b/g, "$1 is"],
  [/(\d)\s*([ap])\.?m\b\.?/g, "$1 $2m"],
  [/\bgonna\b/g, "going to"],
  [/\bwanna\b/g, "want to"],
  [/\bgotta\b/g, "got to"],
];

const MIN_SENTENCE_MATCH = 0.75;
const MAX_EXTRA = 0.5;
const NEGATION = CANONICAL.get("not") ?? "not";

function soundWords(text: string): string[] {
  let result = normalize(text)
    .replace(/[’‘]/g, "'")
    .replace(/\([^)]*\)/g, " ");
  for (const [pattern, expanded] of CONTRACTIONS) result = result.replace(pattern, expanded);
  return result
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean)
    .map((word) => CANONICAL.get(word) ?? word);
}

function spokenForms(text: string): string[] {
  return text.split(/\s+\/\s+/).flatMap((form) => {
    const choices = form.match(/\S+\/\S+/)?.[0];
    return choices ? choices.split("/").map((choice) => form.replace(choices, choice)) : [form];
  });
}

function wordDistance(a: string[], b: string[]): number {
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row.push(Math.min((previous[j] ?? 0) + 1, (row[j - 1] ?? 0) + 1, (previous[j - 1] ?? 0) + cost));
    }
    previous = row;
  }
  return previous[b.length] ?? 0;
}

function longestMatch(said: string[], expected: string[]): Set<number> {
  const table = Array.from({ length: said.length + 1 }, () => new Array<number>(expected.length + 1).fill(0));
  const at = (i: number, j: number) => table[i]?.[j] ?? 0;
  for (let i = said.length - 1; i >= 0; i--) {
    for (let j = expected.length - 1; j >= 0; j--) {
      table[i]![j] = said[i] === expected[j] ? at(i + 1, j + 1) + 1 : Math.max(at(i + 1, j), at(i, j + 1));
    }
  }
  const matched = new Set<number>();
  let i = 0;
  let j = 0;
  while (i < said.length && j < expected.length) {
    if (said[i] === expected[j]) {
      matched.add(j);
      i++;
      j++;
    } else if (at(i + 1, j) >= at(i, j + 1)) i++;
    else j++;
  }
  return matched;
}

function negations(words: string[]): number {
  return words.filter((word) => word === NEGATION).length;
}

export interface SpokenWord {
  text: string;
  ok: boolean;
}

export interface SentenceMatch {
  words: SpokenWord[];
  verdict: AnswerVerdict;
  heard: string;
}

export function matchSentence(heard: string[], sentence: string): SentenceMatch {
  const tokens = sentence.split(/\s+/).filter(Boolean).map((text) => ({ text, sounds: soundWords(text) }));
  const expected = tokens.flatMap((token) => token.sounds);
  let best: SentenceMatch & { score: number } = { words: tokens.map(({ text }) => ({ text, ok: false })), verdict: "wrong", heard: heard[0] ?? "", score: -1 };
  for (const option of heard) {
    const said = soundWords(option);
    const matched = longestMatch(said, expected);
    const score = matched.size / Math.max(expected.length, 1);
    if (score <= best.score) continue;
    let position = 0;
    const words = tokens.map(({ text, sounds }) => {
      const ok = sounds.every((_, offset) => matched.has(position + offset));
      position += sounds.length;
      return { text, ok };
    });
    const extra = Math.max(said.length - expected.length, 0) / Math.max(expected.length, 1);
    const sameMeaning = negations(said) === negations(expected);
    const verdict = !sameMeaning ? "wrong" : score === 1 && extra <= MAX_EXTRA ? "correct" : score >= MIN_SENTENCE_MATCH ? "close" : "wrong";
    best = { words, verdict, heard: option, score };
  }
  return { words: best.words, verdict: best.verdict, heard: best.heard };
}

function checkOne(said: string[], expected: string[]): AnswerVerdict {
  if (said.length === 0 || expected.length === 0) return "wrong";
  if (` ${said.join(" ")} `.includes(` ${expected.join(" ")} `)) return "correct";
  if (said.join("") === expected.join("")) return "correct";
  const match = 1 - wordDistance(said, expected) / Math.max(said.length, expected.length);
  return match >= MIN_SENTENCE_MATCH ? "close" : "wrong";
}

export function checkSpokenEnglish(heard: string[], accepted: string[]): AnswerVerdict {
  const forms = accepted.flatMap(spokenForms).map(soundWords);
  const verdicts = heard.map(soundWords).flatMap((said) => forms.map((form) => checkOne(said, form)));
  if (verdicts.includes("correct")) return "correct";
  return verdicts.includes("close") ? "close" : "wrong";
}
