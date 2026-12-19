import { TopicData } from "@/lib/types/topic";
import { palavrasGerais } from "./por-letra/geral";

export const inglesVocabularioGeral: TopicData = {
  slug: "geral",
  title: "Vocabulário geral",
  subtitle: "Lugares, substantivos, adjetivos, pronomes e conectores soltos",
  categorySlug: "vocabulario",
  accent: "#fb7185",
  status: "em-construcao",
  intro:
    "Palavras que não são verbos nem expressões inteiras — lugares, substantivos, adjetivos, pronomes e conectores que vou encontrando na leitura e anotando por aqui.",
  sections: [
    {
      heading: "Lugares",
      groupByTheme: true,
      body: "Palavras que se referem a lugares.",
      vocabList: [
        {
          term: "airport",
          theme: "cidade",
          translation: "aeroporto",
          example: "I'll drop you off at the airport.",
          exampleTranslation: "Eu te deixo no aeroporto.",
          more: [
            { label: "Exemplo", example: "We need to be at the airport two hours early.", exampleTranslation: "A gente precisa estar no aeroporto duas horas antes." },
            { label: "Exemplo", example: "Can you pick me up at the airport?", exampleTranslation: "Você pode me buscar no aeroporto?" },
          ],
        },
        {
          term: "backyard",
          theme: "casa",
          translation: "quintal (dos fundos)",
          example: "He was practicing his keepie uppies in the backyard before the game.",
          exampleTranslation: "Ele estava treinando embaixadinhas no quintal antes do jogo.",
        },
        {
          term: "garden",
          theme: "casa",
          translation: "jardim",
          example: "We had a picnic in the garden.",
          exampleTranslation: "Fizemos um piquenique no jardim.",
        },
        {
          term: "hall",
          theme: "cidade",
          translation: "salão",
          example: "Everyone gathered in the announcement hall.",
          exampleTranslation: "Todos se reuniram no salão de anúncios.",
          more: [
            { label: "Expressão", text: "lecture hall = sala de aula, auditório.", example: "The lecture hall was full today.", exampleTranslation: "O auditório estava cheio hoje." },
          ],
        },
        {
          term: "highway",
          theme: "cidade",
          translation: "rodovia, estrada",
          example: "My car broke down on the highway.",
          exampleTranslation: "Meu carro quebrou na rodovia.",
        },
        {
          term: "hospital",
          theme: "saude",
          translation: "hospital",
          example: "A government minister visited the hospital.",
          exampleTranslation: "Um ministro do governo visitou o hospital.",
        },
        {
          term: "loo",
          theme: "casa",
          translation: "banheiro",
          british: true,
          example: "Where's the loo?",
          exampleTranslation: "Onde fica o banheiro?",
          more: [
            { label: "Expressão", text: "loo roll = papel higiênico.", example: "We ran out of loo roll.", exampleTranslation: "Ficamos sem papel higiênico." },
          ],
        },
        {
          term: "park",
          theme: "cidade",
          translation: "parque / estacionar",
          example: "I love to go skateboarding in the park on weekends.",
          exampleTranslation: "Eu adoro andar de skate no parque nos fins de semana.",
          conjugation: { base: "park", past: "parked", participle: "parked", irregular: false },
          more: [
            { label: "Verbo", text: "park = estacionar.", example: "Where can I park?", exampleTranslation: "Onde posso estacionar?" },
          ],
        },
        {
          term: "restaurant",
          theme: "comida",
          translation: "restaurante",
          example: "Check out this new restaurant.",
          exampleTranslation: "Dá uma olhada nesse restaurante novo.",
        },
      ],
    },
    {
      heading: "Palavras gerais",
      groupByTheme: true,
      body: "Substantivos, adjetivos, pronomes e conectores soltos.",
      vocabList: palavrasGerais,
    },
  ],
  relatedSlugs: ["verbos", "if-only-superlativo"],
};
