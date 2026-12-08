"use client";

import { ReactNode, useState } from "react";
import type { EntryData } from "@/lib/entries";
import { EntryGrid, filterEntries } from "./EntryGrid";

export function CategoryLibrary({ heading, entries }: { heading: ReactNode; entries: EntryData[] }) {
  const [search, setSearch] = useState("");

  return (
    <>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        {heading}
        <div className="w-full md:w-80 shrink-0">
          <label htmlFor="category-search" className="block text-xs text-stone-500 tracking-widest uppercase mb-2">
            Buscar
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-500 text-sm">⌕</span>
            <input
              id="category-search"
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="filtrar nesta categoria..."
              className="w-full bg-stone-900 border border-stone-700 rounded-xl pl-9 pr-4 py-3 text-sm text-stone-200 placeholder-stone-600 focus:outline-none focus:border-emerald-600 transition-colors"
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
      <div className="pt-8 pb-24">
        <EntryGrid entries={filterEntries(entries, search)} search={search} emptyLabel="Nenhum item encontrado" onClear={() => setSearch("")} />
      </div>
    </>
  );
}
