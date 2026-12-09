import { DialogueState, defineDialogue } from "@/lib/types/dialogue";

export const CHECKIN_FLIGHTS = {
  "new-york": { city: "New York", flight: "ML 204", departs: "10:20", boarding: "9:40", gate: "B12" },
  chicago: { city: "Chicago", flight: "ML 318", departs: "10:45", boarding: "10:05", gate: "B7" },
};

type FlightKey = keyof typeof CHECKIN_FLIGHTS;

function flightOf(state: DialogueState) {
  return state.dest && state.dest in CHECKIN_FLIGHTS ? CHECKIN_FLIGHTS[state.dest as FlightKey] : CHECKIN_FLIGHTS["new-york"];
}

export const checkinDialogue = defineDialogue({
  character: "Check-in agent",
  characterIntro: "a atendente do check-in",
  enterLabel: "Ir para o balcão",
  goal: "Faça o check-in do seu voo: destino, passaporte, bagagem, assento e cartão de embarque.",
  start: "greet",
  nodes: {
    greet: {
      line: ["Good morning! Where are you flying to today?", "Hi there! Where are you headed today?", "Good morning! Where are we flying today?"],
      options: [
        {
          text: "Hi! I'm flying to New York.",
          tone: "natural",
          note: "\"I'm flying to…\" is exactly how people answer this.",
          reaction: "Great!",
          set: { dest: "new-york" },
          next: "passport",
        },
        {
          text: "Morning! Chicago, please.",
          tone: "natural",
          note: "Short and friendly: the city is enough.",
          reaction: "Perfect!",
          set: { dest: "chicago" },
          next: "passport",
        },
        {
          text: "Good morning. My final destination shall be the city of New York.",
          tone: "formal",
          note: "Correct, but stiff. \"I'm flying to New York\" sounds natural.",
          reaction: "Alright!",
          set: { dest: "new-york" },
          next: "passport",
        },
        {
          text: "I fly New York yesterday.",
          tone: "odd",
          note: "Wrong tense and missing \"to\". Say \"I'm flying to New York\".",
          reaction: "Sorry, where are you flying to today?",
        },
      ],
    },
    passport: {
      line: ["Can I see your passport, please?", "Can I get your passport, please?", "May I see your passport?"],
      options: [
        { text: "Sure, here you go.", tone: "natural", note: "\"Here you go\" is what you say when you hand something over.", next: "bags" },
        { text: "Yeah, here it is.", tone: "natural", note: "Relaxed and natural.", next: "bags" },
        {
          text: "Certainly. I hereby present my passport for your inspection.",
          tone: "formal",
          note: "Sounds like a legal document. \"Here you go\" is enough.",
          next: "bags",
        },
        {
          text: "Yes, you can see.",
          tone: "odd",
          note: "She is asking you to hand it over. Say \"Sure, here you go\".",
          reaction: "Sorry, I need to see your passport.",
        },
      ],
    },
    bags: {
      line: ["Thank you. Are you checking any bags today?", "Thanks. Any bags to check today?", "Great. Will you be checking any bags?"],
      options: [
        {
          text: "Just this one.",
          tone: "natural",
          note: "\"Checking a bag\" means it goes under the plane. \"Just this one\" is perfect.",
          set: { bags: "1" },
          next: "scale",
        },
        {
          text: "No, just a carry-on.",
          tone: "natural",
          note: "A \"carry-on\" is the small bag you take on the plane with you.",
          set: { bags: "0" },
          next: "seat",
        },
        {
          text: "I wish to check one piece of luggage, if you would be so kind.",
          tone: "formal",
          note: "Very polite, but too much. \"Just this one\" works.",
          set: { bags: "1" },
          next: "scale",
        },
        {
          text: "I am bag.",
          tone: "odd",
          note: "That means \"I am a bag\". Say \"Just this one\" or \"No, just a carry-on\".",
          reaction: "Sorry, do you have a suitcase to check?",
        },
      ],
    },
    scale: {
      line: [
        "Okay, can you put it on the scale for me? Did you pack it yourself?",
        "Go ahead and place it on the scale. Did you pack this bag yourself?",
      ],
      options: [
        {
          text: "Sure. Yes, I packed it myself.",
          tone: "natural",
          note: "They always ask this for security. \"I packed it myself\" is the answer.",
          reaction: "Great, that's within the limit.",
          next: "seat",
        },
        {
          text: "Yep, I did.",
          tone: "natural",
          note: "Short answers are fine at the counter.",
          reaction: "Great, that's within the limit.",
          next: "seat",
        },
        {
          text: "Affirmative. I personally assembled the contents of this suitcase.",
          tone: "formal",
          note: "Sounds like a robot. \"Yes, I packed it myself\" is natural.",
          reaction: "Okay… that's within the limit.",
          next: "seat",
        },
        {
          text: "Yes, my mother packs.",
          tone: "odd",
          note: "If someone else packed it, she'll ask more questions. Say \"I packed it myself\".",
          reaction: "Oh, so someone else packed your bag?",
        },
      ],
    },
    seat: {
      line: ["Would you prefer a window or an aisle seat?", "Window or aisle?", "Do you have a seat preference, window or aisle?"],
      options: [
        { text: "Window, please.", tone: "natural", note: "One word plus \"please\" is all you need.", set: { seat: "14A" }, next: "pass" },
        {
          text: "An aisle seat, if possible.",
          tone: "natural",
          note: "\"If possible\" is polite without being stiff.",
          set: { seat: "14C" },
          next: "pass",
        },
        {
          text: "I would be most grateful for a seat adjacent to the window.",
          tone: "formal",
          note: "Too formal. \"Window, please\" says the same thing.",
          set: { seat: "14A" },
          next: "pass",
        },
        {
          text: "The seat of the window aisle.",
          tone: "odd",
          note: "Window and aisle are different seats. Pick one.",
          reaction: "Sorry, window or aisle?",
        },
      ],
    },
    pass: {
      line: (state) =>
        `All set! Here's your boarding pass. You're in seat ${state.seat ?? "14A"}. Boarding starts at ${flightOf(state).boarding} at gate ${flightOf(state).gate}.${
          state.bags === "1" ? ` Your bag is checked all the way to ${flightOf(state).city}.` : ""
        }`,
      options: [
        {
          text: "Thanks! Which way is security?",
          tone: "natural",
          note: "\"Which way is…?\" is a great way to ask for directions.",
          next: "directions",
        },
        { text: "Perfect, thank you so much!", tone: "natural", note: "Warm and natural.", next: "bye" },
        {
          text: "I am deeply obliged for your kind assistance.",
          tone: "formal",
          note: "Kind, but sounds like a speech. \"Thank you so much!\" is enough.",
          next: "bye",
        },
        {
          text: "Okay, gate is time?",
          tone: "odd",
          note: "To check the time, ask \"What time is boarding?\"",
          reaction: "Sorry? The time and the gate are on your boarding pass.",
        },
      ],
    },
    directions: {
      line: "Just go straight ahead and take the escalator on your left. Have a great flight!",
      options: [],
    },
    bye: {
      line: "You're welcome. Have a great flight!",
      options: [],
    },
  },
  ticketTitle: "Boarding pass",
  ticket: (state) =>
    [
      state.dest && `${flightOf(state).flight} to ${flightOf(state).city}`,
      state.bags === "1" && "1 checked bag",
      state.bags === "0" && "Carry-on only",
      state.seat && `Seat ${state.seat}`,
      state.seat && `Gate ${flightOf(state).gate} · Boarding ${flightOf(state).boarding}`,
    ].filter((line): line is string => Boolean(line)),
});
