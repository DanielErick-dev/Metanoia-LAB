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
  practice?: { skip: string[]; missions: SceneMission[] };
}

export interface SceneMission {
  verb: string;
  sentence: string;
  translation: string;
  answers: string[];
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
      skip: ["kitchen"],
      missions: [
        { verb: "boil", sentence: "Boil some water.", translation: "Ferva um pouco de água.", answers: ["pot", "kettle"] },
        { verb: "cook", sentence: "Cook the rice.", translation: "Cozinhe o arroz.", answers: ["pot", "saucepan"] },
        { verb: "simmer", sentence: "Let the soup simmer.", translation: "Deixe a sopa cozinhar em fogo baixo.", answers: ["pot", "saucepan"] },
        { verb: "stir", sentence: "Stir the soup.", translation: "Mexa a sopa.", answers: ["pot", "saucepan"] },
        { verb: "drain", sentence: "Drain the pasta.", translation: "Escorra o macarrão.", answers: ["pot", "colander"] },
        { verb: "fry", sentence: "Fry an egg.", translation: "Frite um ovo.", answers: ["pan"] },
        { verb: "preheat", sentence: "Preheat the oven.", translation: "Preaqueça o forno.", answers: ["oven"] },
        { verb: "bake", sentence: "Bake a cake.", translation: "Asse um bolo.", answers: ["oven"] },
        { verb: "roast", sentence: "Roast the chicken.", translation: "Asse o frango.", answers: ["oven"] },
        { verb: "microwave", sentence: "Microwave the leftovers.", translation: "Esquente as sobras no micro-ondas.", answers: ["microwave"] },
        { verb: "cut", sentence: "Cut the onion in half.", translation: "Corte a cebola ao meio.", answers: ["knife"] },
        { verb: "chop", sentence: "Chop the lettuce.", translation: "Pique a alface.", answers: ["knife", "cleaver"] },
        { verb: "slice", sentence: "Slice the bread.", translation: "Fatie o pão.", answers: ["knife", "slicer"] },
        { verb: "dice", sentence: "Dice the onion.", translation: "Corte a cebola em cubinhos.", answers: ["knife"] },
        { verb: "carve", sentence: "Carve the chicken.", translation: "Trinche o frango.", answers: ["knife"] },
        { verb: "grate", sentence: "Grate the cheese.", translation: "Rale o queijo.", answers: ["grater"] },
        { verb: "peel", sentence: "Peel the potatoes.", translation: "Descasque as batatas.", answers: ["peeler"] },
        { verb: "mix", sentence: "Mix the flour and the eggs.", translation: "Misture a farinha e os ovos.", answers: ["bowl", "whisk"] },
        { verb: "blend", sentence: "Blend the fruit.", translation: "Bata a fruta no liquidificador.", answers: ["blender"] },
        { verb: "toast", sentence: "Toast the bread.", translation: "Toste o pão.", answers: ["toaster"] },
        { verb: "wash", sentence: "Wash the dishes.", translation: "Lave a louça.", answers: ["sink"] },
        { verb: "rinse", sentence: "Rinse the vegetables.", translation: "Enxágue os legumes.", answers: ["faucet", "sink"] },
        { verb: "dry", sentence: "Dry your hands.", translation: "Seque as mãos.", answers: ["towel", "cloth"] },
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
  const target = scroller.querySelector(`[aria-label="${sceneObjectFor(config, term)}"]`);
  if (!target) return;
  const box = target.getBoundingClientRect();
  const frame = scroller.getBoundingClientRect();
  const left = scroller.scrollLeft + box.left + box.width / 2 - frame.left - frame.width / 2;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  scroller.scrollTo({ left, behavior: smooth && !calm ? "smooth" : "auto" });
}
