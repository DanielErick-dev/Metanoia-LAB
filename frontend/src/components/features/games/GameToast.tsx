"use client";

import { useCallback, useEffect, useState } from "react";
import styles from "@/components/features/scenes/Scene.module.css";

export type ToastTone = "right" | "wrong" | "reveal";

interface Toast {
  id: number;
  tone: ToastTone;
  text: string;
  duration: number;
}

const TONES: Record<ToastTone, { icon: string; color: string; border: string }> = {
  right: { icon: "✓", color: "#34d399", border: "#34d39966" },
  wrong: { icon: "✕", color: "#f87171", border: "#f8717166" },
  reveal: { icon: "!", color: "#fbbf24", border: "#fbbf2466" },
};

export function useToast() {
  const [toast, setToast] = useState<Toast | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), toast.duration);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = useCallback((tone: ToastTone, text: string, duration = 1800) => {
    setToast({ id: Date.now(), tone, text, duration });
  }, []);

  const clear = useCallback(() => setToast(null), []);

  return { toast, notify, clear };
}

export function GameToast({ toast, className = "top-4" }: { toast: Toast | null; className?: string }) {
  return (
    <div aria-live="polite" className={`pointer-events-none absolute inset-x-0 flex justify-center px-4 ${className}`}>
      {toast && (
        <div
          key={toast.id}
          className={`${styles.toast} flex items-start gap-2 max-w-xl px-4 py-2 rounded-2xl border bg-stone-950/90 shadow-xl text-sm sm:text-base`}
          style={{ borderColor: TONES[toast.tone].border }}
        >
          <span className="font-bold" style={{ color: TONES[toast.tone].color }}>
            {TONES[toast.tone].icon}
          </span>
          <span className="text-stone-100" style={{ fontFamily: "var(--font-lora), Georgia, serif" }}>
            {toast.text}
          </span>
        </div>
      )}
    </div>
  );
}
