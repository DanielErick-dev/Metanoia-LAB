import { ButtonHTMLAttributes } from "react";

export function AccentButton({
  accent,
  className = "",
  style,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { accent: string }) {
  return (
    <button
      type={type}
      className={`font-semibold rounded-full cursor-pointer transition-opacity hover:opacity-85 disabled:opacity-50 ${className}`}
      style={{ backgroundColor: accent, color: "#14100c", ...style }}
      {...props}
    />
  );
}
