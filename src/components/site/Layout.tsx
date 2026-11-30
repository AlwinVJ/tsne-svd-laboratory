import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Container } from "./Primitives";

export const NAV = [
  { to: "/", label: "Home" },
  { to: "/foundations", label: "Mathematical Foundations" },
  { to: "/tsne", label: "t-SNE" },
  { to: "/svd", label: "SVD" },
  { to: "/lab", label: "Visual Laboratory" },
  { to: "/comparison", label: "Comparison" },
] as const;

function Brand() {
  return (
    <Link to="/" className="flex min-w-0 items-baseline gap-2">
      <span className="font-serif text-xl text-gold">Σ · t</span>
      <span className="truncate font-serif text-lg text-cream">Structure &amp; Similarity</span>
    </Link>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const linkCls = "text-sm text-muted-foreground transition-colors hover:text-gold";
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-violet/95 backdrop-blur-sm">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Brand />
        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-7">
            {NAV.map((n) => (
              <li key={n.to}>
                <Link
                  to={n.to}
                  className={linkCls}
                  activeOptions={{ exact: true }}
                  activeProps={{ className: "text-gold" }}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <button
          className="shrink-0 border border-border p-2 text-gold lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </Container>
      {open && (
        <nav aria-label="Mobile" className="border-t border-border lg:hidden">
          <ul className="mx-auto max-w-[1440px] px-5 py-3 sm:px-8 lg:px-12">
            {NAV.map((n) => (
              <li key={n.to}>
                <Link
                  to={n.to}
                  onClick={() => setOpen(false)}
                  className="block border-b border-border py-3 font-serif text-lg text-cream last:border-0"
                  activeOptions={{ exact: true }}
                  activeProps={{ className: "text-gold" }}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="surface-gold border-t">
      <Container className="grid gap-10 py-16 md:grid-cols-[minmax(0,2fr)_1fr_1fr]">
        <div className="min-w-0">
          <p className="font-serif text-3xl">Structure &amp; Similarity</p>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
            An educational resource on t-SNE and Singular Value Decomposition. Content is provided
            for learning purposes and is under active development; verify results against primary
            sources before relying on them.
          </p>
        </div>
        <nav aria-label="Footer">
          <p className="font-mono text-xs uppercase tracking-widest">Navigate</p>
          <ul className="mt-4 space-y-2 text-sm">
            {NAV.map((n) => (
              <li key={n.to}>
                <Link to={n.to} className="hover:underline">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="font-mono text-xs uppercase tracking-widest">Topics</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li>t-Distributed Stochastic Neighbor Embedding</li>
            <li>Singular Value Decomposition</li>
            <li>Low-rank approximation</li>
            <li>Neighbourhood embeddings</li>
          </ul>
        </div>
      </Container>
      <Container className="border-t border-border py-6 font-mono text-xs text-muted-foreground">
        © 2026 Structure &amp; Similarity. All rights reserved.
      </Container>
    </footer>
  );
}
