import { notFound, redirect } from "next/navigation";
import {
  getFlashcardsPath,
  getPresentationPath,
  getTopicByFlashcardsPath,
  getTopicByPath,
  getTopicByPresentationPath,
  getTopicPath,
  topics,
} from "@/lib/topics";
import { getFlashcardsForTopic } from "@/lib/flashcards";
import { categories, getCategoryBySlug, getCategoryPath } from "@/lib/categories";
import { getQuizByPath, getQuizPath, quizzes } from "@/lib/quizzes";
import { dictionary } from "@/lib/dictionary";
import { TopicPage } from "@/components/features/topic/TopicPage";
import { ScenePage } from "@/components/features/scenes/ScenePage";
import { SceneExperience } from "@/components/features/scenes/SceneExperience";
import { GameExperience } from "@/components/features/games/GameExperience";
import { CityGame } from "@/components/features/games/city/CityGame";
import { GAME_BACKGROUNDS, MAP_BACKGROUNDS, SCENE_BACKGROUNDS } from "@/lib/stage-backgrounds";
import { CategoryPage } from "@/components/features/library/CategoryPage";
import { GuidePage } from "@/components/features/topic/GuidePage";
import { QuizPage } from "@/components/features/study/QuizPage";
import { SlidesPage } from "@/components/features/study/SlidesPage";
import { FlashcardsPage } from "@/components/features/study/FlashcardsPage";
import { PracticePage } from "@/components/features/practice/PracticePage";
import { DictionaryPage } from "@/components/features/library/DictionaryPage";

interface PageProps {
  params: Promise<{ slug: string[] }>;
}

export function generateStaticParams() {
  const topicParams = topics.map((t) => ({ slug: getTopicPath(t).split("/") }));
  const categoryParams = categories.map((c) => ({
    slug: getCategoryPath(c.slug).split("/"),
  }));
  const presentationParams = topics
    .filter((t) => t.slides)
    .map((t) => ({ slug: getPresentationPath(t).split("/") }));
  const quizParams = quizzes.map((q) => ({ slug: getQuizPath(q).split("/") }));
  const flashcardParams = topics
    .filter((t) => getFlashcardsForTopic(t).length > 0)
    .map((t) => ({ slug: getFlashcardsPath(t).split("/") }));
  return [...topicParams, ...categoryParams, ...presentationParams, ...quizParams, ...flashcardParams];
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const path = slug.join("/");

  const topic = getTopicByPath(path);
  if (topic) {
    return {
      title: `${topic.title} — Metanoia Lab`,
      description: topic.intro,
    };
  }

  const flashcardsTopic = getTopicByFlashcardsPath(path);
  if (flashcardsTopic) {
    return {
      title: `Flashcards — ${flashcardsTopic.title} — Metanoia Lab`,
      description: flashcardsTopic.subtitle,
    };
  }

  const quiz = getQuizByPath(path);
  if (quiz) {
    return {
      title: `${quiz.title} — Metanoia Lab`,
      description: quiz.subtitle,
    };
  }

  const category = categories.find((c) => getCategoryPath(c.slug) === path);
  if (category) {
    return {
      title: `${category.title} — Metanoia Lab`,
      description: category.subtitle,
    };
  }

  return {};
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  const path = slug.join("/");

  const presentationTopic = getTopicByPresentationPath(path);
  if (presentationTopic) {
    return <SlidesPage topic={presentationTopic} />;
  }

  const flashcardsTopic = getTopicByFlashcardsPath(path);
  if (flashcardsTopic) {
    return <FlashcardsPage topic={flashcardsTopic} />;
  }

  const quiz = getQuizByPath(path);
  if (quiz) {
    return <QuizPage quiz={quiz} />;
  }

  const topic = getTopicByPath(path);
  if (topic) {
    const relatedTopics = topic.relatedSlugs
      .map((s) => topics.find((t) => t.slug === s))
      .filter(Boolean) as typeof topics;

    if (topic.scene) {
      return (
        <ScenePage topic={topic} background={SCENE_BACKGROUNDS[topic.scene]} relatedTopics={relatedTopics}>
          <SceneExperience kind={topic.scene} sections={topic.sections} accent={topic.accent} title={topic.title} />
        </ScenePage>
      );
    }

    if (topic.game) {
      return (
        <ScenePage topic={topic} background={GAME_BACKGROUNDS[topic.game]} relatedTopics={relatedTopics}>
          <GameExperience kind={topic.game} title={topic.title} accent={topic.accent} />
        </ScenePage>
      );
    }

    if (topic.map) {
      return (
        <ScenePage topic={topic} background={MAP_BACKGROUNDS[topic.map]} relatedTopics={relatedTopics}>
          <CityGame accent={topic.accent} />
        </ScenePage>
      );
    }

    const topicCategory = getCategoryBySlug(topic.categorySlug);
    if (topicCategory?.layout === "guide") {
      const chapters = topics.filter((t) => t.categorySlug === topicCategory.slug);
      const guideRelated = relatedTopics.filter(
        (t) => !chapters.some((c) => c.slug === t.slug)
      );
      return (
        <GuidePage
          category={topicCategory}
          chapters={chapters}
          activeChapter={topic}
          relatedTopics={guideRelated}
        />
      );
    }

    return <TopicPage topic={topic} relatedTopics={relatedTopics} />;
  }

  const category = categories.find((c) => getCategoryPath(c.slug) === path);
  if (category) {
    if (category.layout === "guide") {
      const firstChapter = topics.find((t) => t.categorySlug === category.slug);
      if (firstChapter) redirect(`/${getTopicPath(firstChapter)}`);
    }
    if (category.layout === "dictionary") {
      return <DictionaryPage category={category} entries={dictionary} />;
    }
    if (category.layout === "practice") {
      return <PracticePage category={category} />;
    }
    return <CategoryPage category={category} />;
  }

  notFound();
}
