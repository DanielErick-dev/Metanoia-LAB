"use client";

import { useState } from "react";
import { Highlight, Prism, themes } from "prism-react-renderer";
import { Check, Copy, MessageSquareText } from "lucide-react";
import { CodeNote } from "@/lib/types/topic";

(typeof global !== "undefined" ? global : window).Prism = Prism;
require("prismjs/components/prism-bash");
require("prismjs/components/prism-toml");

interface CodeBlockProps {
  code: string;
  language?: string;
  notes?: CodeNote[];
  marker?: "plus";
  accent?: string;
}

export function CodeBlock({ code, language = "bash", notes = [], marker, accent = "#009688" }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const [openNotes, setOpenNotes] = useState<number[]>([]);
  const sortedNotes = [...notes].sort((a, b) => a.line - b.line);
  const allOpen = sortedNotes.length > 0 && openNotes.length === sortedNotes.length;

  function toggleNote(line: number) {
    setOpenNotes((current) =>
      current.includes(line) ? current.filter((value) => value !== line) : [...current, line]
    );
  }

  function toggleAll() {
    setOpenNotes(allOpen ? [] : sortedNotes.map((note) => note.line));
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(code.trim());
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="relative mt-5 rounded-xl border border-stone-800 bg-[#1e1e1e] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 bg-white/[0.03]">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
        </div>
        <div className="flex items-center gap-4">
        {sortedNotes.length > 0 && (
          <button
            onClick={toggleAll}
            aria-pressed={allOpen}
            className="flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-200 transition-colors cursor-pointer"
            style={allOpen ? { color: accent } : undefined}
          >
            <MessageSquareText size={13} />
            <span>{allOpen ? "Fechar notas" : `Abrir as ${sortedNotes.length} notas`}</span>
          </button>
        )}
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-200 transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check size={13} className="text-emerald-400" />
              <span className="text-emerald-400">Copiado</span>
            </>
          ) : (
            <>
              <Copy size={13} />
              <span>Copiar</span>
            </>
          )}
        </button>
        </div>
      </div>

      <Highlight code={code.trim()} language={language} theme={themes.oneDark}>
        {({ className, style, tokens, getLineProps, getTokenProps }) => (
          <pre
            className={`${className} font-mono overflow-x-auto p-5 text-[0.85rem] leading-relaxed`}
            style={{ ...style, background: "transparent" }}
          >
            {tokens.map((line, i) => {
              const noteIndex = sortedNotes.findIndex((note) => note.line === i + 1);
              const note = noteIndex >= 0 ? sortedNotes[noteIndex] : undefined;
              const isOpen = note !== undefined && openNotes.includes(note.line);
              const lineProps = getLineProps({ line });
              return (
                <div key={i}>
                  <div
                    {...lineProps}
                    className={`${lineProps.className ?? ""} -mx-5 px-5 border-l-2 transition-colors`}
                    style={{
                      ...lineProps.style,
                      borderColor: isOpen ? accent : "transparent",
                      background: isOpen ? `${accent}14` : undefined,
                    }}
                  >
                    {line.map((token, key) => (
                      <span key={key} {...getTokenProps({ token })} />
                    ))}
                    {note && (
                      <button
                        onClick={() => toggleNote(note.line)}
                        aria-expanded={isOpen}
                        aria-label={`Nota ${noteIndex + 1}`}
                        className="ml-3 inline-flex h-[1.15rem] min-w-[1.15rem] -translate-y-px items-center justify-center rounded-md border px-1 align-middle font-sans text-[0.65rem] font-semibold leading-none transition-all cursor-pointer hover:scale-110"
                        style={
                          isOpen
                            ? { background: accent, borderColor: accent, color: "#0c0a09" }
                            : { borderColor: `${accent}99`, color: accent, background: `${accent}1a` }
                        }
                      >
                        {marker === "plus" ? (isOpen ? "−" : "+") : noteIndex + 1}
                      </button>
                    )}
                  </div>
                  {note && isOpen && (
                    <div className="sticky left-0 -mx-5 w-[calc(100%+2.5rem)] px-5 py-1">
                      <div
                        className="my-1.5 flex gap-3 rounded-lg border border-white/5 bg-black/30 px-4 py-3 whitespace-normal"
                        style={{ fontFamily: "var(--font-dm-sans), sans-serif" }}
                      >
                        {marker !== "plus" && (
                          <span
                            className="mt-0.5 shrink-0 text-[0.7rem] font-semibold tracking-widest uppercase"
                            style={{ color: accent }}
                          >
                            {noteIndex + 1}
                          </span>
                        )}
                        <p className="text-[0.85rem] leading-relaxed text-stone-300">{note.text}</p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </pre>
        )}
      </Highlight>
    </div>
  );
}
