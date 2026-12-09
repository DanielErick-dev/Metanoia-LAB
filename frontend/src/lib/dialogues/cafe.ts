import { DialogueState, defineDialogue } from "@/lib/types/dialogue";

const DRINK_PRICES = { latte: 4.5, cappuccino: 4.25, americano: 3.25 };
const SIZE_PRICES = { small: 0, medium: 0.5, large: 1 };
const MILK_PRICES = { whole: 0, oat: 0.75, almond: 0.75 };
const EXTRA_PRICES = { muffin: 3, none: 0 };

function priceOf(prices: Record<string, number>, key: string | undefined): number {
  return key === undefined ? 0 : (prices[key] ?? 0);
}

function money(value: number): string {
  return `$${value.toFixed(2)}`;
}

export const CAFE_MENU = [
  ["Latte", money(DRINK_PRICES.latte)],
  ["Cappuccino", money(DRINK_PRICES.cappuccino)],
  ["Americano", money(DRINK_PRICES.americano)],
  ["Blueberry muffin", money(EXTRA_PRICES.muffin)],
];

export const CAFE_MENU_NOTES = [
  `Medium +${money(SIZE_PRICES.medium)} · Large +${money(SIZE_PRICES.large)}`,
  `Oat or almond milk +${money(MILK_PRICES.oat)}`,
];

function price(state: DialogueState): string {
  const total =
    priceOf(DRINK_PRICES, state.drink) +
    priceOf(SIZE_PRICES, state.size) +
    priceOf(MILK_PRICES, state.milk) +
    priceOf(EXTRA_PRICES, state.extra);
  return money(total);
}

