import Link from "next/link";
import { CategoryData } from "@/lib/types/category";
import { getCategoryBySlug, getChildCategories, getCategoryChain, getCategoryPath } from "@/lib/categories";
import { categoryEntry, topicEntry, topicsIn } from "@/lib/entries";
import { CategoryLibrary } from "./CategoryLibrary";
import { Breadcrumb } from "@/components/features/topic/Breadcrumb";

interface CategoryPageProps {
  category: CategoryData;
}

export function CategoryPage({ category }: CategoryPageProps) {
  const childCategories = getChildCategories(category.slug);
  const entries = [...childCategories.map(categoryEntry), ...topicsIn(category.slug).map(topicEntry)];
  const breadcrumbItems = getCategoryChain(category.slug).map((c) => ({
    label: c.title,
    href: `/${getCategoryPath(c.slug)}`,
  }));
  const parentCategory = category.parentSlug ? getCategoryBySlug(category.parentSlug) : undefined;
  const backHref = parentCategory ? `/${getCategoryPath(parentCategory.slug)}` : "/";
  const backLabel = parentCategory ? parentCategory.title : "Início";

  return (
    <main className="min-h-screen bg-stone-950 text-stone-100">
      <header className="border-b border-stone-800 px-8 py-5 flex items-center justify-between max-w-7xl mx-auto">
        <Link href="/" className="flex items-center gap-3">
          <span className="text-emerald-400 text-xl">◈</span>
          <span className="font-semibold tracking-widest text-sm uppercase text-stone-300">
            Metanoia Lab
          </span>
        </Link>
        <nav className="flex gap-6 text-sm text-stone-500">
          <a href="#" className="hover:text-stone-200 transition-colors">
            Sobre
          </a>
        </nav>
      </header>

      <section className="max-w-7xl mx-auto px-8 pt-12">
        <div className="flex items-center justify-between mb-6">
          <Breadcrumb items={breadcrumbItems} />
          <Link
            href={backHref}
            className="text-xs text-stone-500 hover:text-stone-200 transition-colors flex items-center gap-2 tracking-wide shrink-0"
          >
            ← {backLabel}
          </Link>
        </div>
        <CategoryLibrary
          entries={entries}
          heading={
              <div>
                <p
                  className="text-xs tracking-widest uppercase font-medium mb-3"
                  style={{ color: category.accent }}
                >
                  {childCategories.length > 0 ? "Categoria" : "Biblioteca"}
                </p>
                <h1 className="text-3xl sm:text-4xl font-bold text-stone-100 leading-tight break-words">
                  {category.title}
                </h1>
                <p className="text-stone-500 mt-3 max-w-xl">{category.subtitle}</p>
              </div>
          }
        />
      </section>

      <footer className="border-t border-stone-800 py-8 text-center text-stone-600 text-sm">
        <span>Metanoia Lab — </span>
        <span className="text-emerald-700">transformação pela verdade</span>
      </footer>
    </main>
  );
}
