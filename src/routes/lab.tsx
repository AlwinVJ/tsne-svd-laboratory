import { createFileRoute } from "@tanstack/react-router";
import { Lock, Play } from "lucide-react";
import type { ReactNode } from "react";
import { MatrixGlyph, ScatterGlyph } from "@/components/site/Glyphs";
import { Tex } from "@/components/site/Math";
import { PlaceholderTag, Section, SectionHeader } from "@/components/site/Primitives";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/lab")({
  head: () =>
    pageHead("Visual Laboratory", "Interactive laboratories for experimenting with t-SNE and SVD."),
  component: Lab,
});

function Viewport({ label, children }: { label: string; children: ReactNode }) {
  return (
    <figure className="min-w-0 border border-border">
      <figcaption className="border-b border-border px-4 py-2 font-mono text-xs uppercase tracking-widest opacity-70">
        {label}
      </figcaption>
      <div className="flex aspect-[4/3] items-center justify-center grid-paper">{children}</div>
    </figure>
  );
}

function PreviewSlider({ label, value }: { label: string; value: string }) {
  return (
    <label className="block">
      <span className="flex justify-between font-mono text-xs">
        <span>{label}</span>
        <span>{value}</span>
      </span>
      <input
        type="range"
        disabled
        className="mt-2 w-full accent-gold opacity-60"
        aria-label={`${label} (preview, not yet functional)`}
      />
    </label>
  );
}

function Controls({ children, action }: { children: ReactNode; action?: string }) {
  return (
    <div className="border border-dashed border-border p-6">
      <div className="mb-5 flex items-center gap-2 font-mono text-xs uppercase tracking-widest opacity-80">
        <Lock size={12} /> Preview controls — not functional yet
      </div>
      <div className="space-y-5">{children}</div>
      {action && (
        <button
          disabled
          className="mt-6 inline-flex w-full cursor-not-allowed items-center justify-center gap-2 border border-current px-4 py-3 opacity-60"
        >
          <Play size={14} /> {action}
        </button>
      )}
    </div>
  );
}

const bars = [100, 62, 41, 28, 19, 13, 9, 6, 4, 3];

function Lab() {
  return (
    <>
      <Section>
        <SectionHeader
          index="§ IV"
          eyebrow="Interactive learning"
          title="Visual Laboratory"
          intro="Two experimental benches. The layouts are final; computations arrive in the next phase, so every control is marked as a preview."
        />
      </Section>

      <Section tone="deep">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-3xl text-gold sm:text-4xl">t-SNE Laboratory</h2>
          <PlaceholderTag />
        </div>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_18rem]">
          <Viewport label="Before · high-dimensional data">
            <span className="text-gold opacity-50">
              <ScatterGlyph size={160} />
            </span>
          </Viewport>
          <Viewport label="After · 2-D embedding">
            <span className="text-gold">
              <ScatterGlyph size={160} />
            </span>
          </Viewport>
          <Controls action="Run visualisation">
            <PreviewSlider label="Perplexity" value="30" />
            <PreviewSlider label="Learning rate" value="200" />
            <PreviewSlider label="Iterations" value="1000" />
          </Controls>
        </div>
      </Section>

      <Section tone="gold">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-3xl sm:text-4xl">SVD Laboratory</h2>
          <PlaceholderTag />
        </div>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_18rem]">
          <Viewport label="Original matrix A">
            <MatrixGlyph size={140} />
          </Viewport>
          <Viewport label="Reconstructed A_k">
            <span className="opacity-60">
              <MatrixGlyph size={140} />
            </span>
          </Viewport>
          <Controls>
            <PreviewSlider label="Rank k" value="10" />
            <div>
              <p className="font-mono text-xs">Reconstruction error</p>
              <p className="mt-1">
                <Tex expr="\lVert A - A_k \rVert_F =" /> —
              </p>
            </div>
          </Controls>
        </div>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <figure className="min-w-0 border border-border p-6">
            <figcaption className="mb-4 font-mono text-xs uppercase tracking-widest opacity-70">
              Singular value spectrum · illustrative
            </figcaption>
            <div className="flex h-40 items-end gap-2" aria-hidden="true">
              {bars.map((h, i) => (
                <div
                  key={i}
                  className="flex-1 bg-violet"
                  style={{ height: `${h}%`, opacity: i < 4 ? 1 : 0.35 }}
                />
              ))}
            </div>
          </figure>
          <figure className="min-w-0 border border-border p-6">
            <figcaption className="mb-4 font-mono text-xs uppercase tracking-widest opacity-70">
              Image compression demonstration
            </figcaption>
            <div className="grid h-40 grid-cols-3 gap-3">
              {["k = 5", "k = 20", "original"].map((k) => (
                <div
                  key={k}
                  className="flex items-end justify-center border border-border p-2 font-mono text-xs hatch"
                >
                  {k}
                </div>
              ))}
            </div>
          </figure>
        </div>
      </Section>
    </>
  );
}
