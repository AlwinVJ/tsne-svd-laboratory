import { useState } from "react";
import katex from "katex";
import { Check, Copy } from "lucide-react";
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
        className={cn(
          "max-w-full overflow-x-auto overflow-y-hidden py-2 focus:outline-none [scrollbar-width:thin]",
          className,
        )}
        tabIndex={0}
        role="region"
        aria-label="Mathematical formula"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function CodeBlock({
  title,
  code,
  language = "python",
}: {
  title: string;
  code: string;
  language?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(code);
      } else {
        // Fallback for older browsers or non-secure contexts
        const textarea = document.createElement("textarea");
        textarea.value = code;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy code to clipboard:", err);
    }
  };

  return (
    <figure className="min-w-0 border border-border bg-violet-deep">
      <figcaption className="flex items-center justify-between border-b border-border bg-card/60 px-4 py-2 font-mono text-xs text-muted-foreground">
        <div className="flex min-w-0 items-center gap-2">
          <span className="shrink-0 border border-gold/40 bg-gold/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold">
            {language}
          </span>
          <span className="truncate font-medium text-foreground">{title}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? "Code copied to clipboard" : "Copy code to clipboard"}
          className="ml-2 inline-flex shrink-0 items-center gap-1.5 border border-transparent px-2.5 py-1 font-mono text-xs text-gold transition-colors hover:border-gold/30 hover:bg-gold/10 active:scale-95"
        >
          {copied ? (
            <>
              <Check size={13} className="text-emerald-400" />
              <span className="font-semibold text-emerald-400">Copied!</span>
            </>
          ) : (
            <>
              <Copy size={13} />
              <span>Copy</span>
            </>
          )}
        </button>
      </figcaption>
      <pre className="max-w-full overflow-x-auto p-4 font-mono text-sm leading-relaxed text-cream [scrollbar-width:thin]">
        <code>{code}</code>
      </pre>
    </figure>
  );
}
