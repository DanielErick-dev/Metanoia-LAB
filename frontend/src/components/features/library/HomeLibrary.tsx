"use client";

import { ReactNode, useState } from "react";
import type { EntryData } from "@/lib/entries";
import { EntryGrid, filterEntries } from "./EntryGrid";

export function HomeLibrary({ intro, rootEntries, allEntries }: { intro: ReactNode; rootEntries: EntryData[]; allEntries: EntryData[] }) {
  const [search, setSearch] = useState("");
  const isSearching = search.trim().length > 0;
  const shown = isSearching ? filterEntries(allEntries, search) : rootEntries;
  const count = shown.length;
  const label = isSearching ? (count === 1 ? "resultado" : "resultados") : count === 1 ? "categoria" : "categorias";

  return (
    <>
      <div className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 60% 90% at 12% 0%, rgba(52,211,153,0.16), transparent 70%), radial-gradient(ellipse 45% 70% at 92% 10%, rgba(129,140,248,0.11), transparent 70%)",
          }}
        />
        <section className="relative max-w-7xl mx-auto px-8 pt-14 pb-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">
            {intro}
            <div className="w-full md:w-96 shrink-0">
              <label htmlFor="home-search" className="block text-xs text-stone-400 tracking-widest uppercase mb-2">
                Buscar em todo o site
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 text-base">⌕</span>
                <input
                  id="home-search"
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="ex: problema do mal, pytest..."
                  className="w-full bg-stone-900/80 border border-stone-700 rounded-xl pl-10 pr-10 py-3.5 text-sm text-stone-100 placeholder-stone-500 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Limpar busca"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-300 transition-colors text-xs cursor-pointer"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>

      <section className="max-w-7xl mx-auto px-8 pb-24">
        <div className="flex items-center justify-end pb-6">
          <span className="text-xs text-stone-500 whitespace-nowrap">
            {count} {label}
          </span>
        </div>
        <EntryGrid entries={shown} search={search} emptyLabel="Nenhum resultado encontrado" onClear={() => setSearch("")} />
      </section>
    </>
  );
}
