import type { ComponentProps } from "react";

type Variant = "primary" | "secondary" | "quiet" | "danger";

const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-control px-5 text-base font-semibold " +
  "transition duration-[120ms] active:scale-[0.98] " +
  "disabled:pointer-events-none disabled:opacity-50 aria-busy:pointer-events-none";

const variants: Record<Variant, string> = {
  primary: "bg-pandan text-white hover:bg-pandan-deep",
  secondary: "border border-control bg-surface text-ink hover:border-ink",
  quiet: "text-pandan underline-offset-4 hover:underline",
  danger: "bg-danger text-white hover:brightness-90",
};

/** For links that should look like buttons. */
export function buttonClass(variant: Variant = "primary", className = "") {
  return `${base} ${variants[variant]} ${className}`;
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: Variant;
  /** Replaces the label while an action is running. */
  pendingLabel?: string;
  pending?: boolean;
};

export function Button({
  variant,
  pending = false,
  pendingLabel,
  disabled,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={buttonClass(variant, className)}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
    >
      {pending && (
        <span
          aria-hidden
          className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:hidden"
        />
      )}
      {pending && pendingLabel ? pendingLabel : children}
    </button>
  );
}
