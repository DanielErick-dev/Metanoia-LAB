import { AnswerVerdict } from "./answer-match";

const READINGS: [string, string][] = [
  ["お母さん", "おかあさん"],
  ["今日は", "こんにちは"],
  ["今晩は", "こんばんは"],
  ["お早う", "おはよう"],
  ["御座います", "ございます"],
  ["お帰り", "おかえり"],
  ["只今", "ただいま"],
  ["ただ今", "ただいま"],
  ["御免", "ごめん"],
  ["済みません", "すみません"],
  ["初めまして", "はじめまして"],
  ["始めまして", "はじめまして"],
  ["宜しく", "よろしく"],
  ["大好き", "だいすき"],
  ["元気", "げんき"],
  ["お休み", "おやすみ"],
  ["お願い", "おねがい"],
  ["疲れ", "つかれ"],
  ["下さい", "ください"],
  ["様", "さま"],
  ["関西弁", "かんさいべん"],
  ["ぶらじる人", "ぶらじるじん"],
  ["来ました", "きました"],
  ["行けたら", "いけたら"],
  ["行く", "いく"],
  ["嘘", "うそ"],
  ["本間", "ほんま"],
  ["何で", "なんで"],
  ["私", "わたし"],
  ["歳", "さい"],
  ["才", "さい"],
];

const DIGITS = ["", "いち", "に", "さん", "よん", "ご", "ろく", "なな", "はち", "きゅう"];
const KANJI_DIGITS = "〇一二三四五六七八九";
const MAX_ERROR = 0.25;

const ROMAJI: Record<string, string> = Object.fromEntries(
  [
    "あいうえお:a i u e o",
    "かきくけこ:ka ki ku ke ko",
    "がぎぐげご:ga gi gu ge go",
    "さしすせそ:sa shi su se so",
    "ざじずぜぞ:za ji zu ze zo",
    "たちつてと:ta chi tsu te to",
    "だぢづでど:da ji zu de do",
    "なにぬねの:na ni nu ne no",
    "はひふへほ:ha hi fu he ho",
    "ばびぶべぼ:ba bi bu be bo",
    "ぱぴぷぺぽ:pa pi pu pe po",
    "まみむめも:ma mi mu me mo",
    "やゆよ:ya yu yo",
    "らりるれろ:ra ri ru re ro",
    "わをん:wa o n",
  ].flatMap((row) => {
    const [kana = "", sounds = ""] = row.split(":");
    const list = sounds.split(" ");
    return [...kana].map((char, i) => [char, list[i] ?? ""]);
  })
);

function numberReading(value: number): string {
  const tens = Math.floor(value / 10);
  const ten = tens === 0 ? "" : `${tens === 1 ? "" : DIGITS[tens]}じゅう`;
  return `${ten}${DIGITS[value % 10]}`;
}

export function toHiragana(text: string): string {
  let reading = text
    .normalize("NFKC")
    .replace(/[ァ-ヶ]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60))
    .replace(/[\s\p{P}\p{S}]/gu, "");
  for (const [written, spoken] of READINGS) reading = reading.replaceAll(written, spoken);
  return reading
    .replace(/[一二三四五六七八九]/g, (char) => DIGITS[KANJI_DIGITS.indexOf(char)] ?? char)
    .replaceAll("十", "じゅう")
    .replace(/\d{1,2}/g, (digits) => numberReading(Number(digits)));
}

export function toRomaji(text: string): string {
  return toHiragana(text)
    .replace(/([きぎしじちぢにひびぴみり])([ゃゅょ])/g, (_, first: string, small: string) => {
      const vowel = { ゃ: "a", ゅ: "u", ょ: "o" }[small] ?? "";
      const stem = (ROMAJI[first] ?? "").slice(0, -1);
      return /(sh|ch|j)$/.test(stem) ? stem + vowel : `${stem}y${vowel}`;
    })
    .replace(/[ぁ-ん]/g, (char) => ROMAJI[char] ?? char)
    .replace(/っ([a-z])/g, "$1$1")
    .replace(/([a-z])ー/g, "$1$1")
    .replace(/konnichiha/g, "konnichiwa")
    .replace(/konbanha/g, "konbanwa")
    .replace(/^watashiha/, "watashiwa");
}

function errorRate(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row.push(Math.min((previous[j] ?? 0) + 1, (row[j - 1] ?? 0) + 1, (previous[j - 1] ?? 0) + cost));
    }
    previous = row;
  }
  return (previous[b.length] ?? 0) / Math.max(a.length, b.length, 1);
}

function checkOne(heard: string, native: string): AnswerVerdict {
  const said = toHiragana(heard);
  if (!said) return "wrong";
  const [before, after] = native.split(/\[[^\]]*\]/).map(toHiragana);
  if (before !== undefined && after !== undefined) {
    if (!said.endsWith(after) || said.length <= after.length) return "wrong";
    return said.startsWith(before) && said.length > before.length + after.length ? "correct" : "close";
  }
  const expected = toHiragana(native);
  if (said === expected) return "correct";
  return errorRate(said, expected) <= MAX_ERROR ? "close" : "wrong";
}

export function checkSpokenJapanese(heard: string[], native: string): AnswerVerdict {
  const forms = native.split(" / ");
  const verdicts = heard.flatMap((text) => forms.map((form) => checkOne(text, form)));
  if (verdicts.includes("correct")) return "correct";
  return verdicts.includes("close") ? "close" : "wrong";
}
