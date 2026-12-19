export function AmericanTag({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-block px-1.5 py-px rounded border border-rose-500/40 bg-rose-500/10 text-rose-300 text-[0.625rem] font-bold uppercase tracking-wider align-middle not-italic ${className}`}
      style={{ fontFamily: "var(--font-dm-sans), sans-serif" }}
    >
      Americano
    </span>
  );
}
