import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12", className)}>
      {children}
    </div>
  );
}

export function Section({
  id,
  children,
  tone = "dark",
  className,
}: {
  id?: string;
  children: ReactNode;
  tone?: "dark" | "gold" | "deep";
  className?: string;
}) {
  return (
    <section
      id={id}
      className={cn(
        "scroll-mt-20 border-t border-border py-20 sm:py-28",
        tone === "gold" && "surface-gold",
        tone === "deep" && "bg-violet-deep",
        className,
      )}
    >
      <Container>{children}</Container>
    </section>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="font-mono text-xs uppercase tracking-[0.25em] opacity-80">{children}</p>;
}

export function SectionHeader({
  index,
  eyebrow,
  title,
  intro,
}: {
  index?: string;
  eyebrow: string;
  title: string;
  intro?: string;
}) {
  return (
    <header className="mb-12 grid gap-6 md:grid-cols-[8rem_minmax(0,1fr)]">
      <div className="font-mono text-sm opacity-70">{index ?? "§"}</div>
      <div className="min-w-0">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="mt-3 text-4xl leading-tight sm:text-5xl">{title}</h2>
        {intro && (
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted-foreground">{intro}</p>
        )}
      </div>
    </header>
  );
}

export function PlaceholderTag({ label = "Coming in phase 2" }: { label?: string }) {
  return (
    <span className="inline-block border border-dashed border-current px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest opacity-70">
      {label}
    </span>
  );
}

/** Numbered topic card with an outline-only visual slot. */
export function TopicCard({
  n,
  title,
  note,
  visual,
  className,
}: {
  n?: string | number;
  title: string;
  note?: string;
  visual?: ReactNode;
  className?: string;
}) {
  return (
    <article className={cn("flex min-w-0 flex-col border border-border p-6", className)}>
      {visual && (
        <div className="mb-6 flex h-28 items-center justify-center border border-border hatch">
          {visual}
        </div>
      )}
      {n !== undefined && (
        <div className="font-mono text-xs opacity-60">{String(n).padStart(2, "0")}</div>
      )}
      <h3 className="mt-2 text-xl leading-snug">{title}</h3>
      {note && <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{note}</p>}
    </article>
  );
}

export function SubHeading({ children }: { children: ReactNode }) {
  return <h3 className="mb-6 mt-16 border-b border-border pb-3 text-2xl first:mt-0">{children}</h3>;
}
