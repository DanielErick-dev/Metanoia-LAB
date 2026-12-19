export const VOCAB_THEMES = {
  casa: "Casa e objetos",
  comida: "Comida e cozinha",
  cidade: "Cidade e viagem",
  trabalho: "Trabalho e negócios",
  programacao: "Programação e tecnologia",
  estudo: "Escola e estudo",
  pessoas: "Pessoas e relações",
  sentimentos: "Sentimentos e jeito de ser",
  saude: "Corpo e saúde",
  natureza: "Natureza e clima",
  jogos: "Xadrez, jogos e esporte",
  historia: "Reinos, guerra e fé",
  girias: "Gírias e fala informal",
  tempo: "Tempo e frequência",
  posicao: "Lugar e direção",
  quantidade: "Quantidade e intensidade",
  descricao: "Como as coisas são",
  ideias: "Ideias e situações",
  conectores: "Conectores e pronomes",
} as const;

export type VocabTheme = keyof typeof VOCAB_THEMES;

export const THEME_LABELS: string[] = Object.values(VOCAB_THEMES);
