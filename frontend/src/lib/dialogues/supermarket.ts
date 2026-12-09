import { DialogueState, defineDialogue } from "@/lib/types/dialogue";

export const SUPERMARKET_ITEMS: [string, number][] = [
  ["Milk, 1 gal", 4.29],
  ["Eggs, dozen", 3.79],
  ["Bread", 2.99],
  ["Apples, 2 lb", 3.58],
  ["Coffee", 7.49],
];

const PEANUT_BUTTER: [string, number] = ["Peanut butter", 3.99];

export function supermarketItems(state: DialogueState): [string, number][] {
  return state.extra === "peanut-butter" ? [...SUPERMARKET_ITEMS, PEANUT_BUTTER] : SUPERMARKET_ITEMS;
}

export function supermarketTotal(state: DialogueState): string {
  const total = supermarketItems(state).reduce((sum, [, price]) => sum + price, 0);
  return `$${total.toFixed(2)}`;
}

export const supermarketDialogue = defineDialogue({
  character: "Cashier",
  characterIntro: "a moça do caixa",
  enterLabel: "Ir para o caixa",
  goal: "Passe as compras no caixa: responda se achou tudo, escolha a sacola, o cartão de fidelidade, a forma de pagamento e o recibo.",
  start: "greet",
  nodes: {
    greet: {
      line: ["Hi there! Did you find everything okay?", "Hey! Did you find everything you were looking for?", "Hi! Find everything alright today?"],
      options: [
        { text: "Yeah, I did, thanks.", tone: "natural", note: "The most common answer here.", next: "bags" },
        {
          text: "Actually, I couldn't find the peanut butter.",
          tone: "natural",
          note: "\"Actually\" softly introduces a problem. Very natural.",
          next: "aisle",
        },
        {
          text: "Indeed, I located every item on my list.",
          tone: "formal",
          note: "Correct, but robotic. \"Yeah, I did, thanks\" is natural.",
          next: "bags",
        },
        {
          text: "Yes, I find all.",
          tone: "odd",
          note: "Use the past: \"Yes, I found everything\".",
          reaction: ["Sorry, you found everything?", "Oh, so you're all good?"],
        },
      ],
    },
    aisle: {
      line: [
        "Oh, it's in aisle five, next to the jelly. Do you want to go grab it? I can wait.",
        "Peanut butter's in aisle five, by the jelly. Want to run and grab it real quick?",
      ],
      options: [
        {
          text: "Sure, I'll be right back!",
          tone: "natural",
          note: "\"I'll be right back\" is exactly what people say.",
          reaction: ["Got it, thanks for waiting.", "Perfect, I'll ring it up."],
          set: { extra: "peanut-butter" },
          next: "bags",
        },
        { text: "No worries, I'll skip it today.", tone: "natural", note: "\"No worries\" is a relaxed \"it's fine\".", next: "bags" },
        {
          text: "I shall retrieve the item from the aforementioned aisle.",
          tone: "formal",
          note: "Sounds like a legal text. \"I'll be right back\" works.",
          reaction: "Okay… sure!",
          set: { extra: "peanut-butter" },
          next: "bags",
        },
        {
          text: "Aisle is where?",
          tone: "odd",
          note: "She just told you. Ask \"Sorry, which aisle?\" if you missed it.",
          reaction: "Aisle five, right by the jelly.",
        },
      ],
    },
    bags: {
      line: ["Paper or plastic?", "Do you want paper or plastic bags?", "Do you need any bags today?"],
      options: [
        { text: "Paper, please.", tone: "natural", note: "Short answers are perfect here.", set: { bags: "paper" }, next: "rewards" },
        {
          text: "I brought my own bags, thanks.",
          tone: "natural",
          note: "Many Americans bring reusable bags.",
          set: { bags: "own" },
          next: "rewards",
        },
        {
          text: "I would prefer that my groceries be placed in plastic bags.",
          tone: "formal",
          note: "Too long. \"Plastic, please\" says it all.",
          set: { bags: "plastic" },
          next: "rewards",
        },
        { text: "Plastic of paper.", tone: "odd", note: "Pick one: \"Paper\" or \"Plastic\".", reaction: "Sorry, paper or plastic?" },
      ],
    },
    rewards: {
      line: ["Do you have a rewards card, or a phone number for your account?", "Are you a rewards member? I can look you up by phone number."],
      options: [
        { text: "No, I don't.", tone: "natural", note: "Clear and natural.", next: "pay" },
        { text: "Not today, thanks.", tone: "natural", note: "A polite way to say no.", next: "pay" },
        {
          text: "Regrettably, I am not enrolled in your rewards program.",
          tone: "formal",
          note: "Way too formal. \"No, I don't\" works.",
          next: "pay",
        },
        { text: "I am not reward.", tone: "odd", note: "Say \"I'm not a member\" or \"No, I don't have one\".", reaction: "Sorry, is that a no?" },
      ],
    },
    pay: {
      line: [
        (state) => `Alright, your total comes to ${supermarketTotal(state)}. Debit or credit?`,
        (state) => `That'll be ${supermarketTotal(state)}. Is that debit or credit?`,
      ],
      options: [
        { text: "Debit.", tone: "natural", note: "One word is all you need.", set: { pay: "debit" }, next: "cashback" },
        { text: "Credit, please.", tone: "natural", note: "Short and clear.", set: { pay: "credit" }, next: "receipt" },
        {
          text: "I intend to remit payment by means of a credit card.",
          tone: "formal",
          note: "Sounds like a contract. \"Credit, please\" is natural.",
          set: { pay: "credit" },
          next: "receipt",
        },
        { text: "Yes.", tone: "odd", note: "It's an either/or question. Answer \"Debit\" or \"Credit\".", reaction: "Sorry, debit or credit?" },
      ],
    },
    cashback: {
      line: ["Would you like any cash back?", "Do you want cash back today?"],
      options: [
        { text: "No, thanks.", tone: "natural", note: "Cash back is money you take out at the register. \"No, thanks\" is fine.", next: "receipt" },
        { text: "Yeah, twenty, please.", tone: "natural", note: "Americans often say just \"twenty\" for $20.", set: { cashback: "20" }, next: "receipt" },
        {
          text: "I would kindly request twenty dollars in currency.",
          tone: "formal",
          note: "Too much. \"Twenty, please\" is natural.",
          set: { cashback: "20" },
          next: "receipt",
        },
        { text: "Back cash no.", tone: "odd", note: "Say \"No cash back, thanks\".", reaction: "Sorry, no cash back?" },
      ],
    },
    receipt: {
      line: ["Do you want your receipt in the bag?", "Would you like your receipt?", "Receipt in the bag okay?"],
      options: [
        { text: "Sure, that's fine.", tone: "natural", note: "Easy and natural.", set: { receipt: "yes" }, next: "end" },
        { text: "No, I'm good, thanks.", tone: "natural", note: "\"I'm good\" is how Americans politely say no.", next: "end" },
        {
          text: "Please retain the receipt, as I have no use for it.",
          tone: "formal",
          note: "Sounds cold. \"No, I'm good, thanks\" is friendlier.",
          next: "end",
        },
        { text: "I'm fine of receipt.", tone: "odd", note: "Say \"No, I'm good\" or \"No receipt, thanks\".", reaction: "Sorry, do you want it or not?" },
      ],
    },
    end: {
      line: ["You're all set. Have a great day!", "Alright, you're all set! Have a good one!"],
      options: [],
    },
  },
  ticketTitle: "Receipt",
  ticket: (state) =>
    state.bags
      ? [
          ...supermarketItems(state).map(([item, price]) => `${item}  $${price.toFixed(2)}`),
          `Total ${supermarketTotal(state)}`,
          ...(state.cashback ? [`Cash back $${state.cashback}.00`] : []),
        ]
      : [],
});
