import { DialogueState, defineDialogue } from "@/lib/types/dialogue";

export const INTERVIEW_COMPANY = "Brightloop";
export const INTERVIEWER = "Mark";

export const INTERVIEW_ROLES = {
  frontend: "Junior Front-End Developer",
  backend: "Junior Back-End Developer",
};

type RoleKey = keyof typeof INTERVIEW_ROLES;

export function interviewRole(state: DialogueState): string {
  return state.role && state.role in INTERVIEW_ROLES ? INTERVIEW_ROLES[state.role as RoleKey] : INTERVIEW_ROLES.frontend;
}

const ANSWERS: Record<string, string> = {
  day: "Good question. We have a quick stand-up at nine thirty, then it's mostly focused work. Code reviews usually happen after lunch, and on Fridays we do a demo for the whole company.",
  next: "Sure. If it goes well, the next step is a technical interview with two of our engineers. We'll email you by Friday either way.",
  team: "It's a small team: five engineers, a designer and me. Everyone reviews everyone's code, juniors included.",
  salary: "Sure. The range for this role is seventy to eighty-five thousand a year, plus health insurance and a learning budget.",
};

export const interviewDialogue = defineDialogue({
  character: "Interviewer",
  characterIntro: "o entrevistador",
  enterLabel: "Entrar na sala",
  goal: "Faça uma entrevista de emprego para dev júnior: apresente-se, fale de um projeto, de um bug difícil, de trabalho em equipe e pergunte algo no final.",
  start: "greet",
  nodes: {
    greet: {
      line: [
        `Hi, you must be here for the interview. I'm ${INTERVIEWER}, the engineering manager. How are you doing today?`,
        `Hey, thanks for coming in! I'm ${INTERVIEWER}, I run the engineering team here. How's your day going?`,
        `Hi there, nice to meet you! I'm ${INTERVIEWER}. Did you find the place okay?`,
      ],
      options: [
        {
          text: `I'm doing great, thanks! Nice to meet you, ${INTERVIEWER}.`,
          tone: "natural",
          note: "Answer, say thanks and \"nice to meet you\". Warm and simple.",
          reaction: "Nice to meet you too. Have a seat.",
          next: "about",
        },
        {
          text: "Pretty good, thanks. And thanks for having me.",
          tone: "natural",
          note: "\"Thanks for having me\" is a great way to start an interview.",
          reaction: "Of course! Have a seat.",
          next: "about",
        },
        {
          text: "I am very well, thank you for asking. It is a pleasure to make your acquaintance.",
          tone: "formal",
          note: "Correct, but sounds like a period movie. \"Nice to meet you\" is enough.",
          reaction: "Ha, likewise. Have a seat.",
          next: "about",
        },
        {
          text: "I have twenty-five years.",
          tone: "odd",
          note: "That's Portuguese, word for word. In English: \"I'm twenty-five\". But he asked how you're doing!",
          reaction: "Sorry? I was just asking how you're doing.",
        },
      ],
    },
    about: {
      line: [
        "So, why don't you start by telling me a little bit about yourself?",
        "Great. So, tell me a little about yourself.",
        "Alright, let's start. Can you walk me through your background?",
      ],
      options: [
        {
          text: "Sure. I'm a front-end developer. I've been working with React and TypeScript for about two years.",
          tone: "natural",
          note: "Role, main tools and how long. \"I've been working with… for…\" is the key structure.",
          reaction: "Nice, that's exactly our stack.",
          set: { role: "frontend" },
          next: "project",
        },
        {
          text: "Sure! I'm a back-end developer. I mostly work with Python and FastAPI, building REST APIs.",
          tone: "natural",
          note: "Short and clear: what you do and what you use.",
          reaction: "Great, we use FastAPI too.",
          set: { role: "backend" },
          next: "project",
        },
        {
          text: "Certainly. I shall now present a comprehensive summary of my professional trajectory.",
          tone: "formal",
          note: "Too formal and \"trajectory\" sounds translated. Just start: \"Sure. I'm a developer…\"",
          reaction: "Okay… go ahead.",
          set: { role: "frontend" },
          next: "project",
        },
        {
          text: "I am developer since two years.",
          tone: "odd",
          note: "Use the present perfect: \"I've been a developer for two years.\"",
          reaction: "Sorry, how long have you been a developer?",
        },
      ],
    },
    project: {
      line: [
        "Can you tell me about a project you're proud of?",
        "What's a project you've worked on that you're really proud of?",
        "Tell me about something you built that you're proud of.",
      ],
      options: [
        {
          text: "Sure. I built a learning platform with Next.js. I did everything, from the design to the deployment.",
          tone: "natural",
          note: "What it is, what you used and what YOU did. Interviewers love \"I did…\"",
          reaction: "Oh, cool. Solo projects teach you a lot.",
          next: "bug",
        },
        {
          text: "At my last job, I helped build an internal dashboard that saved the team a few hours every week.",
          tone: "natural",
          note: "Showing the result (\"saved a few hours\") makes the story stronger.",
          reaction: "Nice, I like that it had a real impact.",
          next: "bug",
        },
        {
          text: "The project of which I am most proud is a system that I developed during my previous employment.",
          tone: "formal",
          note: "\"Of which I am most proud\" is stiff. Say \"I'm really proud of a system I built at my last job.\"",
          reaction: "Okay, what did the system do?",
          next: "bug",
        },
        {
          text: "I made a project very proud.",
          tone: "odd",
          note: "The project isn't proud, you are. Say \"I'm proud of a project I made.\"",
          reaction: "Sorry, what was the project about?",
        },
      ],
    },
    bug: {
      line: [
        "Tell me about a time you had to fix a really tricky bug.",
        "What's the hardest bug you've ever had to track down?",
        "Can you tell me about a difficult bug you fixed?",
      ],
      options: [
        {
          text: "Sure. We had a bug that only happened in production. I added some logs, reproduced it locally and found a race condition.",
          tone: "natural",
          note: "Problem, what you did, result: the perfect order for this kind of story.",
          reaction: "Ah, the classic \"works on my machine\". Nice.",
          next: "review",
        },
        {
          text: "Once our app got really slow. I profiled it, found a query running inside a loop and fixed it.",
          tone: "natural",
          note: "Short past-tense verbs (profiled, found, fixed) keep the story clear.",
          reaction: "The good old N plus one query. Good catch.",
          next: "review",
        },
        {
          text: "On one occasion, I encountered an error of considerable complexity, which I subsequently resolved.",
          tone: "formal",
          note: "Too vague and formal. Tell the real story: what broke, what you did.",
          reaction: "Okay… what was the error?",
          next: "review",
        },
        {
          text: "I never have bugs.",
          tone: "odd",
          note: "Sounds arrogant and nobody believes it. Tell a short story about one bug.",
          reaction: "Really? Never? Everybody has bugs.",
        },
      ],
    },
    review: {
      line: [
        "How do you handle it when someone disagrees with you in a code review?",
        "What do you do when a teammate pushes back on your code in a review?",
      ],
      options: [
        {
          text: "I try to understand their point first. If we still disagree, we talk it through or ask someone else on the team.",
          tone: "natural",
          note: "\"Talk it through\" means discuss calmly until you agree.",
          reaction: "That's a healthy way to do it.",
          next: "weakness",
        },
        {
          text: "I don't take it personally. Most of the time they have a good point, and I learn something.",
          tone: "natural",
          note: "\"I don't take it personally\" is a very common phrase in interviews.",
          reaction: "Good. That's what reviews are for.",
          next: "weakness",
        },
        {
          text: "I endeavor to maintain a respectful discourse with my colleagues at all times.",
          tone: "formal",
          note: "\"Endeavor\" and \"discourse\" sound like a speech. Say \"I try to keep it respectful.\"",
          reaction: "Sure… can you give me an example?",
          next: "weakness",
        },
        {
          text: "I fight with him.",
          tone: "odd",
          note: "Sounds aggressive. Say \"I talk it through with them.\"",
          reaction: "Hmm… you fight with them?",
        },
      ],
    },
    weakness: {
      line: ["What would you say is your biggest weakness?", "If you had to pick one, what's your biggest weakness?"],
      options: [
        {
          text: "I sometimes spend too long trying to solve things on my own. Now I set a time limit before I ask for help.",
          tone: "natural",
          note: "A real weakness plus what you're doing about it: the best kind of answer.",
          reaction: "That's very honest. And very common with good developers.",
          next: "why",
        },
        {
          text: "My English is still improving, so I practice every day. Like right now!",
          tone: "natural",
          note: "Honest, with a touch of humor. It works.",
          reaction: "Ha! Well, you're doing great so far.",
          next: "why",
        },
        {
          text: "I would say that my principal weakness is that I am excessively perfectionist.",
          tone: "formal",
          note: "Stiff, and \"perfectionist\" is the answer everybody gives. Pick something real.",
          reaction: "Ah, the perfectionist answer. I hear that one a lot.",
          next: "why",
        },
        {
          text: "My weak is the English.",
          tone: "odd",
          note: "\"Weak\" is an adjective. Say \"My biggest weakness is my English.\"",
          reaction: "Sorry, your… what?",
        },
      ],
    },
    why: {
      line: [`So, why do you want to work at ${INTERVIEW_COMPANY}?`, `What made you apply to ${INTERVIEW_COMPANY}?`],
      options: [
        {
          text: "I like that you build apps for education, and I've heard great things about your engineering culture.",
          tone: "natural",
          note: "Mention something about the company itself: it shows you did your homework.",
          reaction: "Glad to hear that.",
          next: "start",
        },
        {
          text: "I want to grow as a developer, and this team looks like a great place to learn.",
          tone: "natural",
          note: "\"Grow as a developer\" is a natural, positive way to say it.",
          reaction: "We do invest a lot in our juniors.",
          next: "start",
        },
        {
          text: "I believe that your esteemed organization would provide an excellent environment for my development.",
          tone: "formal",
          note: "\"Esteemed organization\" sounds like a cover letter from 1950. Talk like a person.",
          reaction: "Okay… what do you know about what we do?",
          next: "start",
        },
        {
          text: "Because I need money.",
          tone: "odd",
          note: "Honest, but too direct for an interview. Talk about the company or what you want to learn.",
          reaction: "Ha, fair enough… but why us specifically?",
        },
      ],
    },
    start: {
      line: ["And if we move forward, when would you be able to start?", "If everything goes well, when could you start?"],
      options: [
        { text: "I could start in two weeks.", tone: "natural", note: "Simple and clear.", set: { start: "In two weeks" }, next: "questions" },
        {
          text: "Right away, actually. I'm available now.",
          tone: "natural",
          note: "\"Right away\" means immediately.",
          set: { start: "Right away" },
          next: "questions",
        },
        {
          text: "I would be in a position to commence my duties in a fortnight.",
          tone: "formal",
          note: "\"Commence my duties\" is very stiff, and Americans rarely say \"fortnight\". Say \"in two weeks\".",
          set: { start: "In two weeks" },
          next: "questions",
        },
        {
          text: "I start yesterday.",
          tone: "odd",
          note: "Yesterday is in the past! Say \"I could start in two weeks\" or \"right away\".",
          reaction: "Sorry, when could you start?",
        },
      ],
    },
    questions: {
      line: ["Great. That's all from me. Do you have any questions for me?", "Perfect. So, do you have any questions for me?"],
      options: [
        {
          text: "Yes, actually. What does a typical day look like for the team?",
          tone: "natural",
          note: "A classic, safe question that shows real interest.",
          set: { ask: "day" },
          next: "answer",
        },
        { text: "Yes. What are the next steps in the process?", tone: "natural", note: "Always good to ask, and very common.", set: { ask: "next" }, next: "answer" },
        {
          text: "I would like to inquire about the composition of the team.",
          tone: "formal",
          note: "Fine question, stiff words. Say \"What's the team like?\"",
          set: { ask: "team" },
          next: "answer",
        },
        {
          text: "Indeed. I would like to know the remuneration package.",
          tone: "formal",
          note: "Asking about salary is okay, but say it simply: \"What's the salary range for this role?\"",
          set: { ask: "salary" },
          next: "answer",
        },
        {
          text: "No, I don't have nothing.",
          tone: "odd",
          note: "Double negative. And always ask at least one question: it shows interest.",
          reaction: "Okay… no questions at all? Anything about the team or the role?",
        },
      ],
    },
    answer: {
      line: (state) => ANSWERS[state.ask ?? "next"] ?? ANSWERS.next!,
      options: [
        {
          text: "That sounds great. Thank you so much for your time!",
          tone: "natural",
          note: "Always thank the interviewer for their time at the end.",
          next: "bye",
        },
        { text: `Thanks, ${INTERVIEWER}. It was really nice talking to you.`, tone: "natural", note: "Warm and personal.", next: "bye" },
        {
          text: "I am most grateful for the opportunity to have been interviewed today.",
          tone: "formal",
          note: "Polite but stiff. \"Thanks for your time\" is what people say.",
          next: "bye",
        },
        {
          text: "Thank you for your attention.",
          tone: "odd",
          note: "That's how you end a presentation, not an interview. Say \"Thanks for your time.\"",
          reaction: "Uh… sure. Anything else?",
        },
      ],
    },
    bye: {
      line: [
        "Thanks for coming in. We'll be in touch by Friday. Have a great day!",
        "It was great meeting you. You'll hear from us by the end of the week. Take care!",
      ],
      options: [],
    },
  },
  ticket: (state) => [
    `${interviewRole(state)} · ${INTERVIEW_COMPANY}`,
    `Interviewer: ${INTERVIEWER}, Engineering Manager`,
    `Start: ${state.start ?? "In two weeks"}`,
    "Next step: technical interview",
  ],
  ticketTitle: "Interview notes",
});
