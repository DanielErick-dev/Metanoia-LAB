import { CategoryData } from "./types/category";
import { TopicData } from "./types/topic";
import {
  getCategoryBySlug,
  getCategoryPath,
  getChildCategories,
} from "./categories";
import { getTopicPath, topics } from "./topics";
import { dictionary } from "./dictionary";
import type { EntryCardProps } from "@/components/features/library/EntryCard";

export interface EntryData {
  key: string;
  searchText: string;
  card: Omit<EntryCardProps, "priority">;
}

function searchTextOf(title: string, subtitle: string): string {
  return `${title} ${subtitle}`.toLowerCase();
}

export function topicsIn(categorySlug: string): TopicData[] {
  return topics.filter((topic) => topic.categorySlug === categorySlug);
}

export function categoryEntry(category: CategoryData): EntryData {
  const total =
    getChildCategories(category.slug).length + topicsIn(category.slug).length;
  return {
    key: `category:${category.slug}`,
    searchText: searchTextOf(category.title, category.subtitle),
    card: {
      href: `/${getCategoryPath(category.slug)}`,
      title: category.title,
      subtitle: category.subtitle,
      badge:
        category.layout === "dictionary"
          ? `${dictionary.length} verbetes`
          : category.layout === "practice"
            ? "Frases e conversas"
          : `${total} ${total === 1 ? "item" : "itens"}`,
      accent: category.accent,
      image: category.image,
      imagePosition: category.imagePosition,
      status: category.status,
    },
  };
}

export function topicEntry(topic: TopicData): EntryData {
  return {
    key: `topic:${topic.slug}`,
    searchText: searchTextOf(topic.title, topic.subtitle),
    card: {
      href: `/${getTopicPath(topic)}`,
      title: topic.title,
      subtitle: topic.subtitle,
      badge: getCategoryBySlug(topic.categorySlug)?.title ?? "",
      accent: topic.accent,
      image: topic.image,
      imagePosition: topic.cardImagePosition ?? topic.imagePosition,
      status: topic.status,
    },
  };
}
