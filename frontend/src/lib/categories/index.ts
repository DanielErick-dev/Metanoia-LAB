import { CategoryData } from "../types/category";

const allCategories: CategoryData[] = [
  {
    slug: "teologia",
    title: "Teologia",
    subtitle: "Doutrina cristã, escrituras e evidências da fé",
    accent: "#a78bfa",
    image: "/images/trindade.jpg",
  },
  {
    slug: "escatologia",
    title: "Escatologia",
    subtitle: "O estudo bíblico do fim dos tempos",
    accent: "#f59e0b",
    image: "/images/escatologia.jpg",
    parentSlug: "teologia",
    status: "em-breve",
  },
  {
    slug: "estoicismo",
    title: "Estoicismo",
    subtitle: "Filosofia estoica clássica e prática",
    accent: "#d97706",
    image: "/images/estoicismo.jpg",
    parentSlug: "filosofia",
    status: "em-breve",
  },
  {
    slug: "filosofia",
    title: "Filosofia",
    subtitle: "Correntes de pensamento e grandes questões",
    accent: "#818cf8",
    image: "/images/filosofia.jpg",
    status: "em-breve",
  },
  {
    slug: "historia",
    title: "História",
    subtitle: "Eventos, contextos e civilizações",
    accent: "#fb923c",
    image: "/images/historia.jpg",
    status: "em-breve",
  },
  {
    slug: "ingles",
    title: "Inglês",
    subtitle: "Estudo e prática do idioma",
    accent: "#f472b6",
    image: "/images/ingles.jpg",
  },
  {
    slug: "japones",
    title: "Japonês",
    subtitle: "Palavras e frases que fui aprendendo, com áudio",
    accent: "#f87171",
    status: "em-construcao",
  },
  {
    slug: "programacao",
    title: "Programação",
    subtitle: "Ferramentas, boas práticas e ecossistema de desenvolvimento",
    accent: "#38bdf8",
    image: "/images/programacao.jpg",
  },
  {
    slug: "backend",
    title: "Backend",
    subtitle: "Servidores, APIs e ferramentas server-side",
    accent: "#22d3ee",
    image: "/images/backend.jpg",
    imagePosition: "center",
    parentSlug: "programacao",
  },
  {
    slug: "problema-do-mal",
    title: "O Problema do Mal",
    subtitle: "Tradução acadêmica, comentários e referências sobre o problema do mal",
    accent: "#94a3b8",
    parentSlug: "teologia",
  },
  {
    slug: "comentario-daniel",
    title: "Comentário Daniel",
    subtitle: "Reflexões pessoais sobre o problema do mal, capítulo por capítulo",
    accent: "#94a3b8",
    parentSlug: "problema-do-mal",
    layout: "guide",
  },
  {
    slug: "pytest-django",
    title: "Pytest + Django",
    subtitle: "Testes unitários dentro do ecossistema Django",
    accent: "#eab308",
    parentSlug: "backend",
    layout: "guide",
  },
  {
    slug: "fastapi",
    title: "FastAPI",
    subtitle: "APIs de alta performance com Python, do primeiro endpoint ao banco de dados",
    accent: "#009688",
    parentSlug: "backend",
    layout: "guide",
  },
  {
    slug: "gramatica",
    title: "Gramática",
    subtitle: "Regras e estruturas gramaticais do inglês",
    accent: "#f472b6",
    parentSlug: "ingles",
    status: "em-construcao",
  },
  {
    slug: "vocabulario",
    title: "Vocabulário",
    subtitle: "Palavras, frases e expressões organizadas por assunto",
    accent: "#fb7185",
    parentSlug: "ingles",
    status: "em-construcao",
  },
  {
    slug: "situacoes",
    title: "Situações",
    subtitle: "Simulações do dia a dia pra praticar respondendo em inglês, como se estivesse lá",
    accent: "#34d399",
    parentSlug: "ingles",
    status: "em-construcao",
  },
  {
    slug: "dicionario",
    title: "Dicionário",
    subtitle: "Todas as palavras e expressões que já anotei, num lugar só pra consultar",
    accent: "#f472b6",
    parentSlug: "ingles",
    layout: "dictionary",
  },
  {
    slug: "resenhas",
    title: "Resenhas",
    subtitle: "Resenhas e anotações de leitura de livros",
    accent: "#2dd4bf",
  },
  {
    slug: "dicas",
    title: "Dicas",
    subtitle: "Aplicativos, sites e conteúdos pra estudar inglês que eu uso e recomendo",
    accent: "#facc15",
    parentSlug: "ingles",
    status: "em-construcao",
  },
  {
    slug: "designing-web-apis",
    title: "Designing Web APIs",
    subtitle: "Resenha do livro Designing Web APIs (O'Reilly) — do conceito de API até como desenhar, gerenciar e construir um ecossistema em torno dela",
    accent: "#2dd4bf",
    parentSlug: "resenhas",
    layout: "guide",
  },
];

export const categories = allCategories.filter((category) => category.status !== "em-breve");

export function getCategoryBySlug(slug: string): CategoryData | undefined {
  return categories.find((c) => c.slug === slug);
}

export function getChildCategories(parentSlug?: string): CategoryData[] {
  return categories.filter((c) => c.parentSlug === parentSlug);
}

export function getCategoryChain(slug: string): CategoryData[] {
  const chain: CategoryData[] = [];
  let current = getCategoryBySlug(slug);
  while (current) {
    chain.unshift(current);
    current = current.parentSlug ? getCategoryBySlug(current.parentSlug) : undefined;
  }
  return chain;
}

export function getCategoryPath(slug: string): string {
  return getCategoryChain(slug)
    .map((c) => c.slug)
    .join("/");
}
