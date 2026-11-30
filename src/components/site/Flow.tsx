import type { ReactNode } from "react";

/** Visually connected numbered sequence. */
export function StepFlow({ steps }: { steps: readonly string[] }) {
  return (
    <ol className="relative grid gap-0 md:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">
      {steps.map((s, i) => (
        <li
          key={s}
          className="relative flex gap-4 border-l border-border pb-8 pl-6 md:flex-col md:border-l-0 md:border-t md:pl-0 md:pr-4 md:pt-6"
        >
          <span
            className="absolute -left-[7px] top-0 h-3 w-3 rotate-45 bg-gold md:-top-[7px] md:left-0"
            aria-hidden="true"
          />
          <span className="font-mono text-sm text-gold">{String(i + 1).padStart(2, "0")}</span>
          <span className="min-w-0 text-base leading-snug">{s}</span>
        </li>
      ))}
    </ol>
  );
}

export function FormulaPanel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <figure className="min-w-0 border border-border p-6 sm:p-10">
      <figcaption className="mb-4 font-mono text-xs uppercase tracking-widest opacity-70">
        {label}
      </figcaption>
      <div className="text-center">{children}</div>
    </figure>
  );
}
