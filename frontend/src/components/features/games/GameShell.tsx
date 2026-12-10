"use client";

import { ReactNode, useContext } from "react";
import { Dialog } from "radix-ui";
import { SANS } from "@/lib/fonts";
import { EmbeddedStage } from "./EmbeddedStage";

export function GameShell({
  title,
  status,
  background,
  accent,
  onExit,
  hud,
  overlay,
  footer,
  blockEscape,
  bare,
  children,
}: {
  title: string;
  status?: ReactNode;
  background: string;
  accent: string;
  onExit: () => void;
  hud?: ReactNode;
  overlay?: ReactNode;
  footer?: ReactNode;
  blockEscape?: boolean;
  bare?: boolean;
  children: ReactNode;
}) {
  const embedded = useContext(EmbeddedStage) !== null;

  if (embedded) {
    return (
      <div className="absolute inset-0 z-30 flex flex-col pointer-events-none text-stone-100" style={SANS}>
        <div className="flex items-center justify-between gap-3 px-4 py-2 bg-black/45 pointer-events-auto">
          <p className="text-xs font-bold tracking-[0.16em] uppercase" style={{ color: accent }}>
            {title}
          </p>
          <div className="flex items-center gap-3">
            {status && <span className="text-xs uppercase tracking-[0.14em] text-stone-300">{status}</span>}
            <button
              type="button"
              onClick={onExit}
              aria-label="Sair da conversa"
              className="w-8 h-8 rounded-full border border-stone-600 bg-black/40 text-stone-200 hover:border-stone-400 cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
        {hud}
        <div className="relative flex-1 min-h-0 [&>*]:pointer-events-auto">
          {children}
          {overlay && (
            <div className="absolute inset-x-0 bottom-0 flex justify-center p-3 sm:p-4">
              <div className="w-full max-w-lg max-h-[70vh] overflow-y-auto rounded-3xl border border-stone-700 bg-stone-900/90 backdrop-blur p-5 sm:p-6 shadow-2xl">
                {overlay}
              </div>
            </div>
          )}
        </div>
        {footer && <div className="pointer-events-auto [&>div]:bg-black/65 [&>div]:backdrop-blur">{footer}</div>}
      </div>
    );
  }

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onExit()}>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          onEscapeKeyDown={(event) => {
            if (blockEscape) event.preventDefault();
          }}
          className="fixed inset-0 z-50 flex flex-col text-stone-100 outline-none"
          style={{ ...SANS, backgroundColor: background }}
        >
          {bare && <Dialog.Title className="sr-only">{title}</Dialog.Title>}
          <div className={bare ? "hidden" : "flex items-center justify-between gap-4 px-4 sm:px-8 py-3 border-b border-stone-800/80 bg-black/30"}>
            {!bare && (
              <Dialog.Title className="text-xs font-bold tracking-[0.16em] uppercase" style={{ color: accent }}>
                {title}
              </Dialog.Title>
            )}
            <div className="flex items-center gap-4">
              {status && <span className="text-xs uppercase tracking-[0.14em] text-stone-400">{status}</span>}
              <Dialog.Close
                aria-label="Sair"
                className="w-9 h-9 rounded-full border border-stone-700 text-stone-300 hover:border-stone-500 hover:text-white cursor-pointer transition-colors"
              >
                ✕
              </Dialog.Close>
            </div>
          </div>

          {hud}

          <div className="relative flex-1 min-h-0">
            {children}
            {overlay && (
              <div className="absolute inset-0 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[3px]">
                <div className="w-full max-w-lg max-h-full overflow-y-auto rounded-3xl border border-stone-700 bg-stone-900/95 p-6 sm:p-8 shadow-2xl">
                  {overlay}
                </div>
              </div>
            )}
          </div>

          {footer}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
