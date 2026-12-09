import { DialogueState, defineDialogue } from "@/lib/types/dialogue";

export const PHARMACY_PRODUCTS = {
  headache: { name: "Ibuprofen 200 mg", short: "ibuprofen", price: 8.99, dose: "one or two tablets every six hours, with food" },
  cold: { name: "Daytime Cold & Flu", short: "cold and flu medicine", price: 11.49, dose: "two caplets every four hours, no more than eight a day" },
};

type Symptom = keyof typeof PHARMACY_PRODUCTS;

export function pharmacyProduct(state: DialogueState) {
  return PHARMACY_PRODUCTS[(state.symptom as Symptom) in PHARMACY_PRODUCTS ? (state.symptom as Symptom) : "headache"];
}

function money(value: number): string {
  return `$${value.toFixed(2)}`;
}

export const pharmacyDialogue = defineDialogue({
  character: "Pharmacist",
  characterIntro: "o farmacêutico",
  enterLabel: "Ir até o balcão",
  goal: "Explique o que está sentindo, responda às perguntas do farmacêutico, entenda como tomar o remédio e pague.",
  start: "greet",
  nodes: {
    greet: {
      line: ["Hi there, how can I help you?", "Hi! What can I help you with today?", "Hey, how's it going? What can I do for you?"],
      options: [
        {
          text: "Hi, I have a bad headache. What can I take for it?",
          tone: "natural",
          note: "\"What can I take for…?\" is the classic way to ask for medicine.",
          reaction: ["Oh, sorry to hear that.", "Ugh, headaches are the worst."],
          set: { symptom: "headache" },
          next: "allergies",
        },
        {
          text: "Hi! I've got a sore throat and a stuffy nose.",
          tone: "natural",
          note: "\"Sore throat\" and \"stuffy nose\" are how Americans describe a cold.",
          reaction: ["Sounds like a cold.", "Oh no, sounds like you're coming down with something."],
          set: { symptom: "cold" },
          next: "allergies",
        },
        {
          text: "Good afternoon. I am experiencing considerable pain in my head.",
          tone: "formal",
          note: "Understandable, but stiff. \"I have a bad headache\" is natural.",
          reaction: "Okay, a headache.",
          set: { symptom: "headache" },
          next: "allergies",
        },
        {
          text: "I have pain of head.",
          tone: "odd",
          note: "In English it's one word: \"a headache\". Say \"I have a headache\".",
          reaction: ["Sorry, where does it hurt?", "Your head hurts? Like a headache?"],
        },
      ],
    },
    allergies: {
      line: ["Are you allergic to any medications?", "Any allergies to medications?", "Before I recommend anything, are you allergic to any medicine?"],
      options: [
        { text: "No, not that I know of.", tone: "natural", note: "\"Not that I know of\" is a very natural, careful answer.", next: "other" },
        {
          text: "I'm allergic to penicillin.",
          tone: "natural",
          note: "\"I'm allergic to…\" is the structure you need.",
          reaction: "Okay, good to know. That won't be a problem here.",
          set: { allergy: "penicillin" },
          next: "other",
        },
        {
          text: "I do not possess any known allergies to pharmaceutical products.",
          tone: "formal",
          note: "Sounds like a form. \"No, not that I know of\" is natural.",
          next: "other",
        },
        {
          text: "Yes, I am allergy.",
          tone: "odd",
          note: "\"Allergy\" is the noun. Say \"I'm allergic to…\" and name it.",
          reaction: "Sorry, are you allergic to something? What is it?",
        },
      ],
    },
    other: {
      line: ["Are you taking any other medications right now?", "Are you on any other medication at the moment?"],
      options: [
        { text: "No, nothing else.", tone: "natural", note: "Short and clear.", next: "recommend" },
        { text: "Just some vitamins.", tone: "natural", note: "\"Just…\" makes it sound casual and natural.", next: "recommend" },
        {
          text: "At the present moment I am not consuming any other medicines.",
          tone: "formal",
          note: "Too much. \"No, nothing else\" is enough.",
          next: "recommend",
        },
        {
          text: "I take nothing never.",
          tone: "odd",
          note: "Double negative. Say \"No, nothing else\" or \"I don't take anything\".",
          reaction: "Sorry, so you're not taking anything else?",
        },
      ],
    },
    recommend: {
      line: [
        (state) => `Okay. I'd go with ${pharmacyProduct(state).short}. Take ${pharmacyProduct(state).dose}.`,
        (state) => `Alright, you can try this ${pharmacyProduct(state).short}. It's ${pharmacyProduct(state).dose}.`,
      ],
      options: [
        {
          text: "Does it make you drowsy?",
          tone: "natural",
          note: "\"Drowsy\" means sleepy. A very common question at the pharmacy.",
          next: "drowsy",
        },
        { text: "Perfect, I'll take it.", tone: "natural", note: "\"I'll take it\" closes the decision.", next: "pay" },
        {
          text: "Very well. I shall acquire this medicine.",
          tone: "formal",
          note: "Sounds old-fashioned. \"I'll take it\" is natural.",
          next: "pay",
        },
        {
          text: "How many times I eat it?",
          tone: "odd",
          note: "You take medicine, you don't eat it. Ask \"How often should I take it?\"",
          reaction: ["Sorry? You mean how often you should take it?", "You mean how often to take it?"],
        },
      ],
    },
    drowsy: {
      line: [
        "No, this one shouldn't make you drowsy. Anything else for you?",
        "It's non-drowsy, so you'll be fine during the day. Anything else?",
      ],
      options: [
        { text: "No, that's it, thanks.", tone: "natural", note: "\"That's it\" closes the order.", next: "pay" },
        { text: "Nope, just that.", tone: "natural", note: "Casual and natural.", next: "pay" },
        {
          text: "That will be all that I require, thank you.",
          tone: "formal",
          note: "Stiff. \"That's it, thanks\" is better.",
          next: "pay",
        },
        { text: "No more nothing.", tone: "odd", note: "Say \"That's it\" or \"Nothing else\".", reaction: "Sorry, was that a no?" },
      ],
    },
    pay: {
      line: [
        (state) => `That'll be ${money(pharmacyProduct(state).price)}. Do you have a rewards card with us?`,
        (state) => `Your total is ${money(pharmacyProduct(state).price)}. Are you a rewards member?`,
      ],
      options: [
        { text: "No, I don't.", tone: "natural", note: "Simple and clear.", set: { rewards: "no" }, next: "paid" },
        { text: "Not right now, thanks.", tone: "natural", note: "A polite way to say no.", set: { rewards: "no" }, next: "paid" },
        {
          text: "I regret to inform you that I am not a member of your loyalty program.",
          tone: "formal",
          note: "Way too formal for a store. \"No, I don't\" is fine.",
          set: { rewards: "no" },
          next: "paid",
        },
        {
          text: "I have card of reward no.",
          tone: "odd",
          note: "Say \"No, I don't have one\".",
          reaction: "Sorry, do you have one or not?",
        },
      ],
    },
    paid: {
      line: ["Here's your receipt. Feel better soon!", "Alright, you're all set. Hope you feel better!"],
      options: [
        { text: "Thanks, I hope so!", tone: "natural", note: "A natural answer to \"Feel better\".", next: "end" },
        { text: "Thank you, have a good one!", tone: "natural", note: "\"Have a good one\" is a common friendly goodbye.", next: "end" },
        {
          text: "I am most grateful for your professional advice.",
          tone: "formal",
          note: "Kind, but sounds like a speech.",
          next: "end",
        },
        {
          text: "You too!",
          tone: "odd",
          note: "Careful: they're not sick! Answer \"Feel better\" with \"Thanks!\"",
          reaction: "Ha, thanks, but I'm feeling fine!",
        },
      ],
    },
    end: {
      line: ["Take care!", "Take care now!"],
      options: [],
    },
  },
  ticketTitle: "Your bag",
  ticket: (state) =>
    state.symptom
      ? [
          pharmacyProduct(state).name,
          state.allergy && `Allergy: ${state.allergy}`,
          state.rewards && money(pharmacyProduct(state).price),
        ].filter((line): line is string => Boolean(line))
      : [],
});
