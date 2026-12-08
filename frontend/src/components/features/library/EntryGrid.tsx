import type { EntryData } from "@/lib/entries";
import { EntryCard } from "./EntryCard";

export function filterEntries(entries: EntryData[], search: string): EntryData[] {
  const query = search.trim().toLowerCase();
  return query ? entries.filter((entry) => entry.searchText.includes(query)) : entries;
}

export function EntryGrid({
  entries,
  search,
  emptyLabel,
  onClear,
}: {
  entries: EntryData[];
  search: string;
  emptyLabel: string;
  onClear: () => void;
}) {
  if (entries.length === 0) {
    return (
      <div className="text-center py-24 text-stone-600">
        <p className="text-4xl mb-3">◌</p>
        <p className="text-sm">
          {emptyLabel}
          {search && ` para "${search}"`}
        </p>
        {search && (
          <button
            type="button"
            onClick={onClear}
            className="mt-4 text-xs text-emerald-600 hover:text-emerald-400 transition-colors underline underline-offset-2 cursor-pointer"
          >
            Limpar busca
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {entries.map((entry, i) => (
        <EntryCard key={entry.key} {...entry.card} priority={i === 0} />
      ))}
    </div>
  );
}
