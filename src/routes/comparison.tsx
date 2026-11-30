import { createFileRoute } from "@tanstack/react-router";
import { MatrixGlyph, ScatterGlyph } from "@/components/site/Glyphs";
import { Section, SectionHeader } from "@/components/site/Primitives";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/comparison")({
  head: () =>
    pageHead("Comparison", "t-SNE and SVD compared: different objectives for different problems."),
  component: Comparison,
});

const rows: [string, string, string][] = [
  [
    "Mathematical objective",
    "Match neighbour probabilities (minimise KL)",
    "Factorise A; best low-rank fit",
  ],
  [
    "Underlying principles",
    "Probability, information theory, optimisation",
    "Linear algebra, orthogonality",
  ],
  ["Input representation", "Points / pairwise distances", "Any m × n matrix"],
  ["Output representation", "Low-dimensional coordinates", "U, Σ, Vᵀ factors"],
  ["Local neighbourhoods", "Primary focus", "Not targeted explicitly"],
  ["Global structure", "Not reliably preserved", "Captured by dominant components"],
  ["Linear vs nonlinear", "Nonlinear", "Linear"],
  ["Computation", "Iterative, stochastic", "Deterministic factorisation"],
  [
    "Interpretability",
    "Visual clusters; axes have no meaning",
    "Factors and singular values are interpretable",
  ],
  ["Typical applications", "Exploratory visualisation", "Compression, denoising, recommenders"],
  ["Limitations", "Hyperparameter sensitivity, cost", "Linear structure only"],
];

function Comparison() {
  return (
    <>
      <Section>
        <SectionHeader
          index="§ V"
          eyebrow="Side by side"
          title="Different objectives, not rivals"
          intro="Neither method is universally better. Choose by the question: neighbourhoods for visual exploration, or linear structure for approximation."
        />
        <div className="grid grid-cols-2 border border-border">
          <div className="flex flex-col items-center gap-3 border-r border-border p-8 text-gold">
            <ScatterGlyph size={90} />
            <span className="font-serif text-3xl">t-SNE</span>
          </div>
          <div className="surface-gold flex flex-col items-center gap-3 p-8">
            <MatrixGlyph size={70} />
            <span className="font-serif text-3xl">SVD</span>
          </div>
        </div>
        <dl className="border-x border-b border-border">
          {rows.map(([k, a, b]) => (
            <div
              key={k}
              className="grid border-t border-border first:border-t-0 md:grid-cols-[14rem_minmax(0,1fr)_minmax(0,1fr)]"
            >
              <dt className="px-6 pt-5 font-mono text-xs uppercase tracking-widest text-muted-foreground md:py-5">
                {k}
              </dt>
              <dd className="px-6 py-3 md:border-l md:border-border md:py-5">
                <span className="mr-2 font-mono text-xs text-gold md:hidden">t-SNE</span>
                {a}
              </dd>
              <dd className="surface-gold px-6 py-3 md:py-5">
                <span className="mr-2 font-mono text-xs md:hidden">SVD</span>
                {b}
              </dd>
            </div>
          ))}
        </dl>
      </Section>
    </>
  );
}
