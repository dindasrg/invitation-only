import { useId, type ComponentProps } from "react";

type Common = { label: string; hint?: string; error?: string };

const control =
  "w-full rounded-control border border-control bg-surface px-3 py-2.5 text-base text-ink " +
  "placeholder:text-muted disabled:opacity-50 aria-invalid:border-danger aria-invalid:border-2";

function useFieldIds(id: string | undefined, { hint, error }: Common) {
  const generated = useId();
  const controlId = id ?? generated;
  const hintId = hint ? `${controlId}-hint` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  return {
    controlId,
    hintId,
    errorId,
    describedBy: [hintId, errorId].filter(Boolean).join(" ") || undefined,
  };
}

function Frame({
  label,
  hint,
  error,
  ids,
  children,
}: Common & { ids: ReturnType<typeof useFieldIds>; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={ids.controlId} className="text-sm font-semibold">
        {label}
      </label>
      {children}
      {hint && (
        <p id={ids.hintId} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={ids.errorId} className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextField({
  label,
  hint,
  error,
  id,
  className = "",
  ...props
}: Common & ComponentProps<"input">) {
  const ids = useFieldIds(id, { label, hint, error });
  return (
    <Frame label={label} hint={hint} error={error} ids={ids}>
      <input
        {...props}
        id={ids.controlId}
        className={`${control} min-h-11 ${className}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={ids.describedBy}
      />
    </Frame>
  );
}

export function TextAreaField({
  label,
  hint,
  error,
  id,
  className = "",
  rows = 4,
  ...props
}: Common & ComponentProps<"textarea">) {
  const ids = useFieldIds(id, { label, hint, error });
  return (
    <Frame label={label} hint={hint} error={error} ids={ids}>
      <textarea
        {...props}
        id={ids.controlId}
        rows={rows}
        className={`${control} ${className}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={ids.describedBy}
      />
    </Frame>
  );
}
