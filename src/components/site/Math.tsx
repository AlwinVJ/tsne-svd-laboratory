import katex from "katex";
import { cn } from "@/lib/utils";

/** KaTeX renderer; renderToString is SSR-safe. Display math scrolls horizontally inside its own box. */
export function Tex({
  expr,
  display = false,
  className,
}: {
  expr: string;
  display?: boolean;
  className?: string;
}) {
  const html = katex.renderToString(expr, { displayMode: display, throwOnError: false });
  if (display) {
    return (
      <div
        className={cn("max-w-full overflow-x-auto py-2", className)}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function CodeBlock({ title, code }: { title: string; code: string }) {
  return (
    <figure className="min-w-0 border border-border bg-violet-deep">
      <figcaption className="flex items-center justify-between border-b border-border px-4 py-2 font-mono text-xs text-muted-foreground">
        <span className="truncate">{title}</span>
        <span className="shrink-0 uppercase tracking-widest">Placeholder</span>
      </figcaption>
      <pre className="max-w-full overflow-x-auto p-4 font-mono text-sm leading-relaxed text-cream">
        <code>{code}</code>
      </pre>
    </figure>
  );
}
