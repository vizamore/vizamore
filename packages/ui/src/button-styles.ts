// Server-safe button classes (usable from server components and links).
import { cn } from "./cn";

export type ButtonVariant = "accent" | "primary" | "glass" | "secondary" | "ghost" | "dark" | "danger" | "onDark";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "relative inline-flex items-center justify-center gap-2 rounded-pill font-bold whitespace-nowrap select-none " +
  "transition-[background-color,color,box-shadow,transform,opacity] duration-200 ease-out " +
  "outline-hidden focus-visible:shadow-[var(--focus-ring)] data-[focus-visible]:shadow-[var(--focus-ring)] " +
  "disabled:opacity-50 disabled:cursor-not-allowed data-[disabled]:opacity-50 data-[disabled]:cursor-not-allowed " +
  "active:scale-[0.98] data-[pressed]:scale-[0.98] cursor-pointer";

const variants: Record<ButtonVariant, string> = {
  accent: "tone-keep bg-coral-500 text-deep hover:bg-coral-400 data-[hovered]:bg-coral-400 shadow-[0_10px_24px_-8px_rgba(253,97,75,0.55)]",
  primary: "bg-sky-600 text-snow hover:bg-sky-700 data-[hovered]:bg-sky-700",
  glass: "glass text-deep hover:bg-white/80 data-[hovered]:bg-white/80",
  secondary: "border-2 border-sky-600 text-sky-700 bg-transparent hover:bg-sky-50 data-[hovered]:bg-sky-50",
  ghost: "text-sky-700 hover:bg-sky-50 data-[hovered]:bg-sky-50",
  dark: "bg-deep text-snow hover:bg-ink-800 data-[hovered]:bg-ink-800",
  danger: "bg-error text-white hover:bg-error-strong data-[hovered]:bg-error-strong",
  onDark: "border-2 border-snow/70 text-snow hover:bg-snow/10 data-[hovered]:bg-snow/10",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-11 px-4 text-[0.95rem]",
  md: "h-12 px-5 text-[0.975rem]",
  lg: "h-13 px-6 text-base",
};

export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}
