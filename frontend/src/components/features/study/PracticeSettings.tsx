import { PracticeSummary } from "@/lib/flashcard-session";

interface ScopeOption {
  id: string;
  label: string;
  cards: ArrayLike<unknown>;
}

interface PracticeSettingsProps {
  accent: string;
  scopes: ScopeOption[];
  scopeId: string;
  onScope: (id: string) => void;
  size: number;
  sizes: number[];
  sizeLabel: string;
  onSize: (size: number) => void;
}

const IDLE = { color: "#d6d3d1", borderColor: "#2e2925", backgroundColor: "#1a161380" };
const PILL = "cursor-pointer text-left text-sm px-3.5 py-2 rounded-xl border transition-colors hover:brightness-125";

export function PracticeSettings({ accent, scopes, scopeId, onScope, size, sizes, sizeLabel, onSize }: PracticeSettingsProps) {
  const activeStyle = { color: accent, borderColor: accent, backgroundColor: `${accent}14` };
  return (
    <>
      {scopes.length > 1 && (
        <div className="mb-8">
          <p className="text-xs tracking-widest uppercase mb-3" style={{ color: accent }}>
            O que praticar
          </p>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="O que praticar">
            {scopes.map((scope) => (
              <button
                key={scope.id}
                type="button"
                role="radio"
                aria-checked={scope.id === scopeId}
                onClick={() => onScope(scope.id)}
                className={PILL}
                style={scope.id === scopeId ? activeStyle : IDLE}
              >
                {scope.label} <span className="text-xs opacity-60 tabular-nums">{scope.cards.length}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="mb-8">
        <p className="text-xs tracking-widest uppercase mb-3" style={{ color: accent }}>
          {sizeLabel}
        </p>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={sizeLabel}>
          {sizes.map((option) => (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={option === size}
              onClick={() => onSize(option)}
              className={`${PILL} tabular-nums`}
              style={option === size ? activeStyle : IDLE}
            >
              {option === 0 ? "Todos" : option}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

export function PracticeSummaryList({ summary, accent }: { summary: PracticeSummary; accent: string }) {
  const items = [
    { label: "Para revisar", value: summary.review },
    { label: "Novas", value: summary.fresh },
    { label: "Aprendendo", value: summary.learning },
    { label: "Dominadas", value: summary.mastered },
  ];
  return (
    <dl className="grid grid-cols-2 gap-2 mt-5">
      {items.map((item) => (
        <div key={item.label} className="rounded-xl border border-[#2a2420] bg-[#14110e80] px-3 py-2 flex flex-col-reverse">
          <dt className="text-xs text-stone-500">{item.label}</dt>
          <dd className="text-lg tabular-nums" style={{ color: item.value > 0 ? accent : "#78716c" }}>
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
