import { ComponentType } from "react";
import { TopicData } from "@/lib/types/topic";
import { ChessScene, CHESS_PHRASES } from "./ChessScene";
import { ChurchScene } from "./ChurchScene";
import { KitchenScene } from "./KitchenScene";
import { SceneProps } from "./SceneSpot";

export interface SceneConfig {
  Scene: ComponentType<SceneProps>;
  ariaAreas: string;
  firstWord: string;
  hint: string;
  actions: Set<string>;
  standIns: Record<string, string>;
  actionPlaces: Record<string, string>;
  practice?: {
    place: string;
    enterLabel: string;
    missionQuestion: string;
    missionHint: string;
    skip: string[];
    missions: SceneMission[];
  };
}

export interface SceneMission {
  verb: string;
  sentence: string;
  answers: string[];
  action?: string;
}

export const SCENES: Record<NonNullable<TopicData["scene"]>, SceneConfig> = {
  kitchen: {
    Scene: KitchenScene,
    ariaAreas: "Áreas da cozinha",
    firstWord: "stir",
    hint: "Os verbos marcados com ▸ fazem a cozinha funcionar.",
    actions: new Set([
      "cook",
      "boil",
      "simmer",
      "fry",
      "stir",
      "drain",
      "preheat",
      "bake",
      "roast",
      "microwave",
      "cut",
      "chop",
      "slice",
      "dice",
      "carve",
      "serve",
      "wash",
      "rinse",
      "toast",
      "blend",
    ]),
    standIns: {
      cooker: "stove",
      skillet: "pan",
      tap: "faucet",
      dry: "towel",
      mix: "bowl",
      grate: "grater",
      peel: "peeler",
      dine: "plate",
    },
    actionPlaces: {
      cook: "pot",
      boil: "pot",
      simmer: "pot",
      stir: "pot",
      drain: "pot",
      fry: "pan",
      preheat: "oven",
      bake: "oven",
      roast: "oven",
      batter: "oven",
      bread: "oven",
      cut: "knife",
      chop: "knife",
      slice: "knife",
      dice: "knife",
      carve: "knife",
      serve: "slicer",
      wash: "sink",
      rinse: "faucet",
      blend: "blender",
    },
    practice: {
      place: "kitchen",
      enterLabel: "Entrar na cozinha",
      missionQuestion: "What would you use?",
      missionHint: "Click what you would use.",
      skip: ["kitchen"],
      missions: [
        { verb: "boil", sentence: "Boil some water.", answers: ["pot", "kettle"] },
        { verb: "cook", sentence: "Cook the rice.", answers: ["pot", "saucepan"] },
        { verb: "simmer", sentence: "Let the soup simmer.", answers: ["pot", "saucepan"] },
        { verb: "stir", sentence: "Stir the soup.", answers: ["pot", "saucepan"] },
        { verb: "drain", sentence: "Drain the pasta.", answers: ["pot", "colander"] },
        { verb: "fry", sentence: "Fry an egg.", answers: ["pan"] },
        { verb: "preheat", sentence: "Preheat the oven.", answers: ["oven"] },
        { verb: "bake", sentence: "Bake a cake.", answers: ["oven"] },
        { verb: "roast", sentence: "Roast the chicken.", answers: ["oven"] },
        { verb: "microwave", sentence: "Microwave the leftovers.", answers: ["microwave"] },
        { verb: "cut", sentence: "Cut the onion in half.", answers: ["knife"] },
        { verb: "chop", sentence: "Chop the lettuce.", answers: ["knife", "cleaver"] },
        { verb: "slice", sentence: "Slice the bread.", answers: ["knife", "slicer"] },
        { verb: "dice", sentence: "Dice the onion.", answers: ["knife"] },
        { verb: "carve", sentence: "Carve the chicken.", answers: ["knife"] },
        { verb: "grate", sentence: "Grate the cheese.", answers: ["grater"] },
        { verb: "peel", sentence: "Peel the potatoes.", answers: ["peeler"] },
        { verb: "mix", sentence: "Mix the flour and the eggs.", answers: ["bowl", "whisk"] },
        { verb: "blend", sentence: "Blend the fruit.", answers: ["blender"] },
        { verb: "toast", sentence: "Toast the bread.", answers: ["toaster"] },
        { verb: "wash", sentence: "Wash the dishes.", answers: ["sink"] },
        { verb: "rinse", sentence: "Rinse the vegetables.", answers: ["faucet", "sink"] },
        { verb: "dry", sentence: "Dry your hands.", answers: ["towel", "cloth"] },
      ],
    },
  },
  church: {
    Scene: ChurchScene,
    ariaAreas: "Áreas da igreja",
    firstWord: "preach",
    hint: "As palavras marcadas com ▸ dão vida ao culto.",
    actions: new Set([
      "preach",
      "preaching",
      "sermon",
      "sing",
      "congregation",
      "welcome",
      "minister",
      "pastor",
      "ceremony",
      "wedding",
      "faith",
      "anoint",
      "anointment",
      "church",
      "Sunday",
      "church leader",
    ]),
    standIns: { preach: "preacher", preaching: "preacher", welcome: "minister", leader: "church leader" },
    actionPlaces: {},
    practice: {
      place: "church",
      enterLabel: "Entrar na igreja",
      missionQuestion: "Who or what fits?",
      missionHint: "Click who or what fits.",
      skip: ["church", "faith", "sing", "anoint"],
      missions: [
        { verb: "preach", sentence: "Who will preach today?", answers: ["preacher", "pastor"] },
        { verb: "sing", sentence: "Sing a song with everyone.", answers: ["sing", "congregation"] },
        { verb: "welcome", sentence: "Who welcomes people at the door?", answers: ["minister"] },
        { verb: "anoint", sentence: "Who will anoint the sick with oil?", answers: ["anoint"] },
        { verb: "lead", sentence: "Who leads the church?", answers: ["church leader", "pastor"], action: "church leader" },
        { verb: "listen", sentence: "Listen to the message.", answers: ["sermon", "preacher"], action: "sermon" },
        { verb: "gather", sentence: "Who gathers to worship on Sunday?", answers: ["congregation"], action: "congregation" },
      ],
    },
  },
  chess: {
    Scene: ChessScene,
    ariaAreas: "Áreas do xadrez",
    firstWord: "move",
    hint: "Os termos marcados com ▸ mexem as peças no tabuleiro.",
    actions: new Set([
      "move",
      "capture",
      "take",
      "sacrifice",
      "castle",
      "castling",
      "promote",
      "promotion",
      "en passant",
      "trade",
      "exchange",
      "defend",
      "protect",
      "attack",
      "fork",
      "pin",
      "check",
      "checkmate",
      "stalemate",
      "resign",
      "draw",
      "win",
      "lose",
      "blunder",
      "mistake",
      "file",
      "rank",
      "diagonal",
      "clock",
      "rapid",
      "blitz",
      "bullet",
      "puzzle",
      "tactic",
      "opening",
      ...CHESS_PHRASES,
    ]),
    standIns: {
      chess: "board",
      piece: "queen",
      move: "knight",
      capture: "bishop",
      take: "bishop",
      sacrifice: "bishop",
      castle: "rook",
      castling: "rook",
      trade: "queen",
      exchange: "queen",
      defend: "bishop",
      protect: "bishop",
      attack: "queen",
      check: "king",
      checkmate: "king",
      stalemate: "king",
      resign: "king",
      draw: "rating",
      lose: "rating",
      blunder: "queen",
      mistake: "queen",
      file: "board",
      rank: "board",
      diagonal: "board",
      promote: "board",
      promotion: "board",
      "en passant": "board",
      fork: "board",
      pin: "board",
      tactic: "puzzle",
      strategy: "opening",
      gambit: "opening",
      middlegame: "opening",
      endgame: "opening",
      rapid: "clock",
      blitz: "clock",
      bullet: "clock",
      ...Object.fromEntries(CHESS_PHRASES.map((phrase) => [phrase, "Good game!"])),
    },
    actionPlaces: {},
  },
};

export function sceneObjectFor(config: SceneConfig, term: string): string {
  return config.standIns[term] ?? config.actionPlaces[term] ?? term;
}

export function sceneActionFor(config: SceneConfig, term: string): string | null {
  if (config.actions.has(term)) return term;
  return Object.keys(config.actionPlaces).find((action) => config.actionPlaces[action] === term && config.actions.has(action)) ?? null;
}

export function centerOn(scroller: HTMLDivElement | null, config: SceneConfig, term: string, smooth: boolean) {
  if (!scroller || scroller.scrollWidth <= scroller.clientWidth) return;
  const target = scroller.querySelector(`[data-spot="${CSS.escape(sceneObjectFor(config, term))}"]`);
  if (!target) return;
  const box = target.getBoundingClientRect();
  const frame = scroller.getBoundingClientRect();
  const left = scroller.scrollLeft + box.left + box.width / 2 - frame.left - frame.width / 2;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  scroller.scrollTo({ left, behavior: smooth && !calm ? "smooth" : "auto" });
}
