import type { ReactNode } from "react";

export function Main({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <main id="main" className="mx-auto w-full max-w-3xl flex-1 p-5">
      {title ? <h2 className="sr-only">{title}</h2> : null}
      {children}
    </main>
  );
}
