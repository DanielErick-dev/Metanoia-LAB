import { TopicData } from "../types/topic";
import { getCategoryPath } from "../categories";

export const PRESENTATION_SUFFIX = "/apresentacao";
export const FLASHCARDS_SUFFIX = "/flashcards";

export function getTopicPath(topic: Pick<TopicData, "slug" | "categorySlug">): string {
  return `${getCategoryPath(topic.categorySlug)}/${topic.slug}`;
}

export function getPresentationPath(topic: Pick<TopicData, "slug" | "categorySlug">): string {
  return `${getTopicPath(topic)}${PRESENTATION_SUFFIX}`;
}

export function getFlashcardsPath(topic: Pick<TopicData, "slug" | "categorySlug">): string {
  return `${getTopicPath(topic)}${FLASHCARDS_SUFFIX}`;
}