function drinkName(state: DialogueState): string {
  const milk = state.milk && state.milk !== "whole" ? `${state.milk} ` : "";
  return [state.size, `${milk}${state.drink ?? "coffee"}`].filter(Boolean).join(" ");
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export const cafeDialogue = defineDialogue({
  character: "Barista",
  characterIntro: "a barista",
  enterLabel: "Entrar na cafeteria",
  goal: "Peça um café do começo ao fim: bebida, tamanho, leite, pra viagem ou não, nome e pagamento.",
  start: "greet",
  nodes: {
    greet: {
      line: ["Hi there! What can I get for you today?", "Hey! What can I get started for you?", "Hi, welcome in! What are we having today?"],
      options: [
        {
          text: "Hi! Can I get a latte, please?",
          tone: "natural",
          note: "\"Can I get…, please?\" is the most common way to order.",
          reaction: "Sure thing!",
          set: { drink: "latte" },
          next: "size",
        },
        {
          text: "Hey, I'll have a cappuccino.",
          tone: "natural",
          note: "\"I'll have…\" is relaxed and natural.",
          reaction: "Great choice!",
          set: { drink: "cappuccino" },
          next: "size",
        },
        {
          text: "I would like to request one americano, if that is possible.",
          tone: "formal",
          note: "Polite, but too formal for a coffee shop. Try \"Can I get an americano?\"",
          reaction: "Of course!",
          set: { drink: "americano" },
          next: "size",
        },
        {
          text: "Coffee. Give.",
          tone: "odd",
          note: "Sounds rude and robotic. Use a full sentence and \"please\".",
          reaction: "Uh… sure. Which coffee would you like?",
        },
      ],
    },
    size: {
      line: ["What size would you like?", "What size can I get you?", "And what size?"],
      options: [
        { text: "A medium, please.", tone: "natural", note: "Short answers are perfect here.", set: { size: "medium" }, next: "milk" },
        { text: "Large, please.", tone: "natural", note: "Short and clear.", set: { size: "large" }, next: "milk" },
        {
          text: "I would prefer the small size, thank you kindly.",
          tone: "formal",
          note: "Correct, but stiff. \"A small, please\" is enough.",
          set: { size: "small" },
          next: "milk",
        },
        {
          text: "The size medium big.",
          tone: "odd",
          note: "Mixing sizes is confusing. Pick one: small, medium or large.",
          reaction: "Sorry, was that a medium or a large?",
        },
      ],
    },
    milk: {
      line: ["Any milk preference? We have whole, oat and almond.", "What kind of milk? We've got whole, oat and almond.", "Whole milk okay, or would you like oat or almond?"],
      options: [
        { text: "Oat milk, please.", tone: "natural", note: "Just name it and add \"please\".", set: { milk: "oat" }, next: "place" },
        {
          text: "Regular is fine, thanks.",
          tone: "natural",
          note: "\"Regular\" usually means whole milk.",
          set: { milk: "whole" },
          next: "place",
        },
        {
          text: "I shall have almond milk, should it be available.",
          tone: "formal",
          note: "Sounds like an old novel. \"Almond milk, please\" works.",
          set: { milk: "almond" },
          next: "place",
        },
        {
          text: "Milk of the cow.",
          tone: "odd",
          note: "Say \"whole milk\" or \"regular milk\".",
          reaction: "Ha, you mean whole milk?",
        },
      ],
    },
    place: {
      line: ["Is that for here or to go?", "For here or to go?", "Will that be for here or to go?"],
      options: [
        { text: "To go, please.", tone: "natural", note: "\"To go\" means you'll take it with you.", set: { place: "to go" }, next: "extra" },
        { text: "For here, thanks.", tone: "natural", note: "\"For here\" means you'll stay.", set: { place: "for here" }, next: "extra" },
        {
          text: "I intend to drink it inside the establishment.",
          tone: "formal",
          note: "Way too formal. Just say \"For here\".",
          set: { place: "for here" },
          next: "extra",
        },
        { text: "For go.", tone: "odd", note: "The expression is \"to go\", not \"for go\".", reaction: "Sorry, for here or to go?" },
      ],
    },
    extra: {
      line: [
        "Anything else? Our blueberry muffins just came out of the oven.",
        "Can I get you anything else? The blueberry muffins are fresh out of the oven.",
      ],
      options: [
        {
          text: "Ooh, I'll take a muffin too.",
          tone: "natural",
          note: "\"I'll take…\" is great for adding something.",
          reaction: "Good call!",
          set: { extra: "muffin" },
          next: "name",
        },
        { text: "No, that's all, thanks.", tone: "natural", note: "\"That's all\" or \"That's it\" closes the order.", set: { extra: "none" }, next: "name" },
        {
          text: "Thank you, but I will not be requiring anything further.",
          tone: "formal",
          note: "Sounds like a business letter. \"That's all, thanks\" is better.",
          set: { extra: "none" },
          next: "name",
        },
        { text: "No more thing.", tone: "odd", note: "Say \"Nothing else\" or \"That's all\".", reaction: "Sorry, was that a no?" },
      ],
    },
    name: {
      line: ["Can I get a name for the order?", "And what's the name for the order?", "Can I get a name for that?"],
      options: [
        { text: "Sure, it's Alex.", tone: "natural", note: "\"It's…\" is how people say their name here.", set: { name: "Alex" }, next: "pay" },
        { text: "It's Alex. A-L-E-X.", tone: "natural", note: "Spelling your name helps in a noisy place.", set: { name: "Alex" }, next: "pay" },
        {
          text: "My name is Alex. It is a pleasure to make your acquaintance.",
          tone: "formal",
          note: "Too much for a quick order. \"It's Alex\" is enough.",
          set: { name: "Alex" },
          next: "pay",
        },
        { text: "I am call Alex.", tone: "odd", note: "It's \"My name is Alex\" or just \"It's Alex\".", reaction: "Sorry, what was your name?" },
      ],
    },
    pay: {
      line: [
        (state) => `Perfect. That'll be ${price(state)}. Cash or card?`,
        (state) => `Alright, your total is ${price(state)}. Will that be cash or card?`,
      ],
      options: [
        { text: "Card, please.", tone: "natural", note: "One word answers the question.", set: { pay: "card" }, next: "paid" },
        { text: "I'll pay with cash.", tone: "natural", note: "\"I'll pay with…\" is clear and natural.", set: { pay: "cash" }, next: "paid" },
        {
          text: "I shall settle the bill by credit card.",
          tone: "formal",
          note: "\"Settle the bill\" sounds stiff at a counter. \"Card, please\" works.",
          set: { pay: "card" },
          next: "paid",
        },
        {
          text: "Yes.",
          tone: "odd",
          note: "It's an either/or question. Answer with one: \"Card\" or \"Cash\".",
          reaction: "Sorry, is that cash or card?",
        },
      ],
    },
    paid: {
      line: (state) =>
        state.pay === "cash"
          ? "Thank you! Here's your change. Your order will be ready at the end of the counter."
          : "Go ahead and tap whenever you're ready. All set! Your order will be ready at the end of the counter.",
      options: [
        { text: "Thanks! Have a good one.", tone: "natural", note: "\"Have a good one\" is a friendly, very common goodbye.", next: "end" },
        { text: "Awesome, thanks so much!", tone: "natural", note: "Warm and natural.", next: "end" },
        {
          text: "I am most grateful for your excellent service.",
          tone: "formal",
          note: "Kind, but sounds like a speech. \"Thanks so much!\" is enough.",
          next: "end",
        },
        { text: "Okay. Bye bye goodbye.", tone: "odd", note: "Pick one: \"Bye!\" or \"Thanks, bye!\"", reaction: "Ha… okay?" },
      ],
    },
    end: {
      line: (state) => `${capitalize(drinkName(state))} for ${state.name ?? "you"}! Enjoy!`,
      options: [],
    },
  },
  ticket: (state) =>
    [
      state.drink && capitalize(drinkName(state)),
      state.extra === "muffin" && "Blueberry muffin",
      state.place && capitalize(state.place),
      state.name && `Name: ${state.name}`,
      state.pay && `Paid by ${state.pay}`,
    ].filter((line): line is string => Boolean(line)),
});
