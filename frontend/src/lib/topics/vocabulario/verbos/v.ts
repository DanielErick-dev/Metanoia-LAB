import { VocabEntry } from "@/lib/types/topic";

export const entries: VocabEntry[] = [
  {
    term: "verify",
    translation: "verificar, confirmar",
    example: "Verify the stated sender.",
    exampleTranslation: "Verifique o remetente declarado.",
    conjugation: { base: "verify", past: "verified", participle: "verified", irregular: false },
    more: [
      { label: "Substantivo", text: "verification = verificação.", example: "Email verification is required to sign up.", exampleTranslation: "A verificação de e-mail é obrigatória pra se cadastrar." },
    ],
  },
  {
    term: "vet",
    translation: "examinar com cuidado, avaliar",
    example: "Security experts vetted the code.",
    exampleTranslation: "Especialistas de segurança avaliaram o código.",
    conjugation: { base: "vet", past: "vetted", participle: "vetted", irregular: false },
    more: [
      { label: "Substantivo", text: "vetting = avaliação criteriosa, verificação.", example: "Security experts handled the vetting.", exampleTranslation: "Especialistas de segurança fizeram a avaliação." },
      { label: "Outro sentido", text: "vet = veterinário (abreviação de veterinarian).", example: "I took my cat to the vet.", exampleTranslation: "Levei meu gato no veterinário." },
    ],
  },
  {
    term: "visit",
    translation: "visitar / visita",
    example: "I visited my grandma last week.",
    exampleTranslation: "Visitei minha avó semana passada.",
    conjugation: { base: "visit", past: "visited", participle: "visited", irregular: false },
    more: [
      { label: "Substantivo", text: "visit = visita.", example: "She was calm throughout her visit to the dentist.", exampleTranslation: "Ela ficou calma durante toda a consulta no dentista." },
    ],
  },
];
