import { HomeLibrary } from "@/components/features/library/HomeLibrary";
import { categories, getChildCategories } from "@/lib/categories";
import { topics } from "@/lib/topics";
import { categoryEntry, topicEntry } from "@/lib/entries";

export default function Home() {
  const rootCategories = getChildCategories(undefined);
  const publishedCount = topics.filter((topic) => topic.status !== "em-breve").length;
  const activeAreas = rootCategories.filter((category) => category.status !== "em-breve").length;

  return (
    <main className="min-h-screen bg-stone-950 text-stone-100">
      <header className="border-b border-stone-800 px-8 py-5 flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <span className="text-emerald-400 text-xl">◈</span>
          <span className="font-semibold tracking-widest text-sm uppercase text-stone-300">
            Metanoia Lab
          </span>
        </div>
        <nav className="flex gap-6 text-sm text-stone-500">
          <a href="#" className="hover:text-stone-200 transition-colors">
            Sobre
          </a>
        </nav>
      </header>

      <HomeLibrary
        rootEntries={rootCategories.map(categoryEntry)}
        allEntries={[...categories.map(categoryEntry), ...topics.map(topicEntry)]}
        intro={
                <div className="max-w-4xl">
                  <p className="text-emerald-400 text-xs tracking-widest uppercase font-semibold mb-5">
                    Laboratório de conhecimento
                  </p>
                  <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-stone-50 leading-[1.05] tracking-tight break-words">
                    Conhecimento em
                    <br className="hidden md:block" />{" "}
                    constante{" "}
                    <span className="text-emerald-400 underline decoration-emerald-500/50 decoration-4 underline-offset-8">
                      expansão
                    </span>
                  </h1>
                  <p className="mt-6 text-lg text-stone-400 leading-relaxed max-w-xl">
                    Uma biblioteca de estudos, traduções e anotações —{" "}
                    <span className="text-stone-200 font-medium whitespace-nowrap">{publishedCount} conteúdos</span> em{" "}
                    <span className="text-stone-200 font-medium whitespace-nowrap">{activeAreas} áreas</span>, e crescendo.
                  </p>
                </div>
        }
      />

      <footer className="border-t border-stone-800 py-8 text-center text-stone-600 text-sm">
        <span>Metanoia Lab — </span>
        <span className="text-emerald-700">transformação pela verdade</span>
      </footer>
    </main>
  );
}
