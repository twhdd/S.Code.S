import type { ComponentProps } from "react";

const VARIANTS = {
  primary: "border-accent bg-accent text-on-accent hover:border-ink",
  quiet: "border-line bg-transparent text-ink hover:border-ink",
} as const;

type ButtonProps = ComponentProps<"button"> & { variant?: keyof typeof VARIANTS };

export function Button({ variant = "primary", type = "button", className = "", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 items-center justify-center rounded-panel border px-4 font-bold transition-colors duration-100 disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
