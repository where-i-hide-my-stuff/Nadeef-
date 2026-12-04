import type { ReactNode } from "react";

export const inputClass =
  "min-h-11 w-full rounded-card border border-muted px-3 py-2 aria-[invalid=true]:border-2 aria-[invalid=true]:border-danger";

/** Shared accessibility attributes for a control that can show an inline error. */
export const controlProps = (id: string, hasError: boolean) => ({
  id,
  "aria-invalid": hasError || undefined,
  "aria-describedby": hasError ? `${id}-error` : undefined,
});

export function Field({ id, label, error, children }: { id: string; label: string; error?: string | undefined; children: ReactNode }) {
  return (
    <div className="grid gap-1">
      <label htmlFor={id} className="font-semibold">{label}</label>
      {children}
      <p id={`${id}-error`} aria-live="polite" className="font-semibold text-danger empty:hidden">
        {error ? <><span aria-hidden="true">⚠ </span>{error}</> : null}
      </p>
    </div>
  );
}
