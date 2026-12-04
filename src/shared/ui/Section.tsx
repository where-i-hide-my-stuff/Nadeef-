import { useId, type ReactNode } from "react";

export function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="mb-4 grid gap-3 rounded-card border bg-surface p-4">
      <h2 id={id} className="text-xl font-bold">{title}</h2>
      {children}
    </section>
  );
}
