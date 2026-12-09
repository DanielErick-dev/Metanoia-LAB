import { TopicData } from "@/lib/types/topic";
import { pickVocabulary as pick } from "./vocabulary-pick";

export const inglesXadrez: TopicData = {
  slug: "xadrez",
  title: "Xadrez",
  subtitle: "Sente diante do tabuleiro e aprenda o inglês de cada peça, lance e partida",
  categorySlug: "vocabulario",
  accent: "#e8c48a",
  scene: "chess",
  intro:
    "Um tabuleiro pra explorar: clique nas peças e nos objetos pra ver como se chamam, e nos lances pra ver a jogada acontecendo.",
  sections: [
    {
      heading: "Peças",
      body: "Quem está no tabuleiro.",
      reusesVocabulary: true,
      vocabList: pick(["chess", "king", "queen", "rook", "bishop", "knight", "pawn", "piece"]),
    },
    {
      heading: "Tabuleiro",
      body: "Casas, colunas, fileiras e os dois lados.",
      reusesVocabulary: true,
      vocabList: pick(["board", "square", "file", "rank", "diagonal", "white", "black"]),
    },
    {
      heading: "Ações e lances",
      body: "O que se faz com as peças.",
      reusesVocabulary: true,
      vocabList: pick(["move", "capture", "take", "castle", "castling", "promote", "promotion", "en passant", "trade", "exchange", "sacrifice", "defend", "protect", "attack"]),
    },
    {
      heading: "Situações de jogo",
      body: "Xeque, empate, vitória e os erros no caminho.",
      reusesVocabulary: true,
      vocabList: pick(["check", "checkmate", "stalemate", "draw", "resign", "win", "lose", "blunder", "mistake"]),
    },
    {
      heading: "Táticas",
      body: "Golpes e ideias que ganham material.",
      reusesVocabulary: true,
      vocabList: pick(["fork", "pin", "tactic", "strategy", "gambit", "puzzle"]),
    },
    {
      heading: "Fases e formatos",
      body: "Do primeiro lance ao relógio.",
      reusesVocabulary: true,
      vocabList: pick(["opening", "middlegame", "endgame", "clock", "blitz", "rapid", "bullet", "rating"]),
    },
    {
      heading: "Chat da partida",
      body: "O que se escreve antes, durante e depois do jogo.",
      vocabList: [
        {
          term: "Good luck, have fun!",
          translation: "Boa sorte, divirta-se!",
          example: "Good luck, have fun! Let's start.",
          exampleTranslation: "Boa sorte, divirta-se! Vamos começar.",
          more: [{ label: "Uso", text: "Padrão no começo da partida. No chat, aparece como glhf." }],
        },
        {
          term: "Do you want to play a game?",
          translation: "Quer jogar uma partida?",
          example: "Hey, do you want to play a game?",
          exampleTranslation: "Ei, quer jogar uma partida?",
        },
        {
          term: "Your turn.",
          translation: "Sua vez.",
          example: "Your turn, I already moved.",
          exampleTranslation: "Sua vez, eu já joguei.",
        },
        {
          term: "Nice move!",
          translation: "Belo lance!",
          example: "Nice move! I didn't see that.",
          exampleTranslation: "Belo lance! Eu não vi essa.",
        },
        {
          term: "Sorry, I misclicked.",
          translation: "Desculpa, cliquei errado.",
          example: "Sorry, I misclicked. That was my queen.",
          exampleTranslation: "Desculpa, cliquei errado. Era a minha dama.",
        },
        {
          term: "I'll offer a draw.",
          translation: "Vou oferecer empate.",
          example: "I'll offer a draw. The position is equal.",
          exampleTranslation: "Vou oferecer empate. A posição está igual.",
        },
        {
          term: "Well played!",
          translation: "Bem jogado!",
          example: "Well played! That was a great game.",
          exampleTranslation: "Bem jogado! Foi uma ótima partida.",
        },
        {
          term: "Good game!",
          translation: "Boa partida!",
          example: "Good game! Rematch?",
          exampleTranslation: "Boa partida! Revanche?",
          more: [{ label: "Uso", text: "No chat, aparece como GG." }],
        },
        {
          term: "Rematch?",
          translation: "Revanche?",
          example: "Rematch? I want to play black this time.",
          exampleTranslation: "Revanche? Quero jogar de pretas dessa vez.",
          more: [{ label: "Substantivo", text: "rematch = revanche.", example: "She won the rematch.", exampleTranslation: "Ela ganhou a revanche." }],
        },
      ],
    },
  ],
  relatedSlugs: ["verbos", "geral"],
};
