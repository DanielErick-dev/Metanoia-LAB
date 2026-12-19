import Link from "next/link";
import { CategoryData } from "@/lib/types/category";
import { getCategoryBySlug, getCategoryChain, getCategoryPath } from "@/lib/categories";
import { sentenceBank } from "@/lib/sentences";
import { SANS, SERIF } from "@/lib/fonts";
import { Breadcrumb } from "@/components/features/topic/Breadcrumb";
import { PracticeStudio } from "./PracticeStudio";

export function PracticePage({ category }: { category: CategoryData }) {
  const parent = category.parentSlug ? getCategoryBySlug(category.parentSlug) : undefined;
  const breadcrumbItems = getCategoryChain(category.slug).map((c) => ({ label: c.title, href: `/${getCategoryPath(c.slug)}` }));

  return (
    <main className="min-h-screen bg-[#0f0e0d] text-stone-100">
      <header className="px-5 sm:px-8 py-5 flex items-center justify-between max-w-6xl mx-auto" style={SANS}>
        <Link href="/" className="flex items-center gap-3 group">
          <span className="text-emerald-400 text-xl">◈</span>
          <span className="font-medium tracking-widest text-xs uppercase text-stone-400 group-hover:text-white transition-colors">
            Metanoia Lab
          </span>
        </Link>
        <Link
          href={parent ? `/${getCategoryPath(parent.slug)}` : "/"}
          className="text-xs text-stone-500 hover:text-stone-300 transition-colors tracking-wide"
        >
          ← {parent?.title ?? "Início"}
        </Link>
      </header>

      <div className="max-w-6xl mx-auto px-5 sm:px-8 pb-20">
        <Breadcrumb items={breadcrumbItems} />
        <h1 className="text-3xl sm:text-4xl font-semibold text-white leading-tight mt-5 mb-2" style={SERIF}>
          {category.title}
        </h1>
        <p className="text-stone-400 mb-10 max-w-2xl" style={SANS}>
          {category.subtitle}
        </p>
        <PracticeStudio bank={sentenceBank} accent={category.accent} />
      </div>

      <footer className="border-t border-stone-800/60 py-8 text-center text-stone-600 text-xs tracking-wide" style={SANS}>
        Metanoia Lab — <span className="text-emerald-800">transformação pela verdade</span>
      </footer>
    </main>
  );
}
