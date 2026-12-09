import { ArrowDown, ArrowRight, CornerDownRight, UtensilsCrossed } from "lucide-react";
import { FlowStep } from "@/lib/types/topic";

interface FlowDiagramProps {
  steps: FlowStep[];
  accent: string;
}

export function FlowDiagram({ steps, accent }: FlowDiagramProps) {
  return (
    <ol className="mt-6 rounded-xl border border-stone-800 bg-stone-950/40 p-5 sm:p-7">
      {steps.map((step, i) => (
        <li key={i}>
          <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:gap-4">
            <div
              className="relative rounded-lg border bg-[#1e1e1e] px-4 py-3.5"
              style={{ borderColor: `${accent}55` }}
            >
              <div className="flex items-center justify-between gap-3">
                <span
                  className="text-[0.65rem] font-semibold tracking-widest uppercase"
                  style={{ color: accent, fontFamily: "var(--font-dm-sans), sans-serif" }}
                >
                  {String(i + 1).padStart(2, "0")}
                  {step.file && <span className="ml-2 text-stone-500 normal-case tracking-normal">{step.file}</span>}
                </span>
                {step.analogy && (
                  <span
                    className="inline-flex items-center gap-1 rounded-full bg-white/[0.04] px-2 py-0.5 text-[0.65rem] text-stone-400"
                    style={{ fontFamily: "var(--font-dm-sans), sans-serif" }}
                  >
                    <UtensilsCrossed size={10} />
                    {step.analogy}
                  </span>
                )}
              </div>
              <code className="mt-2 block break-all font-mono text-[0.85rem] text-stone-100">{step.code}</code>
              <p
                className="mt-1.5 text-sm text-stone-400 leading-snug"
                style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
              >
                {step.label}
              </p>
            </div>

            {step.action && (
              <>
                <ArrowRight size={18} className="hidden sm:block" style={{ color: accent }} />
                <div className="flex items-start gap-2 pl-4 sm:pl-0">
                  <CornerDownRight size={16} className="mt-1 shrink-0 sm:hidden" style={{ color: accent }} />
                  <div>
                    <code
                      className="inline-block rounded-md px-2 py-1 font-mono text-[0.8rem]"
                      style={{ background: `${accent}1f`, color: accent }}
                    >
                      {step.action.code}
                    </code>
                    <p
                      className="mt-1.5 text-sm text-stone-400 leading-snug"
                      style={{ fontFamily: "var(--font-lora), Georgia, serif" }}
                    >
                      {step.action.result}
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>

          {i < steps.length - 1 && (
            <div className="flex justify-start py-2 pl-6 sm:justify-start">
              <ArrowDown size={18} style={{ color: `${accent}aa` }} />
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}
