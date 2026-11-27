import type { ComponentPropsWithoutRef, ElementType } from "react";
import { cn } from "../cn";

type Props<T extends ElementType> = {
  as?: T;
  tone?: "light" | "strong" | "dark";
  radius?: "md" | "lg" | "xl" | "pill";
} & Omit<ComponentPropsWithoutRef<T>, "as">;

export function GlassPanel<T extends ElementType = "div">({ as, tone = "light", radius = "lg", className, ...rest }: Props<T>) {
  const Tag = (as ?? "div") as ElementType;
  return (
    <Tag
      className={cn(
        "glass",
        tone === "strong" && "glass-strong",
        tone === "dark" && "glass-dark",
        radius === "md" && "rounded-md",
        radius === "lg" && "rounded-lg",
        radius === "xl" && "rounded-xl",
        radius === "pill" && "rounded-pill",
        className,
      )}
      {...rest}
    />
  );
}
