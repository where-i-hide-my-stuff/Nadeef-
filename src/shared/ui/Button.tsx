import type { ComponentProps } from "react";
import { cn } from "./cn";

export type ButtonVariant = "primary" | "alt" | "danger" | "ghost";

const variants: Record<ButtonVariant, string> = {
  primary: "border-transparent bg-brand text-brand-ink hover:brightness-110",
  alt: "bg-bg text-ink hover:border-muted hover:bg-surface",
  danger: "border-danger bg-bg text-danger hover:bg-surface",
  ghost: "border-brand-ink bg-transparent text-brand-ink hover:bg-brand-ink/15",
};

export const buttonClass = (variant: ButtonVariant = "primary", extra?: string) =>
  cn("inline-flex min-h-11 items-center justify-center rounded-card border px-4 font-medium motion-safe:transition-transform motion-safe:active:scale-[0.97]", variants[variant], extra);

export function Button({ variant = "primary", className, type = "button", ...props }: ComponentProps<"button"> & { variant?: ButtonVariant }) {
  return <button {...props} type={type} className={buttonClass(variant, className)} />;
}
